# The Great London Quest

Static GitHub Pages project, no backend or build step. Includes the V3 cinematic invitation, a separate Guardian briefing, a placeholder adventure page and a live sensor test.

## Publish
Open Settings → Pages → Deploy from a branch → main → /(root) → Save. Enable HTTPS if offered.

- /invite/: cinematic invitation and combined video/audio; future QR destination.
- /guardians/: standalone Guardian briefing.
- /quest/: placeholder for route, puzzles and inventory.
- /test/sensors/: live GPS, absolute heading, phone tilt, distance and bearing to a configurable target. Location calculations run locally; online map tiles are loaded from OpenStreetMap and can reveal the approximate area viewed. Test on a real Android and iPhone over HTTPS. Flat phone orientation is assumed; heading may use magnetic north and device sensors may be unavailable or inaccurate. GPS travel direction is diagnostic only. No background tracking. Stop sensors when finished.

Guardian page is public (not an access-control mechanism). The treasure hunt has not yet been configured. Do not publish private information or personal details. Verify the live invitation URL before final printing.

## Media files
Upload invite/london-quest-film.mp4 and invite/london-quest-score.mp3 separately if not present.

## Challenge Laboratory
Open /test/ for all the standalone development pages:
- /test/spells/: touch drawing with resampled path recognition (lightning, circle, triangle, star).
- /test/camera/: live camera, local photo capture/download, screen-space crystal overlay.
- /test/qr/: native QR detection or pinned jsQR CDN fallback, image-file scanning, sample code LONDON-QUEST:CRYSTAL.
- /test/motion/: shake counter, level-phone potion and 90-degree rotation challenge; explicit simulation mode.
- /test/crafting/: tap-to-place ingredient grids for two recipes.
- /test/audio/: synthesized effects, note sequence and local microphone volume detection.

No quest progress is changed by the lab. Test hardware on HTTPS Android/iOS. The map and QR fallback require network access; offline caching is not yet implemented. No images or audio are uploaded by these tests. The QR fallback loads an external script. Photos are temporary unless manually downloaded. No backend or paid APIs are required.
