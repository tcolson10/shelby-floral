import { images, widthsFor, webpPath } from "../data/images";

// Serves the WebP copies from scripts/optimize-images.js, letting the browser
// pick the smallest one that fits. `sizes` tells the browser how wide the
// photo will be drawn.
//
// The order of the attributes below matters. Safari starts downloading as
// soon as it sees `src`, so `loading`, `sizes` and `srcSet` must come first;
// otherwise iPhones fetch a second, larger copy of every photo and ignore
// lazy loading.
function Photo({ file, sizes = "100vw", className, ...imgProps }) {
	const { w, h, alt } = images[file];
	const widths = widthsFor(file);
	const srcSet = widths.map((width) => `${webpPath(file, width)} ${width}w`).join(", ");
	const fallbackWidth = widths.includes(1100) ? 1100 : widths[widths.length - 1];

	return (
		<img
			decoding="async"
			{...imgProps}
			sizes={sizes}
			srcSet={srcSet}
			src={webpPath(file, fallbackWidth)}
			alt={alt}
			width={w}
			height={h}
			className={className}
		/>
	);
}

export default Photo;
