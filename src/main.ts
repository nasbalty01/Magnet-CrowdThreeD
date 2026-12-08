import './style.css'
import './v030.css'
import './art-review.css'
import './production-review.css'
import { Garden } from './scene.ts'
import { colors, districtOf, levels, names } from './levels.ts'
import { formationPoint } from './formations.ts'
import { isLocked, move, outcome, rack, size, solve, start, witness } from './rules.ts'
import type { State } from './rules.ts'
import { allCosmetics, collectionMilestones, equippedFor, fresh, isCosmeticUnlocked, readSave, SAVE_KEY } from './save.ts'
import type { CosmeticCategory, CosmeticItem, Save, Settings } from './save.ts'
import { gameplay, initPlatform, loadingDone, storage } from './platform.ts'
import { Sound } from './audio.ts'
import { CoinFlight } from './reward.ts'
import { buddy, icon, iconAtlas, magnet, mapArt, shell } from './ui.ts'

const online = await initPlatform()
let saved: Save
let saveStatus = ''
try {
  const loaded = readSave(storage().getItem(SAVE_KEY), levels.length)
  saved = loaded.data
  if (loaded.recovered) saveStatus = 'The saved data could not be read. A fresh garden is ready.'
} catch {
  saved = fresh()
  saveStatus = 'Storage is unavailable. This session can still be played.'
}
const app = document.querySelector<HTMLElement>('#app')!
const artStudy = new URLSearchParams(location.search).get('art-study')
const splash = app.querySelector<HTMLElement>('.boot')!
app.innerHTML = shell
app.append(splash)
app.dataset.booting = 'true'
const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const sheet = get<HTMLDialogElement>('sheet')
const wallet = get('coins').parentElement!
const walletHome = wallet.parentElement!
const coinFlight = new CoinFlight()
const media = matchMedia('(prefers-reduced-motion: reduce)')
let level = levels[(saved.puzzle?.level ?? saved.current) - 1]
let state = start(level)
let moves: number[] = []
const history: State[] = []
let dailyKey = ''
let pendingPurchase = ''
let shopTab: CosmeticCategory = 'effect'
let previewId = ''
let galleryLevelId = 0
const districts = [
  { name: 'Color Garden', start: 1, end: 7 },
  { name: 'Tidepool', start: 8, end: 14 },
  { name: 'Cloud Orchard', start: 15, end: 20 },
]
let busy = false
let acceptingAt = Infinity
let queuedMagnet: number | undefined
let inputTimer = 0
let displayedSlots: State['slots'] | undefined
let visibleCollected: number | undefined
let chain = 0
let visibleChain = 0
let hint: number | undefined
let keyCue: number | undefined
let keyCueTimer = 0
let reward = 0
let timer = 0
let toastTimer = 0
let lost = false
let errorText = ''
let route = ''
let settingsBack = 'pause'
let lastSound = saved.settings.master || .75
let garden: Garden | undefined
const sound = new Sound(() => saved.settings)

function readyForInput() {
  if (app.dataset.booting !== 'true') return
  delete app.dataset.booting
  splash.remove()
  performance.mark('magnet-controls-ready')
  loadingDone()
  updateLifecycle()
  if (!artStudy) {
    if (outcome(level, state) === 'stuck') showOutcome()
    if (!online) notify('Platform services are unavailable. Reload to reconnect.')
    else if (saveStatus || errorText) notify(errorText || saveStatus)
  }
}

try {
  garden = new Garden(get('garden'), interrupted => {
    lost = interrupted
    get('garden').hidden = interrupted
    renderFallback()
    notify(interrupted ? '3D is reconnecting. The puzzle is available below.' : '3D garden restored.')
    if (interrupted) readyForInput()
  }, readyForInput)
} catch {
  lost = true
  get('garden').hidden = true
}

function notify(message: string) {
  const toast = get('toast')
  toast.textContent = message
  toast.hidden = false
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.hidden = true }, 4500)
}

function persist() {
  if (!dailyKey) saved.puzzle = outcome(level, state) === 'win' ? undefined : { level: level.id, moves: [...moves] }
  try {
    storage().setItem(SAVE_KEY, JSON.stringify(saved))
    saveStatus = 'Progress saved.'
  } catch {
    if (!saveStatus.startsWith('Storage')) notify('Progress could not be saved. Keep this tab open to continue.')
    saveStatus = 'Storage is unavailable. Progress is kept for this session.'
  }
}

function renderFallback() {
  app.classList.toggle('webgl-fallback', lost)
  const fallback = get('fallback')
  fallback.hidden = !lost
  if (!lost) return
  fallback.innerHTML = '<p>Front figures are outlined.</p><div class="fallback-lanes">' + level.lanes.map((lane, i) => '<div>' + lane.slice(state.heads[i]).map((color, index) => '<span class="' + (index === 0 ? 'exposed' : '') + '" style="--paint:' + colors[color].hex + '" title="' + colors[color].name + '">' + colors[color].symbol + '</span>').join('') + '</div>').join('') + '</div>'
}

function applySettings() {
  const settings = saved.settings
  const reduced = settings.motion || media.matches
  app.classList.toggle('reduced', reduced)
  app.classList.toggle('symbol-optional', !settings.symbols)
  if (garden) {
    garden.reduced = reduced
    garden.symbols = settings.symbols
    garden.setQuality(settings.quality)
    const fxId = equippedFor(saved, 'effect')
    garden.setCosmetics(
      equippedFor(saved, 'character'),
      equippedFor(saved, 'magnet'),
      fxId,
      allCosmetics.find(item => item.id === fxId)?.color,
    )
  }
  const audio = get('sound')
  audio.innerHTML = icon(settings.master ? 'sound' : 'mute')
  audio.setAttribute('aria-label', settings.master ? 'Mute sound' : 'Unmute sound')
  sound.volumes()
}

function updateLifecycle() {
  const foreground = !document.hidden && document.hasFocus()
  gameplay(foreground && app.dataset.booting !== 'true' && !sheet.open && outcome(level, state) === 'playing')
  if (foreground) {
    garden?.resume()
    sound.resume()
  }
  else {
    garden?.stop()
    sound.sleep()
  }
}

function renderCollection() {
  const collected = visibleCollected ?? state.collected
  const total = size(level)
  get('count').innerHTML = collected + '<small> / ' + total + '</small>'
  const progress = get('progress')
  progress.setAttribute('aria-valuemax', String(total))
  progress.setAttribute('aria-valuenow', String(collected))
  ;(progress.firstElementChild as HTMLElement).style.width = 100 * collected / total + '%'
}

function renderChain() {
  const cue = get('chain')
  cue.textContent = visibleChain > 1 ? visibleChain + ' magnets chained!' : ''
  cue.classList.toggle('visible',visibleChain > 1)
}

function render() {
  const focus = document.activeElement instanceof HTMLButtonElement ? document.activeElement.dataset.magnet : undefined
  get('level-name').textContent = names[level.id - 1]
  get('level-index').textContent = dailyKey ? 'Daily Challenge' : 'Level ' + level.id
  get('coins').textContent = String(saved.coins - (busy ? reward : 0))
  renderCollection()
  const activeSlots = displayedSlots ?? state.slots
  const occupiedCount = activeSlots.filter(Boolean).length
  get('slots').innerHTML = activeSlots.map((slot, i) => {
    if (!slot) return '<div class="slot' + (occupiedCount === 2 ? ' slot-last' : '') + '" aria-label="Slot ' + (i + 1) + (occupiedCount === 2 ? ' last empty slot' : ' empty') + '"></div>'
    const c = colors[level.magnets[slot.id][0]]
    return '<div class="slot occupied" style="--paint:' + c.hex + '" aria-label="Slot ' + (i + 1) + ', ' + c.name + ', ' + slot.left + ' remaining"><span class="slot-remaining">' + c.symbol + ' ' + slot.left + '</span></div>'
  }).join('')
  const cards = rack(level, state)
  const coming = state.inventory.slice(cards.length, cards.length + 3)
  const extra = state.inventory.length - cards.length - coming.length
  get('tray-count').innerHTML = coming.length ? '<span class="incoming-label">INCOMING</span>' + coming.map(id => {
    const [color, capacity] = level.magnets[id]
    const hue = colors[color]
    return '<span class="incoming" aria-label="Upcoming ' + hue.name + ' ' + capacity + '" style="--paint:' + hue.hex + '">' + hue.symbol + ' ' + capacity + '</span>'
  }).join('') + (extra ? '<span class="reserve-more" aria-label="' + extra + ' more ' + (extra === 1 ? 'magnet' : 'magnets') + ' in reserve">+' + extra + '</span>' : '') : ''
  const first = level.id === 1 && !moves.length ? state.inventory[0] : undefined
  get('inventory').innerHTML = cards.map(id => {
    const [color, cap] = level.magnets[id]
    const c = colors[color]
    const guide = id === hint || id === first
    const mega = cap >= 12 && level.id > 3
    const locked = isLocked(level, state, id)
    const exposed = !locked && level.lanes.some((lane, idx) => lane[state.heads[idx]] === color)
    const waiting = !locked && !exposed && outcome(level, state) === 'playing'
    const keySpec = locked ? level.magnets[level.locks![id]!] : undefined
    const keyHue = keySpec ? colors[keySpec[0]] : undefined
    const requirement = keyHue && keySpec ? ', locked until ' + keyHue.name + ' ' + keySpec[1] + ' clears' : waiting ? ', waits in dock' : ''
    const queued = queuedMagnet === id
    const isKeyCue = keyCue === id
    const lockTag = keyHue && keySpec ? '<span class="lock-key" style="--key:' + keyHue.hex + '" aria-hidden="true">' + icon('lock') + keyHue.symbol + keySpec[1] + '</span>' : ''
    return '<button class="magnet-card' + (guide ? ' guide' : '') + (mega ? ' mega' : '') + (locked ? ' locked' : '') + (waiting ? ' waiting' : '') + (queued ? ' queued' : '') + (isKeyCue ? ' key-highlight' : '') + '" type="button" style="--paint:' + c.hex + '" data-magnet="' + id + '" aria-label="' + c.name + (mega ? ' mega' : '') + ' magnet, capacity ' + cap + requirement + '"' + (outcome(level, state) !== 'playing' ? ' disabled' : busy && performance.now() < acceptingAt ? ' aria-disabled="true"' : '') + '>' + magnet(c.symbol) + lockTag + '<span class="capacity"><i>' + (locked ? icon('lock') : c.symbol) + '</i>' + cap + '</span></button>'
  }).join('')
  const buttons = [...get('inventory').querySelectorAll<HTMLButtonElement>('.magnet-card')]
  garden?.controls(cards.map((id, i) => ({ id, color: level.magnets[id][0], button: buttons[i], guide: id === hint || id === first })), [...get('slots').querySelectorAll<HTMLElement>('.slot')])
  get<HTMLButtonElement>('undo').disabled = busy || !history.length || outcome(level, state) === 'win'
  const firstLockId = !moves.length ? cards.find(id => isLocked(level, state, id)) : undefined
  const firstLockKey = firstLockId !== undefined ? level.magnets[level.locks![firstLockId]!] : undefined
  get('arena-status').textContent = busy ? 'Magnetic pull…' : first !== undefined ? 'Tap the glowing magnet' : hint !== undefined ? 'Try the highlighted magnet' : level.id === 3 && !moves.length ? 'Dock Sky, then try Rose' : level.mystery && !moves.length ? 'Mystery rows reveal as front lines clear' : firstLockKey ? 'Clear ' + colors[firstLockKey[0]].name + ' ' + firstLockKey[1] + ' to unlock' : occupiedCount === 2 && outcome(level, state) === 'playing' ? '1 dock slot left' : ''
  get('objective-copy').textContent = 'Collected'
  get('lanes').textContent = 'Crowd lanes, from front to back. ' + level.lanes.map((lane, index) => 'Lane ' + (index + 1) + ': ' + (lane.slice(state.heads[index]).map(color => colors[color].name).join(', ') || 'empty') + '.').join(' ')
  renderChain()
  renderFallback()
  if (focus && !sheet.open) {
    const next = get('inventory').querySelector<HTMLButtonElement>('[data-magnet="' + focus + '"]') ?? get('inventory').querySelector<HTMLButtonElement>('button')
    if (next && !next.disabled) next.focus({ preventScroll: true })
  }
}

function display(next: string, title: string, content: string, glyph = '') {
  restoreWallet()
  route = next
  app.classList.toggle('hero-view', next === 'home' || next === 'win' || next === 'worlds')
  app.classList.toggle('showcase-view', next === 'shop' || next === 'shape-detail')
  garden?.setHome(next === 'win')
  if (next !== 'shop' && next !== 'shape-detail') garden?.setShowcase(null)
  sound.theme(next === 'home' || next === 'worlds' ? 0 : level.id <= 2 ? 4 : districtOf(level.id) + 1)
  sheet.className = 'sheet-' + next
  const routeIcons: Record<string,string> = {
    pause:'pause', settings:'settings', help:'hint', levels:'grid', collection:'crowd',
    shop:'bag', daily:'calendar', privacy:'lock', 'confirm-reset':'lock',
    'confirm-restart':'undo', 'confirm-exit':'back', purchase:'reward', 'insufficient-coins':'wallet',
  }
  const emblem = glyph || (routeIcons[next] ? icon(routeIcons[next]) : '')
  const layout = (emblem ? '<div class="sheet-emblem" aria-hidden="true">' + emblem + '</div>' : '') + '<h2 id="sheet-title">' + title + '</h2>' + content
  sheet.innerHTML = next === 'home' ? content : next === 'win' ? '<div class="victory-stage">' + layout + '</div>' : layout
  garden?.setAtlas(next === 'worlds', [...sheet.querySelectorAll<HTMLButtonElement>('[data-district]')])
  if (!sheet.open) sheet.showModal()
  const autofocus = sheet.querySelector<HTMLElement>('[autofocus], button')
  autofocus?.focus()
  updateLifecycle()
}

const action = (name: string, label: string, primary = false) =>
  '<button class="' + (primary ? 'primary' : 'secondary') + '" data-action="' + name + '"' + (primary ? ' autofocus' : '') + '>' + label + '</button>'

function restoreWallet() {
  coinFlight.finish()
  wallet.classList.remove('victory-wallet')
  if (wallet.parentElement !== walletHome) walletHome.prepend(wallet)
}

function dismiss() {
  restoreWallet()
  if (sheet.open) sheet.close()
  route = ''
  app.classList.remove('hero-view', 'showcase-view')
  garden?.setAtlas(false)
  garden?.setHome(false)
  garden?.setShowcase(null)
  sound.theme(level.id <= 2 ? 4 : districtOf(level.id) + 1)
  updateLifecycle()
}

function nextFormation(id: number, cls = 'formation-preview') {
  const preview = levels[id - 1]
  const dots = preview.lanes.flatMap((lane, column) => lane.map((color, index) => {
    const { x, z, scale } = formationPoint(preview, column, index)
    return '<circle cx="' + x + '" cy="' + z + '" r="' + (.25 * scale) + '" fill="' + colors[color].hex + '"/>'
  })).join('')
  return '<svg class="' + cls + '" viewBox="-3.2 -3.1 6.4 5.8" aria-hidden="true">' + dots + '</svg>'
}

function showOutcome() {
  const ended = outcome(level, state)
  if (ended === 'win') {
    sound.play('win')
    const pieces = Array.from({ length: 15 }, (_, i) => '<i style="--i:' + i + ';--c:' + colors[i % 4].hex + '"></i>').join('')
    const opened = !dailyKey && reward ? districts.find(district => district.start === level.id + 1) : undefined
    const nextTitle = names[level.id]
    const next = dailyKey ? action('daily', 'Daily Challenge', true) : nextTitle ? action('next', nextFormation(level.id + 1) + '<span>Next level<small>' + nextTitle + '</small></span>' + icon('arrow'), true) : action('levels', 'View garden levels', true)
    const trophy = '<div class="trophy-display"><span class="trophy-friend">' + buddy('#f86478', true) + '</span><img class="trophy-art" width="640" height="640" src="./victory-trophy.webp" alt=""><span class="trophy-friend">' + buddy('#44bafa', true) + '</span></div>'
    const stats = '<div class="victory-reward" id="reward-source"><img src="./coin-token.svg" alt=""><strong>' + (reward ? '+' + reward : size(level) + ' figures') + '</strong>' + (reward ? '<span>Coins</span>' : '<span>Replay</span>') + '</div>'
    const finaleNote = !dailyKey && level.id === levels.length ? '<p class="victory-note finale-note">Campaign Complete! All ' + size(level) + ' Grand Butterfly figures collected.</p>' : ''
    const firstClearShape = !dailyKey && reward > 0
    const milestoneHit = firstClearShape ? collectionMilestones.find(m => m.count === saved.completed.length) : undefined
    const shapeUnlockNote = firstClearShape ? '<div class="shape-unlock-pill">' + nextFormation(level.id) + '<span><strong>New Shape Collected!</strong><small>' + names[level.id - 1] + ' added to gallery (' + saved.completed.length + '/20)</small></span></div>' : ''
    const milestoneNote = milestoneHit ? '<p class="victory-note milestone-note">Milestone: ' + milestoneHit.title + ' — Unlocked ' + milestoneHit.rewardName + '!</p>' : ''
    display('win', 'Level Complete', '<div class="confetti" aria-hidden="true">' + pieces + '</div>' + stats + shapeUnlockNote + milestoneNote + finaleNote + (chain > 1 ? '<p class="victory-note">Chain reaction! ' + chain + ' magnets fired together.</p>' : '') + (opened ? '<p class="victory-note">' + opened.name + ' unlocked</p>' : '') + '<div class="victory-actions">' + next + action('restart', icon('undo') + '<span>Replay</span>') + '</div>', trophy)
    wallet.classList.add('victory-wallet')
    sheet.append(wallet)
    if (reward) coinFlight.start(sheet, get('reward-source'), get('coins'), reward, saved.coins, app.classList.contains('reduced'), step => sound.play('coin', step))
  }
  if (ended === 'stuck') {
    sound.play('error')
    const docks = state.slots.map(slot => slot ? '<span style="--paint:' + colors[level.magnets[slot.id][0]].hex + '">' + magnet(colors[level.magnets[slot.id][0]].symbol) + '<b>' + slot.left + '</b></span>' : '<span class="empty-preview"></span>').join('')
    display('stuck', 'A little tangled', '<div class="stuck-docks" aria-hidden="true">' + docks + '</div><p>' + (state.slots.every(Boolean) ? 'All three slots are full. None of their magnets can reach a matching figure.' : 'The tray is empty and the remaining magnets cannot reach a match.') + '</p><div class="sheet-buttons">' + action('undo', icon('undo') + 'Undo last move', true) + '<div class="inline">' + action('restart', 'Retry') + action('levels', 'Levels') + '</div></div>', buddy('#ff8c7b'))
  }
}

function begin(id: number, date = '', restored: number[] = []) {
  const prevDistrict = districtOf(level.id)
  const changed = level.id !== id
  clearTimeout(timer)
  clearTimeout(inputTimer)
  clearTimeout(keyCueTimer)
  keyCue = undefined
  acceptingAt = Infinity
  queuedMagnet = undefined
  dailyKey = date
  level = levels[id - 1]
  state = start(level)
  moves = []
  history.length = 0
  busy = false
  displayedSlots = undefined
  visibleCollected = undefined
  chain = reward = 0
  visibleChain = 0
  hint = undefined
  for (const magnet of restored) {
    const result = move(level, state, magnet)
    if (!result || outcome(level, result.state) === 'win') break
    history.push(state)
    moves.push(magnet)
    state = result.state
  }
  garden?.reset(level, state)
  dismiss()
  render()
  persist()
  if (changed && !app.classList.contains('reduced')) {
    if (districtOf(id) !== prevDistrict) garden?.worldReveal()
    garden?.reveal()
    const light = document.createElement('div')
    light.className = 'reveal-light'
    app.append(light)
    const motion = light.animate([{ opacity: .45, transform: 'scale(.95)' }, { opacity: 0, transform: 'scale(1.10)' }], { duration: 560, easing: 'ease-out' })
    void motion.finished.then(() => light.remove(), () => light.remove())
    sound.play('reveal')
  }
}

function choose(id: number) {
  if (sheet.open || app.dataset.booting === 'true') return
  garden?.cancelWorldReveal()
  if (busy) {
    if (performance.now() >= acceptingAt && rack(level, state).includes(id) && !isLocked(level, state, id)) {
      get('inventory').querySelector('.queued')?.classList.remove('queued')
      queuedMagnet = id
      get('inventory').querySelector('[data-magnet="' + id + '"]')?.classList.add('queued')
    }
    return
  }
  if (isLocked(level, state, id)) {
    const keyId = level.locks![id]!
    const key = level.magnets[keyId]
    keyCue = keyId
    clearTimeout(keyCueTimer)
    keyCueTimer = window.setTimeout(() => { keyCue = undefined; render() }, 2200)
    sound.wake()
    sound.play('lock')
    render()
    notify('Clear the ' + colors[key[0]].name + ' ' + key[1] + ' magnet to unlock this one.')
    return
  }
  const result = move(level, state, id)
  if (!result) return
  if (!performance.getEntriesByName('magnet-first-input').length) performance.mark('magnet-first-input')
  sound.wake()
  sound.play('tap')
  if (saved.settings.haptics) navigator.vibrate?.(12)
  const collectedBefore = state.collected
  history.push(state)
  moves.push(id)
  state = result.state
  hint = undefined
  chain = new Set(result.pulls.map(pull => pull.magnet)).size
  visibleChain = 0
  const handoff = result.pulls.findIndex(pull => pull.magnet !== result.pulls[0].magnet)
  if (outcome(level, state) === 'win' && dailyKey && !saved.daily?.includes(dailyKey)) {
    saved.daily = [...(saved.daily ?? []), dailyKey]
    reward = 30
    saved.coins += reward
  } else if (outcome(level, state) === 'win' && !dailyKey && !saved.completed.includes(level.id)) {
    saved.completed.push(level.id)
    reward = 40
    saved.coins += reward
    while (saved.current < levels.length && saved.completed.includes(saved.current)) saved.current++
  }
  busy = true
  const delay = lost ? 0 : garden?.animate(level, state, result.pulls, result.slot, id, (arrivals, last, completed) => {
    visibleCollected = collectedBefore + arrivals
    renderCollection()
    sound.arrival(last.color, completed, arrivals)
    if (!visibleChain && handoff >= 0 && arrivals > handoff) {
      visibleChain = chain
      renderChain()
      sound.play('chain')
    }
  }) ?? 0
  if (delay > 0) {
    visibleCollected = collectedBefore
    displayedSlots = [...history.at(-1)!.slots]
    displayedSlots[result.slot] = { id, left: level.magnets[id][1] }
    if (delay > 800 && outcome(level, state) === 'playing') {
      acceptingAt = performance.now() + delay - 280
      inputTimer = window.setTimeout(() => {
        acceptingAt = performance.now()
        get('inventory').querySelectorAll('[aria-disabled]').forEach(button => button.removeAttribute('aria-disabled'))
      }, delay - 280)
    }
  }
  render()
  persist()
  sound.magnet(result.pulls.length, chain, result.pulls.some(pull => !pull.left), delay > 0)
  timer = window.setTimeout(() => {
    clearTimeout(inputTimer)
    acceptingAt = Infinity
    const nextMagnet = queuedMagnet
    queuedMagnet = undefined
    busy = false
    visibleChain = chain
    displayedSlots = undefined
    visibleCollected = undefined
    garden?.reset(level, state, true)
    render()
    if (!sheet.open) showOutcome()
    if (nextMagnet !== undefined) choose(nextMagnet)
  }, delay)
}

function undo() {
  if (busy || outcome(level, state) === 'win') return
  const previous = history.pop()
  if (!previous) return
  moves.pop()
  state = previous
  chain = 0
  visibleChain = 0
  hint = undefined
  garden?.reset(level, state)
  dismiss()
  render()
  persist()
  sound.play('undo')
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function dailyLevel(date: string) {
  return 5 + Math.floor(Date.parse(date) / 86400000) % 10
}

function gameLink(name: string, label: string, symbol: string) {
  return '<button data-action="' + name + '">' + icon(symbol) + label + '</button>'
}

function continuationLevel() {
  if (dailyKey) return saved.puzzle?.level ?? saved.current
  return outcome(level, state) === 'win' || (level.id !== saved.current && !moves.length) ? saved.current : level.id
}

function menu(next: string, district?: typeof districts[number]) {
  const back = action('pause', icon('back') + 'Back')
  if (next === 'home') {
    const active = continuationLevel()
    const playLabel = !saved.completed.length && !(saved.puzzle?.moves.length) ? 'Play' : 'Continue'
    display('home', 'Magnet Crowd 3D', '<img class="garden-cover" src="./garden-cover.webp" alt=""><button class="icon-button home-settings" data-action="settings" aria-label="Settings">' + icon('settings') + '</button><div class="home-content"><h2 id="sheet-title"><img class="home-wordmark" src="./wordmark.svg" alt="Magnet Crowd 3D"></h2><div class="home-actions"><button class="primary home-play" data-action="continue" autofocus><span>' + playLabel + '<small>Level ' + active + ' · ' + names[active - 1] + '</small></span>' + icon('arrow') + '</button><div class="home-links">' + gameLink('worlds', 'World map', 'map') + gameLink('collection', 'Shape collection', 'crowd') + gameLink('daily', 'Daily', 'calendar') + gameLink('shop', 'Shop', 'bag') + '</div></div></div>')
  }
  if (next === 'pause') display('pause', 'Pause', '<div class="sheet-buttons">' + action('resume', 'Resume', true) + '<div class="inline">' + action('confirm-restart', 'Restart puzzle') + action('levels', 'Levels') + '</div><div class="inline">' + action('settings', 'Settings') + action('help', 'How to play') + '</div>' + action('confirm-exit', 'Exit to home') + '</div>')
  if (next === 'levels') {
    const choices = district ? levels.slice(district.start - 1, district.end) : levels
    const completed = choices.filter(item => saved.completed.includes(item.id)).length
    display('levels', district?.name ?? 'Garden trail', '<p>' + completed + ' / ' + choices.length + ' puzzles complete</p><div class="level-grid">' + choices.map(item => '<button class="level-choice' + (saved.current === item.id ? ' current' : '') + (saved.completed.includes(item.id) ? ' done' : '') + '" style="--paint:' + colors[(item.id - 1) % 4].hex + '" data-level="' + item.id + '" aria-label="Level ' + item.id + ', ' + names[item.id - 1] + (saved.completed.includes(item.id) ? ', complete' : '') + '"' + (item.id > saved.current ? ' disabled' : '') + '>' + nextFormation(item.id) + '<span class="level-num">' + item.id + '</span><small>' + (saved.completed.includes(item.id) ? '✓' : item.id > saved.current ? '·' : '▶') + '</small></button>').join('') + '</div><div class="sheet-buttons inline">' + action('worlds', 'World map') + action('resume', 'Back to puzzle') + '</div>')
  }
  if (next === 'worlds') {
    const stops = districts.map((item, index) => {
      const locked = saved.current < item.start
      const cleared = saved.completed.filter(id => id >= item.start && id <= item.end).length
      return '<button class="secondary map-stop map-stop-' + index + '" data-district="' + item.start + '"' + (locked ? ' disabled' : '') + '><span class="map-stop-icon">' + icon(locked ? 'lock' : ['garden','map','spark'][index]) + '</span><span>' + item.name + '<small>' + (locked ? 'Opens at level ' + item.start : cleared + ' of ' + (item.end-item.start+1) + ' complete') + '</small></span></button>'
    }).join('')
    const atlas = lost ? mapArt : '<div class="atlas-spacer" aria-hidden="true"></div>'
    display('worlds', 'World map', atlas + '<div class="world-legend ' + (lost ? '' : 'atlas-controls') + '">' + stops + '</div><div class="sheet-buttons inline atlas-actions">' + action('levels', 'All levels', true) + action('resume', 'Back to puzzle') + '</div>')
  }
  if (next === 'collection') {
    const count = saved.completed.length
    const nextMilestone = collectionMilestones.find(m => count < m.count)
    const milestoneBar = '<div class="milestone-strip"><div class="milestone-head"><strong>' + count + ' / 20 Shapes Collected</strong><span>' + (nextMilestone ? 'Next (' + nextMilestone.count + '/20): ' + nextMilestone.title + ' → ' + nextMilestone.rewardName : 'Grand Collector Complete!') + '</span></div><div class="milestone-badges">' + collectionMilestones.map(m => '<span class="milestone-pip' + (count >= m.count ? ' earned' : '') + '" title="' + m.title + ': ' + m.rewardName + '">' + m.count + ' · ' + m.title.split(' ')[0] + '</span>').join('') + '</div></div>'
    const items = levels.map(item => {
      const done = saved.completed.includes(item.id)
      const worldName = districts[districtOf(item.id)].name
      return '<button type="button" class="collection-item ' + (done ? 'unlocked' : 'locked') + '" data-gallery-level="' + item.id + '"><span class="collection-badge">' + (done ? 'Collected' : 'Locked') + '</span>' + nextFormation(item.id, done ? 'formation-preview' : 'formation-silhouette') + '<strong>' + names[item.id - 1] + '</strong><small>Lv ' + item.id + ' · ' + size(item) + ' figs · ' + worldName + '</small></button>'
    }).join('')
    display('collection', 'Shape Gallery', milestoneBar + '<div class="collection-grid">' + items + '</div><div class="sheet-buttons">' + action('home', 'Back home', true) + '</div>')
  }
  if (next === 'shape-detail' && galleryLevelId) {
    const item = levels[galleryLevelId - 1]
    const worldName = districts[districtOf(item.id)].name
    display('shape-detail', names[item.id - 1], '<div class="showcase-spacer" aria-hidden="true"></div><div class="showcase-panel"><p class="detail-meta">Level ' + item.id + ' · ' + worldName + ' · ' + size(item) + ' figures</p><div class="sheet-buttons inline">' + action('replay-gallery', icon('undo') + 'Replay Level', true) + action('collection', 'Back to gallery') + '</div></div>')
    garden?.setShowcase({ kind: 'formation', level: item })
  }
  if (next === 'shape-locked' && galleryLevelId) {
    const item = levels[galleryLevelId - 1]
    const worldName = districts[districtOf(item.id)].name
    display('shape-locked', names[item.id - 1], nextFormation(item.id, 'formation-silhouette detail-silhouette') + '<p>Complete <strong>Level ' + item.id + '</strong> (' + worldName + ') to unlock this ' + size(item) + '-figure formation in your gallery.</p><div class="sheet-buttons inline">' + action('continue', 'Play Level ' + continuationLevel(), true) + action('collection', 'Back to gallery') + '</div>', icon('lock'))
  }
  if (next === 'daily') {
    const date = today()
    const id = dailyLevel(date)
    const cleared = saved.daily?.includes(date)
    display('daily', 'Daily Challenge', '<div class="daily-preview">' + nextFormation(id) + '<div><strong>' + names[id - 1] + '</strong><span class="shop-balance"><img src="./coin-token.svg" alt="">' + (cleared ? 'Reward collected' : '30 coins on first clear') + '</span></div></div><div class="sheet-buttons">' + action('daily-play', cleared ? 'Replay today’s puzzle' : 'Play challenge', true) + action('home', 'Back home') + '</div>')
  }
  if (next === 'shop') {
    const categoryItems = allCosmetics.filter(item => item.category === shopTab)
    const equippedId = equippedFor(saved, shopTab)
    const activePreviewId = categoryItems.some(i => i.id === previewId) ? previewId : equippedId
    const previewItem = categoryItems.find(i => i.id === activePreviewId) ?? categoryItems[0]
    const equippedItem = categoryItems.find(i => i.id === equippedId) ?? categoryItems[0]
    const tabs = ([['effect', 'Effects'], ['character', 'Characters'], ['magnet', 'Magnets']] as const).map(([cat, label]) =>
      '<button type="button" class="shop-tab' + (shopTab === cat ? ' active' : '') + '" data-shop-tab="' + cat + '">' + label + '</button>',
    ).join('')
    const items = categoryItems.map(item => {
      const unlocked = isCosmeticUnlocked(saved, item)
      const isEquipped = item.id === equippedId
      const isPreviewing = item.id === previewItem.id
      const milestoneLocked = item.milestone !== undefined && !unlocked
      const unaffordable = !unlocked && !milestoneLocked && saved.coins < item.cost
      const actionLabel = isEquipped ? 'Equipped' : unlocked ? (item.free ? 'Restore Classic' : 'Equip') : milestoneLocked ? icon('lock') + item.milestone + ' shapes' : '<img src="./coin-token.svg" alt="">' + item.cost + ' coins'
      return '<article class="shop-item' + (isEquipped ? ' is-equipped' : '') + (isPreviewing ? ' is-previewing' : '') + (unaffordable ? ' unaffordable' : '') + (milestoneLocked ? ' milestone-locked' : '') + '" style="--paint:' + item.color + '"><div class="shop-item-head"><span class="spark-preview" aria-hidden="true">' + icon(item.category === 'character' ? 'crowd' : item.category === 'magnet' ? 'reward' : 'spark') + '</span><div><strong>' + item.name + '</strong><small>' + item.desc + '</small></div></div><div class="shop-item-actions"><button type="button" class="secondary preview-btn" data-preview="' + item.id + '">' + (isPreviewing ? 'Previewing' : 'Preview') + '</button><button type="button" class="secondary' + (unaffordable ? ' unaffordable' : '') + '" data-style="' + item.id + '"' + (isEquipped || milestoneLocked ? ' disabled' : '') + '>' + actionLabel + '</button></div></article>'
    }).join('')
    const compareBar = '<div class="showcase-compare"><span>Preview: <strong>' + previewItem.name + '</strong></span><span>Equipped: <strong>' + equippedItem.name + '</strong></span></div>'
    const restoreBtn = !equippedItem.free ? '<button type="button" class="secondary" data-action="restore-classic">Restore Classic</button>' : ''
    display('shop', 'Customize', '<div class="showcase-spacer" aria-hidden="true"></div><div class="showcase-panel"><div class="shop-header-row"><p class="shop-balance"><img src="./coin-token.svg" alt="">' + saved.coins + ' coins</p>' + compareBar + '</div><div class="shop-tabs" role="tablist">' + tabs + '</div><div class="shop-list">' + items + '</div><div class="sheet-buttons inline">' + action('continue', 'Play with This Style', true) + restoreBtn + action('home', 'Back home') + '</div></div>')
    garden?.setShowcase({ kind: shopTab, skinId: previewItem.id })
  }
  if (next === 'help') display('help', 'How to play', '<div class="help-demo" style="--paint:#f35478"><figure>' + magnet('●') + '<figcaption>Tap a magnet</figcaption></figure>' + icon('arrow') + '<figure>' + buddy('#f15a78') + '<figcaption>Pull matching figures</figcaption></figure>' + icon('arrow') + '<figure>' + magnet('✦') + '<figcaption>Clear a slot</figcaption></figure></div><p>Front figures move first. Leave room for magnets waiting on a match.</p><div class="sheet-buttons">' + action('resume', 'Try it', true) + back + '</div>')
  if (next === 'settings') {
    const s = saved.settings
    const volumes = (['master', 'music', 'effects'] as const).map(key => '<label><span>' + icon(key === 'music' ? 'music' : key === 'effects' ? 'spark' : 'sound') + ' ' + key + ' volume</span><input type="range" min="0" max="1" step=".05" data-setting="' + key + '" value="' + s[key] + '"></label>').join('')
    const switches = [['motion', 'Reduce motion'], ['symbols', 'Crowd symbols'], ['haptics', 'Tap vibration']].map(([key, title]) => '<label><span>' + title + '</span><input type="checkbox" data-setting="' + key + '"' + (s[key as 'motion'] ? ' checked' : '') + '></label>').join('')
    display('settings', 'Settings', '<div class="setting-list">' + volumes + switches + '<label><span>Graphics quality</span><select data-setting="quality">' + ['auto', 'low', 'high'].map(value => '<option' + (s.quality === value ? ' selected' : '') + '>' + value + '</option>').join('') + '</select></label></div><p id="save-status" class="save-status">' + (saveStatus || 'Progress saves on this device.') + '</p><div class="sheet-buttons">' + action(settingsBack, 'Back', true) + '<div class="inline">' + action('privacy', 'Privacy') + action('confirm-reset', 'Reset progress') + '</div></div>')
  }
  if (next === 'privacy') display('privacy', 'Privacy', '<p>The standalone game stores puzzle progress and settings in this browser. It has no accounts, advertising or tracking. The optional CrazyGames build uses the platform’s data service.</p><div class="sheet-buttons">' + action('settings', 'Back to settings', true) + '</div>')
  if (next === 'confirm-reset') display(next, 'Reset all progress?', '<p>This removes completion records, coins and the active puzzle on this save.</p><div class="sheet-buttons">' + action('settings', 'Keep my progress', true) + action('reset', 'Reset progress') + '</div>')
  if (next === 'confirm-restart') display(next, 'Restart this puzzle?', '<p>Your current moves will be cleared.</p><div class="sheet-buttons">' + action('pause', 'Keep playing', true) + action('restart', 'Restart') + '</div>')
  if (next === 'confirm-exit') display(next, 'Return home?', '<p>You can continue your active puzzle from the home screen.</p><div class="sheet-buttons">' + action('home', 'Return home', true) + back + '</div>')
}

const inventoryEl = get('inventory')
const focusCard = (target: EventTarget | null) => {
  const card = target instanceof HTMLElement ? target.closest<HTMLButtonElement>('[data-magnet]') : null
  if (!card || busy || sheet.open) { garden?.setFocusColor(undefined); return }
  const id = Number(card.dataset.magnet)
  garden?.setFocusColor(isLocked(level, state, id) ? undefined : level.magnets[id]?.[0])
}
inventoryEl.addEventListener('pointerover', event => focusCard(event.target))
inventoryEl.addEventListener('pointerout', event => { if (!inventoryEl.contains(event.relatedTarget as Node | null)) garden?.setFocusColor(undefined) })
inventoryEl.addEventListener('focusin', event => focusCard(event.target))
inventoryEl.addEventListener('focusout', event => { if (!inventoryEl.contains(event.relatedTarget as Node | null)) garden?.setFocusColor(undefined) })

app.addEventListener('click', event => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button')
  if (!button) return
  if (button.dataset.magnet !== undefined) {
    choose(Number(button.dataset.magnet))
    return
  }
  sound.wake()
  if (button.dataset.action !== 'next') sound.play('ui')
  const actionName = button.dataset.action
  if (button.dataset.district) {
    const district = districts.find(item => item.start === Number(button.dataset.district))
    if (district && saved.current >= district.start) menu('levels', district)
    return
  }
  if (button.dataset.galleryLevel) {
    galleryLevelId = Number(button.dataset.galleryLevel)
    menu(saved.completed.includes(galleryLevelId) ? 'shape-detail' : 'shape-locked')
    return
  }
  if (button.dataset.shopTab) {
    shopTab = button.dataset.shopTab as CosmeticCategory
    previewId = ''
    menu('shop')
    return
  }
  if (button.dataset.preview) {
    previewId = button.dataset.preview
    menu('shop')
    return
  }
  if (button.dataset.style) {
    const item = allCosmetics.find(candidate => candidate.id === button.dataset.style)
    if (!item) return
    const equipItem = (it: CosmeticItem) => {
      if (it.category === 'character') saved.equippedCharacter = it.free ? undefined : it.id
      else if (it.category === 'magnet') saved.equippedMagnet = it.free ? undefined : it.id
      else saved.equipped = it.free ? undefined : it.id
    }
    if (isCosmeticUnlocked(saved, item)) {
      equipItem(item)
      previewId = item.id
      applySettings()
      persist()
      menu('shop')
    } else if (item.milestone !== undefined) {
      notify('Collect ' + item.milestone + ' shapes in Shape Gallery to unlock ' + item.name + '.')
    } else if (saved.coins >= item.cost) {
      pendingPurchase = item.id
      const btnLabel = item.category === 'effect' ? 'Unlock spark' : 'Unlock style'
      display('purchase', 'Unlock ' + item.name + '?', '<p>Spend ' + item.cost + ' coins on <strong>' + item.name + '</strong> (' + item.desc + ').</p><div class="sheet-buttons">' + action('buy-style', btnLabel, true) + action('shop', 'Cancel') + '</div>', magnet('✦'))
    } else {
      display('insufficient-coins', 'A few more coins', '<p>' + item.name + ' costs ' + item.cost + ' coins. You have ' + saved.coins + '.</p><div class="sheet-buttons">' + action('shop', 'Back to shop', true) + '</div>')
    }
    return
  }
  if (button.dataset.level) {
    const id = Number(button.dataset.level)
    if (id <= saved.current) begin(id)
    return
  }
  if (actionName === 'continue' || actionName === 'resume') {
    if (actionName === 'continue' && dailyKey) begin(continuationLevel(), '', saved.puzzle?.moves)
    else if (actionName === 'continue' && (outcome(level, state) === 'win' || continuationLevel() !== level.id)) begin(continuationLevel())
    else {
      dismiss()
      showOutcome()
    }
  } else if (actionName === 'replay-gallery' && galleryLevelId) begin(galleryLevelId)
  else if (actionName === 'restore-classic') {
    if (shopTab === 'character') saved.equippedCharacter = undefined
    else if (shopTab === 'magnet') saved.equippedMagnet = undefined
    else saved.equipped = undefined
    previewId = ''
    applySettings()
    persist()
    menu('shop')
  } else if (actionName === 'next') begin(Math.min(level.id + 1, levels.length))
  else if (actionName === 'restart') begin(level.id, dailyKey)
  else if (actionName === 'daily-play') {
    const date = today()
    begin(dailyLevel(date), date)
  } else if (actionName === 'buy-style') {
    const item = allCosmetics.find(candidate => candidate.id === pendingPurchase)
    pendingPurchase = ''
    if (item && item.cost > 0 && !saved.owned?.includes(item.id) && saved.coins >= item.cost) {
      saved.coins -= item.cost
      saved.owned = [...(saved.owned ?? []), item.id]
      if (item.category === 'character') saved.equippedCharacter = item.id
      else if (item.category === 'magnet') saved.equippedMagnet = item.id
      else saved.equipped = item.id
      previewId = item.id
      sound.play('win')
      applySettings()
      persist()
      render()
      display('spark-unlocked', item.name + ' unlocked', '<div class="unlocked-spark" style="--paint:' + item.color + '" aria-hidden="true"><span class="spark-preview">' + icon(item.category === 'character' ? 'crowd' : item.category === 'magnet' ? 'reward' : 'spark') + '</span></div><p>' + item.name + ' is now equipped and active in gameplay.</p><div class="sheet-buttons inline">' + action('continue', 'Play with This Style', true) + action('shop', 'Back to shop') + '</div>')
    }
  }
  else if (actionName === 'undo') undo()
  else if (actionName === 'reset') {
    saved = fresh()
    applySettings()
    begin(1)
  } else if (actionName === 'hint') {
    if (busy || outcome(level, state) !== 'playing') return
    const search = moves.length ? solve(level, state, 5000) : { path: witness(level), exhausted: false }
    hint = search.path?.[0]
    if (hint === undefined) notify(search.exhausted ? 'Try keeping one slot open for the next visible color.' : 'Try undoing a move to reopen the crowd.')
    else {
      render()
      get('inventory').querySelector<HTMLButtonElement>('.guide')?.focus()
    }
  } else if (actionName === 'sound') {
    if (saved.settings.master) {
      lastSound = saved.settings.master
      saved.settings.master = 0
    } else saved.settings.master = lastSound
    applySettings()
    persist()
  } else if (actionName) {
    if (actionName === 'settings' && (route === 'pause' || route === 'home')) settingsBack = route
    menu(actionName)
  }
})

sheet.addEventListener('change', event => {
  const input = event.target as HTMLInputElement
  const key = input.dataset.setting as keyof Settings
  if (!key) return
  if (key === 'quality') saved.settings[key] = input.value as Settings['quality']
  else if (key === 'motion' || key === 'symbols' || key === 'haptics') saved.settings[key] = input.checked
  else saved.settings[key] = Number(input.value)
  sound.wake()
  applySettings()
  garden?.reset(level, state)
  persist()
  get('save-status').textContent = saveStatus
})

sheet.addEventListener('cancel', event => {
  event.preventDefault()
  if (route === 'win' || route === 'stuck') return
  dismiss()
  showOutcome()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !sheet.open) {
    event.preventDefault()
    if (!busy) menu('pause')
  }
})
media.addEventListener('change', () => { applySettings(); garden?.reset(level, state) })
document.addEventListener('visibilitychange', updateLifecycle)
window.addEventListener('focus', updateLifecycle)
window.addEventListener('blur', updateLifecycle)
window.addEventListener('offline', () => notify('You are offline. This loaded puzzle is still playable.'))

for (const id of saved.puzzle?.moves ?? []) {
  const result = move(level, state, id)
  if (!result || outcome(level, result.state) === 'win') {
    state = start(level)
    history.length = 0
    moves = []
    errorText = 'The active puzzle was restored to its starting position.'
    break
  }
  history.push(state)
  moves.push(id)
  state = result.state
}
applySettings()
garden?.reset(level, state)
render()
if (!garden || artStudy === 'icons') readyForInput()
sound.theme(level.id <= 2 ? 4 : districtOf(level.id) + 1)
updateLifecycle()
if (garden && (artStudy === 'character' || artStudy === 'magnet')) {
  app.classList.add('study-mode')
  garden.showStudy(artStudy)
}
if (artStudy === 'icons') {
  garden?.stop()
  garden = undefined
  app.innerHTML = iconAtlas()
}






