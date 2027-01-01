// The scroll speedometer. The web page and the Chrome extension both use this file.
// It is a plain script, because Chrome loads content scripts that way.
// It builds DOM nodes one by one (no innerHTML), so that it works on sites with a strict CSP.
;(() => {
  // The screen is a 1:18 scale road, the same scale as a die-cast car.
  // 1 mph = 17.6 inches a second. CSS has 96 pixels in an inch.
  const SCALE = 18
  const PX_PER_MPH = (96 * 17.6) / SCALE
  const PX_PER_FOOT = (96 * 12) / SCALE
  const LIMIT = 55
  const SHIFT_UP = [0.5, 12, 28, 48, 72, 100] // mph to go into gears 1 to 6
  const OVER_LIMIT_SECONDS = 2.5
  const DOOM_SECONDS = 5 * 60
  const COOLDOWN_SECONDS = 60
  const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

  const INK = '#161616'
  const CREAM = '#f8f6ee'
  const RED = '#d8322b'
  const BLUE = '#2f6fde'
  const FONT = '"Helvetica Neue", Helvetica, Arimo, Arial, sans-serif'

  const FINES = [
    'Drink a full glass of water.',
    'Look out a window for one minute.',
    'Text back the person you forgot.',
    'Stand up. Stay up for a while.',
    'Close three tabs. You know which.',
    'Name one post you just saw.',
  ]
  const EXCUSES = ['"I was looking for something."', '"I was almost at the end."', '"Everyone was going that fast."', '"My thumb slipped."']

  // Shift up at the limit of a gear. Shift down 25% below it, so that the gears do not flicker.
  function nextGear(gear, mph) {
    while (gear < 6 && mph >= SHIFT_UP[gear]) gear++
    while (gear > 0 && mph < SHIFT_UP[gear - 1] * 0.75) gear--
    return gear
  }

  // How far through a gear the engine is, from 0 to 1. Each shift makes it drop.
  function revs(gear, mph) {
    if (!gear) return 0
    const low = SHIFT_UP[gear - 1] * 0.75
    const high = gear < 6 ? SHIFT_UP[gear] : 180
    return Math.max(0, Math.min(1, (mph - low) / (high - low)))
  }

  // One day of scrolling. "add" is the new part, so that many tabs can add to the same day.
  const dateOf = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
  function addToDay(day, add) {
    const old = day && day.date === dateOf() ? day : { px: 0, top: 0 }
    return { date: dateOf(), px: old.px + add.px, top: Math.max(old.top, add.top) }
  }

  // The engine is two oscillators and some noise. There are no sound files.
  function createEngine() {
    const ctx = new AudioContext()
    let resting
    const out = new GainNode(ctx, { gain: 0 })
    const filter = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 300, Q: 2 })
    const chug = new GainNode(ctx, { gain: 0.7 })
    const main = new OscillatorNode(ctx, { type: 'sawtooth', frequency: 50 })
    const sub = new OscillatorNode(ctx, { type: 'square', frequency: 25 })
    const pulse = new OscillatorNode(ctx, { type: 'sine', frequency: 12 })
    const subGain = new GainNode(ctx, { gain: 0.5 })
    const pulseGain = new GainNode(ctx, { gain: 0.3 })
    const noiseGain = new GainNode(ctx, { gain: 0.12 })
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const noise = new AudioBufferSourceNode(ctx, { buffer, loop: true })
    main.connect(filter)
    sub.connect(subGain).connect(filter)
    noise.connect(noiseGain).connect(filter)
    filter.connect(chug).connect(out).connect(ctx.destination)
    pulse.connect(pulseGain).connect(chug.gain)
    for (const node of [main, sub, pulse, noise]) node.start()

    return {
      resume: () => { clearTimeout(resting); ctx.resume().catch(() => {}) },
      // A quiet engine uses no processor time, also with many tabs open.
      rest() { clearTimeout(resting); resting = setTimeout(() => ctx.suspend().catch(() => {}), 700) },
      update(gear, mph) {
        const t = ctx.currentTime
        const rev = revs(gear, mph)
        const pitch = 48 + rev * 95 + gear * 7
        main.frequency.setTargetAtTime(pitch, t, 0.05)
        sub.frequency.setTargetAtTime(pitch / 2, t, 0.05)
        pulse.frequency.setTargetAtTime(pitch / 4, t, 0.05)
        filter.frequency.setTargetAtTime(280 + rev * 1100 + mph * 6, t, 0.05)
        out.gain.setTargetAtTime(gear ? 0.07 + rev * 0.07 : 0, t, 0.08)
      },
      // The clutch: a short quiet moment at each shift.
      shift: () => out.gain.setTargetAtTime(0.01, ctx.currentTime, 0.015),
      close: () => { clearTimeout(resting); ctx.close().catch(() => {}) },
    }
  }

  const SVG = 'http://www.w3.org/2000/svg'
  function svg(tag, attrs, parent, text) {
    const el = document.createElementNS(SVG, tag)
    for (const key in attrs) el.setAttribute(key, attrs[key])
    if (text != null) el.textContent = text
    if (parent) parent.append(el)
    return el
  }
  function html(tag, className, parent, text) {
    const el = document.createElement(tag)
    if (className) el.className = className
    if (text != null) el.textContent = text
    if (parent) parent.append(el)
    return el
  }

  const CSS = `
    :host { all: initial; }
    .wrap { position: fixed; z-index: 2147483000; display: flex; flex-direction: column; gap: 12px; pointer-events: none; font-family: ${FONT}; }
    .wrap.right { right: 14px; align-items: flex-end; }
    .wrap.left { left: 14px; align-items: flex-start; }
    .wrap.bottom { bottom: 14px; }
    .wrap.top { top: 14px; flex-direction: column-reverse; }
    .hud { width: 264px; height: auto; display: block; pointer-events: auto; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
      filter: drop-shadow(0 6px 10px rgb(0 0 0 / .35)); transition: opacity .5s; }
    .hud.drag { cursor: grabbing; }
    .hud.idle { opacity: .4; }
    .hud.idle:hover { opacity: 1; }
    .lamp { opacity: .18; }
    .chase .lamp { animation: lamp 1s steps(1) infinite; }
    .chase .lamp.b { animation-delay: -.5s; }
    @keyframes lamp { 0% { opacity: 1; } 50% { opacity: .18; } }
    .ticket { pointer-events: auto; width: min(290px, calc(100vw - 28px), calc((100dvh - 290px) * .72)); min-width: 200px; }
    .paper { overflow: hidden; }
    .paper canvas { display: block; width: 100%; height: auto; box-shadow: 0 10px 24px -8px rgb(0 0 0 / .45); animation: print 1.1s steps(14); }
    @keyframes print { from { transform: translateY(100%); } }
    .row { display: flex; gap: 6px; margin-top: 8px; }
    .trip { pointer-events: auto; box-sizing: border-box; width: min(264px, calc(100vw - 28px)); padding: 16px; background: #fff; color: ${INK}; font-size: 14px; line-height: 1.45; box-shadow: 0 10px 24px -8px rgb(0 0 0 / .45); }
    .trip b { display: block; margin-bottom: 8px; font-size: 21px; line-height: 1.15; letter-spacing: -.02em; }
    .sound { cursor: pointer; }
    .sound:hover rect { fill: #3a3a3a; }
    .hud:focus, .sound:focus { outline: none; }
    .hud:focus-visible, .sound:focus-visible { outline: 3px solid ${BLUE}; outline-offset: 2px; }
    button { flex: 1; min-height: 40px; padding: 0 6px; border: 0; border-radius: 0; font: 700 13px ${FONT}; color: #fff; background: ${INK}; cursor: pointer; }
    button.pay { background: ${RED}; }
    button:hover { background: #3a3a3a; }
    button.pay:hover { background: #b3241e; }
    button:focus-visible { outline: 3px solid ${BLUE}; outline-offset: 2px; }
    button:disabled { opacity: .55; cursor: default; }
    @media (max-width: 600px) { .hud { width: 200px; } }
    @media (prefers-reduced-motion: reduce) {
      .chase .lamp { animation: none; opacity: 1; }
      .paper canvas { animation: none; }
      .hud { transition: none; }
    }
  `

  const angle = (mph) => -135 + Math.min(183, mph) * 1.5
  const CX = 188
  const CY = 106
  const polar = (deg, r) => {
    const a = ((deg - 90) * Math.PI) / 180
    return [+(CX + r * Math.cos(a)).toFixed(2), +(CY + r * Math.sin(a)).toFixed(2)]
  }

  // The gear lever moves in an H pattern: 1 3 5 above, 2 4 6 below.
  const GATE_X = [18, 42, 66]
  const GATE_MID = 128
  const gatePoint = (gear) => (gear ? [GATE_X[(gear - 1) >> 1], GATE_MID + (gear % 2 ? -24 : 24)] : [42, GATE_MID])

  function drawHud() {
    const root = svg('svg', { viewBox: '0 0 294 214', class: 'hud', role: 'group', tabindex: 0, 'aria-label': 'Scroll speedometer. Click for your total today. Drag it to a different corner.' })

    // Police lights, on top of the gear plate.
    const plate = svg('g', {}, root)
    const lamps = svg('g', {}, plate)
    svg('path', { d: 'M8 62V54a7 7 0 0 1 7-7H42V62Z', fill: RED, class: 'lamp' }, lamps)
    svg('path', { d: 'M42 62V47H69a7 7 0 0 1 7 7V62Z', fill: BLUE, class: 'lamp b' }, lamps)

    // Gear plate.
    svg('rect', { x: 0, y: 62, width: 110, height: 118, rx: 6, fill: INK }, plate)
    const shiftLights = [0, 1, 2, 3, 4].map((i) => svg('rect', { x: 10 + i * 13.5, y: 71, width: 10, height: 6, fill: '#444' }, plate))
    const slots = GATE_X.map((x) => `M${x} ${GATE_MID - 24}V${GATE_MID + 24}`).join('') + `M18 ${GATE_MID}H66`
    svg('path', { d: slots, stroke: '#000', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }, plate)
    svg('path', { d: slots, stroke: '#4a4a4a', 'stroke-width': 5, 'stroke-linecap': 'round', fill: 'none' }, plate)
    for (let gear = 1; gear <= 6; gear++) {
      const [x, y] = gatePoint(gear)
      svg('text', { x, y: gear % 2 ? y - 9 : y + 17, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: CREAM }, plate, gear)
    }
    const knob = svg('g', { transform: `translate(42 ${GATE_MID})` }, plate)
    svg('circle', { r: 9.5, fill: RED, stroke: CREAM, 'stroke-width': 2 }, knob)
    const knobText = svg('text', { y: 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#fff' }, knob, 'N')

    const sound = svg('g', { class: 'sound', role: 'switch', tabindex: 0, 'aria-label': 'Engine sound' }, root)
    svg('rect', { x: 0, y: 184, width: 110, height: 28, rx: 6, fill: INK }, sound)
    const soundText = svg('text', { x: 55, y: 202.5, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: CREAM }, sound)

    // Dial.
    svg('circle', { cx: CX, cy: CY, r: 104, fill: CREAM }, root)
    svg('circle', { cx: CX, cy: CY, r: 98, fill: INK }, root)
    const [lx, ly] = polar(angle(LIMIT), 92)
    const [ex, ey] = polar(angle(180), 92)
    svg('path', { d: `M${lx} ${ly}A92 92 0 1 1 ${ex} ${ey}`, stroke: RED, 'stroke-width': 5, fill: 'none' }, root)
    for (let mph = 0; mph <= 180; mph += 5) {
      const main = mph % 20 === 0
      const [x1, y1] = polar(angle(mph), 94)
      const [x2, y2] = polar(angle(mph), main ? 80 : mph % 10 ? 88 : 84)
      svg('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: CREAM, 'stroke-width': main ? 3 : 1.5 }, root)
      if (main) {
        const [x, y] = polar(angle(mph), 67)
        svg('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: CREAM }, root, mph)
      }
    }
    svg('text', { x: CX, y: 74, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: CREAM }, root, 'MPH')

    // Miles today: hundredths of a mile, in white on black windows. The last digit is reversed.
    const digits = [0, 1, 2, 3, 4].map((i) => {
      const x = CX - 38 + i * 15.5
      svg('rect', { x, y: 162, width: 14, height: 19, fill: i > 2 ? CREAM : '#333' }, root)
      return svg('text', { x: x + 7, y: 176.5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: i > 2 ? RED : CREAM }, root, 0)
    })
    svg('text', { x: CX, y: 156, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: CREAM }, root, 'MILES TODAY')

    const needle = svg('g', {}, root)
    svg('path', { d: `M${CX - 3.5} ${CY + 18}L${CX - 1} ${CY - 84}H${CX + 1}L${CX + 3.5} ${CY + 18}Z`, fill: RED }, needle)
    // The exact speed is in the middle, so that it can go above the end of the dial.
    svg('circle', { cx: CX, cy: CY, r: 21, fill: CREAM }, root)
    const number = svg('text', { x: CX, y: CY + 6.5, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: INK }, root, 0)

    return { root, plate, shiftLights, knob, knobText, needle, number, digits, sound, soundText }
  }

  const ordinal = (n) => {
    const s = ['th', 'st', 'nd', 'rd']
    const v = n % 100
    return n + (s[(v - 20) % 10] || s[v] || s[0])
  }

  // The ticket is one canvas, so that the saved image is the same as the ticket on the screen.
  function drawTicket(t, stamp) {
    const W = 580
    const H = 806
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const c = canvas.getContext('2d')
    const line = (y, w = 2) => { c.fillStyle = INK; c.fillRect(36, y, W - 72, w) }
    const fit = (text, x, y, max, size, font, color = INK) => {
      c.fillStyle = color
      do c.font = `700 ${size}px ${font}`
      while (c.measureText(text).width > max && --size > 12)
      c.fillText(text, x, y)
    }
    const field = (label, value, x, y, max) => {
      c.fillStyle = '#5c5648'
      c.font = `400 17px ${FONT}`
      c.fillText(label, x, y)
      fit(value, x, y + 32, max, 27, '"Courier New", Courier, monospace', '#1f3f8f')
    }

    c.fillStyle = '#fbe9a9'
    c.fillRect(0, 0, W, H)
    c.fillStyle = RED
    c.fillRect(0, 0, W, 14)

    fit(t.kind === 'doom' ? 'Doomscrolling ticket' : 'Speeding ticket', 36, 84, W - 72, 56, FONT)
    c.fillStyle = RED
    c.font = `700 22px ${FONT}`
    c.fillText(`No. ${t.number}`, 36, 120)
    line(138, 4)

    field('Date', t.date, 36, 172, 240)
    field('Time', t.time, 306, 172, 240)
    line(222)
    field('Location', t.place, 36, 254, W - 72)
    line(304)
    field('Top speed', `${t.top} mph`, 36, 336, 240)
    field('Speed limit', `${LIMIT} mph`, 306, 336, 240)
    line(386)
    field('Distance', `${t.miles} miles`, 36, 418, 240)
    field('Offense', ordinal(t.offense), 306, 418, 240)
    line(468)
    field('Violation', t.violation, 36, 500, W - 72)
    line(550)
    field('Driver said', t.excuse, 36, 582, W - 72)
    line(632, 4)
    c.fillStyle = INK
    c.font = `700 24px ${FONT}`
    c.fillText('Your fine', 36, 674)
    fit(t.fine, 36, 716, W - 72, 32, FONT, RED)
    c.fillStyle = '#5c5648'
    c.font = `400 17px ${FONT}`
    c.fillText('jeremy-fields.com/code/scroll-speedometer', 36, 770)

    if (stamp) {
      c.save()
      c.translate(W / 2, 430)
      c.rotate(-0.2)
      c.strokeStyle = c.fillStyle = RED
      c.lineWidth = 8
      c.globalAlpha = 0.88
      c.strokeRect(-190, -58, 380, 116)
      c.font = `700 78px ${FONT}`
      c.textAlign = 'center'
      c.fillText(stamp, 0, 28)
      c.restore()
    }
    return canvas
  }

  // saved: { corner, tickets, sound, today }, given at the start. save(changes) keeps a change.
  // addToday({ px, top }) adds to the day. Only the host knows what the other tabs added.
  function create({ place = location.hostname || 'this page', saved = {}, save = () => {}, addToday = () => {}, onFrame, onJump } = {}) {
    const host = document.createElement('div')
    const shadow = host.attachShadow({ mode: 'open' })
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(CSS)
    shadow.adoptedStyleSheets = [sheet]
    const wrap = html('div', 'wrap', shadow)
    const live = html('div', '', wrap)
    live.setAttribute('role', 'status')
    const hud = drawHud()
    wrap.append(hud.root)
    document.documentElement.append(host)

    let corner = /^(top|bottom) (left|right)$/.test(saved.corner) ? saved.corner : 'bottom right'
    let tickets = saved.tickets || 0
    const setCorner = (next) => { corner = next; wrap.className = `wrap ${corner}` }
    setCorner(corner)

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const tops = new WeakMap()
    let pending = 0
    let lastInput = -1e9
    let lastCounted = -1e9
    let mph = 0
    let gear = 0
    let day = addToDay(saved.today, { px: 0, top: 0 })
    let fresh = { px: 0, top: 0 }
    let flushed = 0
    let engine = null
    let soundOn = false
    let trip = null
    let frame = 0
    let last = 0
    let shiftedAt = -1e9
    let knobAt = gatePoint(0)
    let knobPath = []
    let idleTimer

    // One "run" is scrolling without a long break. It decides who gets a ticket.
    const newRun = () => ({ over: 0, top: 0, px: 0, start: null, seen: 0 })
    let run = newRun()
    let chase = null
    let stopped = 0
    let quietUntil = 0
    let ticketEl = null

    const flush = () => {
      if (!fresh.px) return
      day = addToDay(day, fresh)
      addToday(fresh)
      fresh = { px: 0, top: 0 }
      flushed = performance.now()
    }

    // Browsers keep the sound off until the person clicks or presses a key in the tab.
    const startEngine = () => {
      if (!soundOn || navigator.userActivation?.hasBeenActive === false) return
      engine ||= createEngine()
      engine.resume()
      if (!frame) engine.rest()
    }

    const setSound = (on) => {
      soundOn = Boolean(on)
      if (!on && engine) { engine.close(); engine = null }
      hud.sound.setAttribute('aria-checked', String(soundOn))
      hud.soundText.textContent = on ? 'Sound on' : 'Sound off'
    }

    function toggleTrip() {
      if (trip) { trip.remove(); trip = null; return }
      if (ticketEl) return
      trip = html('div', 'trip')
      drawTrip()
      live.append(trip)
    }

    function drawTrip() {
      if (!trip) return
      const px = day.px + fresh.px
      const feet = Math.round(px / 96 / 12)
      trip.replaceChildren()
      html('b', '', trip, `You scrolled ${(px / PX_PER_FOOT / 5280).toFixed(2)} miles today.`)
      html('div', '', trip, `That's on a 1:18 road. On your real screen, it's about ${feet.toLocaleString()} ${feet === 1 ? 'foot' : 'feet'}.`)
      html('div', '', trip, `Top speed today: ${Math.round(Math.max(day.top, fresh.top))} mph`)
    }

    const topOf = (node) => (node === document ? (document.scrollingElement || document.documentElement).scrollTop : node.scrollTop)

    const onInput = (e) => {
      if (e.type === 'keydown' && !SCROLL_KEYS.has(e.key)) return
      lastInput = performance.now()
      if (e.type === 'pointerdown' || e.type === 'keydown') startEngine()
      // The first scroll event of an element comes after it moves, so read its position now.
      for (const node of e.composedPath()) {
        if (node.nodeType !== 1 && node !== document) continue
        if (!tops.has(node)) tops.set(node, topOf(node))
      }
    }

    const onScroll = (e) => {
      const node = e.target
      if (node.nodeType !== 1 && node !== document) return
      const now = performance.now()
      const top = topOf(node)
      const before = tops.get(node)
      tops.set(node, top)
      if (before === undefined) return
      const delta = Math.abs(top - before)
      if (!delta) return
      // A jump (a link, the End key, new content above) is not driving.
      if (delta > window.innerHeight * 1.5) { onJump?.(); return }
      // Count only movement that a person started, and the glide after it.
      if (now - lastInput > 1000 && now - lastCounted > 200) return
      lastCounted = now
      pending += delta
      wake()
    }

    function wake() {
      if (frame) return
      clearTimeout(idleTimer)
      hud.root.classList.remove('idle')
      last = performance.now() - 16
      frame = requestAnimationFrame(tick)
      startEngine()
    }

    function moveKnob(dt) {
      if (calm.matches && knobPath.length) knobAt = knobPath[knobPath.length - 1]
      if (calm.matches) knobPath = []
      let step = dt * 520
      while (knobPath.length && step > 0) {
        const [x, y] = knobPath[0]
        const d = Math.hypot(x - knobAt[0], y - knobAt[1])
        if (d <= step) { knobAt = knobPath.shift(); step -= d }
        else { knobAt = [knobAt[0] + ((x - knobAt[0]) * step) / d, knobAt[1] + ((y - knobAt[1]) * step) / d]; step = 0 }
      }
      hud.knob.setAttribute('transform', `translate(${knobAt[0].toFixed(1)} ${knobAt[1].toFixed(1)})`)
    }

    function draw() {
      hud.needle.setAttribute('transform', `rotate(${angle(mph).toFixed(2)} ${CX} ${CY})`)
      hud.number.textContent = Math.round(mph)
      const hundredths = String(Math.floor(((day.px + fresh.px) / PX_PER_FOOT / 5280) * 100) % 100000).padStart(5, '0')
      hud.digits.forEach((el, i) => { el.textContent = hundredths[i] })
      const lit = gear ? Math.ceil(revs(gear, mph) * 5) : 0
      hud.shiftLights.forEach((el, i) => el.setAttribute('fill', i < lit ? (i > 2 ? RED : '#f2b632') : '#444'))
    }

    function police(now, dt) {
      if (run.start !== null && now - run.seen > 30000) run = newRun()
      if (mph > 1) {
        // A long quiet time clears the speeding part, but not the doomscrolling part.
        if (now - run.seen > 8000) { run.over = 0; run.top = 0 }
        if (run.start === null) run.start = now
        run.seen = now
        run.top = Math.max(run.top, mph)
        if (mph > LIMIT) run.over += dt
        stopped = 0
        if (!chase && !ticketEl && now > quietUntil) {
          if (run.over >= OVER_LIMIT_SECONDS) chase = 'speeding'
          else if (now - run.start >= DOOM_SECONDS * 1000) chase = 'doom'
          if (chase) hud.plate.classList.add('chase')
        }
      } else if (chase) {
        stopped += dt
        if (stopped > 0.7) giveTicket(chase)
      }
    }

    function tick(now) {
      const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000))
      last = now
      const speed = pending / dt / PX_PER_MPH
      if (day.date !== dateOf()) day = addToDay(null, { px: 0, top: 0 })
      fresh.px += pending
      run.px += pending
      pending = 0
      // The needle goes up quickly and comes down slowly.
      mph += (speed - mph) * (1 - Math.exp(-dt / (speed > mph ? 0.09 : 0.32)))
      if (mph < 0.3 && !speed) mph = 0
      fresh.top = Math.max(fresh.top, mph)
      if (now - flushed > 5000) flush()

      const next = nextGear(gear, mph)
      if (next !== gear) {
        const from = gatePoint(gear)
        const to = gatePoint(next)
        knobPath = from[0] === to[0] ? [to] : [[knobAt[0], GATE_MID], [to[0], GATE_MID], to]
        gear = next
        shiftedAt = now
        engine?.shift()
        hud.knobText.textContent = gear || 'N'
      }
      moveKnob(dt)
      police(now, dt)
      if (now - shiftedAt > 70) engine?.update(gear, mph)
      draw()
      drawTrip()
      onFrame?.(mph)

      if (mph || knobPath.length || chase) frame = requestAnimationFrame(tick)
      else {
        frame = 0
        engine?.update(0, 0)
        engine?.rest()
        flush()
        idleTimer = setTimeout(() => { if (!ticketEl && !trip) hud.root.classList.add('idle') }, 2500)
      }
    }

    function giveTicket(kind) {
      const now = new Date()
      const pick = (list) => list[Math.floor(Math.random() * list.length)]
      tickets++
      save({ tickets })
      const minutes = Math.max(1, Math.round((performance.now() - run.start) / 60000))
      const ticket = {
        kind,
        number: String(Math.floor(Math.random() * 900000) + 100000),
        date: now.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
        time: now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
        place,
        top: Math.round(run.top),
        miles: (run.px / PX_PER_FOOT / 5280).toFixed(2),
        offense: tickets,
        violation: kind === 'doom' ? `${minutes} minutes without a stop` : `${Math.round(run.top) - LIMIT} mph over the limit`,
        fine: pick(FINES),
        excuse: pick(EXCUSES),
      }
      chase = null
      stopped = 0
      run = newRun()
      hud.plate.classList.remove('chase')
      hud.root.classList.remove('idle')
      showTicket(ticket)
    }

    function showTicket(ticket) {
      if (trip) toggleTrip()
      ticketEl = html('div', 'ticket')
      const paper = html('div', 'paper', ticketEl)
      let canvas
      const print = (stamp) => {
        const next = drawTicket(ticket, stamp)
        next.setAttribute('role', 'img')
        next.setAttribute('aria-label', `${ticket.kind === 'doom' ? 'Doomscrolling' : 'Speeding'} ticket. Top speed ${ticket.top} miles an hour. ${ticket.violation}. Your fine: ${ticket.fine}${stamp ? ` Stamped ${stamp}.` : ''}`)
        if (stamp) next.style.animation = 'none'
        if (canvas) canvas.replaceWith(next)
        else paper.append(next)
        canvas = next
      }
      print()
      const row = html('div', 'row', ticketEl)
      const pay = html('button', 'pay', row, 'Pay it')
      const contest = html('button', '', row, 'Contest')
      const keep = html('button', '', row, 'Save')
      const close = () => {
        ticketEl?.remove()
        ticketEl = null
        quietUntil = performance.now() + COOLDOWN_SECONDS * 1000
      }
      pay.addEventListener('click', () => {
        print('PAID')
        pay.disabled = contest.disabled = true
        setTimeout(close, calm.matches ? 1500 : 1100)
      })
      contest.addEventListener('click', () => {
        print('DENIED')
        contest.disabled = true
        contest.textContent = 'Denied'
      })
      keep.addEventListener('click', () => {
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `scroll-ticket-${ticket.number}.png`
          a.click()
          setTimeout(() => URL.revokeObjectURL(url), 10000)
        })
      })
      live.append(ticketEl)
    }

    // Drag the speedometer to any corner.
    let grab = null
    const down = (e) => {
      if (e.button) return
      grab = [e.clientX, e.clientY]
      hud.root.setPointerCapture(e.pointerId)
      hud.root.classList.add('drag')
    }
    const move = (e) => {
      if (grab) wrap.style.transform = `translate(${e.clientX - grab[0]}px, ${e.clientY - grab[1]}px)`
    }
    const up = (e) => {
      if (!grab) return
      const moved = Math.hypot(e.clientX - grab[0], e.clientY - grab[1]) > 30
      grab = null
      hud.root.classList.remove('drag')
      wrap.style.transform = ''
      if (e.type === 'pointercancel') return
      if (!moved) { toggleTrip(); return }
      setCorner(`${e.clientY < window.innerHeight / 2 ? 'top' : 'bottom'} ${e.clientX < window.innerWidth / 2 ? 'left' : 'right'}`)
      save({ corner })
    }
    const switchSound = () => {
      setSound(!soundOn)
      startEngine()
      save({ sound: soundOn })
    }
    hud.sound.addEventListener('pointerdown', (e) => e.stopPropagation())
    hud.sound.addEventListener('pointerup', (e) => e.stopPropagation())
    hud.sound.addEventListener('click', switchSound)
    hud.root.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      if (e.target === hud.sound) switchSound()
      else toggleTrip()
    })
    hud.root.addEventListener('pointerdown', down)
    hud.root.addEventListener('pointermove', move)
    hud.root.addEventListener('pointerup', up)
    hud.root.addEventListener('pointercancel', up)

    const options = { capture: true, passive: true }
    const inputs = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown']
    for (const type of inputs) window.addEventListener(type, onInput, options)
    window.addEventListener('scroll', onScroll, options)
    window.addEventListener('pagehide', flush)
    setSound(saved.sound)
    draw()
    idleTimer = setTimeout(() => hud.root.classList.add('idle'), 4000)

    return {
      setSound,
      // Another tab added to the day.
      setToday(next) { day = addToDay(next, { px: 0, top: 0 }); draw(); drawTrip() },
      destroy() {
        flush()
        engine?.close()
        window.removeEventListener('pagehide', flush)
        cancelAnimationFrame(frame)
        clearTimeout(idleTimer)
        for (const type of inputs) window.removeEventListener(type, onInput, options)
        window.removeEventListener('scroll', onScroll, options)
        host.remove()
      },
    }
  }

  globalThis.ScrollSpeedometer = { create, addToDay, nextGear, PX_PER_FOOT, PX_PER_MPH, LIMIT }
})()
