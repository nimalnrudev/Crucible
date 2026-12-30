# Crucible — Work Completed

Last updated: 2026-12-22

## Full UI rework from visual references

- Reworked the Home dashboard around the actual selected course and saved progress: a course overview with progress, a focused next-lesson path, momentum metrics, review shortcut, and compact course switching.
- Updated the desktop navigation rail and mobile bottom navigation. Less frequently used destinations now sit under a small mobile More menu.
- Refined the lesson header into a compact six-step progress control with clearer active and completed states. Kept the existing editor, lesson content, runner, and coaching controls.
- Standardized the app surfaces around matte black, warm ember accents, quieter borders, more consistent rounded cards, and softer background light. Updated the existing screens to use the same palette.
- Kept motion short and responsive, with reduced-motion support and less visual noise across the UI.
- Previewed the Home and lesson screens in the browser at a mobile viewport and adjusted the lesson step labels for clarity.

## Build check

- `npm run build` passed after the UI rework on 2026-12-22. The TypeScript check and Vite production build both completed.
- No automated test suite was run.

## Product and visual refresh

- Renamed the app to **Crucible** across its visible branding, page metadata, package metadata, and CLI guidance. Added a `crucible` CLI alias while retaining the previous command for compatibility.
- Reworked the interface around a restrained amber-and-black palette, simpler navigation, clearer spacing, and quieter progress indicators.
- Replaced the remote font dependency with system font stacks so the interface does not wait on an external font request.
- Added short transitions for section changes and interactive surfaces, staggered waveform motion, and reduced-motion support.
- Added a responsive navigation rail: labeled links on desktop and a compact bottom navigation on small screens.

## Performance and course loading

- Lazy-loaded the main learning sections so users only download a section when they open it.
- Split lightweight course and lesson summaries from full lesson content. Roadmap and catalog views can use the summaries, while detailed lesson data is loaded when needed.
- Kept larger course content in separate build chunks. The current production entry bundle is about **310 KB raw / 93 KB gzip**; course tracks are emitted as separate chunks.

## Home dashboard

- Added a Home screen as the default landing page, while keeping the Skill Roadmap as a separate destination.
- Added a single continue-lesson action based on the selected track, selected lesson, and saved lesson progress.
- Added a compact progress summary, a due-review shortcut when a lesson has accumulated rust, and quick links to core tracks and the course catalog.
- Added `Alt+H` as a Home shortcut and kept the existing `Alt+1` through `Alt+6` section shortcuts.

## Certificate PDF redesign

- Rebuilt the generated certificate with a warm paper background, restrained amber framing, serif award typography, and clearer spacing.
- Removed the dense telemetry bars, status badges, old Anvil labels, and oversized technical attestation block. The certificate now centers the recipient and credential, shows four compact assessment facts, and keeps the credential ID, issue date, verification URL, and SHA-256 signature in a quiet footer.
- Changed the downloaded filename to `Crucible-Certificate-<id>.pdf` and formatted the issue date for print.
- Rendered a sample one-page US Letter PDF at 150 DPI and visually inspected the layout.

## Build check

- `npm run build` passed on 2026-12-20. This runs the TypeScript check and Vite production build.
- No automated test suite was run as part of these changes.
