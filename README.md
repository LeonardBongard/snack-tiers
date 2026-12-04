# Snack Tiers

Drag snacks into a tier list, send the link to a friend, and see your two lists side by side.

- No account, no name, no cookies, no analytics, no third-party requests.
- Your list is turned into a code that lives in the address after the `#`, which browsers
  never send to a server. Sharing is sending that link yourself.
- The page's security policy (`connect-src 'none'`) stops it from making any network call
  after it has loaded.
- The "twin" on the result screen is simulated (2,000 made-up lists generated in the
  browser) and is labelled as such. The real comparison is with a friend.

The web host still sees ordinary page requests (IP address, time), as any host does.
It never sees a list or a code.

## Run locally

```
npm ci
npm run dev        # http://127.0.0.1:4301
```

## Build

```
npm run build      # static files in dist/
```

`base` is `./`, so `dist/` works from any path, including a GitHub Pages project site.

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`, which builds and publishes `dist/`
to GitHub Pages. In the repository settings, Pages → Source must be "GitHub Actions".

## Links

- `…/#c=<code>`: someone's list. The opener makes their own and then sees both.
- `…/#a=<code>&c=<code>`: two lists, shown side by side straight away.
- `…/#me=<code>`: your own result, restored on reload.
