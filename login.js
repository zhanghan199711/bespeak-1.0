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
  let key, index, limit, idle
  let generation = 0

  function clear() {
    generation++
    key = index = null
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
      const entry = valid() && Object.prototype.hasOwnProperty.call(index, name) && index[name]
      event.ports[0].postMessage(entry ? { key, entry } : null)
    }
  })

  async function read(name) {
    const result = await fetch(name, { cache: 'no-store', redirect: 'error' })
    if (!result.ok) throw new Error('Resource unavailable')
    return result
  }
  async function unlock(username, password) {
    const { version, salt, wrapped, iterations } = await (await read('key.json')).json()
    if (!username || version !== 2 || iterations !== 600000) throw new Error('Invalid package')
    const subtle = crypto.subtle
    const base = await subtle.importKey('raw', encode(JSON.stringify([username, password])), 'PBKDF2', false, ['deriveKey'])
    const wrapping = await subtle.deriveKey({
      name: 'PBKDF2', hash: 'SHA-256', salt: hex(salt), iterations
    }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
    const open = (secret, label, data) => subtle.decrypt({
      name: 'AES-GCM', iv: data.subarray(0, 12), additionalData: encode(label)
    }, secret, data.subarray(12))
    const raw = await open(wrapping, 'master', hex(wrapped))
    const master = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
    new Uint8Array(raw).fill(0)
    const bytes = new Uint8Array(await (await read('manifest.enc')).arrayBuffer())
    const manifest = await open(master, 'manifest', bytes)
    return [master, JSON.parse(new TextDecoder().decode(manifest))]
  }
  async function start() {
    const html = await (await read('index.html?app')).text()
    const doc = new DOMParser().parseFromString(html, 'text/html')
    window.privateAccess = access
    const load = (tag, attr, url) => new Promise((resolve, reject) => {
      const element = document.createElement(tag)
      if (tag === 'link') element.rel = 'stylesheet'
      element.onload = resolve
      element.onerror = reject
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
      const pending = unlock(account.value.trim(), input.value)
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
      key = secrets[0]
      index = secrets[1]
      await start()
    } catch {
      if (key) {
        clear()
        document.body.textContent = '资源加载失败，请刷新页面并检查发布包。'
        return
      }
      alert.textContent = '用户名或密码错误、加密包损坏或浏览器无法启用解密服务。'
      button.disabled = false
      input.focus()
    }
  }
})()
