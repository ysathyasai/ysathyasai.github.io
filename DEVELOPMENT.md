# Develop the GitHub Pages portfolio locally

This repository serves a single static portfolio. There is no package install,
bundler, API key, or server-side contact handler. The historical README is a
separate post.

## Preview

From the repository root with Python 3:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/` in a browser. Use `/#about`, `/#projects`, or
`/#contact` to check direct section links. Press Ctrl+C in the terminal to stop
the server.

## Run the source checks

Use Node.js 24, the version selected by the Pages source workflow:

```sh
node --test --test-reporter=tap "tests/*.test.mjs"
```

These tests run without an email app or an internet connection. They check
navigation and anchors, responsive style rules, accessibility-related markup,
and the local draft behavior. A passing run does not verify the deployed page.

## Where changes go

- [index.html](index.html): page content, inline styles, and decorative icons.
- [navigation.js](navigation.js): mobile menu and keyboard behavior.
- [anchor-offset.js](anchor-offset.js): sticky header offset for section links.
- [section-location.js](section-location.js): current section indication.
- [contact.js](contact.js): validates the form and builds a local email draft.
- [tests/](tests/): source and JavaScript regression tests.

When updating the page, check a narrow viewport and navigate with Tab. With
JavaScript disabled, the section links and direct email link should still work;
the enhanced draft form should stay hidden. To check the draft form, enter
synthetic text and stop at **Draft ready**. Preparing the draft neither sends nor
stores the message. Opening the generated link hands the draft to an email app.
