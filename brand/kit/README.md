# Cafe Time · Identity v1.1 proposal

Start with Cafe-Time.pdf. Open guide.html to edit the source, then print in Chromium with CSS page size, backgrounds on, no margins or headers. Keep this folder two levels below theme.css when moving it.

## Decisions

The December 23 character and foil kit informs the visual language. The December 24 spelling Cafe Time replaces Any good? in public copy. The December 26 product uses a visit card with four answers. The first logo was rejected. The new reference inspired the stacked hand lettering, heavy ink and sideways glance. A steaming mug ties the character to the café journal. The native and web app icons stay as supplied. No trademark search or new user study has been conducted.

## Inventory and rights

- assets/identity/mug.svg is the editable website symbol. wordmark.svg and reverse.svg contain custom vector lettering with no font dependencies. Use the transparent PNGs on light and dark backgrounds respectively. Edit the lettering in marks.py and run python3 brand/kit/marks.py to rebuild both SVGs. favicon.svg simplifies the mug for a 16 px browser tab. The white preview is logo-preview.png.
- exports.html contains the editable avatar and social artwork. Capture each named element at 1× with a transparent browser background. avatar.png is 1024 square. social.png is 1200 × 630. The illustrated scene shows sample data.
- sunday-press.png is the 1080 × 1320 sample from landing/sample.js and card.js. The web copy in assets/identity is an 810 × 990 WebP. The image does not depict Sunday Press. Credit and terms for window.webp are in assets/photos/SOURCES.txt.
- The character, sky, app icons and stickers are from the project’s supplied artwork. They are flattened assets. Confirm original rights before external distribution. Original layered or 3D masters are not included.
- theme.css contains shared design tokens. Local Lilita One, Archivo Black and DM Sans are distributed under the SIL Open Font License. Retain the notices in assets/fonts.
- The asset archive preserves the project paths for the guide and exports. The working website and app live in the project separately.

## Website handoff

Read this inventory, theme.css, landing/index.html and landing/sample.js. Preserve the journal at index.html and its existing shared links. Start a local server from the root with python3 -m http.server 8080 --bind 127.0.0.1 and open /landing/. The invitation leads to the browser journal. The example, explanation and FAQ follow it. Changing an answer repaints only the sample. Reset restores the defaults. PNG export needs a readable canvas, so prefer localhost over file URLs. Test a change, keyboard navigation, reset, download and the journal link. Never imply that sample visits are saved or that the web version detects nearby places.
