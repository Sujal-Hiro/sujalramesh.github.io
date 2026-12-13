/*===============================================
  The little guy under the polaroid wall.

  Ambient: he paces the ground line. Every few
  seconds an asteroid comes down near him; most
  times he hops clear, sometimes it gets him and
  he respawns. Each event rewrites the sticky note.

  Easter egg: click him and an endless runner opens
  starring the same sprite. Original game, our own
  character and hazards.
===============================================*/

const COL = { h: '#e7e1d6', s: '#c9a978', b: '#9a5b45', d: '#3a332c' }
const FRAMES = [
	['....hhh....', '...hhhhh...', '...hdhdh...', '...hhhhh...', '....hhh....', '..sssssss..', '.s.sssss.s.', '.h.sssss.h.', '...bbbbb...', '...bb.bb...', '...bb.bb...', '..dd...dd..'],
	['....hhh....', '...hhhhh...', '...hdhdh...', '...hhhhh...', '....hhh....', '..sssssss..', '.s.sssss.s.', '.h.sssss.h.', '...bbbbb...', '....bbb....', '...bb.bb...', '...dd.dd...'],
]
const ROCK = ['.ooo.', 'oOOoo', 'oOooo', 'ooooo', '.ooo.']
const ROCK_COL = { o: '#6f6559', O: '#9d8f7e' }

const DODGE_LINES = [
	'gamers never die, they just respawn ↻',
	'frame-perfect dodge. no big deal.',
	'not today, space rock.',
	'i-frames: activated',
	'that one was close…',
	'skill. pure skill.',
]
const HIT_LINES = [
	'ok that one counted. respawning ↻',
	'it was lag. definitely lag.',
	'one more run.',
	'checkpoint reached. probably.',
	'brb, respawning ↻',
	'game over? never heard of it.',
]

const reduce = matchMedia('(prefers-reduced-motion: reduce)')

/** Box-shadow string for a pixel sprite, drawn upward from the element's bottom-left. */
function shadowSprite(rows, colours, s, flip) {
	const w = rows[0].length
	const out = []
	rows.forEach((row, y) =>
		[...row].forEach((c, x) => {
			if (c === '.') return
			out.push(`${(flip ? w - 1 - x : x) * s}px ${(y - (rows.length - 1)) * s}px 0 ${colours[c]}`)
		})
	)
	return out.join(',')
}

export function initBuddy() {
	const guy = document.getElementById('guy')
	if (!guy) return
	const sp = guy.querySelector('.sp')
	const ground = guy.parentElement
	const note = document.querySelector('.note.respawn')

	const scale = () => parseFloat(getComputedStyle(guy).getPropertyValue('--s')) || 3
	const size = () => {
		const s = scale()
		guy.style.width = 11 * s + 'px'
		guy.style.height = 12 * s + 'px'
	}
	size()
	addEventListener('resize', size)
	const limit = () => Math.max(60, ground.clientWidth - (note ? note.offsetWidth + 70 : 200))

	let x = 40, y = 0, vy = 0, dir = 1, frame = 0, tick = 0, dead = false, visible = true, paused = false
	let lineIx = 0
	const say = lines => {
		if (!note) return
		lineIx = (lineIx + 1 + Math.floor(Math.random() * (lines.length - 1))) % lines.length
		note.classList.remove('swap')
		void note.offsetWidth
		note.textContent = lines[lineIx]
		note.classList.add('swap')
	}

	// --- asteroids (ambient) ---
	const rocks = []
	function spawnRock() {
		if (!visible || dead || paused || reduce.matches) return
		const s = scale()
		const el = document.createElement('i')
		el.className = 'rock'
		el.style.setProperty('--px', shadowSprite(ROCK, ROCK_COL, s * 0.9, false))
		ground.appendChild(el)
		// aim where he will be in ~1.2s, give or take
		const target = Math.min(limit(), Math.max(10, x + dir * 60 + (Math.random() * 80 - 40)))
		const willHit = Math.random() < 0.35
		rocks.push({ el, x: target + 140, y: -170, tx: target, life: 0, willHit, dodged: false })
	}
	const burst = (bx, by) => {
		for (let i = 0; i < 8; i++) {
			const d = document.createElement('i')
			d.className = 'spark'
			const a = Math.random() * Math.PI, sp2 = 1.5 + Math.random() * 2.5
			let px = bx, py = by, vx = Math.cos(a) * sp2 * (Math.random() < 0.5 ? -1 : 1), vy2 = -Math.sin(a) * sp2, life = 0
			ground.appendChild(d)
			;(function f() {
				life++; vy2 += 0.15; px += vx; py += vy2
				d.style.transform = `translate(${px}px,${py}px)`
				d.style.opacity = 1 - life / 34
				if (life < 34) requestAnimationFrame(f); else d.remove()
			})()
		}
	}
	function die() {
		dead = true
		guy.classList.add('dead')
		say(HIT_LINES)
		setTimeout(() => {
			x = 10; dir = 1; y = 0; vy = 0
			guy.classList.remove('dead')
			guy.classList.add('said')
			dead = false
			setTimeout(() => guy.classList.remove('said'), 1600)
		}, 800)
	}

	// Only runs while he is on screen, the tab is visible and the runner is closed.
	let raf = 0, timer = 0
	const awake = () => visible && !paused && !document.hidden
	const spriteCache = new Map()
	const sprite = (f, flip) => {
		const s = scale(), key = f + (flip ? "L" : "R") + s
		if (!spriteCache.has(key)) spriteCache.set(key, shadowSprite(FRAMES[f], COL, s, flip))
		return spriteCache.get(key)
	}
	let lastSprite = "", lastT = 0
	function loop(now) {
		raf = 0
		if (!awake()) { lastT = 0; return }
		const dt = lastT ? Math.min(2.5, (now - lastT) / (1000 / 60)) : 1
		lastT = now
		{
			if (!dead) {
				x += dir * 0.8 * dt
				if (x > limit() || x < 10) dir *= -1
				tick += dt
				frame = Math.floor(tick / 10) % 2
			}
			// hop physics
			if (y > 0 || vy > 0) { y += vy * dt; vy -= 0.45 * dt; if (y <= 0) { y = 0; vy = 0 } }
			const spr = sprite(y > 0 ? 1 : frame, dir < 0)
			if (spr !== lastSprite) { sp.style.setProperty('--px', spr); lastSprite = spr }
			guy.style.transform = `translate(${x}px,${-y}px)`

			for (let i = rocks.length - 1; i >= 0; i--) {
				const r = rocks[i]
				r.life += dt
				const t = Math.min(1, r.life / 70)
				r.x = r.tx + 140 * (1 - t)
				r.y = -170 * (1 - t * t)
				r.el.style.transform = `translate(${r.x}px,${r.y}px)`
				const near = Math.abs(r.x - (x + 16)) < 50
				if (!r.willHit && !r.dodged && t > 0.72 && near && !dead) { r.dodged = true; vy = 7 } // hop clear
				if (t >= 1) {
					burst(r.x + 8, -6)
					if (Math.abs(r.x - (x + 16)) < 30 && !dead && y < 10) die()
					else if (r.dodged) say(DODGE_LINES)
					r.el.remove()
					rocks.splice(i, 1)
				}
			}
		}
		raf = requestAnimationFrame(loop)
	}
	const arm = () => {
		if (timer || !awake()) return
		timer = setTimeout(() => { timer = 0; spawnRock(); arm() }, 4000 + Math.random() * 5000)
	}
	const wake = () => {
		if (!awake()) { clearTimeout(timer); timer = 0; return }
		if (!raf) raf = requestAnimationFrame(loop)
		arm()
	}
	new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() }, { rootMargin: "100px" }).observe(ground)
	document.addEventListener("visibilitychange", wake)
	addEventListener("resize", () => spriteCache.clear())

	// --- easter egg ---
	const hooks = {
		pause() { paused = true; guy.style.visibility = 'hidden'; rocks.forEach(r => r.el.remove()); rocks.length = 0 },
		resume() { paused = false; dead = false; guy.classList.remove('dead'); guy.style.visibility = ''; guy.focus({ preventScroll: true }); wake() },
	}
	guy.addEventListener('click', () => openRunner(ground, hooks))
	guy.setAttribute('role', 'button')
	guy.setAttribute('tabindex', '0')
	guy.setAttribute('aria-label', 'Secret: play an endless runner')
	guy.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRunner(ground, hooks) } })
}

/*------------------------ endless runner (inline) ------------------------*/

/* Clicking the little guy turns the ground strip itself into the game:
   no popup. The strip grows, he becomes the player, rocks roll in and
   asteroids drop (a shadow marks where). Esc or × hands him back. */

let runner = null

function openRunner(ground, hooks) {
	if (!runner) runner = buildRunner(ground, hooks)
	runner.start()
}

function buildRunner(ground, hooks) {
	const wrap = document.createElement('div')
	wrap.className = 'rplay'
	wrap.setAttribute('role', 'application')
	wrap.setAttribute('aria-label', 'Secret level: endless runner. Space, up arrow or tap to jump. Escape to stop.')
	wrap.tabIndex = -1
	wrap.innerHTML = `
		<canvas></canvas>
		<div class="rhud"><span class="rlab">secret level</span><span>score <b class="rs">0</b></span><span>best <b class="rb">0</b></span></div>
		<button type="button" class="rx" aria-label="Stop playing">×</button>
		<span class="rtip"><span class="mouse">space / ↑ to jump · hold for higher · esc to stop</span><span class="touch">tap to jump · hold for higher</span></span>`
	ground.appendChild(wrap)
	const cv = wrap.querySelector('canvas'), cx = cv.getContext('2d')
	const scoreEl = wrap.querySelector('.rs'), bestEl = wrap.querySelector('.rb')
	const S = 3
	let W = 0, H = 0, GY = 0
	let best = 0
	try { best = +localStorage.getItem('sr-runner-best') || 0 } catch (e) {}
	bestEl.textContent = best

	let state, raf = 0, holding = false, active = false, stars = []

	function fit() {
		const dpr = Math.min(2, devicePixelRatio || 1)
		W = wrap.clientWidth
		H = wrap.clientHeight
		GY = H - 34
		cv.width = Math.round(W * dpr)
		cv.height = Math.round(H * dpr)
		cx.setTransform(dpr, 0, 0, dpr, 0, 0)
		stars = Array.from({ length: Math.round(W / 22) }, () => ({ x: Math.random() * W, y: 10 + Math.random() * (GY - 40), z: 0.2 + Math.random() * 0.8 }))
	}

	function reset() {
		state = { px: Math.min(90, W * 0.12), py: 0, vy: 0, onGround: true, speed: 3.5, dist: 0, obs: [], next: 60, frame: 0, t: 0, secs: 0, over: false, started: false }
		scoreEl.textContent = 0
	}

	function jump() {
		if (state.over) { reset(); state.started = true; return }
		state.started = true
		if (state.onGround) { state.vy = 9.2; state.onGround = false }
	}

	function spawn() {
		if (Math.random() < 0.62 || state.dist < 600) {
			const w = 18 + Math.floor(Math.random() * 3) * 9
			state.obs.push({ kind: 'rock', x: W + 20, w, h: w * 0.8 })
		} else {
			const land = W * (0.55 + Math.random() * 0.25)
			state.obs.push({ kind: 'fall', x: land + 120, y: -30, w: 22, h: 22, land, vy: 0 })
		}
		// keep a fair gap in pixels as it speeds up
		const gapPx = 260 + state.speed * 28 + Math.random() * 220
		state.next = gapPx / state.speed
	}

	function drawSprite(rows, colours, x, y, s) {
		rows.forEach((row, ry) => [...row].forEach((c, rx) => {
			if (c === '.') return
			cx.fillStyle = colours[c]
			cx.fillRect(Math.round(x + rx * s), Math.round(y + ry * s), Math.ceil(s), Math.ceil(s))
		}))
	}

	let last = 0
	function step(now) {
		const s = state
		// dt = 1 at 60 fps, so it plays the same on 60, 120 or 144 Hz screens
		const dt = last ? Math.min(2.5, (now - last) / (1000 / 60)) : 1
		last = now
		if (s.started && !s.over) {
			s.t += dt
			s.secs += dt / 60
			// gentle start, then a slow steady ramp: about +1 speed every 20 s, capped
			s.speed = Math.min(8.5, 3.5 + s.secs * 0.05)
			s.dist += s.speed * dt
			s.vy -= (holding && s.vy > 0 ? 0.42 : 0.75) * dt
			s.py += s.vy * dt
			if (s.py <= 0) { s.py = 0; s.vy = 0; s.onGround = true }
			s.frame = Math.floor(s.t / 7) % 2
			s.next -= dt
			if (s.next <= 0) spawn()
			for (const o of s.obs) {
				if (o.kind === 'rock') o.x -= s.speed * dt
				else {
					o.land -= s.speed * dt; o.vy += 0.4 * dt; o.y = Math.min(GY - o.h, o.y + o.vy * dt)
					const p = Math.min(1, (o.y + 30) / (GY - o.h + 30))
					o.x = o.land + 120 * (1 - p)
					if (p >= 1) { o.kind = 'rock'; o.x = o.land }
				}
			}
			s.obs = s.obs.filter(o => o.x > -60)
			const bx = s.px + 6, by = GY - s.py - 12 * S + 4, bw = 11 * S - 12, bh = 12 * S - 6
			for (const o of s.obs) {
				const ox = o.x + 3, oy = (o.kind === 'rock' ? GY - o.h : o.y) + 3, ow = o.w - 6, oh = o.h - 6
				if (bx < ox + ow && bx + bw > ox && by < oy + oh && by + bh > oy) {
					s.over = true
					const score = Math.floor(s.dist / 10)
					if (score > best) { best = score; try { localStorage.setItem('sr-runner-best', best) } catch (e) {} }
					bestEl.textContent = best
				}
			}
			scoreEl.textContent = Math.floor(s.dist / 10)
		}
		draw()
		if (active) raf = requestAnimationFrame(step)
		else last = 0
	}

	function draw() {
		const s = state
		cx.clearRect(0, 0, W, H)
		for (const st of stars) {
			if (s.started && !s.over) st.x -= st.z * s.speed * 0.15
			if (st.x < 0) st.x += W
			cx.fillStyle = `rgba(231,225,214,${0.1 + st.z * 0.3})`
			cx.fillRect(st.x, st.y, st.z > 0.7 ? 2 : 1, st.z > 0.7 ? 2 : 1)
		}
		cx.fillStyle = 'rgba(231,225,214,.16)'
		cx.fillRect(0, GY, W, 1)
		for (let i = 0; i < W; i += 24) cx.fillRect((i - (s.dist % 24) + W) % W, GY + 8 + ((i / 24) % 3) * 6, 6, 1)
		for (const o of s.obs) {
			if (o.kind === 'fall') {
				cx.fillStyle = 'rgba(201,169,120,.28)'
				cx.fillRect(o.land - 4, GY - 2, o.w + 8, 3)
				drawSprite(ROCK, ROCK_COL, o.x, o.y, o.w / 5)
				cx.fillStyle = 'rgba(201,169,120,.35)'
				cx.fillRect(o.x + o.w, o.y + o.h / 2, 18, 2)
			} else drawSprite(ROCK, ROCK_COL, o.x, GY - o.h, o.w / 5)
		}
		const blink = s.over && Math.floor(performance.now() / 120) % 2
		if (!blink) drawSprite(FRAMES[s.py > 0 ? 1 : s.frame], COL, s.px, GY - s.py - 12 * S, S)
		cx.textAlign = 'center'
		cx.fillStyle = '#e7e1d6'
		cx.font = '26px "Nanum Pen Script", cursive'
		if (!s.started) cx.fillText('you found me! jump to start', W / 2, GY * 0.5)
		else if (s.over) cx.fillText('gamers never die… jump to respawn ↻', W / 2, GY * 0.5)
	}

	const KEYS = ['Space', 'ArrowUp', 'KeyW']
	addEventListener('keydown', e => {
		if (!active) return
		if (e.key === 'Escape') { stop(); return }
		if (!KEYS.includes(e.code)) return
		e.preventDefault()
		if (e.repeat) return
		holding = true
		jump()
	})
	addEventListener('keyup', e => { if (KEYS.includes(e.code)) holding = false })
	cv.addEventListener('pointerdown', e => { if (!active) return; e.preventDefault(); holding = true; jump() })
	addEventListener('pointerup', () => (holding = false))
	wrap.querySelector('.rx').addEventListener('click', () => stop())
	addEventListener('resize', () => { if (active) fit() })
	// pause if it scrolls out of view
	new IntersectionObserver(([e]) => { if (!e.isIntersecting && active && state.started && !state.over) state.over = true }).observe(wrap)

	function start() {
		if (active) return
		active = true
		hooks.pause()
		ground.classList.add('playing')
		// let the strip grow first, then size the canvas to it
		setTimeout(() => {
			fit()
			reset()
			last = 0
			wrap.focus({ preventScroll: true })
			raf = requestAnimationFrame(step)
		}, 380)
	}

	function stop() {
		active = false
		cancelAnimationFrame(raf)
		ground.classList.remove('playing')
		hooks.resume()
	}

	return { start }
}
