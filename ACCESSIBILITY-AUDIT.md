# Responsive and accessibility audit

16 December 2026 · Five public routes · Retest after fixes

## Results

Axe-core 4.14.1 reported zero violations on each route at both 320 and 1440 CSS pixels. The baseline is the site at b779575.

| Route | Previous contrast failures per scan | After fixes | Layout regression checked |
| --- | ---: | ---: | --- |
| / | 0 | 0 | Hero, service lists, project cards and process labels |
| /about | 14 | 0 | Project metadata and tags |
| /privacy | 2 | 0 | Contact links and last updated date |
| /work/tourpro | 0 | 0 | Narrow headline |
| /services/web-development | 0 | 0 | Headline and Wireshark card at tablet width |

No horizontal page overflow or text box overflow above one pixel was detected in the sampled elements after layout settled.

## Changes and verification

- The shared header reserves space in the layout. Skip to main content appears on keyboard focus and transfers focus to main. The mobile menu scrolls on short screens and closes on Escape or when focus leaves the header. At 667 × 320, all five menu destinations were reachable by keyboard.
- Work links on Home and About update the fragment and move focus to the section. Privacy’s Back to top returns to the top without a selector error. Native navigation respects the existing reduced motion setting.
- Homepage project images and their external actions share one tab stop per project. Verified the image destinations for TourPro, Memoire, Wireshark and Food of Love Records. The TourPro case study remains a separate link.
- Headings scale on narrow screens. Lists and project grids adapt to available width. About labels and Privacy text use lighter gray. Both inline Privacy email links have persistent underlines.

## Coverage and limits

Playwright ran Chrome 159 with reduced motion enabled. Widths were 320, 360, 390, 430, 640, 767, 768, 844, 1024, 1280, 1440 and 1920 CSS pixels. Checks included 844 × 390 landscape. Compared document width, element widths and right edges for links, buttons, paragraphs, list items, body and h1 through h3.

At 320px, separate stress tests applied a 200% root font size and text spacing overrides. The spacing test used 1.5 line height, 2em paragraph spacing, 0.12em letter spacing and 0.16em word spacing.

Automated checks do not establish WCAG conformance. Physical touch devices, screen readers, Safari, Firefox, actual browser zoom and full manual contrast verification remain untested.
