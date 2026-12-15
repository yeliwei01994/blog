import * as T from 'three';
import { profile, work } from './book-content';

function parchment(page: 'profile' | 'work' | 'manuscript', anisotropy: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d')!;
  const paper = ctx.createRadialGradient(512, 680, 180, 512, 680, 850);
  paper.addColorStop(0, '#f9e6bd');
  paper.addColorStop(.8, '#ebce99');
  paper.addColorStop(1, '#b88b57');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1024, 1360);
  const pixels = ctx.getImageData(0, 0, 1024, 1360);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = 14 * (Math.random() - .5);
    for (let c = 0; c < 3; c++) pixels.data[i + c] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  const ink = '#23170d', muted = '#4e3a28', red = '#8b2c20', bronze = '#916235';
  const serif = '"Palatino Linotype", "Book Antiqua", Georgia, "Songti SC", "STSong", "Noto Serif SC", SimSun, serif';
  ctx.strokeStyle = '#79461722';
  ctx.lineWidth = .85;
  ctx.beginPath();
  for (let i = 0; i < 8500; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1360;
    ctx.moveTo(x, y);
    ctx.lineTo(x + 12 * Math.random() - 6, y + 9 * Math.random());
  }
  ctx.stroke();

  function diamond(x: number, y: number, r: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = red;
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
  }
  function rule(y: number, ornament = false) {
    ctx.fillStyle = bronze;
    if (ornament) {
      ctx.fillRect(108, y, 384, 2);
      ctx.fillRect(532, y, 384, 2);
      diamond(512, y + 1, 7);
    } else ctx.fillRect(108, y, 808, 1.5);
  }
  for (const x of [54, 970]) for (const y of [54, 1306]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(x === 54 ? 1 : -1, y === 54 ? 1 : -1);
    ctx.strokeStyle = bronze;
    ctx.lineWidth = 2;
    ctx.stroke(new Path2D('M0 124V0H124 M10 86V36Q36 36 36 10H86 M10 10Q53 17 54 54Q17 53 10 10Z'));
    diamond(33, 33, 5);
    ctx.restore();
  }
  rule(89, true);

  // Track capitals individually while keeping natural kerning for body text.
  function line(text: string, x: number, y: number, size: number, color = ink,
    tracking = 0, align: CanvasTextAlign = 'left') {
    ctx.fillStyle = color;
    ctx.font = `400 ${size}px ${serif}`;
    ctx.textAlign = align;
    if (!tracking) {
      ctx.fillText(text, x, y, align === 'left' ? 916 - x : 808);
      return;
    }
    const letters = Array.from(text);
    const widths = letters.map(letter => ctx.measureText(letter).width + tracking);
    const width = widths.reduce((sum, w) => sum + w, 0) - tracking;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(Math.min(1, 808 / width), 1);
    ctx.textAlign = 'left';
    let pen = align === 'right' ? -width : 0;
    letters.forEach((letter, i) => {
      ctx.fillText(letter, pen, 0);
      pen += widths[i];
    });
    ctx.restore();
  }
  if (page === 'manuscript') {
    ctx.fillStyle = '#6e382459';
    for (let y = 156; y < 1230; y += 39) {
      for (let x = 132; x < 850; x += 95) ctx.fillRect(x, y, 50 + Math.random() * 38, 5);
    }
  } else {
    const left = page === 'profile';
    const numeral = left ? 'I' : 'II';
    const content = left ? profile : work;
    line(`CHAPTER ${numeral}`, 108, 180, 34, red, 7);
    line(content.heading, 105, 294, 82, ink, 6);
    rule(348, true);
    if (left) {
      line('EDUCATION', 108, 445, 33, red, 5);
      line(profile.school, 108, 533, 66);
      rule(598);
      line('RESEARCH & FOCUS', 108, 684, 33, red, 5);
      line(profile.focus.replaceAll(' / ', ' · '), 108, 765, 49);
      rule(834);
      line('ENGINEERING STACK', 108, 920, 33, red, 5);
      const tools = profile.tools.split(' · ');
      line(tools.slice(0, 3).join(' · '), 108, 999, 54);
      line(tools.slice(3).join(' · '), 108, 1072, 54, muted);
    } else {
      work.entries.forEach(([entry, description], i) => {
        const [number, title] = entry.split(' · ');
        const y = 459 + i * 250;
        line(number, 108, y, 51, red);
        line(title, 206, y, 52);
        line(description, 206, y + 80, 41, muted);
        if (i < work.entries.length - 1) rule(y + 139);
      });
    }
    rule(1132);
    line(content.link, left ? 108 : 916, 1212, 42, red, 4, left ? 'left' : 'right');
    line(`— ${numeral} —`, 512, 1290, 34, muted, 0, 'center');
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = anisotropy;
  return map;
}

const duration = .62, stagger = .21, leafCount = 3;
const landing = duration + stagger * (leafCount - 1);
const revealDuration = .64;

function goldenDust(arc: T.BufferAttribute | T.InterleavedBufferAttribute, width: number) {
  const positions: number[] = [], drift: number[] = [], timing: number[] = [];
  for (let i = 0; i < leafCount * 26; i++) {
    const index = Math.floor(Math.random() * arc.count);
    positions.push(arc.getX(index), arc.getY(index), arc.getZ(index));
    drift.push(width * (Math.random() - .75), width * (.05 + Math.random() * .34), width * Math.random() * .22);
    timing.push(duration / 2 + (i % leafCount) * stagger + .08 * Math.random(), .55 + .3 * Math.random(), Math.random());
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('drift', new T.Float32BufferAttribute(drift, 3));
  geometry.setAttribute('timing', new T.Float32BufferAttribute(timing, 3));
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { elapsed: { value: 0 } },
    vertexShader: `
      uniform float elapsed;
      attribute vec3 drift, timing;
      varying float intensity;
      void main() {
        float age = clamp((elapsed - timing.x) / timing.y, 0., 1.);
        intensity = smoothstep(0., .09, age) * (1. - smoothstep(.2, 1., age));
        vec3 p = position + drift * vec3(age * (2. - age), age, age);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        gl_PointSize = (4. + 7. * timing.z) * (1. - .45 * age);
      }`,
    fragmentShader: `
      varying float intensity;
      void main() {
        vec2 d = gl_PointCoord * 2. - 1.;
        float r2 = dot(d, d);
        float glow = exp(-20. * r2) + .18 * exp(-4. * r2);
        gl_FragColor = vec4(2.3, 1.32, .38, intensity * glow);
      }`,
  });
  return new T.Points(geometry, material);
}

const rows = 16;

function pageBender(curve: T.Vector2[], height: number) {
  const segments = curve.length - 1;
  // Integrate rotated strip tangents so each row keeps its arc length.
  const strips = curve.slice(1).map((point, i) => {
    const delta = point.clone().sub(curve[i]);
    const u = (i + .5) / segments;
    return { length: delta.length(), angle: Math.atan2(delta.y, delta.x),
      flex: .48 * Math.cos(Math.PI * u) - .23 * Math.sin(2 * Math.PI * u), tip: u ** 4 };
  });
  function bend(geometry: T.PlaneGeometry, t: number, layer: number) {
    const position = geometry.attributes.position;
    const angle = Math.PI * t, lift = Math.sin(angle), tilt = Math.cos(angle);
    for (let row = 0; row <= rows; row++) {
      const v = row / rows;
      let x = curve[0].x * tilt;
      let z = curve[0].y + .0015 * (1 + T.MathUtils.lerp(leafCount - 1 - layer, layer, t));
      const lag = .38 * v ** 3 + .08 * (1 - v) ** 3;
      const y = (.5 - v) * height;
      let index = row * curve.length;
      position.setXYZ(index++, x, y, z);
      for (let j = 0; j < segments; j++) {
        const strip = strips[j];
        const theta = angle + lift * (strip.flex - lag * strip.tip) + tilt * strip.angle;
        x += strip.length * Math.cos(theta);
        z += strip.length * Math.sin(theta);
        position.setXYZ(index++, x, y, z);
      }
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }
  return bend;
}

// The five volumes share one spread, in local coordinates measured from the hinge.
export function createTomePages(manuscript: T.Texture) {
  const group = new T.Group();
  const width = 1, height = 1.44, segments = 40;
  const paper = new T.MeshStandardMaterial({
    map: manuscript, side: T.DoubleSide, roughness: .94,
    emissiveMap: manuscript, emissive: 0xbb986a, emissiveIntensity: .64,
  });
  const backing = new T.Mesh(new T.BoxGeometry(1.06, 1.52, .055),
    new T.MeshStandardMaterial({ color: 0x512d1b, roughness: .8 }));
  backing.position.set(.53, 0, -.03);
  group.add(backing);
  const curve = Array.from({ length: segments + 1 }, (_, i) => {
    const u = i / segments;
    return new T.Vector2(width * u, .008 + .023 * Math.sin(Math.PI * u));
  });
  const bend = pageBender(curve, height);
  const sheets = Array.from({ length: leafCount + 1 }, () => {
    const geometry = new T.PlaneGeometry(width, height, segments, rows);
    (geometry.attributes.position as T.BufferAttribute).setUsage(T.DynamicDrawUsage);
    const mesh = new T.Mesh(geometry, paper);
    group.add(mesh);
    return mesh;
  });
  const base = sheets.pop()!;
  bend(base.geometry, 0, leafCount);
  bend(sheets[0].geometry, .5, 0);
  const dust = goldenDust(sheets[0].geometry.attributes.position, width);
  group.add(dust);
  group.visible = false;
  return { group, update(progress: number, returning: boolean) {
    const elapsed = (progress - .40) / .38 * landing;
    sheets.forEach((sheet, i) => {
      const t = T.MathUtils.smoothstep(elapsed, i * stagger, i * stagger + duration);
      if (sheet.userData.progress !== t) bend(sheet.geometry, t, i);
      sheet.userData.progress = t;
    });
    dust.visible = !returning && elapsed > 0;
    dust.material.uniforms.elapsed.value = elapsed;
  }};
}

export function bindAltarBook(model: T.Object3D, altar: T.Vector3, anisotropy: number) {
  model.updateMatrixWorld(true);
  const vellum = model.getObjectByName('Unwritten_vellum');
  if (!(vellum instanceof T.Mesh) || !/Calf parchment/i.test(vellum.material.name)
    || new T.Box3().setFromObject(vellum).distanceToPoint(altar) > 2) {
    throw new Error('Missing altar vellum');
  }
  // Draco splits vertices at UV seams. Recover the two edge points per column
  // in world space, preserving the original gutter and deckle curvature.
  const columns = new Map<number, T.Vector3[]>();
  const pos = vellum.geometry.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(vellum.matrixWorld);
    const column = columns.get(p.x) ?? [];
    column.push(p);
    columns.set(p.x, column);
  }
  const edges = [...columns.values()].sort((a, b) => a[0].x - b[0].x)
    .map(points => points.sort((a, b) => a.y - b.y));
  const middle = edges.length / 2;
  const gutter = edges[middle];
  const up = gutter.at(-1)!.clone().sub(gutter[0]);
  const height = up.length();
  up.normalize();
  const origin = gutter[0].clone().lerp(edges[middle - 1][0], .5).addScaledVector(up, height / 2);
  const across = edges.at(-1)![0].clone().sub(edges[0][0]).normalize();
  const normal = new T.Vector3().crossVectors(across, up).normalize();
  const book = new T.Group();
  book.position.copy(origin).addScaledVector(normal, .006);
  book.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across, up, normal));
  model.add(book);
  book.applyMatrix4(model.matrixWorld.clone().invert());
  const curve = edges.slice(middle).map(([p]) => {
    const delta = p.clone().sub(origin);
    return new T.Vector2(delta.dot(across), delta.dot(normal));
  });
  const width = curve.at(-1)!.x;
  const segments = curve.length - 1;

  const material = (map: T.Texture, side: T.Side = T.FrontSide) =>
    new T.MeshStandardMaterial({ map, side, color: 0x766856, roughness: .96, metalness: 0, envMapIntensity: .2 });
  const profileMap = parchment('profile', anisotropy);
  const manuscript = parchment('manuscript', anisotropy);
  const reveal = { value: 0 };
  function printed(map: T.Texture, direction: number, side: T.Side = T.FrontSide) {
    const ink = material(map, side);
    ink.onBeforeCompile = shader => {
      shader.uniforms.reveal = reveal;
      shader.uniforms.direction = { value: direction };
      shader.fragmentShader = 'uniform float reveal, direction;\n' + shader.fragmentShader.replace(
        '#include <map_fragment>', `
        #include <map_fragment>
        float distanceFromSpine = .5 + direction * (vMapUv.x - .5);
        float sweep = distanceFromSpine + .12 * vMapUv.y - mix(-.3, 1.42, reveal);
        float wet = smoothstep(-.12, .12, sweep);
        float lettering = 1. - smoothstep(.08, .42, sampledDiffuseColor.r);
        diffuseColor.rgb += diffuse * vec3(.24, .18, .1) * lettering * wet;
        totalEmissiveRadiance += vec3(.048, .027, .006) * exp(-95. * sweep * sweep);
      `);
    };
    return ink;
  }
  const leftInk = printed(profileMap, -1);
  const oldInk = material(manuscript, T.DoubleSide);
  const pages = [leftInk, printed(parchment('work', anisotropy), 1)].map((ink, index) => {
    const geometry = new T.PlaneGeometry(1, height, segments, 1);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      const column = i % curve.length;
      const point = curve[index ? column : segments - column];
      position.setXYZ(i, index ? point.x : -point.x, position.getY(i), point.y);
    }
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, ink);
    mesh.receiveShadow = true;
    book.add(mesh);
    return mesh;
  });
  const verso = profileMap.clone();
  verso.repeat.x = -1;
  verso.offset.x = 1;
  const leaves = Array.from({ length: leafCount }, (_, i) => {
    const geometry = new T.PlaneGeometry(1, height, segments, rows);
    (geometry.attributes.position as T.BufferAttribute).setUsage(T.DynamicDrawUsage);
    const last = i === leafCount - 1;
    const mesh = new T.Mesh(geometry, last ? material(manuscript) : oldInk);
    mesh.castShadow = mesh.receiveShadow = true;
    if (last) {
      const back = new T.Mesh(geometry, printed(verso, -1, T.BackSide));
      back.receiveShadow = true;
      mesh.add(back);
    }
    book.add(mesh);
    return mesh;
  });

  const bend = pageBender(curve, height);
  // All leaves follow the same arc. Sample it once at the spine crossing.
  bend(leaves[0].geometry, .5, 0);
  const dust = goldenDust(leaves[0].geometry.attributes.position, width);
  book.add(dust);
  const target = origin.clone().addScaledVector(normal, .15);
  let elapsed = -1;
  let entered = false;
  return {
    pages, manuscript, target, position: target.clone().addScaledVector(normal, 3.4).addScaledVector(up, -.32),
    fov: T.MathUtils.radToDeg(2 * Math.atan(height * .69 / 3.4)),
    aspect: 2 * width / height,
    get turning() { return elapsed > 0 && elapsed < landing; },
    restoreMaterials() { pages[0].material = leftInk; },
    update(reading: boolean, still: boolean, dt: number) {
      // Keep the open spread in place as the camera pulls away.
      const previous = elapsed;
      if (reading && !entered) elapsed = 0;
      entered = reading;
      if (elapsed < 0) elapsed = 0;
      const end = landing + revealDuration;
      if (reading || elapsed > 0) elapsed = still ? end : Math.min(end, elapsed + dt);
      if (previous === elapsed) return false;
      reveal.value = T.MathUtils.smoothstep(elapsed, landing, end);
      dust.visible = elapsed >= duration / 2 && elapsed < end;
      dust.material.uniforms.elapsed.value = elapsed;
      // Only the moving paper casts dynamic shadows.
      if (previous >= landing && elapsed >= landing) return false;
      pages[0].material = elapsed < landing ? oldInk : leftInk;
      leaves.forEach((leaf, i) => {
        const t = T.MathUtils.smootherstep(elapsed, i * stagger, i * stagger + duration);
        if (t < 1 && leaf.userData.progress !== t) bend(leaf.geometry, t, i);
        leaf.userData.progress = t;
        leaf.visible = t < 1;
      });
      return true;
    },
  };
}
