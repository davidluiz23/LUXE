# ALKEBULAN — the night gallery

2026-11-05. This replaces the oversized typographic gallery direction following the owner's explicit correction. Keep both Light and Dark. Remove terracotta imagery and the giant footer wordmark. The custom font remains a small brand/detail voice.

Travel through a single open gallery: pass its illuminated symbol threshold, approach Ijele, arc past Durbar, descend toward the rhythm of Dùn Dùn, then pull back as the collection becomes shoppable. Native scroll controls a reversible camera; local symbol motion continues while the visitor rests.

## World and composition

- One persistent Three.js canvas fixed behind the entire homepage, including collection and footer. Other pages retain the shared fixed living symbol field and bounded ambient relief.
- One unit is approximately one metre. Four display islands sit 9 units apart in one continuous place, joined by a low architectural spine. Bevelled platforms, suspended real lamps and source-symbol portals establish foreground, middle and distance. No terracotta, people, invented sacred emblems or replacement product models.
- Original supplied product photographs remain the garment identity, on image-derived alpha planes. They are not presented as scanned 3D shirts.
- Desktop copy occupies the left 30%; the gallery fills the remaining frame. Phone copy stays above the artwork with a separate authored camera. Display titles cap at 48px desktop / 36px phone. The actual brand name remains modest in navigation and footer.
- Palette: Anthropic-inspired neutral pair #141413 / #faf9f5, ALKEBULAN bronze metal, warm practical light and restrained olive/cool fill. The Light switch changes architecture/material lighting as well as DOM colours.

## Chapter and camera ledger

Camera endpoints and responsive poses live in `scripts/atelier/chapters.mjs`. Intro establishes the suspended threshold. Ijele approaches a front-facing print; Durbar arcs across a deeper island; Dùn Dùn lowers the view and exposes repeated symbol relief. Collection and closing widen the camera and soften the background so shopping and footer remain readable. Scroll is never locked, and section links use native anchors.

## Materials, assets and loading

- Metal: shared satin shader, metalness 1, roughness .36–.43; highlights are limited to geometry, never applied to photographs.
- Architecture: shared rough neutral surfaces and bronze edge inlays; no full-screen reflection or bloom pass.
- Poly Haven Modern Ceiling Lamp 01, CC0, approximately 6k triangles; 1K glTF package approximately 0.42 MiB. Imported once and cloned per island. Canonical source: https://polyhaven.com/a/modern_ceiling_lamp_01 . Exact file inventory and authors recorded with local assets.
- Poly Haven Studio Small 06, CC0, 1K HDR approximately 1.62 MiB; PMREM processed once, source texture disposed. Canonical source: https://polyhaven.com/a/studio_small_06 . A generated neutral studio environment remains the failure fallback.
- First frame uses local geometry, source SVG and original product fallback. Lamp/environment load progressively and never block shopping or text.

## Interaction, lifecycle and budgets

Semantic product links mirror every scene subject. The compact appearance switch persists across routes; one pause setting controls world and background. Reduced motion uses stable chapter poses and static symbols. Hidden tabs stop rendering; failed/context-lost WebGL reveals original images. Every geometry, material, texture, listener and renderer is disposed on teardown.

Target budgets: one context, DPR 1.5 desktop / 1.25 phone; at most 30fps desktop / 24fps phone during ambient movement; fewer than 90 draw calls and 150k visible triangles; lamp + HDR under 2.1 MiB. These are targets, not unmeasured claims. Final evidence must include all six endpoints at desktop/tablet/phone, reverse and fast scroll, collection/footer motion, theme changes, pause, reduced motion and context recovery.
