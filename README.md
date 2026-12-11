# wiff

A local-only perfume catalogue you sort into your own folders, with a receipt-printer breakdown of each fragrance's notes.

<p>
  <img src="screenshots/folder.jpg" width="49%" alt="The men folder: a grid of bottles with a search box" />
  <img src="screenshots/detail.jpg" width="49%" alt="Aventus open: bottle photo beside a receipt of its notes and accords" />
</p>

## Run it

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Using it

- The home page is a desktop of folders: men, women, unisex, your own folders, `notes.md` and settings.
- Drag a bottle onto a folder in the dock to file it. A bottle can sit in several folders.
- Search any folder by perfume name or note.
- Open a bottle to print its receipt: top, heart and base notes, accords, seasons, longevity and projection.
- Settings lets you make, rename, hide and delete folders, load a sample collection, and export or import your data as JSON.

## Links

- `?f=men|women|unisex|notes|settings|<folder id>` opens a folder.
- `#p=<slug>` opens a perfume, e.g. `#p=creed-aventus-edp`.
- `/?demo` adds two sample folders (dev only).

## Data

Everything lives in your browser's IndexedDB. Nothing is sent anywhere except optional Fragella lookups, which use your own API key.

To swap the drawn 3D bottle for a real model, drop `<slug>.glb` into `public/models/`.

## Stack

Vite, React, TypeScript, Tailwind, Motion, react-three-fiber and Dexie.

## License

MIT
