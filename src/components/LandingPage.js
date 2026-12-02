import Photo from "./Photo";
import Press from "./Press";
import Portfolio from "./Portfolio";
import About from "./About";
import Process from "./Process";
import Testimonials from "./Testimonials";
import Faq from "./Faq";
import Contact from "./Contact";
import CtaBand from "./CtaBand";

const LandingPage = () => {
	const scrollTo = (id) => {
		const el = document.getElementById(id);
		if (!el) return;
		const h = document.querySelector("header")?.offsetHeight ?? 60;
		window.scrollTo({
			top: el.getBoundingClientRect().top + window.pageYOffset - h,
			behavior: "smooth",
		});
	};
	const toContact = () => scrollTo("contact");

	return (
		<div>
			{/* Each section's id is its link (/#about…). tabIndex lets the page move
			    keyboard focus to a section when its link is followed. */}
			{/* Hero */}
			<div className="hero" id="home">
				<Photo
					file="hero-bridesmaids.jpg"
					sizes="(orientation: portrait) 66vh, (min-width: 769px) 56vw, 100vw"
					className="hero-bg"
					loading="eager"
					fetchpriority="high"
				/>
				<div className="hero-overlay" />
				<div className="hero-content">
					<p className="hero-eyebrow hero-fade-in" style={{ animationDelay: "100ms" }}>
						Utah Wedding Florist
					</p>
					<h1 className="hero-headline hero-fade-in" style={{ animationDelay: "350ms" }}>
						<span>Shelby</span> <span>Floral</span>
					</h1>
					<p className="hero-tagline hero-fade-in" style={{ animationDelay: "650ms" }}>
						Wedding &amp; Event Design
					</p>
					<div className="hero-actions hero-fade-in" style={{ animationDelay: "950ms" }}>
						<button type="button" className="hero-btn" onClick={() => scrollTo("portfolio")}>
							View Our Work
						</button>
						<button type="button" className="hero-btn" onClick={toContact}>
							Inquire
						</button>
					</div>
				</div>
			</div>

			<Press />

			<div id="portfolio" tabIndex={-1}>
				<Portfolio />
			</div>

			<div id="about" tabIndex={-1}>
				<About onContact={toContact} />
			</div>

			<div id="testimonials" tabIndex={-1}>
				<Testimonials />
			</div>

			<Process />

			<CtaBand onContact={toContact} />

			<div id="contact" tabIndex={-1}>
				<Contact />
			</div>

			<div id="faq" tabIndex={-1}>
				<Faq />
			</div>
		</div>
	);
};

export default LandingPage;
