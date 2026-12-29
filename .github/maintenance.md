# BTA Studio

The Studio Pages workflow runs on main pushes, manual dispatch and at 00:23, 06:23, 12:23 and 18:23 UTC. Only its static artifact is deployed. Generated files in Git are a snapshot for preview. Scheduled deployments never commit back to the repository.

## Clock-C3

The release links in .github/clock.cjs are pinned to v1.0.0-rc.1, a pre-release with the R1 case. When updating, check both ZIPs and the fit notes. The gallery uses the public Demo renders. The viewer adapts design/view.js and loads the public display mesh only on request. To regenerate assets/clock-c3/scene.js from the matching Xoay-3D.html release asset, make three@0.180.0 and esbuild@0.25.12 available to Node and run `node .github/clock-model.cjs path/to/Xoay-3D.html`. Normal site builds use the committed module. Keep Wi-Fi configuration and compiled firmware out of the site.

## Refresh locally

From a clean checkout with GitHub CLI authenticated, Python 3 and Node.js, run `python .github/sync.py`, then `node .github/build.cjs` and `python .github/package.py _site`. The last command expects a new output directory and checks local HTML links against the tracked public files. Skip sync to rebuild offline. The catalog in assets/catalog.js supplies the home page dialogs and product pages. Add English release summaries by matching tags in .github/build.cjs. Unknown versions show excerpts from the original release notes.

Downloads count installer and archive files on stable releases, including older versions. They are not unique visitors. Keep Windows builds named <repo>.exe. To update a Windows preview, include a public PNG in docs/bta-studio.png at the next release tag, at most 1,000,000 bytes with each dimension between 240 and 4096 pixels. Fallback paths and the original curated versions are in sync.py. Review the image and release text for private details before publishing the release. Device and game images remain curated.

## Media

Use python .github/previews.py with Pillow installed when changing the five source PNGs. Commit assets/preview and .github/previews.json along with the new originals. CI also encodes any image refreshed during a release sync. Additional screenshots in assets/gallery come from the app documentation, including ScreenShotTool commit dc2b505f. Keep their captions and order in .github/gallery.cjs. The DeskBuddy angles use the original project renders.

The turntables were rendered locally from the Mini Ruler V6 body and V3 lid and the DeskBuddy R10 shell, display frame and rear cover. Each contains 36 angles in row-major order, 6 columns, 640 × 480 per frame. Publish only rendered images and video. Keep manufacturing files outside the repository.

## DeskBuddy USB installer

USB is a reviewed, pinned set of four images. Scheduled release metadata and the Web OTA download follow Latest separately. Never substitute a bare app image at address zero. Validate new hardware and partition changes before updating the tag, digest pins and NOTICE. For v2.8.4 the upstream signed firmware.bin is unchanged. Its SHA-256 matches the GitHub release digest.

For the JC2432W328C boot files use platformio/espressif32 8.0.0 with esp32dev and Arduino 3.3.12. Generate bootloader.bin (DIO 40 MHz 4 MB) and partitions.bin from the release partitions.csv. Use tools/partitions/boot_app0.bin from the corresponding Arduino framework. Do not include local config, private keys or a dump of the device. The four writes target 0x1000, 0x8000, 0xe000 and 0x10000. NVS is outside these ranges. The upstream browser module is @espressif/esptool-js 0.8.3 bundle.js, SHA-256 c2e3f3797d9f4f7b070d089ed7f9b07fa0caf87ab50cf284ea9aeeac40efca3d.

Run node .github/build.cjs, then python .github/package.py _site with new files tracked. Serve the output on localhost or HTTPS. In both languages check cancellation, a browser without Web Serial, SHA-256 failure, chip and flash size mismatch, write verification and a cold boot on a spare JC2432W328C before claiming hardware validation.
