(() => {
    const form = document.getElementById('contact-form');
    const draft = document.getElementById('contact-draft-link');
    const status = document.getElementById('contact-draft-status');
    if (!form || !draft || !status) return;

    const messageLabels = {name: 'name', email: 'email address', message: 'message'};
    let invalidField = null;

    form.addEventListener('input', event => {
        if (event.target === invalidField) {
            invalidField.removeAttribute('aria-invalid');
            invalidField = null;
        }
        draft.hidden = true;
        draft.removeAttribute('href');
        if (!invalidField) status.textContent = '';
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(form);
        const name = data.get('name').trim().replace(/[\r\n]+/g, ' ');
        const email = data.get('email').trim();
        const message = data.get('message').trim();
        const missing = !name ? 'name' : !email ? 'email' : !message ? 'message' : null;
        if (invalidField) {
            invalidField.removeAttribute('aria-invalid');
            invalidField = null;
        }
        if (missing) {
            invalidField = form.elements.namedItem(missing);
            invalidField.setAttribute('aria-invalid', 'true');
            status.textContent = 'Enter your ' + messageLabels[missing] + ' before preparing a draft.';
            invalidField.focus();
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
