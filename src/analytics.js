// Google Analytics 4, loaded only on the live site and only once the page
// has finished loading, so it never competes with the photos.
// Never send names, emails or anything a visitor typed.
import ReactGA4 from "react-ga4";

const GA_ID = "G-9P0D4PPB65";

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
