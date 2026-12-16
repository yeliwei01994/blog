import * as T from 'three';
import { bindShelves } from './library-shelves';
import type { DiarySummary } from '../diary/diary-types';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { withBase } from '../../site/site-url';
import { TOME_DEFINITIONS } from './library-engine';
import { bindAltarBook, createTomePages } from './AltarBook';
import type { createLibraryAudio } from './library-audio';
import { acts, lights, tomes } from './library-camera.json';

const vector = (values: number[]) => new T.Vector3().fromArray(values);
const poses = acts.map(a => ({ position: vector(a.position), target: vector(a.target), fov: a.fov }));

const atmospheres = [
  { name: 'Moonlight', moon: 0xb8d8ff, beam: new T.Color(.58, .76, 1), sky: 0xc1d8ff, fog: 0x090f1e },
  { name: 'Crimson Dusk', moon: 0xff897d, beam: new T.Color(1, .26, .2), sky: 0xed8192, fog: 0x290e19 },
  { name: 'Gilded Archive', moon: 0xffdc91, beam: new T.Color(1, .72, .28), sky: 0xffdfa1, fog: 0x251909 },
].map(a => ({ ...a, moon: new T.Color(a.moon), sky: new T.Color(a.sky), fog: new T.Color(a.fog) }));

const mainCount = lights.braziers.length;
const firePositions = [...lights.braziers, ...lights.wallBraziers];

function addCombustion(scene: T.Scene, uTime: { value: number }) {
  const uFire = { value: new Float32Array(firePositions.length).fill(1) };
  const planes = new T.PlaneGeometry(1.65, 2.35);
  // The exported light sits 0.41 m above the front rim. Rear bowls scale proportionally.
  planes.translate(0, 2.35 / 2 - .41, 0);
  const flame = new T.ShaderMaterial({
    uniforms: { uTime, uFire }, side: T.DoubleSide, forceSinglePass: true,
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      uniform float uFire[${firePositions.length}];
      varying float seed;
      void main() {
        vUv = uv;
        seed = float(gl_InstanceID) * 7.31;
        int bowl = gl_InstanceID / 3;
        float size = bowl < ${mainCount} ? uFire[bowl] : 1.;
        vec3 rim = vec3(0., -.41, 0.);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(mix(rim, position, size), 1.);
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float seed;
      float hash(vec2 p) {
        vec3 q = fract(p.xyx * .1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      float noise2d(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3. - 2.*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
                   mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
      }
      void main() {
        float h = vUv.y, x = vUv.x * 2. - 1.;
        vec2 p = vec2(x * 3. + seed, h * 3. - uTime * 2.3);
        float curl = noise2d(p * .62) - .5;
        x += h * (.5 * curl + .14 * sin(uTime * 2.7 + seed - h * 5.));
        p.x += curl;
        float turbulence = .68 * noise2d(p) + .32 * noise2d(p * 2.43);
        float heat = 1. - abs(x) * 1.56 - h * 1.15 + (turbulence - .5) * (.45 + h);
        float mask = smoothstep(0., .36, heat) * smoothstep(0., .09, h)
                   * (1. - smoothstep(.74, 1., h)) * (1. - smoothstep(.8, 1., abs(vUv.x*2.-1.)));
        vec3 col = mix(vec3(.48,.016,.003), vec3(2.6,.52,.025), smoothstep(.05,.48,heat));
        col = mix(col, vec3(4.,3.1,1.55), smoothstep(.52,.9,heat));
        gl_FragColor = vec4(col, mask * .63);
      }`,
  });
  const flames = new T.InstancedMesh(planes, flame, firePositions.length * 3);
  flames.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const origins: number[] = [], seeds: number[] = [];
  const matrix = new T.Matrix4();
  let instanceIndex = 0;
  lights.braziers.forEach((position, i) => {
    const scale = position[1] / lights.braziers[0][1];
    for (let j = 0; j < 3; j++) {
      matrix.makeRotationY(j * Math.PI / 3 + i * .43).scale(new T.Vector3().setScalar(scale));
      flames.setMatrixAt(instanceIndex++, matrix.setPosition(vector(position)));
    }
    for (let j = 0; j < 36; j++) {
      origins.push(...position);
      seeds.push(j / 36, Math.random(), Math.random(), scale);
    }
  });
  const wallScale = new T.Vector3();
  function setWallFlame(i: number, level: number) {
    const position = lights.wallBraziers[i];
    wallScale.setScalar(.36 * level);
    for (let j = 0; j < 3; j++) {
      matrix.makeRotationY(j * Math.PI / 3 + i * .71).scale(wallScale);
      matrix.setPosition(position[0], position[1] - .41 * .36 * (1 - level), position[2]);
      flames.setMatrixAt((mainCount + i) * 3 + j, matrix);
    }
    flames.instanceMatrix.needsUpdate = true;
  }
  lights.wallBraziers.forEach((position, i) => {
    setWallFlame(i, 1);
    for (let j = 0; j < 4; j++) {
      origins.push(...position);
      seeds.push(j / 4, Math.random(), Math.random(), .36);
    }
  });
  const sparks = new T.BufferGeometry();
  sparks.setAttribute('position', new T.Float32BufferAttribute(origins, 3));
  sparks.setAttribute('aSeed', new T.Float32BufferAttribute(seeds, 4));
  sparks.computeBoundingSphere();
  sparks.boundingSphere!.radius += 4;
  const embers = new T.ShaderMaterial({
    uniforms: { uTime, uFire }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float uTime;
      uniform float uFire[${firePositions.length}];
      attribute vec4 aSeed;
      varying float brightness;
      void main() {
        float age = fract(aSeed.x + uTime * (.24 + .22 * aSeed.y));
        float angle = aSeed.z * 31. + age * (3. + aSeed.y * 5.);
        float radius = (.1 + .32 * aSeed.z) * (1. + age);
        vec3 drift = vec3(cos(angle)*radius, age*(2. + aSeed.y*1.7), sin(angle)*radius);
        vec4 view = modelViewMatrix * vec4(position + drift * aSeed.w, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp((26. + 20. * aSeed.z) * aSeed.w / max(.1,-view.z), 1.3, 6.);
        int wallVertex = gl_VertexID - ${mainCount * 36};
        int bowl = wallVertex < 0 ? gl_VertexID / 36 : ${mainCount} + wallVertex / 4;
        brightness = uFire[bowl] * smoothstep(0.,.12,age) * (1.-smoothstep(.48,1.,age))
                   * (.72 + .28 * sin(uTime * 12. + angle * 5.));
      }`,
    fragmentShader: `
      varying float brightness;
      void main() {
        float glow = 1. - smoothstep(.05,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(3.,1.05,.15,brightness * glow);
      }`,
  });
  scene.add(flames, new T.Points(sparks, embers));
  return { levels: uFire.value, setWallFlame };
}

function illuminate(scene: T.Scene, bowls: { lit: boolean; flare: number }[]) {
  const uTime = { value: 0 };
  const { levels, setWallFlame } = addCombustion(scene, uTime);
  const moon = new T.SpotLight(0xb8d8ff, 1400, 72, .42, .8);
  moon.position.fromArray(lights.oculus);
  moon.target.position.fromArray(lights.altar);
  const sky = new T.HemisphereLight(0xc1d8ff, 0x735038, .42);
  const beamColor = atmospheres[0].beam.clone();
  scene.add(moon, moon.target, sky);
  const fires = lights.braziers.map(position => {
    const fire = new T.PointLight(0xff8634, 32, 11);
    fire.position.fromArray(position);
    scene.add(fire);
    return fire;
  });

  // The oculus is behind the sloping lectern. Bounce its light onto the recto.
  const bounce = new T.SpotLight(0xfff3dd, 0, 6, .59, .42);
  bounce.castShadow = true;
  bounce.shadow.mapSize.set(1024, 1024);
  bounce.shadow.normalBias = .003;
  bounce.shadow.camera.near = .2;
  scene.add(bounce, bounce.target);
  for (const fire of fires.slice(0, 2)) {
    fire.castShadow = true;
    fire.shadow.normalBias = .004;
  }

  const axis = moon.position.clone().sub(moon.target.position);
  const height = axis.length();
  const beamMaterial = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { uTime, uColor: { value: beamColor } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }`,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float fresnel = abs(dot(normalize(vNormalView), normalize(vViewPos)));
        float radial = pow(clamp(fresnel, 0.0, 1.0), 2.1);
        float vertical = smoothstep(0.0, 0.32, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
        float angle = vUv.x * 6.2831853;
        float cloud = sin(angle * 3. + uTime * .19 + vUv.y * .6);
        float shafts = smoothstep(-.5, 1., sin(angle * 13. + cloud + uTime * .26));
        float wisps = smoothstep(0., 1., sin(angle * 31. - uTime * .34 + cloud * 2.));
        float shimmer = (.71 + .13 * cloud + .31 * shafts + .13 * wisps)
                      * (1. + .06 * sin(uTime * .41));
        gl_FragColor = vec4(uColor, .115 * radial * vertical * shimmer);
      }`,
  });
  const beam = new T.Mesh(new T.CylinderGeometry(2.6, 5.2, height, 48, 20, true), beamMaterial);
  beam.position.copy(moon.position).lerp(moon.target.position, .5);
  beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
  scene.add(beam);

  const geometry = new T.BufferGeometry();
  const positions = [], colors = [], phases = [];
  for (let i = 0; i < 480; i++) {
    const inHall = i >= 240;
    const angle = Math.random() * Math.PI * 2;
    const radius = inHall ? 2.5 + Math.random() * 8.5 : Math.random() * 3.8;
    const y = (Math.random() - .5) * height;
    const zOffset = inHall ? (Math.random() - .35) * 22 : 0;
    positions.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius + zOffset);
    colors.push(...new T.Color(i % 3 ? 0xffd288 : 0xd6eeff).toArray());
    phases.push(Math.random() * Math.PI * 2, .45 + Math.random() * .95, .6 + Math.random() * 1.1);
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('aPhase', new T.Float32BufferAttribute(phases, 3));
  const dust = new T.Points(geometry, new T.ShaderMaterial({
    uniforms: { uTime, uHeight: { value: height } },
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float uTime;
      uniform float uHeight;
      attribute vec3 color;
      attribute vec3 aPhase;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vColor = color;
        float t = uTime * aPhase.y + aPhase.x;
        vec3 p = position;
        p.x += sin(t * 0.75 + p.y * 0.3) * 0.42 * aPhase.z;
        p.z += cos(t * 0.62 + p.x * 0.25) * 0.42 * aPhase.z;
        float halfH = uHeight * 0.5;
        p.y = mod(p.y + halfH + uTime * (0.28 + 0.22 * aPhase.y), uHeight) - halfH;
        vTwinkle = 0.45 + 0.55 * sin(t * 2.4 + aPhase.x * 3.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((30.0 * aPhase.z) / max(0.6, -mv.z), 1.8, 6.5);
      }`,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float glow = smoothstep(0.5, 0.04, d);
        gl_FragColor = vec4(vColor, glow * 0.85 * vTwinkle);
      }`,
  }));
  beam.add(dust);
  return (time: number, dt: number, atmosphere: number, center?: T.Vector3) => {
    const palette = atmospheres[atmosphere];
    const blend = 1 - Math.exp(-dt * 2.3);
    moon.color.lerp(palette.moon, blend);
    beamColor.lerp(palette.beam, blend);
    sky.color.lerp(palette.sky, blend);
    scene.fog?.color.lerp(palette.fog, blend);
    uTime.value = time;
    moon.intensity = 1400 + 140 * Math.sin(time * .65) + 65 * Math.sin(time * 1.45);
    if (center) {
      bounce.target.position.copy(center);
      bounce.position.copy(center).add(new T.Vector3(-.65, 3.1, 1.85));
      bounce.intensity = moon.intensity * .026;
    }
    bowls.forEach((bowl, i) => {
      bowl.flare *= Math.exp(-dt * 5);
      const target = bowl.lit ? 1 + bowl.flare : 0;
      if (levels[i] === target) return;
      const level = T.MathUtils.damp(levels[i], target, 12, dt);
      levels[i] = Math.abs(level - Number(bowl.lit)) < .001 && bowl.flare < .001 ? Number(bowl.lit) : level;
      if (i >= mainCount) setWallFlame(i - mainCount, levels[i]);
    });
    fires.forEach((fire, i) => {
      const t = time + i * 13.37;
      const sway = Math.sin(4.3 * t + Math.sin(2.1 * t));
      const pulse = Math.sin(9.7 * t + sway) + .55 * Math.sin(18.3 * t);
      fire.intensity = levels[i] * (36 + 5.5 * sway + 4.2 * pulse);
      fire.position.fromArray(lights.braziers[i]);
      fire.position.x += .075 * sway;
      fire.position.y += .055 * pulse;
      fire.position.z += .055 * Math.sin(6.7 * t + sway);
    });
  };
}

// Five clean, majestic summon arcs from symmetric library shelves (zero chaotic wobble):
// [startOffset, arcLift, staggerDelay]
const SUMMON_ARCS: [number[], number, number][] = [
  [[-6.8, 2.4, -3.5], 1.1, .16],   // Far-left upper shelf
  [[-4.2, -1.6, -2.0], .85, .08],  // Mid-left lower shelf
  [[0.0, 5.2, -5.5], .9, .0],      // High central rose-window descent (leads first)
  [[4.2, -1.6, -2.0], .85, .08],   // Mid-right lower shelf
  [[6.8, 2.4, -3.5], 1.1, .16],    // Far-right upper shelf
];

function summonProgress(t: number, index: number) {
  const delay = SUMMON_ARCS[index % SUMMON_ARCS.length][2];
  const local = T.MathUtils.clamp((t - delay) / (1 - delay), 0, 1);
  // Smooth quintic ease-out: fast, confident launch -> silky magnetic settle
  return 1 - Math.pow(1 - local, 4);
}

function orbitPoint(out: T.Vector3, t: number, index: number, end: T.Vector3) {
  const [startOffset, arcLift] = SUMMON_ARCS[index % SUMMON_ARCS.length];
  const p = summonProgress(t, index);
  const inv = 1 - p;
  const arc = Math.sin(p * Math.PI) * arcLift;
  return out.set(
    end.x + startOffset[0] * inv,
    end.y + startOffset[1] * inv + arc,
    end.z + startOffset[2] * inv - arc * .45,
  );
}

function bindStardust(model: T.Object3D, index: number, end: T.Vector3) {
  const geometry = new T.BufferGeometry();
  const count = 64;
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position', positions);
  const strength = { value: 0 };
  const points = new T.Points(geometry, new T.ShaderMaterial({
    uniforms: { strength }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      varying float sparkle;
      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * view;
        sparkle = .55 + .45 * sin(float(gl_VertexID) * 7.3 + position.y * 12.);
        gl_PointSize = clamp((12. + 26. * sparkle) / max(.1, -view.z), 1., 7.);
      }`,
    fragmentShader: `
      uniform float strength;
      varying float sparkle;
      void main() {
        float glow = 1. - smoothstep(.0, .5, length(gl_PointCoord - .5));
        gl_FragColor = vec4(2.8, 1.35, .32, strength * sparkle * glow);
      }`,
  }));
  points.frustumCulled = false;
  model.add(points);
  const point = new T.Vector3();
  const scatter = Array.from({ length: count }, () => new T.Vector3().randomDirection().multiplyScalar(.12 + Math.random() * .36));
  return (t: number, speed: number) => {
    points.visible = speed > 0;
    if (!points.visible) return;
    strength.value = .7 * speed;
    // Sample both sides of each cover so reversing needs no particle history.
    scatter.forEach((drift, i) => {
      const sample = T.MathUtils.clamp(t + (i / count - .5) * .102, 0, 1);
      orbitPoint(point, sample, index, end).addScaledVector(drift, speed);
      positions.setXYZ(i, point.x, point.y, point.z);
    });
    positions.needsUpdate = true;
  };
}

function bindTome(model: T.Object3D, index: number) {
  const { id } = TOME_DEFINITIONS[index];
  const root = model.getObjectByName(id)!;
  const { rest, showcase } = tomes[id];
  const end = vector(showcase.position), scale = vector(showcase.scale);
  const rotation = new T.Quaternion().fromArray(showcase.quaternion);
  const stardust = bindStardust(model, index, end);
  const direction = new T.Vector3();
  const gild = new T.Color(1.4, .65, .12);
  const accents: T.MeshStandardMaterial[] = [];
  // Metal is shared with the architecture. Isolate only the trim for hover.
  function isolate(material: T.Material) {
    if (!(material instanceof T.MeshStandardMaterial) || material.metalness < .45) return material;
    const copy = material.clone();
    accents.push(copy);
    return copy;
  }
  root.traverse(child => {
    if (child instanceof T.Mesh) {
      child.userData.volume = index;
      child.material = Array.isArray(child.material) ? child.material.map(isolate) : isolate(child.material);
    }
  });
  let lift = 0;
  return { root, update(stage: number, eye: T.Vector3, time: number, damping: number, active: number) {
    const t = Math.max(0, stage - 1);
    const appear = T.MathUtils.smoothstep(t, 0, .18);
    const dock = T.MathUtils.smoothstep(t, .78, 1);
    const speed = 2 * Math.sqrt(t * (1 - t)) * (1 - dock) * appear;
    stardust(t, speed);
    root.visible = t > 0;
    lift += (Number(active === index) - lift) * damping;
    if (t === 0) root.position.fromArray(rest.position);
    else orbitPoint(root.position, t, index, end);
    root.position.y += dock * .038 * Math.sin(time * 1.45 + index);
    root.position.addScaledVector(direction.subVectors(eye, end).normalize(), lift * .58);
    root.scale.fromArray(rest.scale).lerp(scale, appear * (.56 + .44 * dock));
    root.quaternion.fromArray(rest.quaternion).slerp(rotation, appear);
    const p = summonProgress(t, index);
    const glide = Math.sin(p * Math.PI);
    const side = Math.sign(SUMMON_ARCS[index % SUMMON_ARCS.length][0][0]);
    root.rotateX(.18 * glide);
    root.rotateY(.095 * lift - side * .55 * glide);
    root.rotateZ(-.045 * lift + side * .16 * glide);
    for (const material of accents) material.emissive.copy(gild).multiplyScalar(lift + .46 * speed);
  }};
}

function createSlateMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const pixels = ctx.createImageData(512, 512);
  // Two staggered courses. Three reads height from red and roughness from green.
  const turn = 2 * Math.PI / 512;
  for (let y = 0; y < 512; y++) {
    const v = (y + .5) % 256;
    const wave = Math.sin(y * turn * 3);
    for (let x = 0; x < 512; x++) {
      const u = (x + .5 + (y >= 256 ? 128 : 0)) % 256;
      const grain = Math.random() - .5;
      const vein = Math.sin((x + 2 * y) * turn * 5 + wave * 3 + Math.sin(x * turn * 7));
      const edge = Math.min(u, 256 - u, v, 256 - v) + grain + .6 * vein;
      const face = T.MathUtils.smoothstep(edge, 1.4, 6);
      const polish = .365 + .044 * vein + .02 * wave + .04 * grain;
      const offset = (y * 512 + x) * 4;
      pixels.data[offset] = 16 + face * (218 + 7 * vein + 15 * grain);
      pixels.data[offset + 1] = 255 * T.MathUtils.lerp(.89 + .12 * grain, polish, face);
      pixels.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.flipY = false;
  map.channel = 1;
  map.anisotropy = 4;
  return map;
}

function finishSlate(geometry: T.BufferGeometry, material: T.MeshStandardMaterial, map: T.CanvasTexture) {
  // Keep the baked stone colour UVs. Align the second UV set to the exported 1.95 × 1.25 slabs.
  const pos = geometry.getAttribute('position');
  const uv = new T.BufferAttribute(new Float32Array(pos.count * 2), 2);
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + .255) / 3.9, (pos.getZ(i) + 36.875) / 2.5);
  }
  geometry.setAttribute('uv1', uv);
  material.color.setHex(0x445660);
  material.roughness = 1;
  material.roughnessMap = material.bumpMap = map;
  material.bumpScale = .035;
  if (material instanceof T.MeshPhysicalMaterial) material.clearcoat = .035;
}

// The exported shelves and pillars reuse the same meshes hundreds of times.
function instanceArchitecture(model: T.Object3D, roots: T.Object3D[]) {
  model.updateMatrixWorld(true);
  const batches = new Map<string, T.Mesh[]>();
  function collect(node: T.Object3D) {
    if (!node.visible || roots.includes(node)) return;
    if (node instanceof T.Mesh && !node.children.length && !Array.isArray(node.material)
      && !node.material.transparent && node.matrixWorld.determinant() > 0) {
      const key = node.geometry.uuid + node.material.uuid;
      const batch = batches.get(key) ?? [];
      batch.push(node);
      batches.set(key, batch);
    }
    node.children.forEach(collect);
  }
  collect(model);
  const inverse = model.matrixWorld.clone().invert();
  for (const batch of batches.values()) {
    if (batch.length < 2) continue;
    const instances = new T.InstancedMesh(batch[0].geometry, batch[0].material, batch.length);
    batch.forEach((mesh, i) => {
      instances.setMatrixAt(i, mesh.matrixWorld.clone().premultiply(inverse));
      mesh.removeFromParent();
    });
    model.add(instances);
  }
}

function release(root: T.Object3D) {
  const textures = new Set<T.Texture>();
  const materials = new Set<T.Material>();
  const geometries = new Set<T.BufferGeometry>();
  root.traverse(node => {
    if (node instanceof T.InstancedMesh) node.dispose();
    if (!(node instanceof T.Mesh || node instanceof T.Points)) return;
    geometries.add(node.geometry);
    for (const m of Array.isArray(node.material) ? node.material : [node.material]) materials.add(m);
  });
  materials.forEach(m => {
    for (const value of Object.values(m)) if (value instanceof T.Texture) textures.add(value);
    m.dispose();
  });
  textures.forEach(t => {
    if (typeof ImageBitmap !== 'undefined' && t.image instanceof ImageBitmap) t.image.close();
    t.dispose();
  });
  geometries.forEach(g => g.dispose());
}

export type TomeFlight = {
  index: number;
  start: number;
  phase: 'opening' | 'reading' | 'returning';
};

export function createLibraryScene(canvas: HTMLCanvasElement, state: {
  audio: ReturnType<typeof createLibraryAudio>;
  tip: (text: string) => void;
  diaries: readonly DiarySummary[];
  readDiary: (entry: DiarySummary) => void;
  flight?: TomeFlight | undefined;
  show: (index: number) => void; transition: (value: number) => void; settled: () => void;
  stage: number; active: number; moving: boolean;
  hover: (index: number) => void; open: (index: number) => void;
  progress: (value: number) => void; failed: () => void;
}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(50, 1, .08, 180);
  scene.background = new T.Color(0x070c17);
  scene.fog = new T.FogExp2(0x090f1e, .018);
  const generator = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room);
  room.dispose();
  generator.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = .42;
  const bowls = firePositions.map((position, i) => ({
    wall: i >= mainCount,
    hit: new T.Sphere(vector(position), i >= mainCount ? .52 : .92 * position[1] / lights.braziers[0][1]),
    lit: true, flare: 0,
  }));
  const rose = vector(lights.oculus);
  const windowPlane = new T.Plane(new T.Vector3(0, 0, 1), -rose.z);
  const hit = new T.Vector3();
  let atmosphere = 0, announceUntil = 0;
  const animateLights = illuminate(scene, bowls);
  const lantern = new T.PointLight(0xffb05c, 0, 20);
  const wispCanvas = document.createElement('canvas');
  wispCanvas.width = wispCanvas.height = 128;
  const wctx = wispCanvas.getContext('2d');
  if (wctx) {
    const g = wctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(255, 248, 224, 1)');
    g.addColorStop(0.18, 'rgba(255, 198, 112, 0.85)');
    g.addColorStop(0.48, 'rgba(255, 138, 48, 0.28)');
    g.addColorStop(1, 'rgba(255, 110, 20, 0)');
    wctx.fillStyle = g;
    wctx.fillRect(0, 0, 128, 128);
  }
  const wispMat = new T.SpriteMaterial({
    map: new T.CanvasTexture(wispCanvas),
    transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending,
  });
  const lanternWisp = new T.Sprite(wispMat);
  lanternWisp.scale.setScalar(.85);
  lantern.add(lanternWisp);
  const aim = new T.Vector3();
  let lanternPower = 0;
  scene.add(lantern);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new T.Vector2(1, 1), .41, .55, .82));
  composer.addPass(new OutputPass());
  function resize() {
    const width = canvas.clientWidth || 1, height = canvas.clientHeight || 1;
    camera.aspect = width / height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
  }
  resize();
  window.addEventListener('resize', resize);
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = new T.Vector2(), offset = new T.Vector2(), target = new T.Vector3();
  const ray = new T.Raycaster();
  let altarBook: ReturnType<typeof bindAltarBook> | undefined;
  let pages: ReturnType<typeof createTomePages>;
  const stops = [...poses];
  let turning = false;
  let books: ReturnType<typeof bindTome>[] = [];
  let roots: T.Object3D[] = [];
  let inside = false, disposed = false, frame = 0, previous = 0, breath = 0;
  let shelves: ReturnType<typeof bindShelves> | undefined;
  type ShelfBook = NonNullable<typeof shelves>['readable'][number];
  let hovered: ShelfBook | undefined, paperAfter = 0;
  let lastTip = '';
  function tip(text: string) {
    if (text === lastTip) return;
    lastTip = text;
    state.tip(text);
  }
  function pick(): ShelfBook | number | string | typeof bowls[number] | undefined {
    if (!altarBook || state.moving) return;
    ray.setFromCamera(pointer, camera);
    if (state.stage === 2) {
      const volume = ray.intersectObjects(roots, true)[0]?.object.userData.volume;
      if (volume !== undefined) return volume;
    }
    if (state.stage === 1) {
      const page = ray.intersectObjects(altarBook.pages, false)[0];
      if (page) {
        if (!turning && page.uv && page.uv.y < .18) return page.object === altarBook.pages[0] ? '/about/' : '/guestbook/';
        return;
      }
    }
    // From the entrance, front and rear silhouettes overlap on each side.
    let nearest: typeof bowls[number] | undefined;
    let best = Infinity;
    for (const bowl of bowls) {
      const { center, radius } = bowl.hit;
      const distance = ray.ray.distanceSqToPoint(center);
      if (distance > radius * radius) continue;
      const angleSq = distance / ray.ray.origin.distanceToSquared(center);
      if (angleSq < best) {
        best = angleSq;
        nearest = bowl;
      }
    }
    if (nearest) return nearest;
    if (ray.ray.intersectPlane(windowPlane, hit) && hit.distanceToSquared(rose) <= 5.5 ** 2) return 'rose';
    if (state.stage === 0) return shelves?.readable.find(book => ray.ray.intersectsBox(book.hit));
  }
  function locate(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
  }
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    locate(event);
    inside = true;
  }
  function leave() {
    inside = false;
    pointer.set(0, 0);
    canvas.style.cursor = '';
    if (!announceUntil) tip('');
    state.hover(-1);
  }
  function click(event: MouseEvent) {
    locate(event);
    const item = pick();
    if (typeof item === 'number') state.open(item);
    else if (item === 'rose') {
      atmosphere = (atmosphere + 1) % atmospheres.length;
      announceUntil = performance.now() + 1800;
      state.audio.play('chime');
      tip(atmospheres[atmosphere].name);
    } else if (typeof item === 'string') window.location.assign(withBase(item));
    else if (item && 'diary' in item) {
      leave();
      state.readDiary(item.diary);
    } else if (item) {
      announceUntil = 0;
      item.lit = !item.lit;
      item.flare = item.lit ? 1.25 : 0;
      state.audio.setFires(mainCount * bowls.filter(b => b.lit).length / bowls.length);
      state.audio.play(item.lit ? 'ignite' : 'extinguish');
    }
    if (!inside) pointer.set(0, 0);
  }
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('click', click);

  const hinge = new T.Vector3(), center = new T.Vector3();
  const pivot = new T.Quaternion(), unitScale = new T.Vector3(1, 1, 1);
  const cover = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
  function animateTome(flight: TomeFlight, now: number, still: boolean) {
    const returning = flight.phase === 'returning';
    const elapsed = still ? 1 : T.MathUtils.clamp((now - flight.start) / (returning ? 780 : 1100), 0, 1);
    const progress = returning ? 1 - elapsed : elapsed;
    const approach = T.MathUtils.smoothstep(progress, 0, .38);
    const unfold = T.MathUtils.smoothstep(progress, .35, .56);
    const push = T.MathUtils.smootherstep(progress, .72, 1);
    const distance = 3.65;
    camera.zoom = T.MathUtils.lerp(camera.zoom, Math.min(1, camera.aspect / 1.12), approach);
    camera.fov -= 4 * push;
    // Keep the hinge fixed in world space during the final dolly.
    hinge.set(-.53 * (1 - unfold), 0, -distance - .215)
      .applyQuaternion(camera.quaternion).add(camera.position);
    cover.copy(camera.quaternion).multiply(pivot.setFromAxisAngle(up, -Math.PI * unfold));
    center.set(.53, 0, .215).applyQuaternion(cover).add(hinge);
    books.forEach(({ root }, index) => {
      if (index === flight.index) {
        root.position.lerp(center, approach);
        root.quaternion.slerp(cover, approach);
        root.scale.lerp(unitScale, approach);
      } else {
        root.position.x += (index < flight.index ? -1 : 1) * approach * 2.4;
        root.position.z -= approach * 2.2;
        root.scale.multiplyScalar(1 - .58 * approach);
      }
    });
    pages.group.visible = progress > .35;
    if (pages.group.visible) {
      pages.group.position.copy(hinge);
      pages.group.quaternion.copy(camera.quaternion);
      pages.update(progress, returning);
    }
    camera.translateZ(-distance * .73 * push);
    state.transition(T.MathUtils.smoothstep(progress, .76, 1));
    if (elapsed === 1) {
      if (returning) state.settled();
      else if (flight.phase === 'opening') {
        flight.phase = 'reading';
        state.show(flight.index);
      }
    }
  }

  let previousStage = 0, opening = false;
  function render(now: number) {
    if (state.flight?.phase === 'reading') {
      frame = requestAnimationFrame(render);
      return;
    }
    const still = motion.matches;
    const time = still ? 0 : now / 1000;
    const dt = Math.min(.08, (now - previous) / 1000);
    previous = now;
    const i = Math.min(1, Math.floor(state.stage)), t = state.stage - i;
    const a = stops[i], b = stops[i + 1];
    camera.position.lerpVectors(a.position, b.position, t);
    target.lerpVectors(a.target, b.target, t);
    const arc = !still && i === 1 && t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
    if (arc) {
      // Clear the lectern early and follow the rising orbit before settling.
      camera.position.x += 1.12 * arc;
      camera.position.y += .68 * arc;
      camera.position.z += 2.55 * arc * (1 - t);
      target.y += .54 * arc;
      target.z -= .65 * arc;
    }
    offset.lerp(pointer, 1 - Math.exp(-dt * 5));
    breath = still ? 0 : T.MathUtils.damp(breath, state.moving ? 0 : 1, 6, dt);
    if (!still) {
      camera.position.x += offset.x * .19 + breath * .006 * Math.sin(time * .73);
      camera.position.y += offset.y * .105 + breath * .012 * Math.sin(time * 1.14);
    }
    camera.lookAt(target);
    camera.fov = T.MathUtils.lerp(a.fov, b.fov, t) + 1.35 * arc;
    const bookZoom = Math.min(1, camera.aspect / ((altarBook?.aspect ?? 1) * .84));
    camera.zoom = i === 0 ? T.MathUtils.lerp(1, bookZoom, t)
      : T.MathUtils.lerp(bookZoom, Math.min(1, camera.aspect / 1.68), t);
    animateLights(time, dt, atmosphere, altarBook?.target);
    if (previousStage <= 1 && state.stage > 1) state.audio.play('summon');
    previousStage = state.stage;
    const unfolding = state.flight?.phase === 'opening' && now - state.flight.start >= 385;
    if (unfolding && !opening) state.audio.play('paper');
    opening = unfolding;
    if (altarBook) {
      const reading = state.stage === 1 && !state.moving;
      renderer.shadowMap.needsUpdate = altarBook.update(reading, still, dt);
      if (!turning && altarBook.turning) state.audio.play('paper');
      turning = altarBook.turning;
    }
    for (const book of books) book.update(state.stage, camera.position, time, still ? 1 : 1 - Math.exp(-dt * 9), state.active);
    if (state.flight) animateTome(state.flight, now, still);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const enabled = inside && !still && !state.flight && state.stage < .35;
    if (enabled) {
      ray.setFromCamera(pointer, camera);
      let distance = state.stage > 1 ? 5 : 10;
      if (state.stage < 1 && Math.abs(ray.ray.direction.x) > .2) {
        // Reach the asymmetric front shelves only when the ray crosses their bays.
        const { origin, direction } = ray.ray;
        const depth = (Math.sign(direction.x) * 7.7 - origin.x) / direction.x;
        const z = origin.z + depth * direction.z;
        distance = T.MathUtils.lerp(distance, depth, T.MathUtils.smoothstep(z, -1, 2) * (1 - T.MathUtils.smoothstep(state.stage, 0, .12)));
      }
      ray.ray.at(distance, aim);
      aim.y = Math.max(aim.y, 1.15);
      if (lantern.intensity < .001) lantern.position.copy(aim);
      else lantern.position.lerp(aim, 1 - Math.exp(-dt * 9));
    }
    const clearance = 1 - T.MathUtils.smoothstep(state.stage, .04, .32);
    lanternPower = T.MathUtils.damp(lanternPower, enabled ? 24 : 0, 8, dt);
    const activeLight = lanternPower < .001 ? 0 : lanternPower * clearance;
    const rise = T.MathUtils.smoothstep(lantern.position.y, 1.15, 2.8);
    lantern.intensity = activeLight * (.3 + .7 * rise);
    wispMat.opacity = Math.min(.92, activeLight / 22) * (.55 + .45 * rise);
    lanternWisp.scale.setScalar((.78 + .1 * Math.sin(time * 4.2)) * (.62 + .38 * rise));
    const entranceItem = inside && state.stage === 0 ? pick() : undefined;
    const shelf = typeof entranceItem === 'object' && 'diary' in entranceItem ? entranceItem : undefined;
    if (shelf && shelf !== hovered && now >= paperAfter) {
      state.audio.play('paper');
      paperAfter = now + 240;
    }
    hovered = shelf;
    shelves?.update(shelf, lantern, time, dt, still);
    composer.render(dt);
    const item = inside && state.stage !== 0 ? pick() : entranceItem;
    if (inside) {
      const index = typeof item === 'number' ? item : -1;
      canvas.style.cursor = item !== undefined ? 'pointer' : '';
      if (index !== state.active) state.hover(index);
    }
    if (shelf || now >= announceUntil || state.moving) {
      announceUntil = 0;
      if (item === 'rose') tip('ROSE WINDOW · SHIFT ATMOSPHERE');
      else if (typeof item === 'object' && 'diary' in item) tip(`SHELF BOOK · 点击抽阅《${item.diary.title}》`);
      else if (typeof item === 'object') tip(`${item.wall ? 'WALL TORCH' : 'BRAZIER'} · CLICK TO ${item.lit ? 'EXTINGUISH' : 'IGNITE'}`);
      else tip('');
    }
    frame = requestAnimationFrame(render);
  }

  const draco = new DRACOLoader().setDecoderPath(withBase('/draco/'));
  new GLTFLoader().setDRACOLoader(draco).load(withBase('/models/endless-library.glb'), result => {
    if (disposed) { release(result.scene); return; }
    let slateMap: T.CanvasTexture | undefined;
    // Keep hidden exports attached for disposal, excluding them from architecture batches.
    result.scene.traverse(node => {
      const mats = node instanceof T.Mesh ? (Array.isArray(node.material) ? node.material : [node.material]) : [];
      for (const material of mats) {
        if (node instanceof T.Mesh && material instanceof T.MeshStandardMaterial && /^slate/i.test(material.name)) {
          finishSlate(node.geometry, material, slateMap ??= createSlateMap());
        }
      }
      if (
        /^lunar[_\s]dust$|motes[_\s]crossing/i.test(node.name) ||
        mats.some(m => /^lunar[_\s]dust$|suspended[_\s]flecks|amber.*flame|flame|wick/i.test(m.name))
      ) {
        node.visible = false;
      }
    });
    scene.add(result.scene);
    try {
      altarBook = bindAltarBook(result.scene, vector(lights.altar), renderer.capabilities.getMaxAnisotropy());
      stops[1] = altarBook;
      pages = createTomePages(altarBook.manuscript);
      scene.add(pages.group);
    } catch {
      dispose();
      state.failed();
      return;
    }
    books = TOME_DEFINITIONS.map((_, i) => bindTome(result.scene, i));
    roots = books.map(book => book.root);
    shelves = bindShelves(result.scene, state.diaries);
    instanceArchitecture(result.scene, [...roots, ...shelves.readable.map(book => book.mesh)]);
    render(performance.now());
    state.progress(100);
  }, event => {
    if (!disposed && event.total) state.progress(Math.min(95, Math.round(event.loaded / event.total * 95)));
  }, () => {
    if (!disposed) { dispose(); state.failed(); }
  });

  function onContextLost(event: Event) {
    event.preventDefault();
    if (disposed) return;
    state.transition(0);
    state.settled();
    dispose();
    state.failed();
  }
  canvas.addEventListener('webglcontextlost', onContextLost);

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerleave', leave);
    canvas.removeEventListener('click', click);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    draco.dispose();
    scene.traverse(node => {
      if (node instanceof T.SpotLight || node instanceof T.PointLight) node.dispose();
    });
    altarBook?.restoreMaterials();
    release(scene);
    environment.dispose();
    composer.passes.forEach(pass => pass.dispose());
    composer.dispose();
    renderer.dispose();
  }
  return dispose;
}
