import PeopleLogo from "./PeopleLogo";
import { PRESS } from "../data/site";

// "As featured in PEOPLE", linking to the story. Sits just under the hero.
function Press() {
	return (
		<aside className="lx-press" aria-label="Press">
			<a
				className="lx-press-link reveal"
				href={PRESS.url}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={`As featured in ${PRESS.outlet}: ${PRESS.headline}. Read the story (opens in a new tab).`}
			>
				<span className="lx-press-label">As featured in</span>
				<PeopleLogo className="lx-press-logo" />
				<span className="lx-press-headline">&ldquo;{PRESS.headline}&rdquo;</span>
				<span className="lx-press-more">
					Read the story <span aria-hidden="true">&rarr;</span>
				</span>
			</a>
		</aside>
	);
}

export default Press;
