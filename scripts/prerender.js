// Runs automatically after `npm run build` (the "postbuild" script in
// package.json).
//
// Create React App produces one empty HTML shell that only fills in once the
// scripts run. This script draws each page ahead of time and saves it as
// ready-made HTML, so that:
//   - the words and photos are in the page as delivered (faster first view,
//     readable by search engines and by link previews, which don't run scripts);
//   - every page has its own title, description, address and preview image;
//   - an address that doesn't exist gets a real "not found" page (404.html).
// It also writes sitemap.xml from the same list of pages.
//
// Page titles and descriptions come from src/data/site.js. When the scripts
// load in the browser, React takes over the ready-made HTML (see src/index.js).

process.env.NODE_ENV = "production";

const fs = require("fs");
const path = require("path");
const Module = require("module");
const babel = require("@babel/core");

const root = path.join(__dirname, "..");
const srcDir = path.join(root, "src") + path.sep;
const buildDir = path.join(root, "build");

// Let Node read the app's source files directly: translate JSX and `import`
// on the fly, and skip stylesheets.
const loadJs = Module._extensions[".js"];
Module._extensions[".js"] = (module, filename) => {
	if (!filename.startsWith(srcDir)) return loadJs(module, filename);
	const { code } = babel.transformSync(fs.readFileSync(filename, "utf8"), {
		filename,
		babelrc: false,
		configFile: false,
		presets: [[require.resolve("@babel/preset-react"), { runtime: "automatic" }]],
		plugins: [require.resolve("@babel/plugin-transform-modules-commonjs")],
	});
	module._compile(code, filename);
};
Module._extensions[".css"] = () => {};

const React = require("react");
const { renderToString } = require("react-dom/server");
const { StaticRouter } = require("react-router-dom/server");
const App = require("../src/App").default;
const { SITE_URL, PAGES, NOT_FOUND } = require("../src/data/site");
const { images, widthsFor, webpPath } = require("../src/data/images");

const fail = (message) => {
	console.error(`[prerender] ${message}`);
	process.exit(1);
};

const templatePath = path.join(buildDir, "index.html");
if (!fs.existsSync(templatePath)) fail(`${templatePath} not found. Run "react-scripts build" first.`);
const template = fs.readFileSync(templatePath, "utf8");
if (!template.includes('<div id="root"></div>')) fail("build/index.html has no empty #root to fill.");

// Every photo the site can ask for must exist, or visitors get a broken image.
const missing = Object.keys(images)
	.flatMap((file) => widthsFor(file).map((width) => webpPath(file, width)))
	.filter((file) => !fs.existsSync(path.join(buildDir, file)));
if (missing.length) fail(`Missing optimized photos (run "npm run optimize-images"):\n  ${missing.join("\n  ")}`);

const escapeHtml = (text) =>
	text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Swap the homepage's title, description and link-preview tags for this page's.
function withHead(html, meta, url, { noindex = false } = {}) {
	const title = escapeHtml(meta.title);
	const description = escapeHtml(meta.description);
	const image = SITE_URL + meta.image.src;
	const tags = [
		`<title>${title}</title>`,
		`<meta name="description" content="${description}"/>`,
		noindex ? `<meta name="robots" content="noindex"/>` : `<link rel="canonical" href="${url}"/>`,
		`<meta property="og:type" content="website"/>`,
		`<meta property="og:site_name" content="Shelby Floral"/>`,
		`<meta property="og:title" content="${title}"/>`,
		`<meta property="og:description" content="${description}"/>`,
		`<meta property="og:url" content="${url}"/>`,
		`<meta property="og:image" content="${image}"/>`,
		`<meta property="og:image:width" content="${meta.image.width}"/>`,
		`<meta property="og:image:height" content="${meta.image.height}"/>`,
		`<meta property="og:image:alt" content="${escapeHtml(meta.image.alt)}"/>`,
		`<meta name="twitter:card" content="summary_large_image"/>`,
		`<meta name="twitter:title" content="${title}"/>`,
		`<meta name="twitter:description" content="${description}"/>`,
		`<meta name="twitter:image" content="${image}"/>`,
	].join("");
	const stripped = html
		.replace(/<title>.*?<\/title>/s, "")
		.replace(/<meta name="description"[^>]*>/g, "")
		.replace(/<link rel="canonical"[^>]*>/g, "")
		.replace(/<meta (property="og:|name="twitter:)[^>]*>/g, "");
	if (/<title>|rel="canonical"|property="og:/.test(stripped)) fail("Could not clear the homepage's head tags.");
	return stripped.replace("</head>", `${tags}</head>`);
}

function renderPage(key, location) {
	const body = renderToString(
		React.createElement(StaticRouter, { location }, React.createElement(App))
	);
	return template.replace(
		'<div id="root"></div>',
		`<div id="root" data-prerendered="${key}">${body}</div>`
	);
}

const outputs = [
	...Object.entries(PAGES).map(([route, meta]) => ({
		key: route,
		location: route,
		file: route === "/" ? "index.html" : `${route.slice(1)}.html`,
		meta,
		url: SITE_URL + route,
	})),
	// Served by the host, with a "not found" status, for any unknown address.
	{ key: "404", location: "/page-not-found", file: "404.html", meta: NOT_FOUND, url: SITE_URL, noindex: true },
];

for (const { key, location, file, meta, url, noindex } of outputs) {
	const html = withHead(renderPage(key, location), meta, url, { noindex });
	fs.writeFileSync(path.join(buildDir, file), html);
	console.log(`[prerender] ${file} (${(html.length / 1024).toFixed(0)} KB)`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = [
	'<?xml version="1.0" encoding="UTF-8"?>',
	'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
	...Object.keys(PAGES).map((route) => `  <url><loc>${SITE_URL}${route}</loc><lastmod>${today}</lastmod></url>`),
	"</urlset>",
	"",
].join("\n");
fs.writeFileSync(path.join(buildDir, "sitemap.xml"), sitemap);
console.log("[prerender] sitemap.xml");
