// Homepage copy for the About, Process and FAQ sections, and the choices
// offered in the inquiry form.
import { BOOKING_YEAR } from "./site";

export const bio = {
	image: "shelby-about.jpg",
	paragraphs: [
		"I got my start at a small flower shop, where I trained as a designer and fell in love with floral design. I've been creating ever since, and I take pride in every detail.",
		"One of my favorite parts of what I do is getting to know my couples. Every wedding begins with the place, the colors and how you want the day to feel, and the flowers are designed around that.",
	],
};

export const processSteps = [
	{
		title: "Inquire",
		body: "Send a note with your date, your venue and what you're picturing. I'll be in touch within 48 hours.",
	},
	{
		title: "Design",
		body: "We talk through your vision, colors and inspiration, then I put together a custom proposal for your florals.",
	},
	{
		title: "Wedding Day",
		body: "We deliver, set up and style everything on site, so your flowers are one less thing to think about.",
	},
];

export const faqs = [
	{
		q: "How does pricing work?",
		a: "Every wedding is quoted individually, based on the season, the scale of the design and what's in bloom. Share your floral budget when you inquire and I'll tell you honestly what's possible within it.",
	},
	{
		q: "Do you only do weddings?",
		a: "Weddings are the heart of what I do. I also design for other events, so send a note and tell me what you're planning.",
	},
	{
		q: "How do I secure my date?",
		a: `A signed contract and a deposit reserve your date. The deposit is applied toward your total investment. Dates for ${BOOKING_YEAR} are filling up, so earlier is better.`,
	},
	{
		q: "Do you handle delivery, setup, and breakdown?",
		a: "Yes. Shelby Floral handles delivery, full setup and optional breakdown and repurposing.",
	},
];

// Inquiry form: "What would you like designed?"
export const serviceOptions = [
	"Bouquets & personal flowers",
	"Ceremony",
	"Reception",
	"Installations",
	"Full wedding florals",
	"An event other than a wedding",
];

// Inquiry form: "How did you find me?"
export const referralSources = [
	"Instagram",
	"TikTok",
	"Planner or venue",
	"Friend or past client",
	"Google",
	"PEOPLE feature",
	"Other",
];
