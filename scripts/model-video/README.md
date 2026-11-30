# The Societal Structure Model video

`public/research/societal-structure-model/model.mp4` is rendered frame by frame from `video.html`, which runs the
final model (`sm.js`) in the browser. To re-render after the model changes:

1. Copy into this folder: `sm.js` from `public/research/societal-structure-model/`, `public/logo.png`, and a `fonts/` folder
   with `fraunces-latin-400-normal.woff2`, `fraunces-latin-400-italic.woff2` and `inter-latin-{400,500,600}-normal.woff2`
   (from the `@fontsource/fraunces` and `@fontsource/inter` npm packages).
2. `python3 -m http.server 4395` in this folder, then `python3 rec.py` (Playwright + Chrome) to write `frames/`.
3. `ffmpeg -framerate 30 -i frames/f%05d.jpg -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -movflags +faststart model.mp4`
