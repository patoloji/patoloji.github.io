# patoloji.dev

A bilingual directory of digital pathology atlases, courses, videos, image analysis software and statistical tools. The virtual microscope links directly to the original teaching slides.

## Preview and publish

Open [index.html](index.html) or [tr.html](tr.html) directly in a browser. The language switch preserves the current section. The directory supports direct links to `#public` and `#directory`.

GitHub Pages publishes the repository root from `main` at [www.patoloji.dev](https://www.patoloji.dev/). The apex domain redirects there. Review changes on a branch before merging. Preserve the root `CNAME` file and commit both generated pages with any changes to their source. No dependency installation is required.

## Maintain the pages

Edit the project lists and hostnames in [sites.mjs](_src/sites.mjs), the bilingual page template in [build.mjs](_src/build.mjs), the styles in [site.css](site.css) and the interactions in [site.js](site.js). Run these commands from the repository root with Node 18 or later.

```sh
node _src/build.mjs
node _src/check.mjs
git diff --check
```

The build writes both HTML files. The offline check covers both languages, main and project links, the public site list, alternative domains, fragment targets, assets and the custom domain.

Every directory entry has an illustration and a short description in English and Turkish. To add an entry, put a square WebP in [media/resources](media/resources) and pass its path without the media prefix or extension as the first argument to `link` or `site`. For example, `resources/calibration` loads `media/resources/calibration.webp`. The two language links for each workshop share one description and illustration on each page.

The featured atlas follows the page language. Both editions appear in the resource directory. Search covers all six topics, titles in both languages and linked domains. All resources remain available with JavaScript disabled.

Directory membership is a snapshot of anonymous entry-point checks on 17 December 2026. Six patoloji.dev resources use eight hostnames. For new entries, use a stable entry URL and verify its behavior while signed out. Never add private records, sign-in challenge URLs or access tokens to the page.

## 3D previews

Each featured link opens its website directly. A separate button opens a model. Drag or use the arrow keys on the canvas to rotate it. Pinch, scroll or use the zoom buttons to change the scale. Home resets the view and Escape closes it.

The viewer loads only the selected model and the local Three.js bundle on demand. Each model is a compressed, self-contained glTF file wrapped in a classic script so the preview also works from a local folder. Browsers without WebGL 2 or gzip stream support retain the cover image and link. The directory works with JavaScript disabled.

The generated files under `media/3d/` are committed. To change a model or the renderer, use Blender 5.2 and Node.js 18+ with npm. Run these commands from the repository root with Blender on the executable search path.

```sh
npm ci --prefix _src/viewer --ignore-scripts
npm run build --prefix _src/viewer
node _src/build.mjs
node _src/check.mjs
```

Alternatively, pass the Blender executable path as the first argument to `node _src/viewer/build.mjs`. The build runs the three Python scripts in background Blender sessions and bundles [viewer.mjs](_src/viewer/viewer.mjs) with esbuild. Check each preview, close it, then verify the adjacent resource links in both languages.

## Credits

- The magnifier uses five fields from the [lymphocytic gastritis teaching case](https://images.patolojiatlasi.com/lymphocytic-gastritis/all.html) in the [Histopathology Atlas](https://www.histopathologyatlas.com/). The web previews use display contrast and saturation adjustments. Follow each caption to examine the original whole slide. The fields are independent views, not registered regions or calibrated measurements.
- The three featured covers and the directory thumbnails are AI-generated illustrations. The slide images in the virtual microscope come from the teaching case linked above.
- The Blender models are illustrative. The slide model uses tinted regions of one public H&E field (`he2.webp`) for its three sections. The chart uses simulated values. The viewer includes [Three.js](media/3d/three-license.txt) under the MIT license.
- [DM Sans](fonts/dm-sans-OFL.txt) and [Newsreader](fonts/newsreader-OFL.txt) are locally hosted under the SIL Open Font License. [Phosphor icons](media/phosphor-license.txt) are included under the MIT license.
