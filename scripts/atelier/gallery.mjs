import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';

/** Shared architecture stays in place while the camera travels between exhibits. */
export function createGallery({scene, renderer, stages, signal, invalidate, onAsset}) {
  const group = new THREE.Group(); group.name = 'continuous-gallery-architecture'; scene.add(group);
  const stone = new THREE.MeshStandardMaterial({color:'#252a23',roughness:.86,metalness:.05,transparent:true});
  const edge = new THREE.MeshStandardMaterial({color:'#ad9167',roughness:.4,metalness:.9,transparent:true});
  const floorMaterial = new THREE.MeshStandardMaterial({color:'#191d18',roughness:.7,metalness:.12,transparent:true});
  const luminous = new THREE.MeshBasicMaterial({color:'#e5c58d',transparent:true,toneMapped:false});
  const materials = new Set([stone,edge,floorMaterial,luminous]);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(44,.16,13),floorMaterial);
  floor.name='gallery-floor';floor.position.set(15,-2.95,-2);group.add(floor);
  const baseGeometry = new THREE.CylinderGeometry(2.9,3.05,.28,64,1);
  const rimGeometry = new THREE.TorusGeometry(2.94,.024,6,72);
  const lamps=[],practicals=[];
  stages.slice(0,4).forEach((stage,index)=>{
    const center=stage.chapter.x+1.65;
    const plinth=new THREE.Mesh(baseGeometry,stone);plinth.position.set(center,-2.73,-.25);plinth.name='display-island-'+index;group.add(plinth);
    const rim=new THREE.Mesh(rimGeometry,edge);rim.rotation.x=Math.PI/2;rim.position.set(center,-2.575,-.25);group.add(rim);
    // The source mark has a physical place in each island, never a DOM overlay.
    const practical = new THREE.Mesh(new THREE.TorusGeometry(.43,.018,6,48),luminous);
    practical.rotation.x=Math.PI/2;practical.position.set(center,3.45,-.15);group.add(practical);practicals.push(practical);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(2.4,48),new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,toneMapped:false,
      uniforms:{uOpacity:{value:.1},uColor:{value:new THREE.Color('#ccaa77')}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 vUv;uniform float uOpacity;uniform vec3 uColor;void main(){float r=length(vUv-.5)*2.;float a=pow(max(0.,1.-r),1.8)*uOpacity;gl_FragColor=vec4(uColor,a);}'
    }));
    pool.rotation.x=-Math.PI/2;pool.position.set(center,-2.574,-.25);materials.add(pool.material);group.add(pool);
  });
  // Two low rails join the islands; their foreshortening makes camera travel legible.
  for(const z of [-3.15,2.65]){
    const rail=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,35,6),edge);
    rail.rotation.z=Math.PI/2;rail.position.set(15,-2.55,z);group.add(rail);
  }
  let disposed=false,environment=null,loadedLamp=null;
  const loader=new GLTFLoader();
  loader.load('assets/world/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf',gltf=>{
    if(disposed){gltf.scene.traverse(n=>{n.geometry?.dispose();if(n.material)for(const m of [].concat(n.material)){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});return;}
    const model=gltf.scene;
    model.updateMatrixWorld(true);
    const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    const scale=1.45/Math.max(size.y,.01);
    model.scale.multiplyScalar(scale);
    model.position.set(-center.x*scale,-box.max.y*scale,-center.z*scale);
    loadedLamp=model;
    model.traverse(n=>{if(n.isMesh){n.frustumCulled=true;n.castShadow=false;for(const m of [].concat(n.material)){materials.add(m);m.transparent=true;m.forceSinglePass=true;}}});
    stages.slice(0,4).forEach(stage=>{
      const anchor=new THREE.Group();anchor.name='poly-haven-lamp-'+stage.chapter.id;
      anchor.add(model.clone(true));anchor.position.set(stage.chapter.x+1.65,4.85,-.15);group.add(anchor);lamps.push(anchor);
    });
    onAsset('modern_ceiling_lamp_01');invalidate();
  },undefined,()=>onAsset('modern_ceiling_lamp_01',true));
  new RGBELoader().load('assets/world/studio_small_06_1k.hdr',texture=>{
    if(disposed){texture.dispose();return;}
    const pmrem=new THREE.PMREMGenerator(renderer);
    environment=pmrem.fromEquirectangular(texture);texture.dispose();pmrem.dispose();
    scene.environment=environment.texture;scene.environmentIntensity=.6;
    onAsset('studio_small_06');invalidate();
  },undefined,()=>onAsset('studio_small_06',true));
  function dispose(){
    if(disposed)return;disposed=true;
    const geometries=new Set(),textures=new Set();
    group.traverse(n=>{if(n.geometry)geometries.add(n.geometry);});
    materials.forEach(m=>{for(const value of Object.values(m))if(value?.isTexture)textures.add(value);m.dispose();});
    geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());environment?.dispose();group.removeFromParent();
  }
  signal.addEventListener('abort',dispose,{once:true});
  return {
    update({dark,time,progress,compact}){
      const retreat=THREE.MathUtils.smoothstep(progress,3.4,4.2),opacity=1-retreat*.72;
      stone.color.set(dark?'#272e25':'#d9d7cd');stone.opacity=opacity;
      floorMaterial.color.set(dark?'#171b16':'#e9e6dc');floorMaterial.opacity=opacity*.88;
      edge.color.set(dark?'#c6a36e':'#8a7354');edge.opacity=opacity;
      luminous.color.set(dark?'#e8c381':'#9f8051');luminous.opacity=opacity*(dark?.8:.35);
      group.position.y=compact?-.7:0;
      lamps.forEach((lamp,index)=>{lamp.position.y=compact?2.9:4.85;lamp.rotation.z=Math.sin(time*.18+index)*.012;});
      practicals.forEach(light=>{light.position.y=compact?1.5:3.45;});
      if(loadedLamp)for(const material of materials){if(material!==stone&&material!==floorMaterial&&material!==edge&&material!==luminous&&!material.isShaderMaterial)material.opacity=opacity;}
    },dispose
  };
}
