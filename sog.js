/*
	sog.js — site interactions for School of Growth
	Features:
	- Mobile nav toggle
	- Smooth scrolling for header links
	- Active nav highlighting on scroll
	- Back-to-top button
	- Simple modal for 'Apply Now'
	Accessibility: escape to close modal/nav, focus is returned when modal closes
*/

document.addEventListener('DOMContentLoaded', function () {
	const header = document.querySelector('.header');
	const navToggle = document.querySelector('.nav-toggle');
	const navLinks = Array.from(document.querySelectorAll('.header a'));
	const sections = {
		home: document.getElementById('home'),
		about: document.getElementById('about'),
		academics: document.getElementById('academics'),
		admissions: document.getElementById('admissions'),
		news: document.getElementById('news'),
		contact: document.getElementById('contact')
	};

	// Helper: map link text -> section id
	function targetIdFromLinkText(text) {
		const t = text.trim().toLowerCase();
		if (t.startsWith('home')) return 'home';
		if (t.startsWith('about')) return 'about';
		if (t.includes('academ')) return 'academics';
		if (t.includes('admiss')) return 'admissions';
		if (t.includes('news')) return 'news';
		if (t.includes('contact')) return 'contact';
		return null;
	}

	// Smooth scroll when nav links clicked
	navLinks.forEach(link => {
		link.addEventListener('click', (e) => {
			const id = targetIdFromLinkText(link.textContent);
			if (id && sections[id]) {
				e.preventDefault();
				sections[id].scrollIntoView({ behavior: 'smooth', block: 'start' });
				// close mobile nav if open
				if (window.innerWidth <= 768) {
					header.style.display = 'none';
				}
			}
		});
	});

	// Mobile nav toggle: show/hide header on small screens
	if (navToggle) {
		navToggle.addEventListener('click', () => {
			if (window.innerWidth > 768) return;
			const isVisible = header.style.display !== 'none' && header.style.display !== '';
			header.style.display = isVisible ? 'none' : 'flex';
			navToggle.setAttribute('aria-expanded', (!isVisible).toString());
		});
	}

	// Active link on scroll
	function onScroll() {
		const scrollPos = window.scrollY + 120; // offset for header height
		let current = 'home';
		Object.keys(sections).forEach(key => {
			const sec = sections[key];
			if (!sec) return;
			const top = sec.offsetTop;
			if (scrollPos >= top) current = key;
		});
		navLinks.forEach(link => {
			const id = targetIdFromLinkText(link.textContent);
			if (id === current) link.classList.add('active'); else link.classList.remove('active');
		});
		// back-to-top visibility
		const btt = document.querySelector('.back-to-top');
		if (btt) btt.style.opacity = (window.scrollY > 300) ? '1' : '0';
	}

	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	// Back to top button
	const back = document.createElement('button');
	back.className = 'back-to-top';
	back.type = 'button';
	back.title = 'Back to top';
	back.style = 'position:fixed;right:20px;bottom:20px;padding:10px 12px;border-radius:6px;background:var(--primary);color:var(--main-color);border:none;box-shadow:0 8px 20px rgba(0,0,0,0.15);opacity:0;transition:opacity 0.25s ease,transform 0.2s ease;z-index:9999;';
	back.textContent = '↑';
	back.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
	document.body.appendChild(back);

	// Simple modal for Apply Now (first CTA link assumed 'Apply Now')
	const applyBtn = document.querySelector('.cta a');
	let lastFocused = null;
	if (applyBtn) {
		applyBtn.addEventListener('click', (e) => {
			e.preventDefault();
			showApplyModal();
		});
	}

	function showApplyModal() {
		// create modal elements
		const overlay = document.createElement('div');
		overlay.className = 'modal-overlay';
		overlay.style = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10000;padding:20px;';

		const dialog = document.createElement('div');
		dialog.className = 'modal-dialog';
		dialog.style = 'width:100%;max-width:720px;background:var(--main-color);padding:24px;border-radius:10px;box-shadow:0 20px 50px rgba(0,0,0,0.3);color:var(--text-dark);';

		dialog.innerHTML = `
			<h3 style="margin-top:0;color:var(--primary)">Apply to School of Growth</h3>
			<p>Complete the short form below and our admissions team will contact you.</p>
			<form class="apply-form">
				<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;">
					<input name="name" placeholder="Full name" required style="flex:1;padding:10px;border:1px solid #ddd;border-radius:6px;">
					<input name="email" type="email" placeholder="Email address" required style="flex:1;padding:10px;border:1px solid #ddd;border-radius:6px;">
				</div>
				<textarea name="message" placeholder="Tell us about your interests" rows="4" style="width:100%;margin-top:12px;padding:10px;border:1px solid #ddd;border-radius:6px;"></textarea>
				<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px;">
					<button type="button" class="modal-cancel" style="padding:10px 14px;border-radius:6px;border:1px solid #ccc;background:#fff;">Cancel</button>
					<button type="submit" class="modal-submit" style="padding:10px 14px;border-radius:6px;border:none;background:var(--primary);color:var(--main-color);">Submit</button>
				</div>
			</form>
		`;

		overlay.appendChild(dialog);
		document.body.appendChild(overlay);

		lastFocused = document.activeElement;
		const firstInput = dialog.querySelector('input[name="name"]');
		if (firstInput) firstInput.focus();

		// handlers
		dialog.querySelector('.modal-cancel').addEventListener('click', closeModal);
		dialog.querySelector('.apply-form').addEventListener('submit', (ev) => {
			ev.preventDefault();
			// simple success state
			dialog.innerHTML = '<h3 style="color:var(--primary)">Thanks!</h3><p>We received your application and will be in touch soon.</p><div style="text-align:right;margin-top:12px;"><button class="modal-close-ok" style="padding:8px 12px;border-radius:6px;border:none;background:var(--primary);color:var(--main-color);">Close</button></div>';
			const ok = dialog.querySelector('.modal-close-ok');
			ok && ok.addEventListener('click', closeModal);
		});

		function closeModal() {
			overlay.remove();
			if (lastFocused) lastFocused.focus();
		}

		// close on overlay click (outside dialog)
		overlay.addEventListener('click', (ev) => {
			if (ev.target === overlay) closeModal();
		});

		// escape key
		document.addEventListener('keydown', function escListener(ev) {
			if (ev.key === 'Escape') {
				closeModal();
				document.removeEventListener('keydown', escListener);
			}
		});
	}

	// Close mobile nav or modals on ESC
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') {
			if (window.innerWidth <= 768 && header) header.style.display = 'none';
		}
	});

	// Ensure header is visible on resize above mobile breakpoint
	window.addEventListener('resize', () => {
		if (window.innerWidth > 768 && header) header.style.display = 'flex';
	});

});

