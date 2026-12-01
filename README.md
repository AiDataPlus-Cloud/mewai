# MewAi

Premium Hindi-English chatbot UI with Cohere chat and image-prompt generation, plus Perchance image generation.

## Files
- `index.html` — frontend (GitHub Pages)
- `worker.js` — Cloudflare Worker proxy; keeps the Cohere key server-side

## 1. Get a Cohere API key
Create a trial/evaluation key at https://dashboard.cohere.com/api-keys . API usage is subject to Cohere's plan and rate limits.

## 2. Deploy the secure Worker
1. Sign in to Cloudflare and open **Workers & Pages**.
2. Create a Worker (for example, `mewai-api`).
3. Paste the contents of `worker.js` into the Worker editor and deploy.
4. Open Worker **Settings → Variables and Secrets**.
5. Add a secret named `COHERE_API_KEY` and paste your Cohere key. Do not put the key in `index.html`, GitHub, or public chat.
6. Add a text variable `ALLOWED_ORIGIN` with your exact website origin, for example `https://YOUR-USERNAME.github.io` (no trailing slash). If you use a custom domain, use that origin instead.
7. Optionally add `COHERE_MODEL` if your Cohere account supports a different model. Default is `command-a-plus-05-2026`.
8. Deploy again and copy the Worker URL, e.g. `https://mewai-api.YOUR-SUBDOMAIN.workers.dev`.

## 3. Connect the Worker URL
In `index.html`, find:
```js
const API_BASE='https://YOUR-MEWAI-WORKER.workers.dev';
```
Replace it with your actual Worker URL (without a slash at the end), commit the change, and enable GitHub Pages from repository **Settings → Pages → Deploy from branch → main / root**.

## 4. Try it
- Chat: send a message; Cohere replies in Hindi or English.
- Create image: enter an idea and press **Create image**. Cohere expands it into an image prompt. Press **Generate image**; Perchance returns the image into the same chat card.
- Perchance generation uses its public image iframe flow. Availability/limits are controlled by Perchance and can change.

## Important
- Cohere trial keys are limited and may have rate limits or model access restrictions. If the default model is unavailable, set `COHERE_MODEL` to a model enabled for your key.
- Never commit API keys.
- Perchance's free generator integration depends on its iframe/message API and may change; it is not a guaranteed unlimited service.
- For production, add rate limiting and abuse protection to the Worker.
