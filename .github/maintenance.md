# BTA Studio

The Studio Pages workflow runs on main pushes, manual dispatch and at 00:23, 06:23, 12:23 and 18:23 UTC. Only its static artifact is deployed. Generated files in Git are a snapshot for preview. Scheduled deployments never commit back to the repository.

## Refresh locally

From a clean checkout with GitHub CLI authenticated, Python 3 and Node.js, run `python .github/sync.py`, then `node .github/build.cjs` and `python .github/package.py _site`. The last command expects a new output directory and checks local HTML links against the tracked public files. Skip sync to rebuild offline. The catalog in assets/catalog.js supplies the home page dialogs and product pages. Add English release summaries by matching tags in .github/build.cjs. Unknown versions show excerpts from the original release notes.

Downloads count installer and archive files on stable releases, including older versions. They are not unique visitors. Keep Windows builds named <repo>.exe. To update a Windows preview, include a public PNG in docs/bta-studio.png at the next release tag, at most 1,000,000 bytes with each dimension between 240 and 4096 pixels. Fallback paths and the original curated versions are in sync.py. Review the image and release text for private details before publishing the release. Device and game images remain curated.

## Media

Use python .github/previews.py with Pillow installed when changing the five source PNGs. Commit assets/preview and .github/previews.json along with the new originals. CI also encodes any image refreshed during a release sync. Additional screenshots in assets/gallery come from the app documentation, including ScreenShotTool commit dc2b505f. Keep their captions and order in .github/gallery.cjs. The DeskBuddy angles use the original project renders.

The turntables were rendered locally from the Mini Ruler V6 body and V3 lid and the DeskBuddy R10 shell, display frame and rear cover. Each contains 36 angles in row-major order, 6 columns, 640 × 480 per frame. Publish only rendered images and video. Keep manufacturing files outside the repository.
