(() => {
  const form = document.querySelector('#gate form')
  const account = form.elements.username
  const input = form.querySelector('input[type=password]')
  const button = form.querySelector('button')
  const alert = form.querySelector('[role=alert]')
  const progress = form.querySelector('.unlock')
  const tip = progress.querySelector('.tip')
  const line = tip.querySelector('span')
  const messages = {"开场":["首次加载可能需要几分钟，请保持页面打开"],"验证中":["你来啦，陪你在这里等一会儿。","趁这会儿，想和你说几句心里话。","有些话平时说得少，今天慢慢说。"],"通用":["想了半天，还是想先问你，今天过得好吗？","有点想你了，想坐你旁边吃碗面。","我喜欢听你说那些没头没尾的小事。","今天要是有点累，就陪我坐会儿吧。","有些话当面说，我大概会有点脸红。","有句话想当面说，认识你真好。","看见好看的云，就想让你也看一眼。","想听你说一句，等我，我快到了。","要是我先到了，你就慢慢走。","我喜欢在人群里等你出现的那几秒。","见了面，先让我好好看看你。","有时想念攒了好久，见面却只会笑。","你小时候，放学最盼着回家吃什么？","有机会，带我走走你上学的那条路吧。","想看看你从小看到大的那片天。","想给你做顿饭，等你回来刚好能端上桌。","很想认识那个还没长大的你。","小时候受了委屈，你会跑去找谁？","有些日子，能按时吃上饭就很了不起了。","今晚要是没力气说话，靠着我就好。","我想学会做你累了也想吃的那道菜。","哪怕只见十分钟，我也愿意去一趟。","你安心吃，我慢慢听。","在我这儿，委屈的事不用笑着讲。","我也会想你想到有点坐不住。","偶尔我也想听你说，今天早点见吧。","有时我说都行，其实是想多陪你一会儿。","哪怕只够一起走到下一个路口。","要是还有时间，咱们绕点路吧。","最舍不得的，常常是说再见前那几步。","我想知道，最近什么事让你特别开心。","你喜欢的东西，讲细一点我也爱听。","有些地方我没听懂，还想再问问你。","我很喜欢你讲到兴头上的样子。","真想坐在台下，看你做喜欢的事。","等你如愿那天，我想第一个抱抱你。","你偶尔也可以先顾着自己。","不想去的地方，咱们就不去了。","改主意了也没关系，来得及。","如果你想早些回家，我陪你先走。","我希望你跟我说不的时候，心里很轻松。","你肯告诉我实话，我很珍惜。","早上醒来，想听见你在厨房找杯子。","想和你去早市，买两个人的早饭。","我去排队，你挑个靠窗的位置。","一笼包子，咱俩分着吃吧。","吃完要是还早，就一起晒会儿太阳。","光是想想这样的早晨，我就很期待。","有时候我也会怕，自己没把爱说清楚。","明明想说心疼你，开口却是早点睡。","想念这种事，以后我会说得坦白些。","有些笨拙的关心，想当面再说一遍。","你希望我怎么陪你，我想听听。","我想学着用你喜欢的方式去爱你。","想和你坐一次慢车，去个远一点的地方。","火车靠窗的位置留给你。","要是坐过站了，咱们就下车逛逛。","沿途的小站，也想知道它们叫什么。","我最期待的，可能是回程靠着你睡一觉。","一趟旅行结束了，还能一起回家，多好。","我也有很需要你的时候。","有些事对别人说得轻巧，见你却想哭。","今天能不能换我躲进你怀里一会儿？","不用急着替我想办法，陪我一会儿就好。","能在你面前说声害怕，我觉得很安心。","谢谢你听我讲这些不太好开口的话。","想和你逛逛超市，看看你常买哪一种。","买水果时，想把你的那份也算进去。","想在冰箱里给你爱喝的留一排。","厨房里有两个人，转个身都要让一让。","晚饭后你挑电影，我去洗葡萄。","跟你窝在家里过周末，我就很满足。","有些话，我想等你说完再开口。","要是我会错了意，你就拉我一下。","哪怕意见不同，也想和你坐在一边。","我不想让你连难过都得先想好措辞。","如果我让你失望了，我想知道是哪件事。","一句对不起之后，我还得记得改。","想陪你看一次天慢慢亮起来。","天还没亮的时候，咱们小声说话。","我带件厚外套，清早风大。","想和你赶早，去吃第一锅刚出炉的烧饼。","要是你也醒得早，一起去走走吧。","我喜欢跟你一起盼着一件小事。","最近有没有什么想做又搁下的事？","要是缺个伴，算我一个。","你想试多久，就试多久。","走到一半想歇歇，我陪你找个地方坐。","就算今天空手回来，也值得吃顿好的。","我心疼的，是你总怕自己还不够好。","我想和你拍一张很普通的照片。","想拍下我们穿着睡衣吃早饭的样子。","也想录一小段，留住你说话的声音。","我怕忘了那些连照片都没拍的日子。","每张笑脸背后的小事，我都想记得。","有些寻常的下午，后来会很想念。","我想知道，十年后的你会喜欢什么。","等我们老了，也想听你讲新认识的朋友。","你换了口味，记得告诉我一声。","我怕自己只顾着记从前的你。","人是会变的，我想一直认识你。","等头发白了，也想听你叫我的小名。","夜里睡不着的时候，可以来找我。","夜里下雨了，也想跟你说一声。","我也想听听你窗外的雨声。","要是聊着聊着困了，就安心睡吧。","没讲完的，明天我还想听。","很想有一天，说完晚安就能抱到你。","我对以后的想象，常从一声开门响开始。","进门喊一声你的名字，听你应一声就好。","门口的两双鞋，踢得乱一点也行。","阳台上想放两把坐得舒服的椅子。","等风凉下来，咱们就出去坐坐。","我盼着有一天，送你到家我也到了。","还有好多小事，想留着见面讲。","想给我们说过的“改天”，定个日子。","想空出一整天，陪你做件你盼了很久的事。","我想认真听听，你希望以后怎么过。","写下这些话，也想在日子里一件件做到。","我爱你。这句想留着当面再说一次。"],"地球和火星":["做这个小世界时，我常想你会先点哪里。","这里的每张照片，我都重新看了一遍。","想听你讲讲，同一天你记住了什么。","有些照片舍不得裁，连街角的小店都想留。","翻到喜欢的那一页，就多停一会儿吧。","下次拍照，记得把我们俩都拍进去。","想跟你一起，把相册里空着的日子补上。","小家里那盏灯，是想着你会回来才点的。","要是能住进画里，你想把沙发挪到哪儿？","想和你坐在小家的窗边，听一整场雨。","给你留了一个小家，也给你留了整颗火星。","你喜欢的音乐，我也想好好听一遍。","想知道哪一首歌，陪你走过最难的日子。","你听过好多遍的歌，我也想从头听听。","有一句歌词你要是喜欢，放给我听吧。","真想陪你去现场，听你跟着唱完整首歌。","散场的路上，想听你讲最舍不得的那一刻。","从火星回来，地球上的小家还亮着灯。","以后再打开这里，我们又会多几页故事呢？","等我们老了，还想和你一起翻这些照片。"],"圣诞节":["今年想亲手给你做一场雪。","不知道你那里冷不冷，很想摸摸你的手。","如果今晚下雪，想跟你一起走回去。","你走慢一点，我帮你把围巾理好。","想和你踩一踩刚下过的、还没人走过的雪。","圣诞树上的第一盏灯，想留给你点亮。","想每年和你挑一件挂在树上的小东西。","以后装饰圣诞树，够我们聊起好多年。","要是手冷，热可可先捧一会儿再喝。","想坐在暖气旁，听你说说这一年。","这一年，哪一天你最想有人抱抱你？","平安夜，最盼你惦记的人都平平安安。","圣诞愿望里，记得给自己留一个。","礼物可以慢慢拆，今晚也可以慢慢过。","给你写信时，光是开头就想了好久。","有些话隔着一张信纸，反倒敢说了。","这封信，想留给你一个人安静的时候读。","烟花散了，咱们再在雪地里站一会儿吧。","明年这时候，好想当面跟你说圣诞快乐。","愿你记得这个冬天，有人用心惦记你。"],"普通账号完成":["灯亮了，欢迎回家。"],"圣诞账号完成":["雪落下来了，我们一起去看吧。"]}
  const loveNotes = messages.通用
  function mixTips(sceneTips) {
    if (!sceneTips.length) return loveNotes
    const result = []
    const stride = Math.ceil(loveNotes.length / sceneTips.length)
    sceneTips.forEach((tip, i) => {
      result.push(tip, ...loveNotes.slice(i * stride, (i + 1) * stride))
    })
    return result
  }
  const homeTips = mixTips(messages.地球和火星)
  const snowTips = mixTips(messages.圣诞节)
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
      tips = messages.验证中
      nextTip = 0
      line.textContent = messages.开场[0]
      tipTimer = setTimeout(changeTip, 5500)
    }
    if (percent === 100) {
      clearTimeout(tipTimer)
      tip.disabled = true
      line.textContent = index ? messages.普通账号完成[0] : messages.圣诞账号完成[0]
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
  let key, index, limit, idle, story, journey
  let generation = 0

  function clear() {
    clearTimeout(tipTimer)
    generation++
    sessionParts.clear()
    if (access.destroyWorld) access.destroyWorld()
    access.destroyWorld = null
    key = index = story = journey = null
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
  const access = { valid, renew, filmDownload, get newyear() { return Boolean(journey && !index) }, logout: () => lock(true) }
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
      const winter = name.startsWith('__train__/') ? 'train' : name.startsWith('__winter__/')
      const path = winter === 'train' ? name.slice('__train__/'.length) : winter ? name.slice('__winter__/'.length) : name
      const area = winter === 'train' ? journey : winter ? story : { key, index }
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
  async function unlock(username, password, prefix = '', guest = false) {
    const meta = await (await read(prefix + 'key.json')).json()
    const { version, iterations, winter, train } = meta
    const { salt, wrapped } = guest ? meta.guest : meta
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
      if (error.name !== 'OperationError') throw error
      if (prefix === 'winter/') return unlock(username, password, 'train/')
      if (prefix === 'train/' && !guest && meta.guest) return unlock(username, password, prefix, true)
      if (prefix) throw error
      return unlock(username, password, 'winter/')
    }
    const master = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt'])
    new Uint8Array(raw).fill(0)
    const bytes = new Uint8Array(await (await read(prefix + 'manifest.enc')).arrayBuffer())
    const manifest = await open(master, 'manifest', bytes)
    const area = { key: master, index: JSON.parse(new TextDecoder().decode(manifest)) }
    if (prefix === 'train/') return { journey: area, guest }
    if (prefix) return { story: area }
    if (train) {
      const rawTrain = await open(master, 'train-v1', hex(train))
      const trainSecret = await subtle.importKey('raw', rawTrain, 'AES-GCM', false, ['decrypt'])
      new Uint8Array(rawTrain).fill(0)
      const file = await (await read('train/manifest.enc')).arrayBuffer()
      const data = await open(trainSecret, 'manifest', new Uint8Array(file))
      area.journey = { key: trainSecret, index: JSON.parse(new TextDecoder().decode(data)) }
    }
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
  const vaultName = 'vault-v1:' + new URL('.', location.href).pathname
  const vaultCache = window.isSecureContext
    ? Promise.resolve().then(() => caches.open(vaultName)).catch(() => null)
    : Promise.resolve(null)

  async function pruneVault(area, prefix) {
    const cache = await vaultCache
    if (!area || !cache) return
    const root = new URL(prefix + 'vault/', location.href).href
    const live = new Set()
    for (const entry of Object.values(area.index)) {
      for (const id of entry.parts) live.add(root + id + '.enc')
    }
    for (const request of await cache.keys()) {
      if (request.url.startsWith(root) && !live.has(request.url)) await cache.delete(request)
    }
  }

  async function waitForAction(message, enter = false) {
    clearTimeout(tipTimer)
    tip.disabled = true
    line.textContent = message
    const status = progress.querySelector('[role=status]')
    status.textContent = enter ? '首页已就绪' : '进度已保留'
    const resume = document.createElement('button')
    resume.type = 'button'
    resume.className = 'resume'
    resume.textContent = enter ? '进入新年主页' : '继续加载'
    progress.appendChild(resume)
    await new Promise(resolve => { resume.onclick = resolve })
    resume.remove()
    if (!valid() || enter) return
    status.textContent = '正在解锁'
    tip.disabled = false
    changeTip()
  }

  async function prepareResources(train = false, onProgress) {
    tips = train ? loveNotes : index ? homeTips : snowTips
    if (train && !onProgress) progress.querySelector('[role=status]').textContent = '正在加载新年首页'
    nextTip = 0
    const jobs = []
    let total = 0
    const areas = train ? [[journey, 'train']] : [[story, true], [{ key, index }, false]]
    const artwork = ['hero', 'portrait', 'title', 'boulevard', 'alley', 'autumn', 'summer', 'spring', 'festive']
    for (const [area, winter] of areas) {
      if (!area || !area.index) continue
      const entries = train ? artwork.map(name => area.index[name + '.webp']) : Object.values(area.index)
      for (const entry of entries) {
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
      if (onProgress) onProgress(percent)
      else showProgress(percent)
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
      if (onProgress && (!automatic || navigator.onLine === false)) throw failure
      concurrency = 2
      if (automatic && navigator.onLine !== false) {
        automatic = false
        if (!onProgress) progress.querySelector('[role=status]').textContent = '正在重试'
        await new Promise(resolve => setTimeout(resolve, 2000))
      } else {
        await waitForAction(navigator.onLine === false ? '网络已断开，连接后可继续。' : failure.message)
      }
    }
  }

  async function enterWinter(train = false) {
    if (!valid() || !(train ? journey : story) || access.destroyWorld) throw new Error('Unavailable')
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
      css.href = train ? './__train__/newyear.css' : './__winter__/winter.css'
      script.src = train ? './__train__/newyear.js' : './__winter__/winter.js'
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
  // through the worker. Audio and video can span multiple encrypted parts.
  async function startupText(name, stage) {
    const entry = index[name]
    if (!entry || entry.parts.length !== 1) throw new Error(stage + '缺少资源记录')
    return new TextDecoder().decode(await readResource(entry, key, false, stage))
  }
  async function readResource(entry, secret, winter, stage) {
    const id = entry.parts[0]
    const url = (winter === 'train' ? 'train/' : winter ? 'winter/' : '') + 'vault/' + id + '.enc'
    // A service worker reply transfers its buffer, so concurrent readers need independent copies.
    const pending = pendingParts.get(url)
    if (pending) return (await pending).slice(0)
    const task = loadPart(entry, secret, stage, id, url, winter === 'train' || !entry.type.startsWith('audio/'))
    pendingParts.set(url, task)
    try {
      return await task
    } finally {
      pendingParts.delete(url)
    }
  }

  // Shared by the page and service worker. Keep partial ciphertext in memory across retries.
function filmTransfer({ url, size, signal, report }) {
  const idleMs = 30000
  // encrypt-assets.js writes a 12-byte IV and a 16-byte tag around each part.
  const ivBytes = 12
  const bytes = new Uint8Array(size + ivBytes + 16)
  let received = 0
  return async function transfer() {
    // Never resume a complete part that failed authentication.
    if (received === bytes.length) received = 0
    const request = new AbortController()
    const cancel = () => request.abort()
    let timer
    function progress() {
      clearTimeout(timer)
      timer = setTimeout(cancel, idleMs)
      if (report) report(Math.max(0, Math.min(size, received - ivBytes)))
    }
    function append(chunk) {
      if (received + chunk.length > bytes.length) {
        received = 0
        throw new Error('分片长度不符')
      }
      bytes.set(chunk, received)
      received += chunk.length
      progress()
    }
    if (signal) signal.addEventListener('abort', cancel)
    try {
      progress()
      const headers = received ? { Range: 'bytes=' + received + '-' } : {}
      const response = await fetch(url, { headers, redirect: 'error', cache: 'no-store', signal: request.signal })
      if (response.status === 200) {
        // A server may ignore Range and return the whole part.
        received = 0
      } else if (response.status === 206) {
        const expected = 'bytes ' + received + '-' + (bytes.length - 1) + '/' + bytes.length
        if (response.headers.get('Content-Range') !== expected) {
          received = 0
          throw new Error('续传位置不符')
        }
      } else {
        if (response.status === 416) received = 0
        throw new Error('HTTP ' + response.status)
      }
      if (response.body && response.body.getReader) {
        const reader = response.body.getReader()
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          append(value)
        }
      } else {
        append(new Uint8Array(await response.arrayBuffer()))
      }
      if (received !== bytes.length) throw new TypeError('Incomplete film part')
      return bytes
    } catch (error) {
      const timedOut = request.signal.aborted
      cancel()
      if (timedOut) throw new Error('长时间未收到数据')
      if (error instanceof TypeError) throw new Error('网络请求中断')
      throw error
    } finally {
      clearTimeout(timer)
      if (signal) signal.removeEventListener('abort', cancel)
    }
  }
}

async function loadFilmPart(options) {
  const { url, size, part, cache, decrypt, signal, valid, saving } = options
  const storageError = () => Object.assign(new Error('无法保存影片'), { storage: true })
  function check() {
    if (signal && signal.aborted) throw new Error('取消缓存')
    if (valid && !valid()) throw new Error('登录已过期')
  }
  async function verify(bytes) {
    const data = await decrypt(bytes)
    if (data.byteLength !== size) throw new Error('Invalid film part')
    return data
  }
  check()
  if (saving && !cache) throw storageError()
  const hit = cache && await cache.match(url).catch(() => null)
  if (hit) {
    try {
      const data = await verify(new Uint8Array(await hit.arrayBuffer()))
      check()
      return { data, cached: true }
    } catch {
      check()
      await cache.delete(url).catch(() => {})
    }
  }

  const transfer = filmTransfer(options)
  const attempts = 3
  for (let attempt = 1; attempt <= attempts; attempt++) {
    check()
    let bytes, data
    try {
      bytes = await transfer()
      check()
      data = await verify(bytes)
    } catch (error) {
      check()
      if (attempt === attempts || navigator.onLine === false) {
        const reason = bytes ? '文件校验失败' : error.message
        throw new Error('影片第 ' + (part + 1) + ' 片加载失败（' + reason + '）')
      }
      await new Promise(resolve => setTimeout(resolve, 500 * attempt))
      continue
    }
    check()
    const cached = !!cache && await cache.put(url, new Response(bytes)).then(() => true, () => false)
    if (saving && !cached) throw storageError()
    return { data, cached }
  }
}


  // Use the unlocked manifest directly. Playback reads the same ciphertext via sw.js.
  function filmDownload() {
    const area = journey
    const entry = valid() && area && area.index['our-2026.mp4']
    if (!entry || entry.parts.length !== Math.ceil(entry.size / entry.step)) throw new Error('影片清单不可用')
    const { size, step } = entry
    async function readFilmPart(part, signal, saving, report) {
      if (!Number.isInteger(part) || part < 0 || part >= entry.parts.length) throw new Error('影片分片无效')
      const id = entry.parts[part]
      const length = Math.min(step, size - part * step)
      const { data } = await loadFilmPart({
        url: 'train/vault/' + id + '.enc', size: length, part, signal, valid, saving, report,
        cache: await vaultCache, decrypt: bytes => open(area.key, id, bytes)
      })
      if (!saving) return data
    }
    return {
      size, step,
      save: (part, signal, report) => readFilmPart(part, signal, true, report),
      async missingParts() {
        // The browser may evict earlier writes during a large download.
        const cache = await caches.open(vaultName)
        const urls = new Set((await cache.keys()).map(request => request.url))
        const root = new URL('train/vault/', location.href).href
        const missing = []
        entry.parts.forEach((id, part) => {
          if (!urls.has(root + id + '.enc')) missing.push(part)
        })
        return missing
      },
      async previewBlob(signal, report) {
        if (!access.newyearPreview) throw new Error('未开启预览')
        // Keep individual buffers short-lived. Only ciphertext is written to Cache Storage.
        const chunks = []
        for (let part = 0; part < entry.parts.length; part++) {
          const start = part * step
          const progress = loaded => report(Math.min(99.9, Math.floor((start + loaded) * 1000 / size) / 10))
          chunks.push(new Blob([await readFilmPart(part, signal, false, progress)]))
          progress(step)
        }
        if (!valid() || signal.aborted) throw new Error('取消预览')
        report(100)
        return new Blob(chunks, { type: entry.type })
      }
    }
  }

  async function loadPart(entry, secret, stage, id, url, cacheable) {
    const cache = cacheable ? await vaultCache : null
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
        if (!hit && !saved && cacheable && valid()) {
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
    tips = homeTips
    nextTip = 0
    showProgress(0)
    const html = await startupText('index.html', '首页文档')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const mount = doc.getElementById('app')
    const styles = [...doc.querySelectorAll('link[rel=stylesheet]')]
    const scripts = [...doc.querySelectorAll('script[src]')]
    if (!mount || !scripts.length) throw new Error('首页文档格式异常')
    const paths = [...styles, ...scripts].map(node => node.getAttribute('href') || node.getAttribute('src'))
      .map(path => path.replace(/^\.\//, ''))
    let ready = index['index.html'].size
    const total = paths.reduce((sum, path) => sum + (index[path] ? index[path].size : 0), ready)
    const attempt = ++startupAttempt
    // Finish every download before running any script so retry never mounts twice.
    const elements = await Promise.all([...styles, ...scripts].map(async node => {
      const css = node.tagName === 'LINK'
      const name = node.getAttribute(css ? 'href' : 'src').replace(/^\.\//, '')
      const text = await startupText(name, css ? '首页样式' : '首页脚本')
      if (attempt !== startupAttempt || !valid()) throw new Error('Expired')
      ready += index[name].size
      showProgress(Math.floor(ready * 100 / total))
      const element = document.createElement(css ? 'style' : 'script')
      // Vue CLI emits ../../assets/ relative to assets/css/*.css.
      element.textContent = css ? text.replace(/url\((['"]?)\.\.\/\.\.\/assets\//g, 'url($1./assets/') : text
      return element
    }))
    if (!valid()) return
    document.body.replaceChildren(mount)
    for (const element of elements) document.head.appendChild(element)
  }

  let startupAttempt = 0
  async function loadHome() {
    button.disabled = true
    button.textContent = '正在加载首页…'
    alert.textContent = ''
    try {
      await start()
    } catch (error) {
      if (!valid()) return
      startupAttempt++
      hideProgress()
      alert.textContent = error.message
      button.textContent = '重新加载首页'
      button.disabled = false
    }
  }
  function openHome() {
    if (access.newyearPreview) access.prepareNewyear = onProgress => prepareResources(true, onProgress)
    access.enterWinter = async train => {
      if (train) return enterWinter(true)
      if (!valid() || !story) throw new Error('Unavailable')
      for (const entry of Object.values(story.index)) {
        if (!valid()) throw new Error('Expired')
        if (entry.parts.length === 1 && !entry.type.startsWith('audio/')) {
          await readResource(entry, story.key, true, '圣诞资源')
        }
      }
      return enterWinter()
    }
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
      journey = secrets.journey
      key = secrets.key || (journey || story).key
      pruneVault(journey, 'train/').catch(() => {})
      index = secrets.index
      access.newyearPreview = Boolean(index && journey && username === 'mfz')
      pruneVault(story, 'winter/').catch(() => {})
      if (index) pruneVault(secrets, '').catch(() => {})
      if (secrets.guest && journey) {
        await prepareResources(true)
        if (!valid() || generation !== attempt) return
        await waitForAction('图片已备好，进入主页后可以提前缓存影片。', true)
      }
      if (!index && story) await prepareResources()
      if (!valid() || generation !== attempt) return
      renew()
      window.privateAccess = access
      if (index) return openHome()
      await enterWinter(Boolean(journey))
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
