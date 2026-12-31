# A Little Surprise for Pramila Ma'am – New Year 2027

A cute, aesthetic, interactive New Year surprise website — cream graph-paper
background, deep maroon condensed headings, elegant script sub-lines, soft
pink accents and a deep-pink polaroid finale — built with
**React + Vite + Framer Motion + Lucide icons**, created with ❤️ by Vignesh Patel
for his faculty teacher Pramila Ma'am.

## ⭐ Ma'am's photo (already added — replaceable anytime)

The dotted surprise (Stage 6) uses Pramila Ma'am's blue-saree photo
(`public/images/madam.jpg`). The dots form the picture and then crossfade
into the FULL clear image — the whole frame appears, nothing cropped away.
Gift boxes 1–3 open Ma'am's photos (`public/images/gift1.jpg`,
`gift2.jpg`, `gift3.jpg`); gift box 4 is an emotional message.
The full classroom photo is shown in the finale as
`public/images/memory.jpg` ("A beautiful memory with you, Ma'am").

To use a different photo of Ma'am:

1. Take Ma'am's photo (portrait / head-and-shoulders works best, JPG or PNG).
2. Rename it to **`madam.jpg`**.
3. Copy it into **`public/images/`**, replacing the existing `madam.jpg`.
4. That's it — **no code change needed**. Run/rebuild the site and the
   animated ASCII/dot portrait will form from her real photo.

Vignesh's photo is `public/images/vignesh.jpg` (replace the same way if wanted).
Names are in `src/config.js`.

## Run locally

You need [Node.js](https://nodejs.org) 18+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Build for sharing / deploy

```bash
npm run build
```

This creates a `dist/` folder. Deploy that folder anywhere static:
Netlify, Vercel, GitHub Pages, or any web hosting. Then send Ma'am the link.
(For GitHub Pages, the included `base: './'` in `vite.config.js` already
makes asset paths relative.)

## Optional video 🎬

To add a video surprise in the finale, copy your video file to
**`public/videos/surprise.mp4`** (MP4 works best). It then appears
automatically in the last stage with play controls, inside the same
golden template. If the file is not there, nothing is shown — no error.

## The 7 stages

1. **Greeting card** — golden envelope, "A Greeting Card For Pramila Ma'am"
2. **Funny question** — "Hello Ma'am, I got your name in the gift exchange.
   Do you really want a gift from Vignesh?" The **YES button runs away**
   from the cursor/finger 😄; clicking **NO** opens a gift box:
   "Don't worry Ma'am, Vignesh created a special gift for you. Please click below."
3. **Countdown 3-2-1** → Advance Happy New Year 2027, fireworks
4. **Four gift boxes** — boxes 1–3 open Ma'am's photos with captions,
   box 4 opens an emotional message (progress + unlock)
5. **Typewriter letter** — including the class gift-exchange story
6. **Final gift** → animated ASCII/dot reveal of `madam.jpg`, settling into
   the full clear image (mouse spotlight, click/tap for ripples)
7. **Grand finale** — Telugu wishes, memory photo, optional video,
   Vignesh's photo, "Thank You Ma'am — From Your Vignesh Patel", replay

Extras: background music with mute toggle (starts only after the first tap),
secret heart button, stage progress dots, responsive mobile/desktop layout.

## Credits / license

The animated ASCII portrait technique in `src/components/AsciiPortrait.jsx`
is adapted from the MIT-licensed **Animated ASCII Portrait** project
(original by @aiwithaarzoo). Its license is included in
`THIRD_PARTY_LICENSES-animated-ascii.txt`.
