# BTA Studio

The Studio Pages workflow runs on main pushes, manual dispatch and at 00:23, 06:23, 12:23 and 18:23 UTC. Only its static artifact is deployed. Generated files in Git are a snapshot for preview. Scheduled deployments never commit back to the repository.

## Refresh locally

From a clean checkout with GitHub CLI authenticated, Python 3 and Node.js, run `python .github/sync.py`, then `node .github/build.cjs` and `python .github/package.py _site`. The last command expects a new output directory and checks local HTML links against the tracked public files. Skip sync to rebuild offline. The catalog in assets/catalog.js supplies the home page dialogs and product pages. Add English release summaries by matching tags in .github/build.cjs. Unknown versions show excerpts from the original release notes.

Downloads count installer and archive files on stable releases, including older versions. They are not unique visitors. Keep Windows builds named <repo>.exe. To update a Windows preview, include a public PNG in docs/bta-studio.png at the next release tag, at most 1,000,000 bytes with each dimension between 240 and 4096 pixels. Fallback paths and the original curated versions are in sync.py. Review the image and release text for private details before publishing the release. Device and game images remain curated.

## Viewer

The checked-in viewer is loaded only by the 3D buttons. To rebuild it, use three@0.180.0 and esbuild@0.25.11 in a temporary directory. Place scene.js alongside three.module.js and three.core.js from the three build directory. Copy examples/jsm/geometries/RoundedBoxGeometry.js as Round.js and change its import from 'three' to './three.module.js'. Bundle scene.js with esbuild --bundle --minify --format=iife. Save the output as assets/viewer.js, remove trailing whitespace and bump the viewer URL in assets/product.js. Keep assets/three-LICENSE.txt. The geometry is illustrative and independent of manufacturing files.
