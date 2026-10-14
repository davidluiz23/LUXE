# lights-perspective

Updated: 2026-10-14

- Latest fix: on screens up to 760px, carousel controls follow the existing hero in their own transparent row. The original photo dimensions, crop, heading, CTA and automatic animation are retained; the floating capsule no longer crosses the models. Desktop placement is unchanged. Narrow screens gain about 66px of scrolling space for the controls.
- The earlier SVG icons, automatic animation without Resume, interior-page spacing and 44px mobile controls remain restored. The earlier recovery checkpoint is in `artifacts/cleanup-restored/`.
- Verified locally: build and checks passed (32 scripts / 23 pages), all 6 campaign browser regressions passed, and six rendered sizes from 320px to 1440px showed no overflow. At narrow widths the controls fully clear the scene; desktop keeps the existing placement beside the models. Touch selection and autoplay passed. Screenshots and measurements: `artifacts/carousel-bar-fix/`. Impeccable's scan reported only the existing full-bleed collection/art-stage warnings; the collection uses an inset shell and the art stage deliberately clips its artwork.
- Changes remain local and uncommitted on this branch. Deployment and physical iPhone verification remain pending. Impeccable remains installed globally.
- Admin release provisions are ready: Products -> Set up an original tee -> choose Ijele, Durbar, or Dun Dun -> enter real USD/NGN prices, sizes/category and stock -> Save Product and confirm. Saving publishes immediately; positive stock enables purchasing. No tees were published during this work.
- Next: owner supplies real prices, sizes and stock through admin, and the existing Baileys bot folder when ready for connection.
- Keep working on this branch; preserve the existing cart/payment flow while changing UI.

