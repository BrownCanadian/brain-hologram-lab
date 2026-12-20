# Brain Hologram Lab

An interactive, holographic 3D brain for psychology students. Dissect the brain, watch neurotransmitters flow, fire a neuron, test drugs at a synapse, and quiz yourself.

![Explore view: the hologram brain with the hippocampus selected](screenshots/explore.jpg)

**Live site:** https://browncanadian.github.io/brain-hologram-lab/

## What's inside

- **Explore:** 64 clickable brain structures and cortical areas, each with its function, location, effects of damage, linked disorders, a classic study and an exam tip. Explode the brain, split the hemispheres, slice it like an MRI, drag parts around, or try the Rebuild challenge. Switch on 15 animated pathways and circuits: dopamine, serotonin, norepinephrine and acetylcholine, the visual, motor, touch, hearing, taste and smell routes, the basal ganglia go/stop loops, the stress response, fear's low and high roads, the attention networks and the Papez circuit.
- **Neuron:** send excitatory and inhibitory inputs, watch them sum to an action potential, compare myelinated and unmyelinated axons, and see the ion channels open.
- **Synapse:** 7 neurotransmitters and 22 drugs (agonists, antagonists, reuptake blockers and more), with live counts of release, binding and clearance.
- **Quiz:** find-it-on-the-brain questions plus concept questions. Your best score is saved in the browser.
- **Cases:** 15 famous patients and disorders (H.M., Phineas Gage, Tan, split-brain patients, Parkinson's, schizophrenia and more) that light up the brain areas involved.
- **PSYC 351D:** a study hub for Units 2.1 to 3.2 (sensation and perception, motor control, emotion, learning and memory, attention and executive control). Each unit has notes, key-study cards (question, method, IV, DV, results, conclusion) with a schematic of the result, the testable figures described in words, and a 10-question unit quiz. Opening anything lights up the matching areas and circuits on the brain. The notes are original study notes, not lecture slides.

![Synapse lab with cocaine blocking dopamine reuptake](screenshots/synapse.jpg)

The brain model is generated in code, not taken from a scan, so shapes are simplified. It is a study aid, not a medical reference.

## Run it on your computer

Everything the site needs (including the 3D engine and fonts) is in the `site/` folder. No install or internet connection is needed.

- Double-click `site/index.html`, or
- for a local web server, run this from the repo folder and open http://localhost:8000:

```bash
python3 -m http.server 8000 --directory site
```

## Put it online

### GitHub Pages (free, automatic)

1. In this repo on GitHub, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab, pick **Deploy website**, and click **Run workflow** (only needed the first time; after that every push to `main` that changes `site/` redeploys automatically).
4. When it finishes, the site is at `https://browncanadian.github.io/brain-hologram-lab/` (for a copy of this repo: `https://<your-username>.github.io/<repo-name>/`).

### Netlify, Vercel or Cloudflare Pages (also free)

Import the repo on any of them. There is no build step: the site folder is `site`. `netlify.toml` and `vercel.json` already set this, so you can accept the defaults. On Cloudflare Pages, set **Build output directory** to `site`.

## Make it a Mac app

Pick whichever suits you.

### Option A: Safari "Add to Dock" (easiest, about 10 seconds)

Needs macOS Sonoma (14) or later and the site deployed (see above).

1. Open your live site in Safari.
2. Choose **File → Add to Dock** (or the Share button → **Add to Dock**).

It gets its own Dock icon and window, like a normal app. It needs an internet connection.

### Option B: download the real app (works offline)

The website has a **Mac app** button (top right) that downloads the latest release. It links to `releases/latest/download/Brain-Hologram-Lab-arm64.dmg` and `...-x64.dmg` in this repo; if you copy the repo, change `RELEASE` at the top of the download section in `site/js/app.js`.

To make a release, see below. To grab a test build without releasing:


1. Open the **Actions** tab → **Build Mac app** → **Run workflow**. It takes a few minutes.
2. Open the finished run and download **Brain-Hologram-Lab-mac** under Artifacts (you need to be signed in to GitHub). Inside are two `.dmg` files: `Brain-Hologram-Lab-arm64.dmg` is for Apple Silicon Macs (M1 and later); `Brain-Hologram-Lab-x64.dmg` is for Intel Macs.
3. Open the `.dmg` and drag **Brain Hologram Lab** into **Applications**.

**To publish a release** (this is what the website's download button points to): **Actions → Build Mac app → Run workflow**, type a version such as `v1.0.0` in **Release version**, and click **Run workflow**. A few minutes later the `.dmg` files are on the repo's Releases page and the button works. Pushing a tag (`git tag v1.0.0`, then `git push origin v1.0.0`) or creating a release on the Releases page does the same. For later releases, bump `version` in `desktop/package.json` first.

**First launch:** the app is not signed with a paid Apple Developer ID, so macOS will block it the first time. Try to open it once, then go to **System Settings → Privacy & Security**, scroll down, and click **Open Anyway**. Or run this once in Terminal:

```bash
xattr -dr com.apple.quarantine "/Applications/Brain Hologram Lab.app"
```

### Option C: build it yourself on your Mac

Needs [Node.js](https://nodejs.org) (the LTS installer is fine).

```bash
cd desktop
```

```bash
npm install
```

```bash
npm start
```

`npm start` opens the app straight away. To produce the app itself:

- `npm run app` builds `desktop/dist/mac-arm64/Brain Hologram Lab.app` (or `mac/` on Intel) for your Mac. Drag it into Applications. Apps you build yourself are not blocked by macOS.
- `npm run dist` builds the `.dmg` installers for both Apple Silicon and Intel.

## Project layout

```
site/                  the website (this is what gets deployed)
  index.html
  css/                 styles and self-hosted fonts
  js/data.js           all the study content: structures, neurotransmitters, drugs, cases, quiz questions
  js/data-more.js      extra structures and circuits added for the PSYC 351D units
  js/course-data.js    PSYC 351D notes, key studies, testable figures and unit quizzes
  js/course.js         the PSYC 351D tab: reader, result charts, LTP steps, brain presets
  js/brain.js          the 3D brain, dissection tools and pathways
  js/neuron.js         the 3D neuron and action potential model
  js/synapse.js        the synapse simulation
  js/app.js            menus, panels, search, quiz and cases
  vendor/three/        three.js 0.147 (3D engine)
desktop/               the Mac app wrapper (Electron)
.github/workflows/     auto-deploy to GitHub Pages, and the Mac app build
```

To change or add content (for example a new quiz question or case), edit `site/js/data.js`. Course notes and unit quizzes live in `site/js/course-data.js`.

## Credits

- 3D engine: [three.js](https://threejs.org) (MIT licence, see `site/vendor/three/LICENSE`).
- Fonts: Chakra Petch and IBM Plex Sans (SIL Open Font License, see `site/fonts/`).
- Desktop wrapper: [Electron](https://www.electronjs.org) and [electron-builder](https://www.electron.build).
