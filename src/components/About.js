import { Link } from "react-router-dom";
import Photo from "./Photo";
import { bio } from "../data/siteContent";

function About() {
	return (
		<section className="lx-about">
			<div className="lx-about-photo reveal">
				<Photo file={bio.image} sizes="(max-width: 700px) 100vw, (max-width: 1400px) 40vw, 560px" loading="lazy" />
			</div>
			<div className="lx-about-text reveal">
				<span className="section-eyebrow">Meet the Florist</span>
				<h2 className="section-heading">Shelby</h2>
				<p className="lx-lede">Founder and floral designer</p>
				{bio.paragraphs.map((p) => (
					<p key={p} className="lx-body">{p}</p>
				))}
				<Link to="/#contact" className="lx-btn">
					Work With Me
				</Link>
			</div>
		</section>
	);
}

export default About;
