import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Routes, Route, Link, useNavigate, useLocation, useNavigationType } from "react-router-dom";
import LandingPage from "./components/LandingPage";
import PortfolioFull from "./components/PortfolioFull";
import TestimonialsFull from "./components/TestimonialsFull";
import Privacy from "./components/Privacy";
import NotFound from "./components/NotFound";
import { startAnalytics, trackPageView, rememberFirstTouch } from "./analytics";
import {
	SITE_URL,
	CONTACT_EMAIL,
	INSTAGRAM,
	TIKTOK_URL,
	PAGES,
	NOT_FOUND,
	LEGACY_SECTIONS,
	trimSlash,
	pageKey,
} from "./data/site";

// Scroll position of every page visited in this session, keyed by history
// entry, so Back returns visitors to exactly where they were.
const savedScroll = new Map();

// Homepage sections, in page order. Each links to /#name.
const NAV_ITEMS = [
	["portfolio", "Portfolio"],
	["about", "About"],
	["testimonials", "Testimonials"],
	["process", "Process"],
	["faq", "FAQ"],
];

const prefersReducedMotion = () =>
	typeof window.matchMedia === "function" &&
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function App() {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const [emailCopied, setEmailCopied] = useState(false);
	const navigate = useNavigate();
	const location = useLocation();
	const navigationType = useNavigationType();
	const mainRef = useRef(null);
	const footerRef = useRef(null);
	const firstPage = useRef(true);
	const lastPage = useRef(null);

	const path = trimSlash(location.pathname);
	const page = pageKey(location.pathname);
	const isHome = page === "/";

	// Google Analytics waits until the page has finished loading.
	useEffect(() => {
		rememberFirstTouch();
		let timer;
		const start = () => {
			timer = setTimeout(startAnalytics, 1500);
		};
		if (document.readyState === "complete") start();
		else window.addEventListener("load", start, { once: true });
		return () => {
			window.removeEventListener("load", start);
			clearTimeout(timer);
		};
	}, []);

	// Older section links (/about, /faq…) become /#about, /#faq.
	useEffect(() => {
		if (path in LEGACY_SECTIONS) {
			const section = LEGACY_SECTIONS[path];
			navigate(section ? `/#${section}` : "/", { replace: true });
		}
	}, [path, navigate]);

	// Per-page title, description and canonical address, then one page view.
	// (The title is set first so analytics records the right one.)
	useEffect(() => {
		if (path in LEGACY_SECTIONS) return;
		const meta = PAGES[page] ?? NOT_FOUND;
		const canonical = SITE_URL + (page === "404" ? path : page);
		document.title = meta.title;
		document.querySelector('meta[name="description"]')?.setAttribute("content", meta.description);
		document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
		document.querySelector('meta[property="og:url"]')?.setAttribute("content", canonical);
		document.querySelector('meta[property="og:title"]')?.setAttribute("content", meta.title);
		// Pages that don't exist are kept out of search results.
		let robots = document.querySelector('meta[name="robots"]');
		if (page === "404" && !robots) {
			robots = document.createElement("meta");
			robots.name = "robots";
			robots.content = "noindex";
			document.head.appendChild(robots);
		} else if (page !== "404") {
			robots?.remove();
		}
		trackPageView(path + location.search);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [path]);

	// Transparent nav: track scroll position
	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 60);
		window.addEventListener("scroll", onScroll, { passive: true });
		onScroll();
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	// Scroll reveal: observe .reveal elements on each route
	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((e) => {
					if (e.isIntersecting) {
						e.target.classList.add("is-visible");
						observer.unobserve(e.target);
					}
				});
			},
			{ threshold: 0.12 }
		);
		const els = document.querySelectorAll(".reveal");
		els.forEach((el) => observer.observe(el));
		return () => observer.disconnect();
	}, [page]);

	// The app manages scroll position itself (below), not the browser.
	useEffect(() => {
		if ("scrollRestoration" in window.history) {
			window.history.scrollRestoration = "manual";
		}
	}, []);

	// Keep a record of where the visitor is on the current page.
	useEffect(() => {
		const key = location.key;
		let frame = null;
		const save = () => {
			frame = null;
			savedScroll.set(key, window.scrollY);
		};
		const onScroll = () => {
			if (frame === null) frame = requestAnimationFrame(save);
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			if (frame !== null) cancelAnimationFrame(frame);
		};
	}, [location.key]);

	// Going Back (or Forward) returns to the saved spot; a link to a section
	// (/#about) scrolls to it; any other page opens at the top.
	useLayoutEffect(() => {
		const arriving = firstPage.current;
		firstPage.current = false;
		const cameFrom = lastPage.current;
		lastPage.current = page;

		const saved = savedScroll.get(location.key);
		if (navigationType === "POP" && saved !== undefined) {
			window.scrollTo({ top: saved, behavior: "instant" });
			// Once more after images and fonts settle, in case the page grew.
			const t = setTimeout(() => window.scrollTo({ top: saved, behavior: "instant" }), 120);
			return () => clearTimeout(t);
		}

		const sectionId = location.hash.slice(1) || LEGACY_SECTIONS[path];
		const section = sectionId && document.getElementById(sectionId);
		if (section) {
			// Glide when moving within the page; jump when arriving from elsewhere.
			const glide = cameFrom === page && navigationType === "PUSH" && !prefersReducedMotion();
			const go = () => section.scrollIntoView({ behavior: glide ? "smooth" : "instant", block: "start" });
			go();
			if (!arriving) section.focus({ preventScroll: true });
			if (glide) return undefined;
			// Once more after images and fonts settle, in case the page shifted.
			const t = setTimeout(go, 150);
			return () => clearTimeout(t);
		}

		if (arriving) return undefined;
		// The name in the header glides back to the top of the homepage.
		const samePage = cameFrom === page && navigationType === "PUSH";
		window.scrollTo({ top: 0, behavior: samePage && !prefersReducedMotion() ? "smooth" : "instant" });
		// Keyboard and screen-reader users start at the top of the new page.
		mainRef.current?.focus({ preventScroll: true });
		return undefined;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [location.key]);

	// While the phone menu is open: the page behind it holds still and is
	// skipped by Tab, and Esc closes the menu.
	useEffect(() => {
		if (!isMenuOpen) return undefined;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const behind = [mainRef.current, footerRef.current].filter(Boolean);
		behind.forEach((el) => {
			el.inert = true;
		});
		const onKeyDown = (e) => {
			if (e.key === "Escape") setIsMenuOpen(false);
		};
		// Turning the phone sideways or widening the window leaves the menu behind.
		const wide = window.matchMedia?.("(min-width: 769px)");
		const onWide = (e) => e.matches && setIsMenuOpen(false);
		window.addEventListener("keydown", onKeyDown);
		wide?.addEventListener?.("change", onWide);
		return () => {
			document.body.style.overflow = prevOverflow;
			behind.forEach((el) => {
				el.inert = false;
			});
			window.removeEventListener("keydown", onKeyDown);
			wide?.removeEventListener?.("change", onWide);
		};
	}, [isMenuOpen]);

	// mailto: only works when the device has a mail app set up, so also copy
	// the address and say so, in case nothing opens.
	const onEmailClick = () => {
		navigator.clipboard?.writeText(CONTACT_EMAIL).catch(() => {});
		setEmailCopied(true);
		setTimeout(() => setEmailCopied(false), 3000);
	};

	const closeMenu = () => setIsMenuOpen(false);

	const skipToContent = (e) => {
		e.preventDefault();
		mainRef.current?.focus();
		mainRef.current?.scrollIntoView({ behavior: "instant", block: "start" });
	};

	const navTransparent = isHome && !scrolled && !isMenuOpen;

	return (
		<div className="app-container">
			<a className="skip-link" href="#main" onClick={skipToContent}>
				Skip to content
			</a>
			<header className={navTransparent ? "nav-transparent" : "nav-scrolled"}>
				<Link to="/" className="site-name" onClick={closeMenu}>
					Shelby Floral
				</Link>
				<button
					className={`hamburger ${isMenuOpen ? "active" : ""}`}
					onClick={() => setIsMenuOpen(!isMenuOpen)}
					aria-label={isMenuOpen ? "Close menu" : "Open menu"}
					aria-expanded={isMenuOpen}
					aria-controls="site-menu"
				>
					<span className="hamburger-line"></span>
					<span className="hamburger-line"></span>
					<span className="hamburger-line"></span>
				</button>
				<nav id="site-menu" className={isMenuOpen ? "nav-active" : ""} aria-label="Main">
					<ul>
						{NAV_ITEMS.map(([section, label]) => (
							<li key={section}>
								<Link to={`/#${section}`} onClick={closeMenu}>
									{label}
								</Link>
							</li>
						))}
					</ul>
					<Link to="/#contact" className="nav-inquire" onClick={closeMenu}>
						Inquire
					</Link>
					<a className="nav-instagram" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
						{INSTAGRAM.handle}
					</a>
				</nav>
			</header>
			<main id="main" ref={mainRef} tabIndex={-1}>
				{/* Older section links (/about…) show the homepage while they redirect. */}
				<Routes location={isHome ? { ...location, pathname: "/" } : location}>
					<Route path="/" element={<LandingPage />} />
					<Route path="/full-portfolio" element={<PortfolioFull />} />
					<Route path="/full-testimonials" element={<TestimonialsFull />} />
					<Route path="/privacy" element={<Privacy />} />
					<Route path="*" element={<NotFound />} />
				</Routes>
			</main>
			<footer className="site-footer" ref={footerRef}>
				<p className="footer-name">Shelby Floral</p>
				<p className="footer-tagline">Wedding &amp; Event Florals · Utah</p>
				<nav className="footer-nav" aria-label="Footer">
					{NAV_ITEMS.map(([section, label]) => (
						<Link key={section} to={`/#${section}`}>
							{label}
						</Link>
					))}
					<Link to="/#contact">Inquire</Link>
				</nav>
				<div className="footer-icons">
					<a
						href={INSTAGRAM.url}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Instagram"
					>
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
							<circle cx="12" cy="12" r="4"/>
							<circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
						</svg>
					</a>
					<a
						href={TIKTOK_URL}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="TikTok"
					>
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
							<path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
						</svg>
					</a>
					<a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Floral Inquiry")}`} aria-label={`Email ${CONTACT_EMAIL}`} onClick={onEmailClick}>
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<rect x="2" y="4" width="20" height="16" rx="2"/>
							<polyline points="2,4 12,13 22,4"/>
						</svg>
					</a>
				</div>
				<a className="footer-handle" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
					{INSTAGRAM.handle}
				</a>
				<p className={`footer-copied${emailCopied ? " is-shown" : ""}`} role="status">
					{emailCopied && <>Email copied: {CONTACT_EMAIL}</>}
				</p>
				<p className="footer-meta">
					{/* The year can differ from the one in the ready-made HTML after New Year. */}
					<span>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Shelby Floral</span>
					<span className="footer-meta-dot" aria-hidden="true"> · </span>
					<Link to="/privacy">Privacy</Link>
				</p>
			</footer>
		</div>
	);
}

export default App;
