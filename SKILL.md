---
name: pinmat-portfolio
description: Build or restyle a one-page portfolio in plain HTML, CSS, and vanilla JavaScript using the Pinmat-style desk, ruled notebook, compact project rows, sticky note, and draggable enamel pins. Use when the user asks for Pinmat, a desk-notebook portfolio, or this visual style for an existing portfolio.
---

# Pinmat-inspired portfolio

Build the portfolio in the target repository. Make it feel like a single notebook laid out on a real desk, not a dashboard with stationery decoration. Keep the work easier to scan than the props are to play with.

Reference: [Openfile's Pinmat design and breakpoints](https://openfile.pro/template/pinmat) and [live example](https://pinmat.framer.website/). Use them to compare visual hierarchy, layering, density, and mobile composition. Recreate the design language with original CSS/SVG and the owner's content. Do not extract Framer code, artwork, logos, sample copy, or portrait assets. Credit the inspiration in the project README.

## Read the project first

- Inspect the repo and applicable instructions, then locate existing portfolio copy, resume, images, project links and hosting setup. Keep verified links and unrelated work intact. Do not publish, push, or replace another live portfolio unless requested.
- Use factual copy. Start with a name, one clear role line and a short about section; organize the rest into Work, Selected Projects, Playground if there is material, and Find Me. Use four to six strong project rows rather than padding. For a technical portfolio, say what the person built and what it does in one line. Separate an applicant prototype from client work. Do not invent credentials, metrics, contact details, dates, or destinations. If content is missing, leave the relevant item out or clearly identify a draft placeholder.
- Build with semantic HTML, CSS, and vanilla JavaScript. Prefer `index.html`, `styles.css`, `script.js`, and local `assets/` on a greenfield build. No Framer, React, CMS, or required build step. Keep all important content in the HTML, not assembled from JavaScript. Use relative asset paths so the preview works from a file and on a project subpath.

## Compose the desk

- **Bottom to top:** muted deep-green cutting mat with a thin two-axis grid; offset kraft folder with a tab and hole details; an offset backing sheet peeking out; warm ruled notebook; clips and tape attached to real edges; yellow contact note and enamel pins. Establish explicit stacking layers. Add a few darker contact shadows under overlapping edges, not wide glow. Use CSS gradients and original SVG for small props, not a flattened screenshot as the background.
- **Notebook:** aim for a readable 640–760 px sheet on desktop, with surrounding breathing room for the props. Start with a bold name and small role, then a quiet introduction. Use dark ink, pale horizontal rules, a muted margin rule, small monospaced section labels and a clean sans serif for content. Use CSS tokens for mat, kraft, paper, ink and sticky-note colors. Let the content define height.
- **Rows:** lay out a small icon or monogram, title and one-line description, then a date or link indicator only when useful. Prefer full-row links with meaningful text; no nested controls. Separate rows with fine rules instead of card borders. Don't add a giant marketing hero, gradient blobs, glass panels, or a navigation bar that competes with the notebook.
- **Pins and note:** make four to six small original pins with a rim, specular highlight and depth; one may be the user's portrait if supplied. Keep pins near edges on desktop and the contact note clearly actionable. On mobile bring pins into an in-flow tray below the intro and move the sticky note below the content. Use the same semantic content across breakpoints; do not shrink the desktop scene or duplicate accessible content. Clip decorative overflow without clipping focus rings.

## Add the interactions after the static layout works

- Set the final, readable state in CSS first. Enhance with a short, one-time assembly: folder arrives, paper settles, clips attach, note and pins land. Animate transforms and opacity only. Don't make visitors wait for access to the work. With reduced motion, skip entrances, loops and inertia. A desktop-only custom cursor or small tooltip is optional, never a reason to hide the native pointer or key navigation.
- Use Pointer Events and pointer capture on pins, with bounded positions and cancellation on pointercancel/lost capture. Keep the pointer's starting offset to avoid jumps. Use a movement threshold to distinguish a drag from a tap and prevent drag-release from opening a link. Restrict touch gesture capture to the pin itself, never the whole page. Re-clamp after resize. Use a drop/reset state or start positions that restore on refresh. If dragging adds no essential control, make it decorative and make every link reachable elsewhere; offer a simple reset if pins can obscure content. Keep the pins static on narrow screens if dragging conflicts with scroll.
- A sticky note can link to an approved email or existing contact route. Only implement a form if a real endpoint is configured. Do not fake a successful submission.

## Verify and hand back

- Compare at about 1440, 810 and 390 px, plus a narrow 320 px check. Confirm that the identity and first work row are immediately findable; the paper and props read as separate layers; and mobile has no horizontal overflow or controls hiding behind props.
- Exercise keyboard navigation and focus, links, reduced motion, and the no-JS page. If pins are draggable, try mouse and touch, drag-cancel and resize. Verify that opening a project still works after dragging and that no placeholder links remain live.
- Provide the local preview entry point, changed files, and any missing verified assets or contact integration. Report only checks actually run. Don't claim that a finished site was built or published if the request was for this skill alone.
