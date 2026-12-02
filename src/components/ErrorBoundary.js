import { Component } from "react";
import { CONTACT_EMAIL } from "../data/site";

// If something breaks while a page is being drawn, show a short note with
// Shelby's email instead of a blank white screen.
class ErrorBoundary extends Component {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	render() {
		if (!this.state.failed) return this.props.children;
		return (
			<div className="lx-simple-page" role="alert">
				<h1 className="section-heading">Shelby Floral</h1>
				<p className="lx-lede">Something went wrong loading this page.</p>
				<p className="lx-body">
					Please refresh, or write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
				</p>
			</div>
		);
	}
}

export default ErrorBoundary;
