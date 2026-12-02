import { Link } from "react-router-dom";

function NotFound() {
	return (
		<section className="lx-simple-page full-page">
			<span className="section-eyebrow">Shelby Floral</span>
			<h1 className="section-heading">Page Not Found</h1>
			<p className="lx-lede">That link is old, or the address has a typo.</p>
			<div className="lx-simple-actions">
				<Link to="/" className="lx-btn">
					Home
				</Link>
				<Link to="/full-portfolio" className="lx-btn">
					Portfolio
				</Link>
			</div>
		</section>
	);
}

export default NotFound;
