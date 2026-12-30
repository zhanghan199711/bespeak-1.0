const root = self.registration.scope
const publicFiles = new Set(['', 'index.html', 'login.css', 'login.js', 'sw.js', 'key.json', 'manifest.enc'])
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

// No persistent worker session. Only the requesting document can grant access.
async function requestKey(clientId, name, buffer = false) {
  if (!clientId) return null
  const client = await self.clients.get(clientId)
  if (!client) return null
  return new Promise(resolve => {
    const { port1, port2 } = new MessageChannel()
    function finish(value) {
      clearTimeout(timer)
      port1.close()
      resolve(value)
    }
    const timer = setTimeout(() => finish(null), buffer ? 65000 : 10000)
    port1.onmessage = event => finish(event.data)
    client.postMessage({ name, buffer }, [port2])
  })
}

function partUrl(id, winter) {
  return root + (winter === 'train' ? 'train/' : winter ? 'winter/' : '') + 'vault/' + id + '.enc'
}

async function decryptPart(key, id, bytes) {
  return new Uint8Array(await crypto.subtle.decrypt({
    name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: new TextEncoder().encode(id)
  }, key, bytes.subarray(12)))
}

async function readPart(key, id, winter, retry) {
  const response = await fetch(partUrl(id, winter), { redirect: 'error', cache: retry ? 'reload' : 'default' })
  if (!response.ok) throw new Error('Missing part')
  return decryptPart(key, id, new Uint8Array(await response.arrayBuffer()))
}

// Only ciphertext goes to Cache Storage. Share in-flight work within one authorized page.
const pendingFilm = new Map()
const filmCache = Promise.resolve().then(() => caches.open('vault-v1:' + new URL(root).pathname)).catch(() => null)

async function filmPart(clientId, grant, part, warming = false) {
  const id = grant.entry.parts[part]
  const token = clientId + ':' + id
  const cache = await filmCache
  if (warming && !cache) return { cached: false }
  if (pendingFilm.has(token)) return pendingFilm.get(token)
  const task = loadFilmPart(grant, part, cache)
  pendingFilm.set(token, task)
  try {
    return await task
  } finally {
    pendingFilm.delete(token)
  }
}

async function loadFilmPart({ key, entry, winter }, part, cache) {
  const id = entry.parts[part]
  const url = partUrl(id, winter)
  const size = Math.min(entry.step, entry.size - part * entry.step)
  async function verify(bytes) {
    const data = await decryptPart(key, id, bytes)
    if (data.byteLength !== size) throw new Error('Invalid film part')
    return data
  }
  const hit = cache && await cache.match(url).catch(() => null)
  if (hit) {
    try {
      return { data: await verify(new Uint8Array(await hit.arrayBuffer())), cached: true }
    } catch {
      await cache.delete(url).catch(() => {})
    }
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const request = new AbortController()
    const timer = setTimeout(() => request.abort(), 25000)
    try {
      const response = await fetch(url, { redirect: 'error', cache: 'no-store', signal: request.signal })
      if (!response.ok) throw new Error('Missing film part')
      const bytes = new Uint8Array(await response.arrayBuffer())
      const data = await verify(bytes)
      // A quota failure must not prevent the stream from consuming this part.
      const cached = !!cache && await cache.put(url, new Response(bytes)).then(() => true, () => false)
      return { data, cached }
    } catch (error) {
      if (attempt) throw error
      await new Promise(resolve => setTimeout(resolve, 500))
    } finally {
      clearTimeout(timer)
    }
  }
}

function bounds(range, size) {
  if (!range) return [0, size - 1]
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || !size) return null
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  return start <= end ? [start, end] : null
}

async function serve(event, name) {
  const grant = await requestKey(event.clientId, name, event.request.method !== 'HEAD')
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
  if (!grant) return new Response(null, { status: 403, headers })
  if (grant.failed) return new Response(null, { status: 502, headers })
  const { key, entry: { size, type, parts, step } } = grant
  const film = grant.winter === 'train' && type === 'video/mp4' && parts.length > 1
  if (film && event.request.method === 'HEAD') headers['X-Film-Step'] = String(step)
  if (film && event.request.headers.has('X-Cache-Part')) {
    const part = Number(event.request.headers.get('X-Cache-Part'))
    if (!Number.isInteger(part) || part < 0 || part >= parts.length) return new Response(null, { status: 400 })
    try {
      const { cached } = await filmPart(event.clientId, grant, part, true)
      return new Response(null, { status: cached ? 204 : 507, headers })
    } catch {
      return new Response(null, { status: 502, headers })
    }
  }
  const range = event.request.headers.get('Range')
  const segment = bounds(range, size)
  if (!segment) {
    headers['Content-Range'] = 'bytes */' + size
    return new Response(null, { status: 416, headers })
  }
  const [start, end] = segment
  headers['Content-Type'] = type
  headers['Content-Length'] = String(end - start + 1)
  headers['Accept-Ranges'] = 'bytes'
  if (range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size
  if (grant.bytes) {
    const data = new Uint8Array(grant.bytes, start, end - start + 1)
    return new Response(data, { status: range ? 206 : 200, headers })
  }
  let part = Math.floor(start / step)
  const body = event.request.method === 'HEAD' ? null : new ReadableStream({
    async pull(controller) {
      if (part > Math.floor(start / step)) {
        const current = await requestKey(event.clientId, name)
        if (!current || current.entry.parts[part] !== parts[part]) return controller.error(new Error('Session ended'))
      }
      const offset = part * step
      const id = parts[part++]
      let bytes
      try {
        bytes = film
          ? (await filmPart(event.clientId, grant, part - 1)).data
          : await readPart(key, id, grant.winter, false)
      } catch (error) {
        if (name !== 'index.html' && !/\.(css|js)$/.test(name)) throw error
        await new Promise(resolve => setTimeout(resolve, 500))
        const current = await requestKey(event.clientId, name)
        if (!current || current.entry.parts[part - 1] !== id) throw error
        bytes = await readPart(current.key, id, current.winter, true)
      }
      controller.enqueue(bytes.subarray(Math.max(0, start - offset), end + 1 - offset))
      if (part * step > end) controller.close()
    }
  })
  return new Response(body, { status: range ? 206 : 200, headers })
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (!url.href.startsWith(root)) return
  const name = decodeURIComponent(url.pathname.slice(new URL(root).pathname.length))
  if (name === 'index.html' && url.search === '?app' && event.request.mode !== 'navigate') {
    event.respondWith(serve(event, name))
  } else if (!publicFiles.has(name) && !['train/key.json', 'train/manifest.enc', 'winter/key.json', 'winter/manifest.enc'].includes(name) &&
    !name.startsWith('train/vault/') && !name.startsWith('vault/') && !name.startsWith('winter/vault/')) {
    event.respondWith(event.request.mode === 'navigate'
      ? new Response(null, { status: 403 }) : serve(event, name))
  }
})
