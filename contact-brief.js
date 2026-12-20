(() => {
    const form = document.getElementById('contactForm');
    const toggleBtn = document.getElementById('toggleBriefBtn');
    const briefPanel = document.getElementById('briefPanel');
    const chipsWrap = document.getElementById('briefScopeChips');
    const timelineInput = document.getElementById('briefTimeline');
    const goalInput = document.getElementById('briefGoal');
    const feedback = document.getElementById('contactFeedback');
    if (!form) return;

    let selectedScope = 'Android App (Kotlin)';

    if (toggleBtn && briefPanel) {
        toggleBtn.addEventListener('click', () => {
            const isOpen = !briefPanel.hidden;
            briefPanel.hidden = isOpen;
            toggleBtn.setAttribute('aria-expanded', String(!isOpen));
            toggleBtn.textContent = isOpen ? 'OPEN' : 'CLOSE';
        });
    }

    if (chipsWrap) {
        chipsWrap.addEventListener('click', (e) => {
            const btn = e.target.closest('.brief-chip');
            if (!btn) return;
            chipsWrap.querySelectorAll('.brief-chip').forEach((el) => el.classList.remove('is-active'));
            btn.classList.add('is-active');
            selectedScope = btn.dataset.scope || btn.textContent.trim();
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const name = String(data.get('name') || '').trim();
        const email = String(data.get('email') || '').trim();
        const phone = String(data.get('phone') || '').trim();
        const message = String(data.get('message') || '').trim();

        if (!name || !email) {
            if (feedback) feedback.textContent = 'Please fill in your name and email first.';
            return;
        }

        const briefLines = [
            `Name: ${name}`,
            `Email: ${email}`,
            phone ? `Phone: ${phone}` : null,
            `Scope: ${selectedScope}`,
            timelineInput?.value.trim() ? `Timeline: ${timelineInput.value.trim()}` : null,
            goalInput?.value.trim() ? `Goal: ${goalInput.value.trim()}` : null,
            message ? `\nMessage:\n${message}` : null
        ].filter(Boolean).join('\n');

        const subject = encodeURIComponent(`Project Inquiry — ${selectedScope} (${name})`);
        const body = encodeURIComponent(briefLines);

        if (feedback) {
            feedback.textContent = 'Brief ready — opening your email client...';
        }
        window.location.href = `mailto:hello@davidsurya.dev?subject=${subject}&body=${body}`;
    });
})();