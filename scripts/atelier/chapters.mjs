/** One authored ledger drives camera, material and responsive composition. */
export const WORLD_STYLE = Object.freeze({
  ivory: '#f0eee7', ink: '#23251f', brass: '#a3916c',
  spacing: 9, damping: 7.5, desktopDpr: 1.5, mobileDpr: 1.25,
  assetBase: 'assets/products/', mark: 'assets/brand/alkebulan-mark.svg'
});

export const WORLD_CHAPTERS = Object.freeze([
  {
    id: 'introduction', label: 'ALKEBULAN', piece: null, x: 0,
    camera: {position: [-1.8, 1.25, 13.2], target: [-1.1, 0, 0], fov: 34},
    compact: {position: [1.65, .65, 12.4], target: [1.65, .65, 0], fov: 44},
    product: {y: 0, rotation: [0, 0, 0], scale: 1},
    sculpture: {rotation: [.13, -.35, -.09], scale: 1.38},
    light: 2.25, brass: '#a3916c', roughness: .38
  },
  {
    id: 'ijele', label: 'Ijele', piece: 'ijele', x: 9,
    camera: {position: [6.4, .75, 10.8], target: [7.2, -.2, 0], fov: 36},
    compact: {position: [10.65, .65, 12.4], target: [10.65, .65, 0], fov: 44},
    product: {y: -.06, rotation: [0, -.055, -.025], scale: 1},
    sculpture: {rotation: [.1, -.52, .18], scale: 1.25},
    light: 2.45, brass: '#aa926c', roughness: .37
  },
  {
    id: 'durbar', label: 'Durbar', piece: 'durbar', x: 18,
    camera: {position: [15.4, 2, 11.3], target: [16.7, -.3, -.4], fov: 36},
    compact: {position: [19.65, .7, 12.4], target: [19.65, .7, 0], fov: 44},
    product: {y: .02, rotation: [0, .065, .025], scale: 1.04},
    sculpture: {rotation: [-.12, .52, -.2], scale: 1.38},
    light: 2.15, brass: '#b3a38a', roughness: .43
  },
  {
    id: 'dun-dun', label: 'Dùn Dùn', piece: 'dun-dun', x: 27,
    camera: {position: [25.8, .4, 10.4], target: [25.6, -.25, 0], fov: 36},
    compact: {position: [28.65, .65, 12.4], target: [28.65, .65, 0], fov: 44},
    product: {y: -.04, rotation: [0, -.025, 0], scale: 1.03},
    sculpture: {rotation: [.15, -.18, .11], scale: 1.25},
    light: 2.35, brass: '#9f875d', roughness: .36
  },
  {
    id:'collection',label:'The collection',piece:null,x:13.5,
    camera:{position:[13.5,5.5,33],target:[15,-.6,0],fov:40},
    compact:{position:[13.5,4.5,40],target:[15,-1,0],fov:48},
    product:{y:0,rotation:[0,0,0],scale:1},sculpture:{rotation:[0,0,0],scale:1},
    light:1.6,brass:'#b3a38a',roughness:.45
  },
  {
    id:'closing',label:'Our story',piece:null,x:27,
    camera:{position:[24,3,19],target:[26,-.5,0],fov:40},
    compact:{position:[27,3,23],target:[28.65,-1,0],fov:48},
    product:{y:0,rotation:[0,0,0],scale:1},sculpture:{rotation:[0,0,0],scale:1},
    light:1.8,brass:'#a3916c',roughness:.4
  }
]);

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const smoothstep = value => {const t = clamp(value); return t * t * (3 - 2 * t);};

export function resolveChapter(progress) {
  const value = clamp(progress, 0, WORLD_CHAPTERS.length - 1);
  const index = Math.floor(value);
  return {a: WORLD_CHAPTERS[index], b: WORLD_CHAPTERS[Math.min(index + 1, WORLD_CHAPTERS.length - 1)], index, t: smoothstep(value - index)};
}

/** Absolute document anchors preserve native history, reverse and jump behavior. */
export function progressAtScroll(scrollY, anchors) {
  if (!anchors.length || scrollY <= anchors[0]) return 0;
  for (let index = 0; index < anchors.length - 1; index++) {
    if (scrollY < anchors[index + 1]) {
      return index + clamp((scrollY - anchors[index]) / Math.max(1, anchors[index + 1] - anchors[index]));
    }
  }
  return anchors.length - 1;
}
