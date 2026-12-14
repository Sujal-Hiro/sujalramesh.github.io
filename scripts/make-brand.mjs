/*
  Builds the site's icon and link-preview card from the little guy sprite.

    node scripts/make-brand.mjs

  Writes Images/favicon.svg directly, plus two HTML sources in scripts/brand/
  that Chrome renders to PNG (see the commands printed at the end).
*/
import { writeFileSync, mkdirSync } from 'node:fs'

// Same sprite and colours as assets/js/games/buddy.js
const COL = { h: '#e7e1d6', s: '#c9a978', b: '#9a5b45', d: '#3a332c' }
const GUY = ['....hhh....', '...hhhhh...', '...hdhdh...', '...hhhhh...', '....hhh....', '..sssssss..', '.s.sssss.s.', '.h.sssss.h.', '...bbbbb...', '...bb.bb...', '...bb.bb...', '..dd...dd..']

const rects = (rows, ox, oy, s) =>
	rows.flatMap((row, y) => [...row].map((c, x) => c === '.' ? '' :
		`<rect x="${ox + x * s}" y="${oy + y * s}" width="${s}" height="${s}" fill="${COL[c]}"/>`)).join('')

// Icon: head and shoulders only (so he reads at 16px), on a rust tile that shows up on dark and light tab bars
const BUST = GUY.slice(0, 8).map(r => r.slice(1, 10))
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" shape-rendering="crispEdges"><clipPath id="t"><rect width="20" height="20" rx="4"/></clipPath><g clip-path="url(#t)"><rect width="20" height="20" fill="${COL.b}"/>${rects(BUST, 1, 4, 2)}</g></svg>`
writeFileSync('Images/favicon.svg', icon)

mkdirSync('scripts/brand', { recursive: true })
const iconPage = size => `<!DOCTYPE html><html><body style="margin:0;background:transparent"><img src="../../Images/favicon.svg" width="${size}" height="${size}" style="display:block"></body></html>`
writeFileSync('scripts/brand/icon-180.html', iconPage(180))
writeFileSync('scripts/brand/icon-32.html', iconPage(32))

// Link-preview card, 1200x630
const shots = [
	['itch_loopbreaker_1.webp', 'LOOPBREAKER', -5, 650, 56],
	['itch_lightcore_4.webp', 'Light the Core', -2, 690, 322],
	['itch_purffect_5.webp', 'Purffect Bedtime', 4, 900, 150],
]
const pols = shots.map(([img, cap, r, x, y]) =>
	`<div class="pol" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)"><div class="ph" style="background-image:url(../../Images/${img})"></div><span>${cap}</span></div>`).join('')

const card = `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Gloock&family=Nanum+Pen+Script&family=Work+Sans:wght@400;500&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#0f0e0d;color:#e7e1d6;font-family:'Work Sans',sans-serif;position:relative}
.glow{position:absolute;inset:0;background:radial-gradient(50% 70% at 85% 20%,rgba(201,169,120,.12),transparent 70%),radial-gradient(45% 60% at 0% 100%,rgba(70,110,110,.10),transparent 70%)}
.txt{position:absolute;left:80px;top:96px;width:560px}
.hd{font:40px 'Nanum Pen Script',cursive;color:#c9a978;display:inline-block;transform:rotate(-3deg)}
h1{font:400 84px/1.02 Gloock,serif;margin-top:8px;letter-spacing:-.01em}
p{font-size:26px;color:#9d968a;margin-top:26px}
.st{display:flex;align-items:center;gap:12px;font-size:22px;color:#9d968a;margin-top:18px}
.st i{width:10px;height:10px;border-radius:50%;background:#8fb08a}
.pol{position:absolute;width:270px;background:#e8e2d6;padding:12px 12px 50px;box-shadow:0 22px 40px rgba(0,0,0,.55)}
.ph{aspect-ratio:16/10;background:#222 center/cover;filter:saturate(.8) brightness(.95)}
.pol span{position:absolute;left:0;right:0;bottom:8px;text-align:center;font:32px 'Nanum Pen Script',cursive;color:#2e2822}
.ground{position:absolute;left:80px;right:80px;bottom:62px;height:1px;background:rgba(231,225,214,.14)}
.guy{position:absolute;left:80px;bottom:63px}
.url{position:absolute;right:80px;bottom:24px;font-size:18px;color:#6b665e;letter-spacing:.02em}
</style></head><body><div class="glow"></div>
<div class="txt"><span class="hd">hello there!</span><h1>Hi, I'm Sujal.<br>I make games.</h1>
<p>Game developer · Unity · Bengaluru</p><p class="st"><i></i>open to game dev roles</p></div>
${pols}
<div class="ground"></div>
<svg class="guy" width="44" height="48" shape-rendering="crispEdges">${rects(GUY, 0, 0, 4)}</svg>
<span class="url">sujal-hiro.github.io/sujalramesh.github.io</span>
</body></html>`
writeFileSync('scripts/brand/og-card.html', card)

console.log(`Now render with Chrome (headless), from the repo root:
  chrome --headless --hide-scrollbars --window-size=1200,630 --virtual-time-budget=4000 --screenshot=Images/og-card.jpg scripts/brand/og-card.html
  chrome --headless --hide-scrollbars --default-background-color=00000000 --window-size=180,180 --screenshot=Images/apple-touch-icon.png scripts/brand/icon-180.html
  chrome --headless --hide-scrollbars --default-background-color=00000000 --window-size=32,32 --screenshot=Images/favicon-32.png scripts/brand/icon-32.html`)

// Share image: the icon on its own, square, so chat apps show it as a thumbnail
writeFileSync('scripts/brand/share-512.html', `<!DOCTYPE html><html><body style="margin:0;background:${COL.b}"><svg width="512" height="512" viewBox="0 0 20 20" shape-rendering="crispEdges" style="display:block"><rect width="20" height="20" fill="${COL.b}"/>${rects(BUST, 1, 4, 2)}</svg></body></html>`)
console.log(`  chrome --headless --hide-scrollbars --window-size=512,512 --screenshot=Images/share.jpg scripts/brand/share-512.html`)
