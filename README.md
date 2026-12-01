# MewAi

Premium Hindi-English chatbot UI with **browser-only configuration**. Cohere API key, image-generation toggle, and system prompt are saved in this browser's `localStorage`.

## Setup
1. Publish this repository with GitHub Pages.
2. Open the website and click **⚙ Configuration**.
3. Enter your Cohere API key.
4. Turn image generation on/off.
5. Edit the system prompt if desired, then click **Save settings**.

Settings remain in this browser only; they are not synced to other devices. Clearing site data removes them.

## Browser-only design
- The frontend calls Cohere's Chat API directly from the browser.
- No backend, serverless Worker, or database is used.
- Image prompt creation uses Cohere; image generation uses the public Perchance iframe/message flow. Perchance availability and interface may change.

## Security and limitations
- Your Cohere key is stored in `localStorage` and sent directly from the browser to Cohere. Any JavaScript running on this website could potentially read it. Use your own key, do not use a shared device, and never commit the key to GitHub.
- Cohere model access, trial/production limits, and billing depend on your Cohere account.
- Browser direct API requests depend on Cohere's CORS support. If a browser network/CORS error occurs, a backend proxy would normally be needed, but this version intentionally avoids one.
- GitHub Pages is static hosting; it does not provide a backend for this app.

## Main file
- `index.html` — UI, configuration panel, localStorage settings, direct Cohere calls, and Perchance image flow.
