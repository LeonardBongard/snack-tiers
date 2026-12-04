# Snack Tiers

Drag snacks into a tier list, send the link to a friend, and see your two lists side by side.

- No account, no name, no cookies, no analytics, no third-party requests.
- Your list is turned into a code that lives in the address after the `#`, which browsers
  never send to a server. Sharing is sending that link yourself.
- The only call the page makes after loading is for `board.json` from its own address.
  It is the same file for every visitor and says nothing about them. The security policy
  (`connect-src 'self'`) blocks every other address.
- The "twin" on the result screen is the nearest list on the board, picked in the
  visitor's browser. With an empty board there is no twin, only your own shape.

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

## The board

`public/board.json` holds the lists people chose to donate: long codes only, no names.
It is public, like the rest of the repo. Lists are added by hand, when someone sends
you their link or long code and wants it on the board:

```
npm run board:add -- "<their link or long code>"
git commit -am "Board: add a list" && git push
```

Duplicates, typos and short codes are rejected. To take a list off again:

```
npm run board:remove -- "<their link or long code>"
```

Removing a list from the file does not erase it from the repo's git history.
