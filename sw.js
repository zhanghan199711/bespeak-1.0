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

async function readPart(key, id, winter, retry) {
  const url = root + (winter ? 'winter/' : '') + 'vault/' + id + '.enc'
  const response = await fetch(url, { redirect: 'error', cache: retry ? 'reload' : 'default' })
  if (!response.ok) throw new Error('Missing part')
  const bytes = new Uint8Array(await response.arrayBuffer())
  return new Uint8Array(await crypto.subtle.decrypt({
    name: 'AES-GCM', iv: bytes.subarray(0, 12), additionalData: new TextEncoder().encode(id)
  }, key, bytes.subarray(12)))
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
        bytes = await readPart(key, id, grant.winter, false)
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
  } else if (!publicFiles.has(name) && !['winter/key.json', 'winter/manifest.enc'].includes(name) &&
    !name.startsWith('vault/') && !name.startsWith('winter/vault/')) {
    event.respondWith(event.request.mode === 'navigate'
      ? new Response(null, { status: 403 }) : serve(event, name))
  }
})
