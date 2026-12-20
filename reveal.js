(() => {
    const selectors = [
        '.hero .display-title',
        '.hero .hero-lead',
        '.hero .hero-note',
        '.hero .hero-cta',
        '.about-statement',
        '.about-photo-box',
        '.about-right',
        '.exp-hero-title',
        '.exp-band',
        '.promise-title',
        '.promise-card',
        '.work-hero-title',
        '.work-subcopy',
        '.case-card',
        '.process-title',
        '.process-lead',
        '.process-card',
        '.tools-title',
        '.tools-lead',
        '.tools-globe-wrap',
        '.contact-title',
        '.contact-info',
        '.contact-form-card'
    ];

    const targets = [...document.querySelectorAll(selectors.join(','))];
    if (!targets.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-visible'));
        return;
    }

    // Kasih stagger tipis per grup saudara (max 240ms biar nggak kelamaan)
    const siblingCounters = new Map();
    targets.forEach((el) => {
        el.classList.add('reveal-up');
        const parent = el.parentElement;
        if (parent && (parent.matches('.exp-rows, .promise-grid, .process-grid, .case-stack'))) {
            const idx = siblingCounters.get(parent) || 0;
            siblingCounters.set(parent, idx + 1);
            el.classList.add('reveal-stagger');
            el.style.setProperty('--reveal-delay', `${Math.min(idx * 75, 240)}ms`);
        }
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target); // animasi sekali aja pas masuk layar
            });
        },
        {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        }
    );

    // Elemen yang udah kelihatan di viewport awal langsung muncul
    requestAnimationFrame(() => {
        targets.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.96) {
                el.classList.add('is-visible');
                observer.unobserve(el);
            } else {
                observer.observe(el);
            }
        });
    });
})();