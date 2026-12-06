# Faculty (`edu-platform-frontend`)

> Note: This frontend was written with AI.

## Proxy

`vite.config.js` forwards `/api/*` from `http://127.0.0.1:5173` to `http://localhost:5057` (overrideable via `VITE_BACKEND_TARGET`):

```js
proxy: {
  '/api': {
    target: process.env.VITE_BACKEND_TARGET || 'http://localhost:5057',
    changeOrigin: true,
    secure: false,
    rewrite: (path) => path.replace(/^\/api/, ''),
  },
}
```

## Commands

```bash
# Install dependencies
npm install

# Start Vite dev server on http://127.0.0.1:5173
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```
