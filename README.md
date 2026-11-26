# Beyond the Page

An interactive design study for the companion activity book. The model is an illustrative reconstruction of a restaurant. The customer routes are examples for discussion, and their pinch points identify possible crossings.

## Run locally

Open a terminal in this folder with Node.js installed and run:

```sh
node serve.cjs
```

Open [the local experience](http://127.0.0.1:4173/). Use Ctrl+C to stop the server. Three.js r180 and OrbitControls are bundled in `vendor/` with their MIT license. The website is static and needs no package installation, API keys, or build step.

## Use the experience

- Drag to orbit, scroll to zoom, and right-drag to pan. On touchscreens, use one finger to rotate, two fingers to pan, and pinch to zoom. The buttons below the model also provide zoom, rotation, floor plan and reset.
- Explore the numbered exhibits, or use the exhibit buttons in the information panel. On phones, Collapse and Expand control the information sheet.
- Follow the Customer includes three routes, playback controls, a floor plan view, and an optional pinch-point overlay.
- Change the Strategy edits the live diorama. Changes persist in this browser. Reset restaurant restores the original design.
- Make It Your Own applies your restaurant name and colours. Save screenshot generates a PNG from the current camera angle. The Download PNG link appears below the button.

## Publish and prepare the printed QR code

Publish the contents of this folder with `index.html` and `vendor/` intact at the same relative paths.

| Host | Setup |
| --- | --- |
| Netlify | In Netlify Drop, drop this folder or the supplied ZIP. [Netlify Drop guide](https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/) |
| Vercel | Import a repository containing this folder. Set the project root to the folder with `index.html`, choose **Other**, and leave the build command empty. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build) |
| GitHub Pages | Put these files in the publishing branch root or in `docs/`. Under **Settings → Pages**, choose **Deploy from a branch** and select that branch and folder. Keep the included `.nojekyll` file. [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) |

Use the published HTTPS address as the QR code destination. Scan a printed proof on a phone before printing the final book, ideally using mobile data to check that the page opens for readers outside your network.
