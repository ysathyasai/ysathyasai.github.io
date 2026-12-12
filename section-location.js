(() => {
    const header = document.querySelector('header');
    if (!header) return;

    const entries = [...header.querySelectorAll('.nav-links a[href^="#"]')]
        .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
        .filter(entry => entry.section);
    if (!entries.length) return;

    let current = null;
    let pending = false;
    function update() {
        pending = false;
        const marker = header.getBoundingClientRect().bottom + 12;
        let next = entries[0];
        for (const entry of entries) {
            if (entry.section.getBoundingClientRect().top > marker) break;
            next = entry;
        }
        if (window.scrollY > 0 &&
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
            next = entries[entries.length - 1];
        }
        if (current === next) return;
        if (current) {
            current.link.classList.remove('active');
            current.link.removeAttribute('aria-current');
        }
        next.link.classList.add('active');
        next.link.setAttribute('aria-current', 'location');
        current = next;
    }
    function schedule() {
        if (pending) return;
        pending = true;
        requestAnimationFrame(update);
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    schedule();
})();
