# Responsive work: progress notes (not committed)

Branch: `feature/responsive`

## Round 1: DONE and committed
Sizes: 320x568, 375x667, 390x844, 844x390, 768x1024, 1024x768, 1440x900, 2560x1440
All pages + states, normal and public demo look (28 screens x 8 sizes).

Fixed (almost all in `web/src/styles/responsive.css`):
- menu bar: burger pushed off screen at 320; full menu too wide between 821 and 900 (now burger up to 900)
- landing on phones: no "Log in" link anywhere
- settings on phones: cards cut off by a long email
- edit / delete windows: covered by the menu bar, covered by the chat button, could not scroll when too tall
- chat on a sideways phone: message area only 138px high
- shuffle at 320: save fields outside their card; piece names cut off
- "waking up" message covered the menu
- long labels spilled out of the window buttons
- text fields under 16px (iPhone zooms in on them)
- tap areas grown to 44px with an invisible ::after

Desktop: the CSS rules active at 1280-1920 are identical before and after.
Wider than 1920: every page already had a centered max-width, nothing to add.

## Round 2: DONE and committed
Sizes: 280x653, 360x640, 360x800, 412x915, 430x932, 480x800, 540x720, 600x960, 667x375, 720x1280,
820x1180, 900x900, 912x1368, 932x430, 1100x800, 1180x820, 3440x1440, 3840x2160
(1280-1920: checked by comparing the active CSS rules). Also 200% browser text and reduced motion.

Fixed:
- 280px: menu and login card wider than the screen
- 200% text: menu, windows, login and phone pages adapt (breakpoints in em follow the text size)
- reduced motion: animations off, no smooth scrolling, login film waits for Play

## Left as it is (fixing it would change the look)
- tap areas under 44px: filter pills on phones (28px high), color swatches (35px),
  "custom" color chip (28px), landing chat suggestions (35px), closet color filter and
  search (38px), landing chat field (40px), landing demo arrows at 320px (44x35)
- long piece names end in "..." on Looks cards and Overview
- the round chat button floats over page content; scrolling moves the content out from under it

## Not tested
- real iPhone / Android devices and Safari (only Chrome with emulated screens)
- the login film itself (blocked in the tests), real login, uploads
