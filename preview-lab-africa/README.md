# ALKEBULAN — Fresh studies

16 October 2026. A new, local-only preview after the owner requested deletion of the old concept exports and both previous preview labs.

Open with one command:

```powershell
node "C:\Users\OWNER\OneDrive\Desktop\LUXE\LUXE\preview-lab-africa\serve.cjs"
```

- Overview: http://127.0.0.1:4186/
- First study: http://127.0.0.1:4186/#adinkra
- Compare: http://127.0.0.1:4186/#compare
- Shortlist: http://127.0.0.1:4186/shortlist.html

No install or build step. Stop the server with Ctrl+C. Double-clicking index.html also works; in file mode export downloads the JSON rather than saving it automatically into this directory.

## Fresh directions

| # | Study | Cultural source / place | Original photo | Mood and visual match |
|---|---|---|---|---|
| 01 | Meaning, made visible | Adinkra; Akan; Ghana and Côte d’Ivoire | Ijele | Precise, meaning-led, spare. Peach and black meet quiet paper and ink. |
| 02 | The woven edit | Kente; Asante and Ewe; Ghana | Dùn Dùn | Measured, constructed, chromatic. Yellow text connects to gold planes on deep green. |
| 03 | Earthwork | Bògòlanfini; Bamana; Mali | Ijele | Tactile, unhurried, grounded. Peach and straw details meet warm earth. |
| 04 | In depth | Sahel indigo; Tuareg/Mali focus | Durbar | Immersive, fluid, cool. White and gold contrast with saturated blue. |
| 05 | A clear position | Southern Ndebele; South Africa | Dùn Dùn | Architectural, crisp, decisive. The black garment holds cool pale space and strong geometry. |
| 06 | Red, in sequence | Maasai; Kenya and Tanzania | Ijele | Direct, rhythmic, assured. Red and peach relate to details in the photograph. |
| 07 | An unexpected order | Kuba peoples; DR Congo | Durbar | Inventive, material, off-grid. Gold and cream meet raffia-coloured interrupted planes. |
| 08 | The space between | Ethiopian manuscript craft; Ethiopian scribes | Dùn Dùn | Scholarly, luminous, composed. Cream figures sit within parchment-coloured margins. |
| 09 | Small. Significant. | Zulu communities; South Africa | Ijele | Intimate, precise, jewel-like. Pale gold and violet surround a complex print with quiet. |
| 10 | Good form | La Sape: Congolese sapeurs; separate Dakar lens | Dùn Dùn | Tailored, contemporary, confident. Yellow type relates to pale green; Dakar is a separate warm setting. |

Each full board includes all three product images, desktop/mobile framing, palette codes, a type specimen, a labelled illustrative price, material sample, motion demo, sample Add to Cart interaction and cultural context. The original photographs are unchanged, with no tint, generated substitution or altered graphics.

The shortlist remembers choices, product pairings, city lens and notes in this browser. Choose exactly ten to export. The supplied localhost server writes only `final-selection.json` in this preview folder, and the browser copies the JSON. If clipboard access fails, a manual-copy field appears. No purchase is created. `review/export-test.json`, if present, is explicitly QA data, not the owner’s choice.

The old Nigerian preview was deleted as explicitly requested. If a new `../preview-lab/directions.json` is added later, its cards can be read into the shortlist without modifying that file. No deleted Nigerian designs have been recreated.

## Cultural details to verify with the client

- **Adinkra:** this room uses stamping and hierarchy, with no authenticated named symbol. TODO: choose and verify any symbol, meaning, appropriate use and credit with an Akan adviser. [British Museum reference](https://www.britishmuseum.org/collection/object/E_Af1935-1005-2).
- **Kente:** agree the specific Asante or Ewe focus and involve makers. Strip proportions and colours are abstract inspiration; no named royal or ceremonial pattern is reproduced. [The Met reference](https://www.metmuseum.org/art/collection/search/320679).
- **Bògòlanfini:** ask a Bamana practitioner to review terminology, negative-space abstraction and attribution. Do not describe the digital specimen as authentic cloth. [Smithsonian reference](https://festival.si.edu/blog/2011/painting-malian-textiles-on-the-fourth-of-july).
- **Sahel indigo:** verify the specific Malian/Tuareg textile context and community terminology. Do not generalise across the Sahel. Silver is a material cue; no symbolic jewellery is used. [Smithsonian material reference](https://africa.si.edu/collection/object/nmafa_2010-10-161.1).
- **Ndebele:** confirm the Southern Ndebele focus with a practising artist. Agree permission and collaboration before using any particular mural or ceremonial pattern. [The Met context](https://www.metmuseum.org/es/perspectives/beadwork-in-arts-of-africa-and-beyond).
- **Maasai:** choose the community and maker context before attributing meanings to colours or arrangements. The small sample is unencoded. [Smithsonian maker context](https://festival.si.edu/2014/kenya/pastoral/beads-and-jewelry/smithsonian).
- **Kuba:** identify the community, technique and contemporary makers; named designs may recognise creators. Seek permission and proper credit. [The Met reference](https://www.metmuseum.org/art/collection/search/317995).
- **Ethiopia:** have a manuscript specialist review the separation of material/page craft from religious content. Crosses, scripture, pseudo-Ge’ez and religious illustrations are omitted to follow the brief. [Walters research](https://journal.thewalters.org/volume/78/note/ethiopian-manuscripts/).
- **Zulu:** review with a maker from a specific community and period/context. No universal colour dictionary or traditional bead-message is asserted. [Community-based research](https://doi.org/10.3167/armw.2024.120103).
- **La Sape / Dakar:** choose a single lens for the eventual room. Distinguish Brazzaville in the Republic of the Congo from Kinshasa in DR Congo, and both from Dakar, Senegal. Agree creative collaboration and credit. [Fondation Zinsou](https://www.fondation-zinsou.org/la-sape), [V&A Dakar voices](https://www.vam.ac.uk/articles/afrotopia).
- **All garments:** verify the precise cultural subjects, artwork provenance and usage rights. Product names suggest Nigerian references; no room reattributes a garment to another tradition. Fibre, weight, manufacturing, stock and real prices are unverified. The ₦45,000 type specimen is explicitly illustrative. The supplied “first African streetwear brand” claim is not published as fact.

## Discovery, Blender and verification

`asset-inventory.csv` and `asset-inventory.json` list the surviving project image files, dimensions, byte sizes and identification notes. Dependencies and Git internals are excluded. The three original 1280 × 854 product photos were inspected directly; existing art and concept assets were reviewed on contact sheets before the authorised reset. Prior screenshots are catalogue records, not product sources. Only the original Ijele, Durbar and Dùn Dùn photographs enter the new boards.

`blender --version` was unavailable. The owner confirmed Blender had been deleted. No Blender render was attempted; the fallback uses original photography with CSS composition and surrounding light/colour.

Desktop and mobile captures live in `screenshots/` at 1440px and 390px. The actual browser outcomes and photo integrity hashes are in `review/validation.json`. All animations use transform/opacity and respect reduced motion; fonts are local with font-display: swap.

## Cleanup boundary

Deleted six approved folders, totalling **66.76 MiB**: both previous preview labs, african-streetwear-v2, clean-african-streetwear-v3, modern-african-heritage and african-modern-heritage-ten. The earlier brand-concepts-2026-10-14 folder was already absent. C: free space rose from about 26 MiB to about 94 MiB at cleanup; subsequent browser work can change the available amount.

Preserved the working storefront, product originals, backend, integration code, source-assets, dependency junction and active `output/imagegen/african-modern-production` sources. The new preview is rebuilt inside preview-lab-africa. Nothing was published and no full storefront build was started. Next: the owner chooses a direction.
