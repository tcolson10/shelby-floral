import BackLink from "./BackLink";
import Gallery from "./Gallery";
import CtaBand from "./CtaBand";
import { fullGallery, homeGallery } from "../data/images";

function PortfolioFull() {
	return (
		<>
			<div className="portfolio-page-container full-page">
				<div className="page-nav">
					<BackLink to="/#portfolio">← Back to Home</BackLink>
				</div>
				<div className="portfolio-header reveal">
					<span className="section-eyebrow">Portfolio</span>
					<h1 className="section-heading">Weddings &amp; Events</h1>
					<p>A selection of recent work, from bouquets to full ceremony installations.</p>
				</div>
				<Gallery files={fullGallery} eagerCount={6} orderedCount={homeGallery.length} />
			</div>
			<CtaBand plain />
		</>
	);
}

export default PortfolioFull;
