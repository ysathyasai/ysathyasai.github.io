(() => {
    const form = document.getElementById('contact-form');
    const draft = document.getElementById('contact-draft-link');
    const status = document.getElementById('contact-draft-status');
    if (!form || !draft || !status) return;

    form.addEventListener('input', () => {
        draft.hidden = true;
        draft.removeAttribute('href');
        status.textContent = '';
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(form);
        const name = data.get('name').trim().replace(/[\r\n]+/g, ' ');
        const email = data.get('email').trim();
        const message = data.get('message').trim();
        if (!name || !email || !message) {
            status.textContent = 'Enter a name, email and message before preparing a draft.';
            return;
        }
        const subject = encodeURIComponent('Portfolio message from ' + name);
        const body = encodeURIComponent(message + '\n\nFrom: ' + name + ' (' + email + ')');
        draft.href = 'mailto:ysathyasai.dev@gmail.com?subject=' + subject + '&body=' + body;
        draft.hidden = false;
        status.textContent = 'Draft ready. Nothing has been sent.';
    });
    form.hidden = false;
})();
