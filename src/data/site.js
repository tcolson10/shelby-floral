// Site-wide facts and the list of pages. Used by the app and by the build
// script (scripts/prerender.js), so each page's title, description and
// preview image are written in one place.

// The address the site is served from. shelbyfloral.com redirects here.
const SITE_URL = "https://www.shelbyfloral.com";

const CONTACT_EMAIL = "shelby@shelbyfloral.com";

const TIKTOK_URL = "https://www.tiktok.com/@shelbyfloral";

// The PEOPLE story shown under the homepage photo.
const PRESS = {
	outlet: "PEOPLE",
	url: "https://people.com/florist-has-to-take-each-arrangement-up-a-ski-lift-to-venue-exclusive-12035621",
};

const DEFAULT_DESCRIPTION =
	"Shelby Floral is a Utah wedding florist creating custom bouquets, arches, ceremony installations and reception florals. Request a quote today.";

// Preview image for links shared in messages and on social media.
const DEFAULT_IMAGE = {
	src: "/images/portfolio/IMG_1325.jpg",
	width: 1100,
	height: 749,
	alt: "Couple embracing beneath a veil in a mountain meadow, bride holding a white bouquet",
};

// One entry per real page. `title` is the browser-tab and search title.
const PAGES = {
	"/": {
		title: "Shelby Floral | Utah Wedding Florist",
		description: DEFAULT_DESCRIPTION,
		image: DEFAULT_IMAGE,
	},
	"/full-portfolio": {
		title: "Full Portfolio | Shelby Floral",
		description:
			"Bouquets, arches, aisle florals and reception designs from Shelby Floral weddings across Utah.",
		image: DEFAULT_IMAGE,
	},
	"/full-testimonials": {
		title: "Client Reviews | Shelby Floral",
		description: "What couples say about working with Shelby Floral, a Utah wedding florist.",
		image: DEFAULT_IMAGE,
	},
};

const NOT_FOUND = {
	title: "Page Not Found | Shelby Floral",
	description: DEFAULT_DESCRIPTION,
	image: DEFAULT_IMAGE,
};

// Older links to homepage sections (/about, /faq…). They still open the
// homepage, scrolled to that section.
const LEGACY_SECTIONS = {
	"/home": "",
	"/portfolio": "portfolio",
	"/about": "about",
	"/testimonials": "testimonials",
	"/contact": "contact",
	"/faq": "faq",
};

const trimSlash = (pathname) => (pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname);

// Which page a web address shows: one of the PAGES keys, or "404".
const pageKey = (pathname) => {
	const path = trimSlash(pathname);
	if (path in LEGACY_SECTIONS) return "/";
	return path in PAGES ? path : "404";
};

module.exports = {
	SITE_URL,
	CONTACT_EMAIL,
	TIKTOK_URL,
	PRESS,
	DEFAULT_DESCRIPTION,
	PAGES,
	NOT_FOUND,
	LEGACY_SECTIONS,
	trimSlash,
	pageKey,
};
