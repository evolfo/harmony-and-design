# Responsive and accessibility audit

16 December 2026 · Production build based on 21bc806 with the homepage and footer edits

This replaces the earlier two-page review of d79159a. The current site includes a mobile menu, a decorative logo, cross-page section links, and improved text contrast.

## Results

| Route | axe contrast failures at each tested size | Layout findings |
| --- | ---: | --- |
| / | 0 | Hero and service content exceed their boxes at 320px. Enlarged text also overflows service lists. |
| /about | 14 | No overflow detected in the sampled elements. |
| /privacy | 2 | No overflow detected in the sampled elements. Back to top uses an invalid selector. |
| /work/tourpro | 0 | The heading overflows at 320px. |
| /services/web-development | 0 | The heading overflows at 320px. Wireshark.org exceeds its box at 768px. |

## Fix first

1. Raise contrast on About labels and Privacy text, including the last updated date. Replace low-contrast zinc-500 text with zinc-400 or another color tested against its actual background. Verify 4.5:1 for normal text and 3:1 for large text, including hover states (WCAG 1.4.3).
2. Check long headings at 320px and the service page grid at 768px. Allow grid children to shrink, wrap long words, reduce narrow padding and stack technology lists when needed. Recheck with wider letter spacing and enlarged text. A box overflow can indicate clipping or overlap even when the page has no scrollbar (1.4.4, 1.4.10, 1.4.12).
3. In src/pages/privacy.astro, replace the bare # destination with a real fragment. Header.astro passes # to querySelector, which throws. Prefer native fragment links for the hero and About work links too. The current script cancels navigation and scrolls without updating the URL or moving focus. Verify Enter, Tab and browser Back after activation (2.4.3).

## Further keyboard and visual checks

- Add a keyboard-visible skip link to main on each route. Check focus clearance under the fixed header and ensure the open menu fits short landscape screens (2.4.1, 2.4.11).
- Compare visual and keyboard order for the linked project images and text actions in FeaturedWork.astro. The image appears first on small screens while the text link comes first in the DOM. Consider one descriptive link for each destination.
- Check Privacy email links for a persistent non-color cue. Verify gradient text, focus indicators and target spacing manually.

## Coverage

Playwright ran Chrome 159 against local build output with reduced motion enabled. Tested widths of 320, 360, 390, 430, 640, 767, 768, 844, 1024, 1280, 1440 and 1920 CSS pixels, including 844 × 390 landscape. Compared element widths and right edges for headings, links, buttons, paragraphs, list items and body. At 320px, applied separate text-spacing and 200% root font stress tests. The spacing test used 1.5 line height, 2em paragraph spacing, 0.12em letter spacing and 0.16em word spacing.

Axe-core 4.14.1 ran at 320 and 1440px. Contrast was the only reported rule violation. On all five pages, Enter opened mobile navigation, Tab reached Services and Escape returned focus to the toggle. Confirmed the footer credit removal on every route and TourPro first on Home.

These checks do not establish WCAG conformance. Physical touch devices, screen readers, Safari, Firefox, actual browser zoom and full manual contrast verification remain untested.
