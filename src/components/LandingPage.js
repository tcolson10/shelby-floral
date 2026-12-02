import { Link } from "react-router-dom";
import Photo from "./Photo";
import Press from "./Press";
import Portfolio from "./Portfolio";
import About from "./About";
import Process from "./Process";
import Testimonials from "./Testimonials";
import Faq from "./Faq";
import Contact from "./Contact";
import CtaBand from "./CtaBand";

// Each section's id is its link (/#about, /#faq…). tabIndex lets the page
// move keyboard focus to a section when its link is followed.
const LandingPage = () => (
	<div>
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
				<div className="hero-text">
					<h1 className="hero-title">
						<span className="hero-eyebrow hero-fade-in" style={{ animationDelay: "100ms" }}>
							Utah Wedding Florist
						</span>{" "}
						<span className="hero-headline hero-fade-in" style={{ animationDelay: "350ms" }}>
							<span>Shelby</span> <span>Floral</span>
						</span>
					</h1>
					<p className="hero-tagline hero-fade-in" style={{ animationDelay: "650ms" }}>
						Wedding &amp; Event Design
					</p>
				</div>
				<div className="hero-actions hero-fade-in" style={{ animationDelay: "950ms" }}>
					<Link to="/#portfolio" className="hero-btn">
						Portfolio
					</Link>
					<Link to="/#contact" className="hero-btn">
						Inquire
					</Link>
				</div>
			</div>
		</div>

		<Press />

		<div id="portfolio" tabIndex={-1}>
			<Portfolio />
		</div>

		<div id="about" tabIndex={-1}>
			<About />
		</div>

		<div id="testimonials" tabIndex={-1}>
			<Testimonials />
		</div>

		<div id="process" tabIndex={-1}>
			<Process />
		</div>

		<div id="faq" tabIndex={-1}>
			<Faq />
		</div>

		<CtaBand />

		<div id="contact" tabIndex={-1}>
			<Contact />
		</div>
	</div>
);

export default LandingPage;
