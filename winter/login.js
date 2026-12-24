(() => {
  const form = document.querySelector('#gate form')
  const account = form.elements.username
  const input = form.querySelector('input[type=password]')
  const button = form.querySelector('button')
  const alert = form.querySelector('[role=alert]')
  const progress = form.querySelector('.unlock')
  const tip = progress.querySelector('.tip')
  const line = tip.querySelector('span')
  const greetings = ['你来啦，先把今天的疲惫放在门口吧。', '肩膀放松一点，慢慢呼一口气。', '今天有没有一件小事，让你偷偷笑了一下？']
  const homeTips = [
    '地球和火星，今天想先去哪一颗？',
    '翻相册的时候，猜猜哪张照片我看了最多遍？',
    '要是能把今天装进相册，你会选哪一刻？',
    '去火星听首歌吧，耳机分你一半。',
    '小家的灯亮着，沙发上给你留了个位置。',
    '偶尔也想回到照片里，再牵一次你的手。',
    '想给明年的我们留一句什么话？',
    '绕了这么大一圈，最喜欢的还是和你一起回家。'
  ]
  const snowTips = [
    '窗外下雪啦，手冷的话，放我口袋里吧。',
    '第一片雪落下时，你许了什么愿？',
    '待会儿一起点亮圣诞树，好不好？',
    '如果雪人少一条围巾，我们就分它一条。',
    '热可可给你留了半杯，棉花糖全归你。',
    '有一封信藏在雪夜里，想等你慢慢读。'
  ]
  let tipTimer, tips, nextTip
  function changeTip() {
    clearTimeout(tipTimer)
    line.textContent = tips[nextTip++ % tips.length]
    if (line.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      line.animate([{ opacity: 0 }, { opacity: 1 }], 320)
    }
    tipTimer = setTimeout(changeTip, 5500)
  }
  tip.onclick = changeTip

  function showProgress(percent) {
    if (progress.hidden) {
      tip.disabled = false
      tips = greetings
      nextTip = 0
      line.textContent = '首次加载可能需要几分钟，请保持页面打开'
      tipTimer = setTimeout(changeTip, 5500)
    }
    if (percent === 100) {
      clearTimeout(tipTimer)
      tip.disabled = true
      line.textContent = index ? '灯亮了，欢迎回家。' : '雪落下来了，我们一起去看吧。'
    }
    form.classList.add('busy')
    progress.hidden = false
    const track = progress.querySelector('.track')
    track.setAttribute('aria-valuenow', percent)
    track.firstElementChild.style.width = percent + '%'
    progress.querySelector('strong').textContent = percent + '%'
    progress.querySelector('[role=status]').textContent = percent === 100 ? '正在进入世界' : '正在解锁'
  }
  function hideProgress() {
    clearTimeout(tipTimer)
    form.classList.remove('busy')
    progress.hidden = true
  }
  const worker = navigator.serviceWorker
  const encode = value => new TextEncoder().encode(value)
  const hex = value => Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16))
  const channel = window.BroadcastChannel && new BroadcastChannel('private:' + location.pathname.replace(/index\.html$/, ''))
  let key, index, limit, idle, story
  let generation = 0

  function clear() {
    clearTimeout(tipTimer)
    generation++
    sessionParts.clear()
    if (access.destroyWorld) access.destroyWorld()
    access.destroyWorld = null
    key = index = story = null
    input.value = ''
    document.querySelectorAll('audio,video').forEach(media => media.pause())
  }
  function lock(all = false) {
    clear()
    if (all) {
      if (channel) channel.postMessage('logout')
      try { localStorage.setItem('private-logout', String(Date.now())) } catch {}
    }
    document.body.replaceChildren()
    location.reload()
  }
  function remoteLock() {
    if (key || button.disabled) lock()
  }
  if (channel) channel.onmessage = remoteLock
  window.addEventListener('storage', event => {
    if (event.key === 'private-logout') remoteLock()
  })
  window.addEventListener('pagehide', () => {
    if (key) document.body.replaceChildren()
    clear()
  })
  window.addEventListener('pageshow', event => { if (event.persisted) lock() })

  function valid() {
    if (!key) return false
    const left = Math.min(limit, idle) - Date.now()
    if (left <= 0) {
      lock()
      return false
    }
    if (access.onTick) access.onTick(left <= 60000 ? Math.ceil(left / 1000) : 0, limit <= idle)
    return true
  }
  function renew() {
    if (valid()) idle = Date.now() + 1800000
  }
  const access = { valid, renew, logout: () => lock(true) }
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchmove', 'timeupdate']) {
    window.addEventListener(type, event => {
      if (!key || !event.isTrusted) return
      if (type === 'timeupdate' && (!event.target.matches('[data-session-music]') || event.target.paused)) return
      renew()
    }, { capture: true, passive: true })
  }
  setInterval(valid, 1000)
  window.addEventListener('focus', valid)
  document.addEventListener('visibilitychange', valid)

  if (!worker || !window.crypto.subtle) {
    alert.textContent = '请使用支持加密的浏览器，通过 HTTPS 或本机预览打开。'
    button.disabled = true
    return
  }
  worker.addEventListener('message', async event => {
    if (event.source !== worker.controller) return
    if (event.data.lock && key) return lock()
    const name = event.data.name
    if (event.ports[0]) {
      const winter = name.startsWith('__winter__/')
      const path = winter ? name.slice('__winter__/'.length) : name
      const area = winter ? story : { key, index }
      const entry = valid() && area && area.index && Object.prototype.hasOwnProperty.call(area.index, path) && area.index[path]
      const port = event.ports[0]
      // Single-file requests never need to clone a CryptoKey across processes.
      if (entry && event.data.buffer && entry.parts.length === 1) {
        try {
          const bytes = await readResource(entry, area.key, winter, '页面资源')
          if (valid() && event.source === worker.controller) {
            port.postMessage({ entry, bytes }, [bytes])
            return
          }
        } catch {
          port.postMessage({ failed: true })
          return
        }
        port.postMessage(null)
        return
      }
      port.postMessage(entry ? { key: area.key, entry, winter } : null)
    }
  })

  async function read(name, signal) {
    const result = await fetch(name, { cache: 'no-store', redirect: 'error', signal })
    if (!result.ok) throw Object.assign(new Error('Resource unavailable'), { status: result.status })
    return result
  }
  function open(secret, label, data) {
    return crypto.subtle.decrypt({
      name: 'AES-GCM', iv: data.subarray(0, 12), additionalData: encode(label)
    }, secret, data.subarray(12))
  }
  async function unlock(username, password, prefix = '') {
    const { version, salt, wrapped, iterations, winter } = await (await read(prefix + 'key.json')).json()
    if (!username || version !== 2 || iterations !== 600000) throw new Error('Invalid package')
    const subtle = crypto.subtle
    const base = await subtle.importKey('raw', encode(JSON.stringify([username, password])), 'PBKDF2', false, ['deriveKey'])
    const wrapping = await subtle.deriveKey({
      name: 'PBKDF2', hash: 'SHA-256', salt: hex(salt), iterations
    }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
    let raw
    try {
      raw = await open(wrapping, 'master', hex(wrapped))
    } catch (error) {
      if (prefix || error.name !== 'OperationError') throw error
      return unlock(username, password, 'winter/')
    }
    const master = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
    new Uint8Array(raw).fill(0)
    const bytes = new Uint8Array(await (await read(prefix + 'manifest.enc')).arrayBuffer())
    const manifest = await open(master, 'manifest', bytes)
    const area = { key: master, index: JSON.parse(new TextDecoder().decode(manifest)) }
    if (prefix) return { story: area }
    if (!winter) return area
    const material = await open(master, 'winter-v1', hex(winter))
    const secret = await subtle.importKey('raw', material, 'AES-GCM', false, ['decrypt'])
    new Uint8Array(material).fill(0)
    const encrypted = new Uint8Array(await (await read('winter/manifest.enc')).arrayBuffer())
    const decoded = await open(secret, 'manifest', encrypted)
    area.story = { key: secret, index: JSON.parse(new TextDecoder().decode(decoded)) }
    return area
  }
  // Only store authenticated ciphertext. Cache failures must never block login.
  const sessionParts = new Map()
  const pendingParts = new Map()
  const vaultCache = window.isSecureContext
    ? Promise.resolve().then(() => caches.open('vault-v1:' + new URL('.', location.href).pathname)).catch(() => null)
    : Promise.resolve(null)

  async function pruneVault(area, prefix) {
    const cache = await vaultCache
    if (!area || !cache) return
    const root = new URL(prefix + 'vault/', location.href).href
    const live = new Set(Object.values(area.index).map(entry => root + entry.parts[0] + '.enc'))
    for (const request of await cache.keys()) {
      if (request.url.startsWith(root) && !live.has(request.url)) await cache.delete(request)
    }
  }

  async function waitForRetry(message) {
    clearTimeout(tipTimer)
    tip.disabled = true
    line.textContent = message
    const status = progress.querySelector('[role=status]')
    status.textContent = '进度已保留'
    const resume = document.createElement('button')
    resume.type = 'button'
    resume.className = 'resume'
    resume.textContent = '继续加载'
    progress.appendChild(resume)
    await new Promise(resolve => { resume.onclick = resolve })
    resume.remove()
    if (!valid()) return
    status.textContent = '正在解锁'
    tip.disabled = false
    changeTip()
  }

  async function prepareResources() {
    tips = index ? homeTips : snowTips
    nextTip = 0
    const jobs = []
    let total = 0
    for (const [area, winter] of [[story, true], [{ key, index }, false]]) {
      if (!area || !area.index) continue
      for (const entry of Object.values(area.index)) {
        if (entry.parts.length !== 1 || entry.type.startsWith('audio/')) continue
        jobs.push({ area, winter, entry })
        total += entry.size
      }
    }
    const remaining = new Set(jobs)
    let queue
    let done = 0
    let failure
    let displayed = 0
    function report() {
      const percent = total ? Math.floor(done * 100 / total) : 100
      if (percent === displayed) return
      displayed = percent
      showProgress(percent)
    }
    async function download() {
      while (!failure && queue.length && valid()) {
        const job = queue.pop()
        const { area, winter, entry } = job
        try {
          await readResource(entry, area.key, winter, '资源')
          remaining.delete(job)
          done += entry.size
          report()
        } catch (error) {
          failure = failure || error
        }
      }
    }
    let concurrency = matchMedia('(pointer: coarse)').matches ? 3 : 6
    let automatic = true
    while (remaining.size && valid()) {
      queue = Array.from(remaining).reverse()
      failure = null
      await Promise.all(Array.from({ length: concurrency }, download))
      if (!failure || !valid()) return
      concurrency = 2
      if (automatic && navigator.onLine !== false) {
        automatic = false
        progress.querySelector('[role=status]').textContent = '正在重试'
        await new Promise(resolve => setTimeout(resolve, 2000))
      } else {
        await waitForRetry(navigator.onLine === false ? '网络已断开，连接后可继续。' : failure.message)
      }
    }
  }

  async function enterWinter() {
    if (!valid() || !story || access.destroyWorld) throw new Error('Unavailable')
    const title = document.title
    const home = document.getElementById('app')
    const styles = [...document.querySelectorAll('link[rel=stylesheet],style')].filter(el => !el.disabled)
    const css = document.createElement('link')
    const script = document.createElement('script')
    const mount = document.createElement('div')
    mount.id = 'app'
    function restore() {
      if (access.destroyWorld) access.destroyWorld()
      access.destroyWorld = access.returnHome = null
      css.remove()
      script.remove()
      styles.forEach(el => { el.disabled = false })
      document.title = title
      if (home) document.body.replaceChildren(home)
    }
    if (home) access.returnHome = restore
    try {
      if (home) styles.forEach(el => { el.disabled = true })
      const gate = document.getElementById('gate')
      if (gate) {
        gate.style.cssText = 'position:fixed;inset:0;z-index:9999'
        document.body.appendChild(mount)
      } else document.body.replaceChildren(mount)
      css.rel = 'stylesheet'
      css.href = './__winter__/winter.css'
      script.src = './__winter__/winter.js'
      for (const element of [css, script]) {
        await new Promise((resolve, reject) => {
          element.onload = resolve
          element.onerror = reject
          document.head.appendChild(element)
        })
        if (!valid()) throw new Error('Expired')
      }
      if (!access.destroyWorld) throw new Error('Mount failed')
      if (gate) {
        const scene = document.getElementById('scene')
        if (scene && scene.decode) await scene.decode()
        gate.remove()
      }
    } catch (error) {
      if (valid()) restore()
      throw error
    }
  }
  // Bootstrap from the authenticated manifest even before Safari routes requests
  // through the worker. Only audio is split into multiple parts by the packager.
  async function startupText(name, stage) {
    const entry = index[name]
    if (!entry || entry.parts.length !== 1) throw new Error(stage + '缺少资源记录')
    return new TextDecoder().decode(await readResource(entry, key, false, stage))
  }
  async function readResource(entry, secret, winter, stage) {
    const id = entry.parts[0]
    const url = (winter ? 'winter/' : '') + 'vault/' + id + '.enc'
    // A service worker reply transfers its buffer, so concurrent readers need independent copies.
    const pending = pendingParts.get(url)
    if (pending) return (await pending).slice(0)
    const task = loadPart(entry, secret, stage, id, url)
    pendingParts.set(url, task)
    try {
      return await task
    } finally {
      pendingParts.delete(url)
    }
  }

  async function loadPart(entry, secret, stage, id, url) {
    const cache = entry.type.startsWith('audio/') ? null : await vaultCache
    for (let attempt = 0; attempt < 2; attempt++) {
      if (!valid()) throw new Error('登录已过期')
      const request = new AbortController()
      const timer = setTimeout(() => request.abort(), 30000)
      try {
        const hit = cache && !attempt && await cache.match(url).catch(() => null)
        const saved = sessionParts.get(url)
        const bytes = saved || new Uint8Array(await (hit || await read(url, request.signal)).arrayBuffer())
        const data = await open(secret, id, bytes)
        if (data.byteLength !== entry.size) throw new Error('Invalid size')
        if (!hit && !saved && !entry.type.startsWith('audio/') && valid()) {
          // Keep ciphertext in session memory when storage is unavailable or full.
          if (cache) await cache.put(url, new Response(bytes)).catch(() => sessionParts.set(url, bytes))
          else sessionParts.set(url, bytes)
        }
        return data
      } catch (error) {
        sessionParts.delete(url)
        if (cache) await cache.delete(url).catch(() => {})
        if (attempt) {
          const reason = error.status ? 'HTTP ' + error.status :
            request.signal.aborted ? '请求超时' :
              error instanceof TypeError ? '网络请求中断' : '文件校验失败'
          throw new Error(stage + '加载失败（' + reason + '），编号 ' + id.slice(0, 8))
        }
      } finally {
        clearTimeout(timer)
      }
      await new Promise(resolve => setTimeout(resolve, 500))
    }
  }

  async function start() {
    const html = await startupText('index.html', '首页文档')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const mount = doc.getElementById('app')
    const styles = [...doc.querySelectorAll('link[rel=stylesheet]')]
    const scripts = [...doc.querySelectorAll('script[src]')]
    if (!mount || !scripts.length) throw new Error('首页文档格式异常')
    // Finish every download before running any script so retry never mounts twice.
    const elements = await Promise.all([...styles, ...scripts].map(async node => {
      const css = node.tagName === 'LINK'
      const name = node.getAttribute(css ? 'href' : 'src').replace(/^\.\//, '')
      const text = await startupText(name, css ? '首页样式' : '首页脚本')
      const element = document.createElement(css ? 'style' : 'script')
      // Vue CLI emits ../../assets/ relative to assets/css/*.css.
      element.textContent = css ? text.replace(/url\((['"]?)\.\.\/\.\.\/assets\//g, 'url($1./assets/') : text
      return element
    }))
    if (!valid()) return
    document.body.replaceChildren(mount)
    for (const element of elements) document.head.appendChild(element)
  }

  async function loadHome() {
    button.disabled = true
    button.textContent = '正在加载首页…'
    alert.textContent = ''
    try {
      await start()
    } catch (error) {
      if (!valid()) return
      hideProgress()
      alert.textContent = error.message
      button.textContent = '重新加载首页'
      button.disabled = false
    }
  }
  function openHome() {
    access.enterWinter = enterWinter
    const exit = document.createElement('button')
    exit.type = 'button'
    exit.textContent = '退出登录'
    exit.onclick = () => lock()
    account.value = ''
    account.remove()
    input.remove()
    form.appendChild(exit)
    form.onsubmit = event => {
      event.preventDefault()
      if (!button.disabled && valid()) loadHome()
    }
    return loadHome()
  }

  form.onsubmit = async event => {
    event.preventDefault()
    if (button.disabled) return
    button.disabled = true
    alert.textContent = ''
    showProgress(0)
    const attempt = ++generation
    try {
      const username = account.value.trim()
      const password = input.value
      const pending = unlock(username, password)
      input.value = ''
      const secrets = await pending
      await worker.register('./sw.js', { updateViaCache: 'none' })
      await worker.ready
      if (!worker.controller) await new Promise((resolve, reject) => {
        worker.addEventListener('controllerchange', resolve, { once: true })
        setTimeout(reject, 8000)
      })
      if (generation !== attempt) return
      limit = Date.now() + 28800000
      idle = Date.now() + 1800000
      story = secrets.story
      key = secrets.key || story.key
      index = secrets.index
      pruneVault(story, 'winter/').catch(() => {})
      if (index) pruneVault(secrets, '').catch(() => {})
      await prepareResources()
      if (!valid() || generation !== attempt) return
      renew()
      window.privateAccess = access
      if (index) return openHome()
      await enterWinter()
    } catch (error) {
      if (key) {
        clear()
        const reason = navigator.onLine === false ? '网络已断开' :
          error instanceof TypeError ? '请求中断' : '请检查网络'
        document.body.textContent = '资源加载失败（' + reason + '）。'
        const retry = document.createElement('button')
        retry.textContent = '刷新并重新登录'
        retry.onclick = () => location.reload()
        document.body.appendChild(retry)
        return
      }
      hideProgress()
      alert.textContent = '用户名或密码错误、加密包损坏或浏览器无法启用解密服务。'
      button.disabled = false
      input.focus()
    }
  }
})()
