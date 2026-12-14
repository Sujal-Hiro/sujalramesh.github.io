// "say hi" email: still opens the mail app, and also copies the address and says so,
// because on a laptop with no mail app set up a mailto click does nothing visible.
export function initMail() {
	document.querySelectorAll('a.mail[href^="mailto:"]').forEach(a => {
		const addr = a.getAttribute('href').slice(7)
		const tip = document.createElement('span')
		tip.className = 'mail-tip'
		tip.setAttribute('role', 'status')
		tip.setAttribute('aria-live', 'polite')
		a.insertAdjacentElement('afterend', tip)
		let t
		a.addEventListener('click', () => {
			if (!navigator.clipboard) return
			navigator.clipboard.writeText(addr).then(() => {
				tip.textContent = 'copied ✓'
				tip.classList.add('on')
				clearTimeout(t)
				t = setTimeout(() => tip.classList.remove('on'), 2200)
			}).catch(() => {})
		})
	})
}
