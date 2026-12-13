document.getElementById('year').textContent = new Date().getFullYear();

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const header = document.querySelector('.site-header');
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);

let scrollFrame = 0;
function updateScroll() {
	const scrollable = document.documentElement.scrollHeight - window.innerHeight;
	progress.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
	header.classList.toggle('is-scrolled', window.scrollY > 24);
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
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.08 });
		document.querySelectorAll('main > section:not(.intro):not(.gallery-page)').forEach(section => {
			section.classList.add('scroll-reveal');
			observer.observe(section);
		});
	}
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

if (finePointer.matches) {
	let pointerFrame = 0;
	window.addEventListener('pointermove', event => {
		if (motionPreference.matches || event.pointerType !== 'mouse' || pointerFrame) return;
		const { clientX, clientY } = event;
		pointerFrame = requestAnimationFrame(() => {
			document.documentElement.style.setProperty('--pointer-x', `${clientX}px`);
			document.documentElement.style.setProperty('--pointer-y', `${clientY}px`);
			document.body.classList.add('has-pointer');
			pointerFrame = 0;
		});
	}, { passive: true });
	window.addEventListener('pointerout', event => {
		if (!event.relatedTarget) document.body.classList.remove('has-pointer');
	});

	document.querySelectorAll('.project-image-wrap, .other-link, .button:not(:disabled)').forEach(element => {
		let frame = 0;
		element.addEventListener('pointermove', event => {
			if (motionPreference.matches || event.pointerType !== 'mouse' || frame) return;
			const bounds = element.getBoundingClientRect();
			const x = (event.clientX - bounds.left) / bounds.width - 0.5;
			const y = (event.clientY - bounds.top) / bounds.height - 0.5;
			frame = requestAnimationFrame(() => {
				if (element.classList.contains('button')) {
					element.style.transform = `translate(${x * 6}px, ${y * 6}px)`;
				} else {
					element.style.transform = `perspective(1000px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg)`;
				}
				frame = 0;
			});
		});
		element.addEventListener('pointerleave', () => {
			cancelAnimationFrame(frame);
			frame = 0;
			element.style.transform = '';
		});
	});
}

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
	lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
	lightbox.addEventListener('keydown', event => {
		if (event.key === 'Escape') {
			event.preventDefault();
			lightbox.close();
		}
	});
	lightbox.addEventListener('click', event => {
		if (event.target === lightbox) lightbox.close();
	});
}