const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const header = document.querySelector('.site-header');
const parallaxImages = document.querySelectorAll('.project-image-wrap, .work-image');
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);

let scrollFrame = 0;
function updateScroll() {
	const scrollable = document.documentElement.scrollHeight - window.innerHeight;
	progress.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
	header.classList.toggle('is-scrolled', window.scrollY > 24);
	if (!motionPreference.matches && finePointer.matches) {
		parallaxImages.forEach(image => {
			const bounds = image.getBoundingClientRect();
			if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
				image.style.setProperty('--parallax', `${(bounds.top + bounds.height / 2 - window.innerHeight / 2) * -0.025}px`);
			}
		});
	}
	scrollFrame = 0;
}
window.addEventListener('scroll', () => {
	if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}, { passive: true });
window.addEventListener('resize', updateScroll, { passive: true });
updateScroll();

if (!motionPreference.matches) {
	let wordIndex = 0;
	document.querySelectorAll('.intro h1, .intro-description').forEach(element => {
		element.setAttribute('aria-label', element.textContent);
		const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
		const textNodes = [];
		while (walker.nextNode()) textNodes.push(walker.currentNode);
		textNodes.forEach(node => {
			const fragment = document.createDocumentFragment();
			node.textContent.split(/(\s+)/).forEach(part => {
				if (!part || /^\s+$/.test(part)) {
					fragment.append(document.createTextNode(part));
					return;
				}
				const mask = document.createElement('span');
				const word = document.createElement('span');
				mask.className = 'reveal-word-mask';
				word.className = 'reveal-word';
				word.style.animationDelay = `${wordIndex++ * 65}ms`;
				word.textContent = part;
				mask.append(word);
				fragment.append(mask);
			});
			node.replaceWith(fragment);
		});
	});

	if ('IntersectionObserver' in window) {
		const observer = new IntersectionObserver(entries => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
					if (entry.target.matches('h1, h2, h3')) scrambleHeading(entry.target);
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.08 });
		document.querySelectorAll('main > section:not(.intro):not(.gallery-page)').forEach(section => {
			section.classList.add('scroll-reveal');
			observer.observe(section);
		});
		document.querySelectorAll('.project-image-wrap, .work-image, .gallery-image').forEach(image => {
			image.classList.add('image-reveal');
			observer.observe(image);
		});
		document.querySelectorAll('.work-card, .gallery-grid figure').forEach((card, index) => {
			card.style.setProperty('--reveal-delay', `${index % 4 * 90}ms`);
			card.classList.add('card-reveal');
			observer.observe(card);
		});
		document.querySelectorAll('main h2, main h3, .gallery-page h1').forEach(heading => observer.observe(heading));
	}
}

function scrambleHeading(heading) {
	heading.setAttribute('aria-label', heading.innerText.replace(/\s+/g, ' ').trim());
	const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
	const nodes = [];
	while (walker.nextNode()) nodes.push({ node: walker.currentNode, text: walker.currentNode.textContent });
	const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
	const start = performance.now();
	function animate(now) {
		const progress = Math.min((now - start) / 400, 1);
		nodes.forEach(({ node, text }) => {
			node.textContent = Array.from(text, (character, index) => {
				if (progress === 1 || /\s/.test(character) || index / text.length < progress) return character;
				return characters[Math.floor(Math.random() * characters.length)];
			}).join('');
		});
		if (progress < 1 && !motionPreference.matches) requestAnimationFrame(animate);
		else nodes.forEach(({ node, text }) => { node.textContent = text; });
	}
	requestAnimationFrame(animate);
}

const circleText = document.querySelector('.intro-mark small');
if (circleText) {
	const characters = Array.from(circleText.textContent);
	circleText.textContent = '';
	circleText.style.setProperty('--characters', characters.length);
	characters.forEach((character, index) => {
		const letter = document.createElement('span');
		letter.textContent = character;
		letter.style.setProperty('--index', index);
		circleText.append(letter);
	});
}

if (finePointer.matches && !motionPreference.matches) {
	const cursor = document.createElement('div');
	cursor.className = 'custom-cursor';
	cursor.setAttribute('aria-hidden', 'true');
	cursor.innerHTML = '<span></span><span></span>';
	document.body.append(cursor);
	let pointerFrame = 0;
	window.addEventListener('pointermove', event => {
		if (motionPreference.matches || event.pointerType !== 'mouse' || pointerFrame) return;
		const { clientX, clientY } = event;
		pointerFrame = requestAnimationFrame(() => {
			document.documentElement.style.setProperty('--pointer-x', `${clientX}px`);
			document.documentElement.style.setProperty('--pointer-y', `${clientY}px`);
			document.body.classList.add('has-pointer');
			cursor.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
			pointerFrame = 0;
		});
	}, { passive: true });
	window.addEventListener('pointerout', event => {
		if (!event.relatedTarget) document.body.classList.remove('has-pointer');
	});
	document.addEventListener('pointerover', event => {
		cursor.classList.toggle('is-hovering', Boolean(event.target.closest('a, button, img, .project-image-wrap')));
	});
}

const copyButton = document.querySelector('.copy-email');
if (copyButton) {
	copyButton.addEventListener('click', async () => {
		const status = document.querySelector('.copy-status');
		try {
			await navigator.clipboard.writeText('arshsharma25252@gmail.com');
			copyButton.textContent = 'Copied!';
			status.textContent = 'Email address copied.';
			window.setTimeout(() => { copyButton.textContent = 'Copy'; status.textContent = ''; }, 2500);
		} catch {
			status.textContent = 'Copy unavailable. Select the email address to copy it.';
		}
	});
}

document.addEventListener('click', event => {
	const link = event.target.closest('a[href]');
	if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download') || motionPreference.matches) return;
	const destination = new URL(link.href, location.href);
	if (destination.origin !== location.origin || !/(?:^|\/)(?:index|3d|glitch)\.html$/.test(destination.pathname) || destination.pathname === location.pathname) return;
	event.preventDefault();
	document.body.classList.add('page-exit');
	window.setTimeout(() => { location.href = destination.href; }, 220);
});
window.addEventListener('pageshow', () => document.body.classList.remove('page-exit'));

document.querySelectorAll('img[data-fallback]').forEach(image => {
	const placeholder = image.parentElement.querySelector('.image-placeholder');
	if (placeholder) placeholder.hidden = true;
	const showFallback = () => {
		image.hidden = true;
		if (placeholder) placeholder.hidden = false;
		const trigger = image.closest('.gallery-trigger');
		if (trigger) trigger.disabled = true;
	};
	image.addEventListener('error', showFallback);
	if (image.complete && !image.naturalWidth) showFallback();
});

const lightbox = document.querySelector('.lightbox');
if (lightbox) {
	const lightboxImage = lightbox.querySelector('img');
	const lightboxCaption = lightbox.querySelector('.lightbox-caption');
	document.querySelectorAll('.gallery-trigger').forEach(trigger => {
		trigger.addEventListener('click', () => {
			const image = trigger.querySelector('img');
			lightboxImage.src = image.src;
			lightboxImage.alt = image.alt;
			lightboxCaption.textContent = image.alt;
			lightbox.showModal();
		});
	});
	function closeLightbox() {
		if (motionPreference.matches) { lightbox.close(); return; }
		lightbox.classList.add('is-closing');
		window.setTimeout(() => { lightbox.close(); lightbox.classList.remove('is-closing'); }, 220);
	}
	lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
	lightbox.addEventListener('keydown', event => {
		if (event.key === 'Escape') {
			event.preventDefault();
			closeLightbox();
		}
	});
	lightbox.addEventListener('click', event => {
		if (event.target === lightbox) closeLightbox();
	});
}