# Adding photos

1. Put your image files (`.jpg`, `.png`, or `.webp`) right in this `photos/` folder.
2. Open `../photos.js` and add each photo to the `PHOTOS` list:

```js
const PHOTOS = [
  {
    src: "photos/sunset.jpg",
    title: "Evening sky",
    category: "nature", // "nature" | "retro" | "street" | "misc"
    date: "dec 2026",
    camera: "Retro Pocket"
  }
];
```

3. Commit and push to `main` — Vercel will automatically update your live gallery.
