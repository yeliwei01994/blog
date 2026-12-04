## Development

The Vite and React 19 frontend lives in `apps/web`. Run these commands from the repository root.

```sh
npm --prefix apps/web run dev
npm --prefix apps/web run build
npm --prefix apps/web run test -- --run
npm --prefix apps/web run check
npm --prefix apps/web run verify
```

Development and production builds regenerate diary content before starting Vite. The verify script builds the site, runs all frontend tests once, and checks TypeScript.

The Node.js guestbook API lives in `apps/guestbook-api`. Its development server reads that package’s `.env` and uses PostgreSQL. Its tests use an injected query client.

```sh
npm --prefix apps/guestbook-api run dev
npm --prefix apps/guestbook-api test
npm --prefix apps/guestbook-api run check
```
