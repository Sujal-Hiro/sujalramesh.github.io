// Phones: collapse the header links into a "menu" button with a drop-down panel.
export function initMenu() {
	const header = document.querySelector('header.top')
	const nav = header && header.querySelector('nav')
	if (!nav) return
	nav.id = nav.id || 'siteNav'
	const btn = document.createElement('button')
	btn.type = 'button'
	btn.className = 'menu-btn'
	btn.setAttribute('aria-expanded', 'false')
	btn.setAttribute('aria-controls', nav.id)
	btn.innerHTML = '<span>menu</span><i aria-hidden="true"></i>'
	header.insertBefore(btn, nav)
	header.classList.add('has-menu')
	const set = open => {
		header.classList.toggle('menu-open', open)
		btn.setAttribute('aria-expanded', String(open))
		btn.firstChild.textContent = open ? 'close' : 'menu'
	}
	btn.addEventListener('click', () => set(!header.classList.contains('menu-open')))
	nav.addEventListener('click', e => { if (e.target.closest('a')) set(false) })
	document.addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('menu-open')) { set(false); btn.focus() } })
	document.addEventListener('click', e => { if (header.classList.contains('menu-open') && !header.contains(e.target)) set(false) })
	matchMedia('(min-width:701px)').addEventListener('change', e => { if (e.matches) set(false) })
}
