import { Link } from "react-router-dom";
import Photo from "./Photo";
import { BOOKING_YEAR } from "../data/site";

const LABEL = `Now Booking ${BOOKING_YEAR}`;
const TITLE = "If This Feels Like Your Wedding, Let's Talk";

// Invitation to inquire. On the homepage it is a full-bleed photo band above
// the form; `plain` is the quiet text version that closes the other pages.
function CtaBand({ plain = false }) {
	if (plain) {
		return (
			<section className="lx-closing" aria-label="Inquire">
				<span className="section-eyebrow">{LABEL}</span>
				<h2 className="section-heading">{TITLE}</h2>
				<Link to="/#contact" className="lx-btn lx-btn--solid">
					Inquire
				</Link>
			</section>
		);
	}

	return (
		<section className="lx-band lx-cta" aria-label="Inquire">
			<Photo file="band-hydrangea.jpg" sizes="(orientation: portrait) 120vw, 100vw" className="lx-band-photo" loading="lazy" />
			<div className="lx-band-wash" />
			<div className="lx-band-inner reveal">
				<span className="lx-band-label">{LABEL}</span>
				<h2 className="lx-band-title">{TITLE}</h2>
				<Link to="/#contact" className="lx-btn lx-btn--light">
					Inquire
				</Link>
			</div>
		</section>
	);
}

export default CtaBand;
