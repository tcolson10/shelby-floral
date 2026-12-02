// Creates WebP copies of every photo listed in src/data/images.js, at the
// widths the site requests (see widthsFor). Run with `npm run optimize-images`
// after adding a photo. Existing copies are skipped, so it is quick to rerun.

const fs = require("fs");
const path = require("path");
const { images, widthsFor, webpPath } = require("../src/data/images");

const publicDir = path.join(__dirname, "..", "public");
const outDir = path.join(publicDir, "images", "optimized");
fs.mkdirSync(outDir, { recursive: true });

// Also runs before every build ("prebuild" in package.json), so a photo added
// without its copies can never reach the live site as a broken image.
const todo = Object.keys(images).flatMap((file) =>
	widthsFor(file)
		.map((width) => ({ file, width, out: path.join(publicDir, webpPath(file, width)) }))
		.filter(({ out }) => !fs.existsSync(out))
);

if (todo.length === 0) {
	console.log("[optimize-images] all copies present");
} else {
	// Loaded only when there is work to do.
	const sharp = require("sharp");
	(async () => {
		for (const { file, width, out } of todo) {
			const src = path.join(publicDir, "images", "portfolio", file);
			const quality = file.startsWith("hero-") || file.startsWith("band-") ? 80 : 78;
			await sharp(src).rotate().resize({ width }).webp({ quality }).toFile(out);
		}
		console.log(`[optimize-images] wrote ${todo.length} file(s) to ${outDir}`);
	})().catch((err) => {
		console.error(`[optimize-images] ${err.message}`);
		process.exit(1);
	});
}
