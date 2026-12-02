// Google Analytics 4, loaded only on the live site and only once the page
// has finished loading, so it never competes with the photos.
// Never send names, emails or anything a visitor typed.
import ReactGA4 from "react-ga4";

const GA_ID = "G-9P0D4PPB65";
const FIRST_TOUCH_KEY = "sf-first-touch";

const isLiveSite = () => /(^|\.)shelbyfloral\.com$/.test(window.location.hostname);

let started = false;

// Events sent before this runs are held by react-ga4 and delivered afterwards.
export function startAnalytics() {
	if (started || !isLiveSite()) return;
	started = true;
	// The app reports each page itself (trackPageView), so the automatic first
	// page view is switched off. With both on, every visit counted twice.
	ReactGA4.initialize(GA_ID, { gtagOptions: { send_page_view: false } });
}

export function trackPageView(path) {
	if (!isLiveSite()) return;
	ReactGA4.send({
		hitType: "pageview",
		page_title: document.title,
		page_location: window.location.href,
		page_path: path,
	});
}

export function trackEvent(name, params) {
	if (!isLiveSite()) return;
	ReactGA4.event(name, params);
}

// Where this visit began: the first page opened, the site that linked here
// and any campaign tags (?utm_source=instagram…). Kept for this browser tab
// only, with no cookie, and added to the inquiry email so Shelby can see how
// each couple found her.
export function rememberFirstTouch() {
	try {
		if (sessionStorage.getItem(FIRST_TOUCH_KEY)) return;
		const params = new URLSearchParams(window.location.search);
		let referrer = "";
		try {
			const host = document.referrer && new URL(document.referrer).hostname;
			if (host && host !== window.location.hostname) referrer = host;
		} catch {
			// Unreadable referrer: leave it blank.
		}
		const campaign = ["utm_source", "utm_medium", "utm_campaign"]
			.map((key) => params.get(key))
			.filter(Boolean)
			.join(" / ");
		sessionStorage.setItem(
			FIRST_TOUCH_KEY,
			JSON.stringify({ page: window.location.pathname, referrer, campaign })
		);
	} catch {
		// Storage unavailable (private browsing): skip it.
	}
}

// "Opened on / · from instagram.com · campaign instagram / social / bio"
export function firstTouchSummary() {
	try {
		const { page, referrer, campaign } = JSON.parse(sessionStorage.getItem(FIRST_TOUCH_KEY)) ?? {};
		if (!page) return "";
		return [`Opened on ${page}`, referrer && `from ${referrer}`, campaign && `campaign ${campaign}`]
			.filter(Boolean)
			.join(" · ");
	} catch {
		return "";
	}
}
