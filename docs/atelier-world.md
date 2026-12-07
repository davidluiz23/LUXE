# ALKEBULAN — a gallery in motion

## World bible

Move through one quiet gallery: the ALKEBULAN emblem opens into Ijele, continues through Durbar, and finishes with Dùn Dùn. Native document scroll moves the camera between four adjoining compositions. Shopping, prices and cultural meaning remain ordinary HTML; the world is decorative.

- **Topology:** four connected gallery positions along one horizontal axis, one scene and one renderer. The original concentric-ring motif continues through every composition. Real product photographs retain their exact artwork; a border-connected pixel matte removes only their photographed background in memory.
- **Scale:** gallery positions are 9 world units apart; product photograph planes are about 6 units wide, with their true aspect ratio. Sculptures use restrained bevels and physically thick rings.
- **Palette:** warm ivory `#f0eee7`, ink `#23251f`, satin brass `#a3916c`. No particles, bloom, noisy grain, false fabric specifications or invented cultural symbols.
- **Materials:** brass metalness 1 / roughness .38; ink metalness .15 / roughness .58; original product photographs use unlit sRGB textures so lighting cannot recolor the print. A subtle procedural brushed response belongs only to the metal sculptures.
- **Light:** one warm studio key, cool neutral fill, a soft room reflection. No shadow maps or screen-space effects. Two low-opacity ground ellipses establish depth without costly real-time shadows.
- **Lens:** 34° desktop; 42° portrait tablet; 44° phone. Desktop art occupies the right half, leaving the left copy zone open. Phone art is deliberately centered below copy. Zero roll, no ambient rotation.
- **Motion:** exact progress comes from measured DOM anchors. Visual progress uses frame-independent damping at 7.5; material, camera and sculpture transforms are functions of that progress. Returning to the same scroll position recreates the same view. Reduced motion snaps directly to composed endpoints. Pointer shift is capped at .045 world units and disabled on touch and reduced motion.

## Chapter ledger

| Chapter | Spatial change | Landmark | Product asset | Surface / light |
| --- | --- | --- | --- | --- |
| introduction | Arrive at a shallow angle | Extruded source ALKEBULAN emblem, orbit rings | None required | Ink emblem, satin brass rings |
| ijele | Move right and approach the first work | Original Ijele tee; a tilted ring behind its shoulder | `assets/products/ijele.jpg` | Warm brass, broad key |
| durbar | Continue sideways, raise the viewpoint slightly | Original Durbar tee; nested rings seen obliquely | `assets/products/durbar.jpg` | Pale bronze, softer key |
| dun-dun | Move into a closer, front-facing final view | Original Dùn Dùn tee; concentric rhythm motif | `assets/products/dun-dun.jpg` | Warm brass, steady fill |

Camera endpoints and responsive offsets are defined in `scripts/atelier/chapters.mjs`; they are the source of truth. Transitions retain the same geometry and move continuously. Outgoing groups become transparent before they reach the copy zone; no asset teleports in visible space.

## Runtime and layers

```text
semantic HTML chapters / shopping controls
  decorative canvas [data-atelier-world]
    scene / one studio environment
      gallery-root
        introduction / source emblem + inherited concentric rings
        ijele / original image plane + rings + contact shade
        durbar / original image plane + rings + contact shade
        dun-dun / original image plane + rings + contact shade
```

`await mountWorld({container, chapters, reducedMotion})` returns `dispose`, `pause`, `resume`, `resize`, `setReducedMotion` and a read-only `state` getter. Chapters are elements carrying `data-world-chapter`, with `data-piece` values matching the ledger. `data-renderer` is `loading`, `ready` or `fallback`. Keep the authored DOM fallback visible until `ready`; an `atelier:world-state` event announces a state change. `state` includes exact/smoothed progress, chapter, draw calls, triangles, texture count, frame count and quality tier for QA.

The world does not read or write catalog state. All essential controls stay in the DOM. The canvas has `aria-hidden=true`, cannot take focus and does not intercept a pointer.

## Assets, loading and failure

- The critical scene uses procedural rings and the existing SVG brand mark. Product photos load in sequence, starting with the chapter nearest the current scroll position, so a reload at depth prioritizes the visible work. They never delay the page shell or its shopping links.
- Each photograph has one sRGB color texture and one linear alpha texture derived from its own border pixels. No source asset is modified on disk and no product is synthesized. Matte dimensions are capped at 768 pixels; color images retain their actual source resolution.
- Source SVG loading failure falls back to the existing concentric motif. A product load or matte failure retains the normal HTML image. If the active required image fails, the canvas yields to the DOM fallback instead of displaying an empty product stage.
- WebGL failure or context loss yields to the still composition. Context restoration renders the current chapter again. Hidden documents, offscreen galleries and explicit pause stop RAF. Disposal releases textures, geometry, materials, environment, observers, listeners and the canvas.

## Budgets and evidence

Desktop DPR cap 1.5; phone/tablet 1.25. Target fewer than 60 draw calls and 45,000 visible triangles; no full-screen post passes, no dynamic shadow maps. A sustained slow render lowers DPR before altering the authored composition. No idle animation loop: rendering sleeps once scroll and pointer damping settle.

Required integration QA: all four endpoints at 1440×900, 768×1024 and 390×844; forward/reverse and fast scroll; reload at depth; resize; reduced motion; forced WebGL failure/context loss; hidden-tab resume; catalog links; page errors and runtime renderer counters. Source-level checks are not visual proof. No real-device performance claim is implied by these budgets.
# November 4 continuation

The ambient world now reuses paths from `Frontend/assets/brand/heritage-lines.svg` alongside the exact extruded `alkebulan-mark.svg`. The linework is existing original brand decoration; no new cultural meaning is attributed to it. Scroll changes perspective and depth at the page margins. Rendering sleeps at rest and while hidden; context loss returns to the source SVGs. An initial reduced-motion preference uses the still SVGs without creating a decorative WebGL context. The homepage retains its four connected chapters and original product photography.

