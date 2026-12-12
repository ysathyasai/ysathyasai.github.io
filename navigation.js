(() => {
    const toggle = document.getElementById('hamburger');
    const links = document.getElementById('navLinks');
    const nav = toggle?.closest('nav');
    if (!toggle || !links || !nav || typeof matchMedia !== 'function') return;

    const mobile = matchMedia('(max-width: 768px)');
    let open = false;
    function render() {
        toggle.hidden = !mobile.matches;
        links.hidden = mobile.matches && !open;
        toggle.setAttribute('aria-expanded', String(mobile.matches && open));
    }
    function close(restoreFocus) {
        if (!open) return;
        open = false;
        render();
        if (restoreFocus && mobile.matches) toggle.focus();
    }
    toggle.addEventListener('click', () => {
        if (!mobile.matches) return;
        open = !open;
        render();
    });
    document.addEventListener('focusin', event => {
        if (open && !nav.contains(event.target)) close(false);
    });
    nav.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !open) return;
        event.preventDefault();
        close(true);
    });
    nav.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (link) close(links.contains(document.activeElement));
    });
    const resize = () => {
        const focusedToggle = document.activeElement === toggle;
        const focusedLink = links.contains(document.activeElement);
        open = false;
        render();
        if (mobile.matches && focusedLink) toggle.focus();
        if (!mobile.matches && focusedToggle) links.querySelector('a')?.focus();
    };
    if (mobile.addEventListener) mobile.addEventListener('change', resize);
    else if (mobile.addListener) mobile.addListener(resize);

    nav.setAttribute('data-menu-ready', '');
    render();
})();
