# MewAi

Premium Hindi-English chatbot UI. Configuration is browser-local: Cohere API key, image-generation toggle, and system prompt are stored in this browser's `localStorage`.

## Browser-only setup
1. Publish the repository with GitHub Pages.
2. Open MewAi and press the **⚙ Configuration** icon.
3. Paste your own Cohere API key.
4. Set **Image generation enabled** as desired.
5. Customize the **System prompt** and press **Save settings**.

The settings are saved in this browser only. They are not synchronized to another device or browser. Clearing site data removes them.

## Important browser-only limitations
- This version calls Cohere directly from browser JavaScript. Cohere's API requires a bearer API key, and browser cross-origin requests may be blocked by CORS. If the browser reports a CORS/network error, there is no client-side workaround that can reliably fix it; a server-side proxy would be required, but this project configuration intentionally does not use one.
- The API key is stored in localStorage and can be read by scripts running on the same site. Use only your own key, never use a shared/public device, and do not publish your key in the repository.
- Perchance image generation uses its public iframe/message flow. Availability, limits, and compatibility can change.
- Cohere usage is subject to your account's model access, rate limits, and billing/trial restrictions.

## Files
- `index.html` — UI, settings modal, localStorage, direct Cohere calls, Perchance image flow
- `worker.js` — optional older proxy example; not used by this browser-only UI
