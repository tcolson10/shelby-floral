import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Photo from "./Photo";
import { CONTACT_EMAIL, INSTAGRAM } from "../data/site";
import { serviceOptions, referralSources } from "../data/siteContent";
import { trackEvent, firstTouchSummary } from "../analytics";

const FORM_ENDPOINT = "https://formspree.io/f/mwkgrzrd";
const SEND_TIMEOUT_MS = 15000;

// "2027-06-12" -> "June 12, 2027". Built from the parts so the time zone can't shift the day.
const formatDate = (value) => {
	const [y, m, d] = value.split("-").map(Number);
	if (!y || !m || !d) return value;
	return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
};

// Today as "2027-06-12" in the visitor's time zone, so the date picker starts at today.
const today = () => {
	const d = new Date();
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// The answers that must be filled in, with the message shown when one is missing.
const REQUIRED = {
	fullName: "Please add your names.",
	email: "Please add an email address so I can reply.",
	date: "Please pick a date. A best guess is fine.",
	location: "Please add your venue or city, or write “still deciding”.",
};

const validate = (form) => {
	const errors = {};
	Object.entries(REQUIRED).forEach(([name, message]) => {
		if (!form.elements[name].value.trim()) errors[name] = message;
	});
	const email = form.elements.email.value.trim();
	if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		errors.email = "That email address doesn't look complete.";
	}
	return errors;
};

function Contact() {
	// "idle" | "sending" | "sent" | "error"
	const [status, setStatus] = useState("idle");
	const [errors, setErrors] = useState({});
	const [minDate, setMinDate] = useState(undefined);
	const [hasDate, setHasDate] = useState(false);
	const [budget, setBudget] = useState("");
	const thanksRef = useRef(null);
	const started = useRef(false);

	// Set after the page loads, so it is always the visitor's own "today".
	useEffect(() => setMinDate(today()), []);

	// The thank-you message is much shorter than the form, so bring it into view
	// and move keyboard focus to it. Otherwise phones are left looking at the footer.
	useEffect(() => {
		if (status !== "sent" || !thanksRef.current) return;
		thanksRef.current.scrollIntoView({ behavior: "instant", block: "start" });
		thanksRef.current.focus({ preventScroll: true });
	}, [status]);

	// On a phone keyboard, Return moves to the next field instead of sending a
	// half-finished inquiry. The last field's Return still sends.
	const handleKeyDown = (e) => {
		if (e.key !== "Enter" || e.target.tagName !== "INPUT" || e.target.type === "checkbox") return;
		const fields = [...e.currentTarget.querySelectorAll("input:not([tabindex='-1']):not([type='checkbox']), select, textarea")];
		const next = fields[fields.indexOf(e.target) + 1];
		if (!next) return;
		e.preventDefault();
		next.focus();
	};

	// Puts a dollar sign in front when the budget starts with a number: "5000" -> "$5000".
	// Words like "Not sure yet" are left as typed.
	const handleBudget = (e) => {
		const rest = e.target.value.replace(/^[\s$]+/, "");
		setBudget(/^\d/.test(rest) ? `$${rest}` : rest);
	};

	// Counts how many visitors begin the form (compared with how many send it).
	const handleFocus = () => {
		if (started.current) return;
		started.current = true;
		trackEvent("form_start", { form_name: "inquiry" });
	};

	// Clear a field's error as soon as it is corrected.
	const handleChange = (e) => {
		const { name } = e.target;
		if (name === "date") setHasDate(Boolean(e.target.value));
		if (errors[name]) setErrors(({ [name]: _fixed, ...rest }) => rest);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		const form = e.target;

		const found = validate(form);
		setErrors(found);
		const firstMissing = Object.keys(found)[0];
		if (firstMissing) {
			form.elements[firstMissing].focus();
			return;
		}

		const value = (name) => form.elements[name].value.trim();
		const services = [...form.querySelectorAll("input[name='services']:checked")].map((box) => box.value);
		const names = value("fullName");
		const date = formatDate(value("date"));

		// The email Shelby receives lists these in this order, under these labels.
		// Formspree needs the address under "email" so Reply goes to the couple.
		const rows = [
			["Names", names],
			["email", value("email")],
			["Wedding date", date],
			["Venue and city", value("location")],
			["Floral budget", value("budget")],
			["Would like designed", services.join(", ")],
			["Guest count", value("guestCount")],
			["Planner or coordinator", value("planner")],
			["Phone", value("phone")],
			["About the day", value("description")],
			["Inspiration", value("inspiration")],
			["Found Shelby through", value("source")],
			["This visit", firstTouchSummary()],
		];
		const data = new FormData();
		rows.forEach(([label, answer]) => answer && data.append(label, answer));
		// Formspree uses _subject as the email's subject line, so the inbox reads
		// "New Inquiry: Sarah & James, June 12, 2027". _gotcha is the spam trap.
		data.append("_subject", `New Inquiry: ${names}, ${date}`);
		data.append("_gotcha", form.elements._gotcha.value);

		setStatus("sending");
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
		try {
			const res = await fetch(FORM_ENDPOINT, {
				method: "POST",
				body: data,
				headers: { Accept: "application/json" },
				signal: controller.signal,
			});
			if (!res.ok) throw new Error(`Formspree responded ${res.status}`);
			// Nothing personal is sent to analytics: only the choices from the lists.
			trackEvent("generate_lead", {
				form_name: "inquiry",
				services: services.join(", ") || "(none chosen)",
				lead_source: value("source") || "(not given)",
			});
			setStatus("sent");
		} catch {
			setStatus("error");
		} finally {
			clearTimeout(timeout);
		}
	};

	if (status === "sent") {
		return (
			<section className="lx-section lx-contact lx-contact--thanks" ref={thanksRef} tabIndex={-1}>
				<div className="lx-contact-thanks" role="status">
					<span className="section-eyebrow">Inquiry Received</span>
					<h2 className="section-heading">Thank You</h2>
					<p className="lx-lede">Your note is in my inbox, and I&apos;ll be in touch within 48 hours.</p>
					<p className="lx-body">
						If you don&apos;t see a reply, check your spam folder or write to{" "}
						<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
					</p>
					<div className="lx-simple-actions">
						<Link to="/full-portfolio" className="lx-btn">
							View the Portfolio
						</Link>
						<a className="lx-btn" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
							{INSTAGRAM.handle}
						</a>
					</div>
				</div>
			</section>
		);
	}

	// Shared wiring for a field that can show an error underneath.
	const field = (name) => ({
		id: name,
		name,
		"aria-invalid": errors[name] ? true : undefined,
		"aria-describedby": errors[name] ? `${name}-error` : undefined,
	});
	const errorText = (name) =>
		errors[name] && (
			<p className="form-field-error" id={`${name}-error`}>
				{errors[name]}
			</p>
		);

	return (
		<section className="lx-section lx-contact">
			<div className="lx-contact-intro reveal">
				<span className="section-eyebrow">Inquire</span>
				<h2 className="section-heading">Tell Me About Your Day</h2>
				<p className="lx-body">
					Share a few details and I&apos;ll be in touch within 48 hours to begin designing your
					florals.
				</p>
				<a className="lx-contact-email" href={`mailto:${CONTACT_EMAIL}`}>
					{CONTACT_EMAIL}
				</a>
				<div className="lx-contact-photo">
					<Photo file="IMG_8989.JPG" sizes="(max-width: 900px) 0px, 320px" loading="lazy" />
				</div>
			</div>
			<form
				className="contact-form"
				onSubmit={handleSubmit}
				onKeyDown={handleKeyDown}
				onFocus={handleFocus}
				onChange={handleChange}
				noValidate
			>
				<p className="form-note">
					Fields marked <span aria-hidden="true">*</span> are required
				</p>

				{/* Spam trap: hidden from people, filled in by bots. Formspree drops these. */}
				<input type="text" name="_gotcha" className="form-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" />

				<div className="form-row">
					<div className="form-group">
						<label className="form-label" htmlFor="fullName">Names *</label>
						<input type="text" {...field("fullName")} placeholder="Your name & partner's name" autoComplete="name" autoCapitalize="words" enterKeyHint="next" required />
						{errorText("fullName")}
					</div>
					<div className="form-group">
						<label className="form-label" htmlFor="email">Email *</label>
						<input type="email" {...field("email")} placeholder="Your email address" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck="false" enterKeyHint="next" required />
						{errorText("email")}
					</div>
				</div>

				<div className="form-row">
					<div className="form-group">
						<label className="form-label" htmlFor="date">Wedding Date *</label>
						<input type="date" {...field("date")} min={minDate} className={hasDate ? undefined : "is-empty"} required />
						{errorText("date") || <p className="form-hint">A best guess is fine.</p>}
					</div>
					<div className="form-group">
						<label className="form-label" htmlFor="location">Venue &amp; City *</label>
						<input type="text" {...field("location")} placeholder="Or “still deciding”" autoCapitalize="words" enterKeyHint="next" required />
						{errorText("location")}
					</div>
				</div>

				<div className="form-row">
					<div className="form-group">
						<label className="form-label" htmlFor="budget">Floral Budget</label>
						<input type="text" id="budget" name="budget" placeholder="Approximate budget" value={budget} onChange={handleBudget} enterKeyHint="next" />
					</div>
					<div className="form-group">
						<label className="form-label" htmlFor="guestCount">Guest Count</label>
						<input type="text" id="guestCount" name="guestCount" inputMode="numeric" placeholder="Approximate number" enterKeyHint="next" />
					</div>
				</div>

				<fieldset className="form-checks">
					<legend className="form-label">What would you like designed?</legend>
					<div className="form-checks-grid">
						{serviceOptions.map((option) => (
							<label key={option} className="form-check">
								<input type="checkbox" name="services" value={option} />
								<span>{option}</span>
							</label>
						))}
					</div>
				</fieldset>

				<div className="form-row">
					<div className="form-group">
						<label className="form-label" htmlFor="planner">Planner or Coordinator</label>
						<input type="text" id="planner" name="planner" placeholder="Name, if you have one" autoCapitalize="words" enterKeyHint="next" />
					</div>
					<div className="form-group">
						<label className="form-label" htmlFor="phone">Phone</label>
						<input type="tel" id="phone" name="phone" placeholder="Your phone number" autoComplete="tel" enterKeyHint="next" />
					</div>
				</div>

				<div className="form-group">
					<label className="form-label" htmlFor="description">About Your Day</label>
					<textarea
						id="description"
						name="description"
						rows="4"
						placeholder="How do you want it to feel? Colors, flowers you love (or don't)."
					></textarea>
				</div>

				<div className="form-row">
					<div className="form-group">
						<label className="form-label" htmlFor="inspiration">Inspiration</label>
						<input type="text" id="inspiration" name="inspiration" placeholder="Pinterest board or Instagram handle" autoCapitalize="none" autoCorrect="off" spellCheck="false" enterKeyHint="next" />
					</div>
					<div className="form-group">
						<label className="form-label" htmlFor="source">How did you find me?</label>
						<select id="source" name="source" defaultValue="">
							<option value="">Choose one</option>
							{referralSources.map((source) => (
								<option key={source} value={source}>{source}</option>
							))}
						</select>
					</div>
				</div>

				{status === "error" && (
					<p className="form-error" role="alert">
						Something went wrong sending your inquiry. Please try again, or email{" "}
						<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
					</p>
				)}

				<div className="submit-button-container">
					<button type="submit" className="lx-btn lx-btn--solid submit-button" disabled={status === "sending"}>
						{status === "sending" ? "Sending…" : "Send Inquiry"}
					</button>
				</div>
			</form>
		</section>
	);
}

export default Contact;
