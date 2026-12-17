# Little things about Don — a digital diary

A standalone, mobile-friendly scrapbook website for the Don Festival. No backend, build step, npm install or API key needed.

## Publish on GitHub Pages

1. Extract the ZIP. Open the `don-diary` folder. Create a new GitHub repository (for example, `don-diary`).
2. Upload **the contents** of the folder: `index.html`, `style.css`, `notes.js`, `diary.js`, and the entire `assets/` folder. Commit to `main`. Do not upload only the ZIP or put the whole folder one level below the repository root.
3. Open repository **Settings → Pages**. Under Build and deployment select **Deploy from a branch**; branch `main`, folder `/ (root)`, then Save.
4. When deployment completes, use the site URL shown in Settings → Pages (typically `https://YOUR-USERNAME.github.io/don-diary/`). Send that link to her.

You can preview locally by opening `index.html` directly, or run `python -m http.server 8000` inside the folder and visit `http://localhost:8000`.

## Make it truly personal

Open `notes.js` in a text editor. There are 22 pages: a dedication, 20 individual notes and a closing letter. Change `title`, `text`, `aside`, and `motif` for any page. The notes are drafts inspired by her questionnaire; read and revise them to match your real feelings and experiences. Keep each note around 25–60 words to fit the physical layout. Motifs: `bow`, `heart`, `star`, `moon`, `coffee`, `kitty`, `cake`, `music`, `photo`, `fries`, `puzzle`, `ticket`, `envelope`.

The `assets/cover.webp` image is cropped from the supplied exterior photo. It includes the lace, clasp, elastic and pendant in the image itself. The interior is drawn in canvas to echo the supplied striped scrapbook paper, layered notes, washi tape, handwritten typography and stickers; it does not copy the unrelated writing from the reference. The cover is a rigid 3D-style mesh and the pages are curved meshes with perspective and cast shadows, not a full physical simulation. Tap, drag, swipe or use arrow buttons to turn. A close-up text view is provided for narrow phones. The cover image and notes are bundled, and optional Google Fonts have local fallbacks if the internet font request fails.

## Privacy

GitHub Pages is generally public, including the site content. A public repository exposes the source and notes. An obscure URL is not access control. Remove any private details or photos before publishing publicly, and only publish content she is comfortable sharing. The diary contains no trackers, analytics, logins or form submissions. Optional Google Fonts are requested from Google's font servers. The website does not store her responses or collect new ones.
