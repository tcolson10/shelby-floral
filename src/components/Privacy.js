import BackLink from "./BackLink";
import { CONTACT_EMAIL } from "../data/site";

// A plain description of what this site collects. If the form service or the
// analytics tools change, update this page to match.
function Privacy() {
	return (
		<section className="lx-simple-page lx-prose full-page">
			<div className="page-nav">
				<BackLink to="/">← Back to Home</BackLink>
			</div>
			<span className="section-eyebrow">Last updated December 2026</span>
			<h1 className="section-heading">Privacy</h1>

			<h2>What you send through the inquiry form</h2>
			<p>
				When you send an inquiry, the details you type (names, email, wedding date, venue and
				anything else you choose to share) are emailed to Shelby through Formspree, the
				service that delivers the form. They are used only to reply to you and plan your flowers.
				They are never sold or passed to advertisers.
			</p>
			<p>
				The email also notes which page you first opened and, if you followed a link, the site it
				came from (for example Instagram), so Shelby knows how you found her.
			</p>

			<h2>How visits are measured</h2>
			<p>
				This site uses Google Analytics and Microsoft Clarity to understand how it is used: which
				pages are viewed, how far people scroll, what they tap, the kind of device and the
				approximate location. These services set cookies in your browser. Nothing you type into
				the form is sent to them.
			</p>
			<p>
				You can block these cookies in your browser settings, or use a private window. The site
				works the same without them.
			</p>

			<h2>Questions, or to have your details removed</h2>
			<p>
				Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
			</p>
		</section>
	);
}

export default Privacy;
