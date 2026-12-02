# Shelby Floral

Website for Shelby Floral Company, a Utah wedding florist: [shelbyfloral.com](https://shelbyfloral.com). React (Create React App), hosted on Vercel.

## Running it

```sh
npm install
npm start        # dev server at http://localhost:3000
npm test         # smoke tests
npm run build    # production build in build/
```

## Where things live

| To change… | Edit |
| --- | --- |
| Gallery photos and their descriptions | `src/data/images.js` |
| Reviews | `src/data/testimonials.js` (real client words only) |
| Bio, process steps, FAQ, inquiry form choices (services, how they found Shelby) | `src/data/siteContent.js` |
| Page titles and descriptions, booking year, PEOPLE link, email, Instagram | `src/data/site.js` |
| Colors | variables at the top of `src/index.css` and `src/luxe.css` |
| Fonts | files in `public/fonts/`, declared in `public/index.html` |
| Contact form destination | `FORM_ENDPOINT` in `src/components/Contact.js` (Formspree) |
| Redirects, caching, security headers | `vercel.json` |

### Adding a photo

1. Put the file in `public/images/portfolio/` (about 1100px on the long side is plenty).
2. Add it to `images` in `src/data/images.js` with its width, height and a short description, then add the filename to `homeGallery` or `fullGallery`.
3. Run `npm run optimize-images` to create the smaller WebP copies the site serves. (The build also runs this, and stops if a copy is missing.)

### Adding a page

1. Add the component and its `<Route>` in `src/App.js`.
2. Add its title, description and preview image to `PAGES` in `src/data/site.js`.

The build then writes the page as ready-made HTML and adds it to the sitemap.

## How the build works

`npm run build` does three things:

1. `scripts/optimize-images.js` checks that every photo has its WebP copies.
2. Create React App builds the scripts and styles.
3. `scripts/prerender.js` draws each page ahead of time and saves it as real HTML (`index.html`, `full-portfolio.html`, `404.html`…), each with its own title, description and link-preview tags, and writes `sitemap.xml`.

In the browser, React takes over that HTML (`src/index.js`). Because of this, anything drawn on first load must come out the same on the server and in the browser: keep `window`, dates and screen-size checks inside `useEffect`.

Homepage sections are links of the form `/#about`. The older `/about`-style addresses still work and redirect.

## Analytics

Google Analytics 4 (`src/analytics.js`) and Microsoft Clarity (`public/index.html`). Both load only on shelbyfloral.com, after the page has finished loading. The inquiry form sends a `generate_lead` event to Google Analytics when an inquiry is sent; mark it as a key event in GA4 to count inquiries.
