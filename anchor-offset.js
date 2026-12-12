(() => {
    const header = document.querySelector('header');
    if (!header) return;

    const updateOffset = () => {
        const gap = Math.ceil(header.getBoundingClientRect().height) + 8;
        document.documentElement.style.setProperty('--anchor-offset', gap + 'px');
    };
    updateOffset();
    if (typeof ResizeObserver === 'function') {
        const observer = new ResizeObserver(updateOffset);
        observer.observe(header);
    } else {
        window.addEventListener('resize', updateOffset, { passive: true });
    }
})();
