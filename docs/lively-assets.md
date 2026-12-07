# Lively-Alk asset provenance

2026-10-30. Local storefront implementation requested by the owner.

| Asset | Source and treatment |
| --- | --- |
| Ijele, Durbar and Dùn Dùn JPGs | Existing original files in `Frontend/assets/products/`, unchanged. The live scene samples backdrop colour on the GPU while protecting the central print. Homepage cards derive an edge-connected alpha mask at runtime; original image pixels and URLs remain intact. |
| Woven ribbon | Authored folded geometry, deterministic colour weave and independent thread relief in `scripts/lively/scene.mjs`, with directional self-shadowing. Navy, gold and muted green roles follow the supplied reference. Geometric motifs are new decorative pattern work, not a claim of a traditional textile's origin or meaning. |
| Reflective discs and metal forms | Runtime Three.js annular, toroidal and sphere geometry, lit by a local procedural studio environment. The intro reuses this same scene. |
| Wordmark and typography | Existing local Instrument Serif and Manrope files, with their OFL license files. |
| Navigation icons | Existing Solar icons and source record in `Frontend/assets/icons/SOURCES.md`. Added down/replay arrows are authored 24px line geometry at matching 1.5px stroke weight. |
| Reference images | Owner supplied hero, loading/404 and lookbook compositions. Loading/404 and lookbook JPGs were copied to `Desktop/reference` in the prior turn. They guide art direction; none is shipped as a flattened website background. |
| Three.js and GSAP | Existing installed packages. Bundled locally, with licenses under `Frontend/js/lively/LICENSES`. |

No new shipping raster or generated garment image was created. Browser captures under `.impeccable/review` are local evidence, not storefront assets. No source product photo was replaced or edited.
