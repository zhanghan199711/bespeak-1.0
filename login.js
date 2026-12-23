(() => {
  const form = document.querySelector('#gate form')
  const account = form.elements.username
  const input = form.querySelector('input[type=password]')
  const button = form.querySelector('button')
  const alert = form.querySelector('[role=alert]')
  const worker = navigator.serviceWorker
  const encode = value => new TextEncoder().encode(value)
  const hex = value => Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16))
  const channel = window.BroadcastChannel && new BroadcastChannel('private:' + location.pathname.replace(/index\.html$/, ''))
  let key, index, limit, idle, story
  let generation = 0
  let startupStage

  function clear() {
    generation++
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
  worker.addEventListener('message', event => {
    if (event.source !== worker.controller) return
    if (event.data.lock && key) return lock()
    const name = event.data.name
    if (event.ports[0]) {
      const winter = name.startsWith('__winter__/')
      const path = winter ? name.slice('__winter__/'.length) : name
      const area = winter ? story : { key, index }
      const entry = valid() && area && area.index && Object.prototype.hasOwnProperty.call(area.index, path) && area.index[path]
      event.ports[0].postMessage(entry ? { key: area.key, entry, winter } : null)
    }
  })

  async function read(name) {
    const result = await fetch(name, { cache: 'no-store', redirect: 'error' })
    if (!result.ok) throw new Error('Resource unavailable')
    return result
  }
  async function unlock(username, password, prefix = '') {
    const { version, salt, wrapped, iterations, winter } = await (await read(prefix + 'key.json')).json()
    if (!username || version !== 2 || iterations !== 600000) throw new Error('Invalid package')
    const subtle = crypto.subtle
    const base = await subtle.importKey('raw', encode(JSON.stringify([username, password])), 'PBKDF2', false, ['deriveKey'])
    const wrapping = await subtle.deriveKey({
      name: 'PBKDF2', hash: 'SHA-256', salt: hex(salt), iterations
    }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
    const open = (secret, label, data) => subtle.decrypt({
      name: 'AES-GCM', iv: data.subarray(0, 12), additionalData: encode(label)
    }, secret, data.subarray(12))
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
      styles.forEach(el => { el.disabled = true })
      document.body.replaceChildren(mount)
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
    } catch (error) {
      if (valid()) restore()
      throw error
    }
  }
  async function start() {
    startupStage = '首页文档'
    const html = await (await read('index.html?app')).text()
    const doc = new DOMParser().parseFromString(html, 'text/html')
    if (!doc.getElementById('app')) throw new Error('Invalid application document')
    window.privateAccess = access
    const load = (tag, attr, url) => new Promise((resolve, reject) => {
      const element = document.createElement(tag)
      if (tag === 'link') element.rel = 'stylesheet'
      element.onload = resolve
      element.onerror = () => {
        startupStage = tag === 'link' ? '首页样式' : '首页脚本'
        reject(new Error('Resource unavailable'))
      }
      element[attr] = url
      document.head.appendChild(element)
    })
    await Promise.all([...doc.querySelectorAll('link[rel=stylesheet]')].map(link =>
      load('link', 'href', link.getAttribute('href'))))
    document.body.replaceChildren(doc.getElementById('app'))
    for (const script of doc.querySelectorAll('script[src]')) {
      await load('script', 'src', script.getAttribute('src'))
    }
  }
  form.onsubmit = async event => {
    event.preventDefault()
    if (button.disabled) return
    button.disabled = true
    alert.textContent = '正在解锁…'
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
      window.privateAccess = access
      if (index) {
        access.enterWinter = enterWinter
        await start()
      } else {
        startupStage = '圣诞页面'
        await enterWinter()
      }
    } catch (error) {
      if (key) {
        clear()
        const reason = navigator.onLine === false ? '网络已断开' :
          error instanceof TypeError ? '请求中断' : '请检查网络'
        document.body.textContent = startupStage + '加载失败（' + reason + '）。'
        const retry = document.createElement('button')
        retry.textContent = '刷新并重新登录'
        retry.onclick = () => location.reload()
        document.body.appendChild(retry)
        return
      }
      alert.textContent = '用户名或密码错误、加密包损坏或浏览器无法启用解密服务。'
      button.disabled = false
      input.focus()
    }
  }
})()
