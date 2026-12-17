// Mobile menu. Closed links stay out of the tab order on small screens.
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const desktopNav = window.matchMedia('(min-width: 769px)');

function setMenu(open) {
    if (!navMenu || !navToggle) return;
    navMenu.classList.toggle('active', open);
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    const lock = open && !desktopNav.matches;
    document.body.style.overflow = lock ? 'hidden' : '';
    if (desktopNav.matches) {
        navMenu.removeAttribute('inert');
    } else {
        navMenu.toggleAttribute('inert', !open);
    }
}

if (navToggle && navMenu) {
    setMenu(false);
    navToggle.addEventListener('click', () => {
        const open = navToggle.getAttribute('aria-expanded') !== 'true';
        setMenu(open);
        if (!open) navToggle.focus();
    });
    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            if (!desktopNav.matches) {
                setMenu(false);
            }
        });
    });
    document.addEventListener('click', (event) => {
        if (!navMenu.classList.contains('active') || desktopNav.matches) return;
        if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
            setMenu(false);
        }
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navMenu.classList.contains('active') && !desktopNav.matches) {
            setMenu(false);
            navToggle.focus();
        }
    });
    desktopNav.addEventListener('change', () => setMenu(false));
}

// Active navigation link highlighting
const sections = document.querySelectorAll('.section, .hero');
const navItems = document.querySelectorAll('.nav-link');
const isServicesPage = /\/services\/?$/.test(window.location.pathname.replace(/index\.html$/, ''));

if (isServicesPage) {
    navItems.forEach(item => {
        const href = item.getAttribute('href') || '';
        const isServicesLink = href === './' || href.endsWith('/services/') || href.endsWith('/services') || href === 'services/';
        item.classList.toggle('active', isServicesLink);
        if (isServicesLink) {
            item.setAttribute('aria-current', 'page');
        } else {
            item.removeAttribute('aria-current');
        }
    });
} else {
    window.addEventListener('scroll', () => {
        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;

            if (window.pageYOffset >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.classList.remove('active');
            const href = item.getAttribute('href');
            if (href === `#${current}` || (current === '' && href === '#home')) {
                item.classList.add('active');
            }
        });
    });
}

// Tab functionality for About section
const tabButtons = document.querySelectorAll('.tab-button');
const tabPanes = document.querySelectorAll('.tab-pane');

tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetTab = button.getAttribute('data-tab');
        
        // Remove active class from all buttons and panes
        tabButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
        });
        tabPanes.forEach(pane => pane.classList.remove('active'));
        
        // Add active class to clicked button and corresponding pane
        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');
        const targetPane = document.getElementById(`tab-${targetTab}`);
        if (targetPane) {
            targetPane.classList.add('active');
        }
    });

    // Keyboard navigation for tabs
    button.addEventListener('keydown', (e) => {
        const buttons = Array.from(tabButtons);
        const currentIndex = buttons.indexOf(button);
        
        let targetIndex = -1;
        if (e.key === 'ArrowLeft') {
            targetIndex = currentIndex > 0 ? currentIndex - 1 : buttons.length - 1;
        } else if (e.key === 'ArrowRight') {
            targetIndex = currentIndex < buttons.length - 1 ? currentIndex + 1 : 0;
        } else if (e.key === 'Home') {
            targetIndex = 0;
        } else if (e.key === 'End') {
            targetIndex = buttons.length - 1;
        }
        
        if (targetIndex !== -1) {
            e.preventDefault();
            buttons[targetIndex].focus();
            buttons[targetIndex].click();
        }
    });
});

// Multi-category filtering for Projects section
const projectTabButtons = document.querySelectorAll('.project-tab-button');
const projectCards = document.querySelectorAll('#project-grid .work-card');
const projectGrid = document.getElementById('project-grid');

function syncProjectGridState(filter = 'all') {
    if (!projectGrid) return;

    let visibleCount = 0;
    projectCards.forEach(card => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/).filter(Boolean);
        const isVisible = filter === 'all' || categories.includes(filter);
        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
    });

    projectGrid.classList.toggle('is-all', filter === 'all');
    projectGrid.dataset.visibleCount = String(visibleCount);
    const count = document.getElementById('project-count');
    if (count) {
        count.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? '' : 's'}`;
    }
}

document.querySelectorAll('.project-chips').forEach(chipGroup => {
    const chips = Array.from(chipGroup.querySelectorAll(':scope > span'));
    if (chips.length <= 6) return;

    const overflowChips = chips.slice(6);
    overflowChips.forEach(chip => {
        chip.hidden = true;
    });

    const moreChip = document.createElement('span');
    moreChip.className = 'project-chip-more';
    moreChip.textContent = `+${overflowChips.length}`;
    const overflowLabels = overflowChips.map(chip => chip.textContent.trim()).join(', ');
    moreChip.setAttribute('aria-label', `${overflowChips.length} more: ${overflowLabels}`);
    chipGroup.appendChild(moreChip);
});

projectTabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetFilter = button.getAttribute('data-project-filter') || 'all';
        
        projectTabButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });
        
        button.classList.add('active');
        button.setAttribute('aria-pressed', 'true');
        syncProjectGridState(targetFilter);
    });

    // Keyboard navigation for project tabs
    button.addEventListener('keydown', (e) => {
        const buttons = Array.from(projectTabButtons);
        const currentIndex = buttons.indexOf(button);
        
        let targetIndex = -1;
        if (e.key === 'ArrowLeft') {
            targetIndex = currentIndex > 0 ? currentIndex - 1 : buttons.length - 1;
        } else if (e.key === 'ArrowRight') {
            targetIndex = currentIndex < buttons.length - 1 ? currentIndex + 1 : 0;
        } else if (e.key === 'Home') {
            targetIndex = 0;
        } else if (e.key === 'End') {
            targetIndex = buttons.length - 1;
        }
        
        if (targetIndex !== -1) {
            e.preventDefault();
            buttons[targetIndex].focus();
            buttons[targetIndex].click();
        }
    });
});

syncProjectGridState(
    document.querySelector('.project-tab-button.active')?.getAttribute('data-project-filter') || 'all'
);

(function initAboutTabs() {
    const list = document.querySelector('.about-tablist');
    if (!list) return;
    const tabs = Array.from(list.querySelectorAll('[data-about-tab]'));
    const indicator = list.querySelector('.about-indicator');
    const alias = {
        about: 'experience',
        profile: 'experience',
        experience: 'experience',
        education: 'education',
        skills: 'skills',
        leadership: 'leadership',
        credentials: 'credentials'
    };

    function select(name, moveFocus) {
        const tab = tabs.find((item) => item.dataset.aboutTab === name) || tabs[0];
        tabs.forEach((item) => {
            const on = item === tab;
            item.setAttribute('aria-selected', on ? 'true' : 'false');
            item.tabIndex = on ? 0 : -1;
            const panel = document.getElementById(item.getAttribute('aria-controls'));
            if (panel) panel.hidden = !on;
        });
        if (indicator) {
            indicator.style.width = `${tab.offsetWidth}px`;
            indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
        }
        if (moveFocus) tab.focus();
    }

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            select(tab.dataset.aboutTab, false);
            const hash = tab.dataset.aboutTab === 'experience' ? '#about' : `#${tab.dataset.aboutTab}`;
            if (location.hash !== hash) history.replaceState(null, '', hash);
        });
    });

    list.addEventListener('keydown', (event) => {
        const index = tabs.indexOf(document.activeElement);
        if (index < 0) return;
        let next = -1;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next < 0) return;
        event.preventDefault();
        select(tabs[next].dataset.aboutTab, true);
    });

    function fromHash() {
        const key = (location.hash || '').replace('#', '');
        if (alias[key]) select(alias[key], false);
    }

    window.addEventListener('hashchange', fromHash);
    window.addEventListener('resize', () => {
        const current = tabs.find((item) => item.getAttribute('aria-selected') === 'true');
        if (current) select(current.dataset.aboutTab, false);
    });
    fromHash();
    select((alias[(location.hash || '').replace('#', '')]) || 'experience', false);
    window.addEventListener('load', () => {
        const current = tabs.find((item) => item.getAttribute('aria-selected') === 'true');
        if (current) select(current.dataset.aboutTab, false);
    });
})();

const siteHeader = document.querySelector('.navbar');
if (siteHeader) {
    const markHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', markHeader, { passive: true });
    markHeader();
}

(function initHeroVideo() {
    const hero = document.getElementById('home');
    const video = document.getElementById('hero-video');
    const button = document.getElementById('hero-playback');
    if (!hero || !video || !button) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    let userPaused = reduceMotion || saveData;
    const source = 'assets/NYC-Hero.mp4';

    const setUi = (paused) => {
        button.setAttribute('aria-pressed', paused ? 'true' : 'false');
        button.setAttribute('aria-label', paused ? 'Play skyline video' : 'Pause skyline video');
        hero.classList.toggle('is-playing', !paused && Boolean(video.getAttribute('src')));
    };

    const ensureSource = () => {
        if (!video.getAttribute('src')) video.src = source;
    };

    const play = () => {
        ensureSource();
        hero.classList.add('is-playing');
        const attempt = video.play();
        if (attempt && typeof attempt.catch === 'function') {
            attempt.then(() => setUi(false)).catch(() => setUi(true));
        } else {
            setUi(false);
        }
    };

    const pause = (remember) => {
        if (remember) userPaused = true;
        video.pause();
        setUi(true);
    };

    if (userPaused) setUi(true);
    else play();

    button.addEventListener('click', () => {
        if (video.paused || !video.getAttribute('src')) {
            userPaused = false;
            play();
        } else {
            pause(true);
        }
    });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!video.getAttribute('src')) return;
                if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
                    if (!userPaused) play();
                } else {
                    video.pause();
                }
            });
        }, { threshold: [0, 0.25] });
        observer.observe(hero);
    }
})();

(function initCloseDemo() {
    const stage = document.querySelector('[data-demo-stage]');
    const video = document.getElementById('close-demo-video');
    const player = stage && stage.querySelector('.demo-player');
    if (!stage || !video || !player) return;

    const slides = [...stage.querySelectorAll('[data-demo-slide]')];
    const screenButton = player.querySelector('[data-demo-screen]');
    const source = 'assets/Close-Pack-The-Budget-Gap.mp4';
    const desktop = window.matchMedia('(min-width: 900px)');
    let index = 0;

    const setScreenLabel = (open) => {
        if (!screenButton) return;
        screenButton.setAttribute('aria-pressed', open ? 'true' : 'false');
        screenButton.setAttribute('aria-label', open ? 'Exit full screen' : 'Full screen');
    };

    const theater = (open) => {
        if (!desktop.matches) return;
        player.classList.toggle('is-theater', open);
        document.body.style.overflow = open ? 'hidden' : '';
        setScreenLabel(open);
    };

    const show = (next) => {
        index = (next + slides.length) % slides.length;
        slides.forEach((slide, item) => {
            slide.hidden = item !== index;
        });
        if (index !== 0) {
            video.pause();
            theater(false);
        }
        const label = index === 0 ? 'Show the interface' : 'Show the demo';
        stage.querySelectorAll('.demo-arrow').forEach((button) => {
            button.setAttribute('aria-label', label);
        });
    };

    const playInline = () => {
        show(0);
        if (!video.getAttribute('src')) video.src = source;
        if (desktop.matches) video.setAttribute('controlslist', 'nofullscreen');
        else video.removeAttribute('controlslist');
        player.classList.add('is-started');
        const attempt = video.play();
        if (attempt && typeof attempt.catch === 'function') {
            attempt.catch(() => {});
        }
    };

    stage.querySelector('[data-demo-prev]')?.addEventListener('click', () => show(index - 1));
    stage.querySelector('[data-demo-next]')?.addEventListener('click', () => show(index + 1));
    document.querySelectorAll('[data-demo-play]').forEach((control) => {
        control.addEventListener('click', (event) => {
            event.preventDefault();
            playInline();
        });
    });
    screenButton?.addEventListener('click', () => theater(!player.classList.contains('is-theater')));
    player.querySelector('[data-demo-exit]')?.addEventListener('click', () => theater(false));
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && player.classList.contains('is-theater')) theater(false);
    });
    document.addEventListener('fullscreenchange', () => {
        if (!desktop.matches || document.fullscreenElement !== video) return;
        document.exitFullscreen();
        theater(true);
    });
    show(0);
})();

// Add active class styling
const style = document.createElement('style');
style.textContent = `
    .nav-link.active {
        color: var(--text-primary);
    }
    .nav-link.active::after {
        width: 100%;
    }
`;
document.head.appendChild(style);

// Contact draft. No form endpoint is configured, so nothing is posted or marked sent.
const contactForm = document.getElementById('contact-form');
const copyEmailButton = document.getElementById('copy-email');

function fieldError(field) {
    const described = (field.getAttribute('aria-describedby') || '').split(/\s+/).find(Boolean);
    const errorElement = described ? document.getElementById(described) : null;
    if (!errorElement) {
        console.error(`Missing error element for #${field.id}`);
    }
    return errorElement;
}

function validateField(field) {
    const errorElement = fieldError(field);
    const value = field.value.trim();
    let message = '';
    if (field.required && !value) {
        message = 'Enter a value. This field is required.';
    } else if (field.type === 'email' && value && !field.checkValidity()) {
        message = 'Enter an email address with a name and a domain.';
    } else if (field.maxLength > 0 && value.length > field.maxLength) {
        message = `Use ${field.maxLength} characters or fewer.`;
    }
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorElement) errorElement.textContent = message;
    field.classList.toggle('error', Boolean(message));
    return !message;
}

if (copyEmailButton) {
    let copyTimer = 0;
    const tip = copyEmailButton.querySelector('.icon-tip');
    const showCopied = (copied) => {
        copyEmailButton.classList.toggle('is-copied', copied);
        copyEmailButton.setAttribute('aria-label', copied ? 'Copied' : 'Copy email');
        if (tip) tip.textContent = copied ? 'Copied' : 'Copy email';
    };
    copyEmailButton.addEventListener('click', async () => {
        const email = copyEmailButton.dataset.email || '';
        const status = document.getElementById('copy-status');
        try {
            await navigator.clipboard.writeText(email);
            if (status) status.textContent = `Copied ${email}.`;
            showCopied(true);
            clearTimeout(copyTimer);
            copyTimer = setTimeout(() => showCopied(false), 2000);
        } catch (error) {
            showCopied(false);
            if (status) status.textContent = `Copy failed. Email ${email} directly.`;
            if (tip) tip.textContent = 'Copy failed';
        }
    });
}

if (contactForm) {
    const fields = ['contact-name', 'contact-email', 'contact-subject', 'contact-message']
        .map((id) => document.getElementById(id))
        .filter(Boolean);
    const status = document.getElementById('contact-status');

    const readyToValidate = (field) => field.dataset.touched === 'true' || contactForm.dataset.submitted === 'true';

    fields.forEach((field) => {
        field.addEventListener('input', () => {
            if (field.value.length > 0) field.dataset.touched = 'true';
            if (readyToValidate(field)) validateField(field);
        });
        field.addEventListener('blur', () => {
            if (readyToValidate(field)) validateField(field);
        });
    });

    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();
        contactForm.dataset.submitted = 'true';
        const results = fields.map((field) => ({ field, valid: validateField(field) }));
        const firstInvalid = results.find((result) => !result.valid);
        if (firstInvalid) {
            firstInvalid.field.focus();
            if (status) status.textContent = 'Fix the highlighted fields. Nothing was sent.';
            return;
        }
        const draft = new FormData(contactForm);
        const mailto = `mailto:chaluska@muhlenberg.edu?subject=${encodeURIComponent(draft.get('subject'))}&body=${encodeURIComponent(`Name: ${draft.get('name')}\nEmail: ${draft.get('email')}\n\n${draft.get('message')}`)}`;
        if (status) {
            status.textContent = 'Your email app should open with this draft. Send it there. This page did not deliver the message, and your text is still here.';
        }
        window.__lastMailto = mailto;
        if (!navigator.webdriver) {
            window.location.href = mailto;
        }
    });
}

// Highlight hero index rail on scroll
(function initHeroRail() {
    const items = document.querySelectorAll('.hero-rail-item');
    if (!items.length) return;

    const map = [
        { id: 'home', el: items[0] },
        { id: 'about', el: items[1] },
        { id: 'services', el: items[2] },
        { id: 'projects', el: items[3] },
        { id: 'contact', el: items[4] }
    ];

    const sync = () => {
        let current = 'home';
        map.forEach(({ id }) => {
            const section = document.getElementById(id);
            if (section && window.pageYOffset >= section.offsetTop - 140) {
                current = id;
            }
        });
        map.forEach(({ id, el }) => {
            el.classList.toggle('active', id === current);
        });
    };

    window.addEventListener('scroll', sync, { passive: true });
    sync();
})();

// Live UTC clock in status bar
(function initStatusClock() {
    const clock = document.getElementById('status-clock');
    if (!clock) return;

    const tick = () => {
        const now = new Date();
        const hh = String(now.getUTCHours()).padStart(2, '0');
        const mm = String(now.getUTCMinutes()).padStart(2, '0');
        const ss = String(now.getUTCSeconds()).padStart(2, '0');
        clock.textContent = `UTC ${hh}:${mm}:${ss}`;
    };

    tick();
    setInterval(tick, 1000);
})();

// Ambient terminal canvas — visible drifting ticks, dots, and faint trails
(function initAmbientCanvas() {
    return;
    const canvas = document.getElementById('ambient-canvas');
    const ambientRoot = document.getElementById('ambient-bg');
    if (!canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
        canvas.style.display = 'none';
        return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId = 0;
    let particles = [];
    let sparks = [];
    let running = true;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;

    const setPaused = (paused) => {
        if (ambientRoot) ambientRoot.classList.toggle('is-paused', paused);
        if (paused) {
            running = false;
            cancelAnimationFrame(animationId);
            return;
        }
        if (!running) {
            running = true;
            draw();
        }
    };

    const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const density = isMobile ? 52000 : 42000;
        const count = Math.max(isMobile ? 14 : 18, Math.min(isMobile ? 24 : 32, Math.floor((width * height) / density)));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.4) * 0.28,
            size: Math.random() > 0.65 ? 2 : 1.2,
            alpha: 0.28 + Math.random() * 0.35,
            tick: Math.random() > 0.7
        }));

        sparks = Array.from({ length: isMobile ? 3 : 5 }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            len: 40 + Math.random() * 70,
            speed: 0.7 + Math.random() * 1.1,
            alpha: 0.16 + Math.random() * 0.25
        }));
    };

    const draw = () => {
        if (!running) return;
        ctx.clearRect(0, 0, width, height);

        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < -30) p.x = width + 30;
            if (p.x > width + 30) p.x = -30;
            if (p.y < -30) p.y = height + 30;
            if (p.y > height + 30) p.y = -30;

            ctx.beginPath();
            ctx.fillStyle = `rgba(184, 196, 214, ${p.alpha})`;
            if (p.tick) {
                ctx.fillRect(p.x, p.y, 10 + p.size * 5, 1.5);
                ctx.fillStyle = `rgba(90, 134, 176, ${p.alpha * 0.7})`;
                ctx.fillRect(p.x + 12 + p.size * 5, p.y, 3, 1.5);
            } else {
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (const s of sparks) {
            s.x += s.speed;
            if (s.x > width + 120) {
                s.x = -120;
                s.y = Math.random() * height;
            }
            const grad = ctx.createLinearGradient(s.x, s.y, s.x + s.len, s.y);
            grad.addColorStop(0, 'rgba(90, 134, 176, 0)');
            grad.addColorStop(0.5, `rgba(232, 238, 247, ${s.alpha})`);
            grad.addColorStop(1, 'rgba(90, 134, 176, 0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x + s.len, s.y);
            ctx.stroke();
        }

        animationId = requestAnimationFrame(draw);
    };

    resize();
    draw();

    let resizeTimer = null;
    window.addEventListener(
        'resize',
        () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resize, 120);
        },
        { passive: true }
    );

    document.addEventListener('visibilitychange', () => {
        setPaused(document.hidden);
    });

    if ('IntersectionObserver' in window && ambientRoot) {
        const canvasObserver = new IntersectionObserver((entries) => {
            setPaused(document.hidden || !entries.some((entry) => entry.isIntersecting));
        });
        canvasObserver.observe(ambientRoot);
    }

    motionQuery.addEventListener('change', (event) => {
        if (event.matches) {
            setPaused(true);
            canvas.style.display = 'none';
        }
    });
})();
