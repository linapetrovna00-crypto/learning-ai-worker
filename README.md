# Learning AI Worker

Cloudflare Worker proxy for the learning app.

Files:
- `index.js` — Worker source
- `wrangler.toml` — Cloudflare Worker configuration

The Gemini API key is NOT stored in this repository. It must remain in the Cloudflare Worker secret named `GEMINI_API_KEY`.

Configured GitHub Pages origin:
`https://linapetrovna00-crypto.github.io`

Model: `gemini-3.8-flash`, using the Gemini `generateContent` REST endpoint.

Use only fictional training scenarios and synthetic dialogue. Never send real people's conversations or personal data.

CORS is not authentication. Before wider/public use, add request authentication and rate limiting.
Build trigger.
