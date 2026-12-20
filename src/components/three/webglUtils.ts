import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    const ok = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();

  // Luminous warm pearl-lavender light tent + structured bevel contrast cards for rich 18k gold depth
  const domeGeo = new THREE.SphereGeometry(18, 28, 18);
  const domeMat = new THREE.MeshBasicMaterial({
    color: '#C2B9D6',
    side: THREE.BackSide,
  });
  studio.add(new THREE.Mesh(domeGeo, domeMat));

  const panels: { geo: THREE.BufferGeometry; mat: THREE.Material }[] = [
    { geo: domeGeo, mat: domeMat },
  ];

  const addPanel = (
    w: number,
    h: number,
    colorHex: string,
    pos: [number, number, number],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
    panels.push({ geo, mat });
  };

  // Broad overhead jewelers' softbox + front fill
  addPanel(16, 9, '#FFFFFF', [1.5, 10.5, 2.5]);
  addPanel(14, 10, '#F5F1FB', [0, 1.2, 11.5]);
  // Left cool-pearl diffused studio bank
  addPanel(9, 14, '#FAF7FF', [-10.8, 2, 4.5]);
  addPanel(9, 11, '#E2DBF2', [-9.5, -2.5, -4]);
  // Right warm-champagne studio softbox bank
  addPanel(9, 14, '#FFF7EA', [10.8, 2, 4.5]);
  addPanel(9, 11, '#EFE5D6', [9.5, -2.5, -4]);
  // Luminous rear backlight wrap
  addPanel(15, 11, '#EAE4F5', [0, 3, -11.2]);
  // Bright warm-ivory lower bounce table (illuminates ring interiors, undersides, and lugs)
  addPanel(20, 20, '#DDD5EB', [0, -10, 1]);
  // Structured medium-plum negative-fill strips so curved gold flutes & bezels get crisp metallic definition without pitch-black voids
  addPanel(3.2, 11, '#4C435D', [-11.5, 0.5, 7.2]);
  addPanel(3.2, 11, '#524964', [11.5, 0.5, 7.2]);
  addPanel(4.2, 2.8, '#584E6B', [-3.5, 9.2, 5.2]);

  const envTex = pmrem.fromScene(studio, 0.056).texture;
  panels.forEach((p) => {
    p.geo.dispose();
    p.mat.dispose();
  });
  pmrem.dispose();
  return envTex;
}

export function afterSoftwareDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
): number {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    return window.setTimeout(cb, 80);
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  let timer = 0;
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      timer = window.setTimeout(poll, 5);
    } else {
      if (sync) gl.deleteSync(sync);
      timer = window.setTimeout(cb, 80);
    }
  };
  timer = window.setTimeout(poll, 5);
  return timer;
}

export function createBasaltBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const n =
          Math.sin(x * 0.14) * Math.cos(y * 0.14) * 0.4 +
          Math.sin((x + y) * 0.31) * 0.3 +
          Math.cos((x - y) * 0.53) * 0.3;
        const v = Math.floor(THREE.MathUtils.clamp((n * 0.5 + 0.5) * 255, 0, 255));
        data[idx] = v;
        data[idx + 1] = v;
        data[idx + 2] = v;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createBrushedMetalBumpTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const shade = 112 + Math.floor((Math.sin(y * 1.7) * 0.5 + Math.cos(y * 4.3) * 0.5) * 28);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, w, 1);
    }
    // Fine horizontal hairline scratches
    for (let i = 0; i < 180; i++) {
      const y = (i * 37) % h;
      const x = (i * 73) % w;
      const len = 30 + ((i * 29) % 120);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(220,220,220,0.28)' : 'rgba(50,50,50,0.25)';
      ctx.fillRect(x, y, len, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

export function createKnurlBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#505050';
    ctx.fillRect(0, 0, size, size);
    const step = 12;
    ctx.strokeStyle = '#E6E6E6';
    ctx.lineWidth = 2.4;
    for (let i = -size; i < size * 2; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(i, size);
      ctx.lineTo(i + size, 0);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

export function createLinenBumpTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(220,220,220,0.3)' : 'rgba(60,60,60,0.22)';
      ctx.fillRect(0, y, size, 1);
    }
    for (let x = 0; x < size; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(220,220,220,0.28)' : 'rgba(60,60,60,0.2)';
      ctx.fillRect(x, 0, 1, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export function createLeatherStrapTextures(
  variant: 'espresso' | 'obsidian',
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 256;
  const h = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const bmpCanvas = document.createElement('canvas');
  bmpCanvas.width = w;
  bmpCanvas.height = h;

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bmpCanvas.getContext('2d');
  const baseHex = variant === 'espresso' ? '#462A1B' : '#1E1B24';
  const highHex = variant === 'espresso' ? '#603B27' : '#2C2834';
  const creaseHex = variant === 'espresso' ? '#24140B' : '#0E0C12';
  const stitchHex = variant === 'espresso' ? '#D6C098' : '#7A748A';

  if (cCtx && bCtx) {
    cCtx.fillStyle = baseHex;
    cCtx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#555555';
    bCtx.fillRect(0, 0, w, h);

    // Fine alligator / pebbled leather scales
    const cols = 7;
    const rows = 18;
    const cw = (w - 36) / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jitter = ((r * 19 + c * 43) % 7) - 3;
        const x = 18 + c * cw + 2 + jitter * 0.35;
        const y = r * ch + 2;
        const sw = cw - 4;
        const sh = ch - 4;

        cCtx.fillStyle = (r + c) % 3 === 0 ? highHex : baseHex;
        cCtx.beginPath();
        cCtx.roundRect(x, y, sw, sh, 3.5);
        cCtx.fill();
        cCtx.strokeStyle = creaseHex;
        cCtx.lineWidth = 1.8;
        cCtx.stroke();

        const shade = 162 + ((r * 23 + c * 37) % 48);
        bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
        bCtx.beginPath();
        bCtx.roundRect(x, y, sw, sh, 3.5);
        bCtx.fill();
        bCtx.strokeStyle = '#202020';
        bCtx.lineWidth = 2.2;
        bCtx.stroke();
      }
    }

    // Fine saddle-stitching running neatly down both edges
    for (let y = 10; y < h - 8; y += 14) {
      for (const sx of [11, w - 14]) {
        cCtx.fillStyle = stitchHex;
        cCtx.beginPath();
        cCtx.roundRect(sx, y, 2.6, 7.5, 1.3);
        cCtx.fill();

        bCtx.fillStyle = '#F5F5F5';
        bCtx.beginPath();
        bCtx.roundRect(sx, y, 2.6, 7.5, 1.3);
        bCtx.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 2.8);

  const bumpMap = new THREE.CanvasTexture(bmpCanvas);
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 2.8);

  return { map, bumpMap };
}

export function createMilaneseMeshTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const bmpCanvas = document.createElement('canvas');
  bmpCanvas.width = size;
  bmpCanvas.height = size;

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bmpCanvas.getContext('2d');
  if (cCtx && bCtx) {
    cCtx.fillStyle = '#6E6655';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#242424';
    bCtx.fillRect(0, 0, size, size);

    const stepX = 12;
    const stepY = 10;
    for (let y = -stepY; y < size + stepY; y += stepY) {
      const row = Math.floor(y / stepY);
      const offset = (row % 2) * (stepX * 0.5);
      for (let x = -stepX; x < size + stepX; x += stepX) {
        const cx = x + offset + stepX * 0.5;
        const cy = y + stepY * 0.5;
        const tilt = row % 2 === 0 ? 0.36 : -0.36;

        const cGrad = cCtx.createLinearGradient(x + offset, y, x + offset + stepX, y + stepY);
        cGrad.addColorStop(0, '#9E937B');
        cGrad.addColorStop(0.5, '#FFF8EA');
        cGrad.addColorStop(1, '#8A7E66');
        cCtx.fillStyle = cGrad;
        cCtx.beginPath();
        cCtx.ellipse(cx, cy, stepX * 0.44, stepY * 0.35, tilt, 0, Math.PI * 2);
        cCtx.fill();

        const bGrad = bCtx.createLinearGradient(x + offset, y, x + offset + stepX, y + stepY);
        bGrad.addColorStop(0, '#444444');
        bGrad.addColorStop(0.5, '#F8F8F8');
        bGrad.addColorStop(1, '#3A3A3A');
        bCtx.fillStyle = bGrad;
        bCtx.beginPath();
        bCtx.ellipse(cx, cy, stepX * 0.44, stepY * 0.35, tilt, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 12);

  const bumpMap = new THREE.CanvasTexture(bmpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 12);

  return { map, bumpMap };
}

export function createHerringboneTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 256;
  const h = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const bmpCanvas = document.createElement('canvas');
  bmpCanvas.width = w;
  bmpCanvas.height = h;

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bmpCanvas.getContext('2d');
  if (cCtx && bCtx) {
    cCtx.fillStyle = '#E6E2DA';
    cCtx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, w, h);

    const rows = 34;
    const rh = h / rows;
    const mid = w / 2;
    for (let r = -2; r <= rows + 2; r++) {
      const y = r * rh;
      // Left slanted blade (outer edge -> center tip)
      const gL = cCtx.createLinearGradient(0, y, mid, y + rh * 0.65);
      gL.addColorStop(0, '#CFC8B8');
      gL.addColorStop(0.5, '#FFFFFF');
      gL.addColorStop(1, '#BFB7A4');
      cCtx.fillStyle = gL;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.lineTo(mid, y + rh * 0.72);
      cCtx.lineTo(mid, y + rh * 1.48);
      cCtx.lineTo(0, y + rh * 0.76);
      cCtx.closePath();
      cCtx.fill();

      // Right slanted blade (mirrored specular chevron contrast)
      const gR = cCtx.createLinearGradient(mid, y + rh * 0.72, w, y);
      gR.addColorStop(0, '#D4CCBC');
      gR.addColorStop(0.55, '#F5F1E8');
      gR.addColorStop(1, '#B4AC99');
      cCtx.fillStyle = gR;
      cCtx.beginPath();
      cCtx.moveTo(w, y);
      cCtx.lineTo(mid, y + rh * 0.72);
      cCtx.lineTo(mid, y + rh * 1.48);
      cCtx.lineTo(w, y + rh * 0.76);
      cCtx.closePath();
      cCtx.fill();

      // Crisp hairline chevron bevel grooves on color & bump maps
      for (const ctx of [cCtx, bCtx]) {
        ctx.strokeStyle = ctx === cCtx ? 'rgba(65, 55, 38, 0.42)' : '#202020';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(mid, y + rh * 0.72);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      bCtx.fillStyle = '#D8D8D8';
      bCtx.beginPath();
      bCtx.moveTo(4, y + 3);
      bCtx.lineTo(mid, y + rh * 0.72 + 2);
      bCtx.lineTo(w - 4, y + 3);
      bCtx.lineTo(w - 4, y + rh * 0.76 - 2);
      bCtx.lineTo(mid, y + rh * 1.48 - 2);
      bCtx.lineTo(4, y + rh * 0.76 - 2);
      bCtx.closePath();
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 5);

  const bumpMap = new THREE.CanvasTexture(bmpCanvas);
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 5);

  return { map, bumpMap };
}

export function createTachymeterTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  if (ctx) {
    const grad = ctx.createRadialGradient(cx, cy, size * 0.35, cx, cy, size * 0.5);
    grad.addColorStop(0, '#0C172E');
    grad.addColorStop(0.55, '#112242');
    grad.addColorStop(1, '#081022');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Outer & inner golden ring hairlines
    ctx.strokeStyle = '#E8C476';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 488, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 424, 0, Math.PI * 2);
    ctx.stroke();

    // Tachymeter scale graduations & numerals
    const marks: [number, string][] = [
      [0, '60'],
      [9, '65'],
      [17, '70'],
      [25, '75'],
      [33, '80'],
      [42, '85'],
      [51, '90'],
      [62, '100'],
      [73, '110'],
      [85, '120'],
      [98, '135'],
      [112, '150'],
      [130, '180'],
      [152, '220'],
      [175, '260'],
      [205, '300'],
      [245, '400'],
      [295, '500'],
    ];
    ctx.fillStyle = '#F5DFA8';
    ctx.strokeStyle = '#E8C476';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180 - Math.PI / 2;
      const major = deg % 15 === 0;
      const rIn = major ? 426 : 434;
      const rOut = 442;
      ctx.lineWidth = major ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      ctx.stroke();
    }

    for (const [deg, label] of marks) {
      const a = ((360 - deg) * Math.PI) / 180 - Math.PI / 2;
      const tx = cx + Math.cos(a) * 462;
      const ty = cy + Math.sin(a) * 462;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(label, 0, 0);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMedallionReliefBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  if (ctx) {
    ctx.fillStyle = '#7C7C7C';
    ctx.fillRect(0, 0, size, size);

    // Subtle hammered micro-grain background
    for (let i = 0; i < 420; i++) {
      const a = i * 2.39996;
      const rad = Math.sqrt(i / 420) * 210;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(180,180,180,0.22)' : 'rgba(60,60,60,0.22)';
      ctx.beginPath();
      ctx.arc(px, py, 5 + (i % 5), 0, Math.PI * 2);
      ctx.fill();
    }

    // Concentric engraved border rings & beaded milgrain dots
    ctx.strokeStyle = '#DCDCDC';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 212, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#363636';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 184, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.fillStyle = '#EAEAEA';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sunburst rays radiating outward from compass center
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(235,235,235,0.45)' : 'rgba(55,55,55,0.38)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      ctx.lineTo(cx + Math.cos(a) * 174, cy + Math.sin(a) * 174);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createWatchDialTexture(
  style: 'dress' | 'chrono' | 'tank',
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  if (ctx) {
    if (style === 'dress') {
      // Rich radial champagne sunburst dial with silky micro-brush rays
      const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size * 0.5);
      grad.addColorStop(0, '#FAF0D6');
      grad.addColorStop(0.5, '#E9D3A3');
      grad.addColorStop(0.85, '#CFAF6D');
      grad.addColorStop(1, '#B89550');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      for (let i = 0; i < 360; i++) {
        const a = (i / 360) * Math.PI * 2;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.11)' : 'rgba(105,75,24,0.08)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * size * 0.52, cy + Math.sin(a) * size * 0.52);
        ctx.stroke();
      }

      // Crisp double minute railroad track
      ctx.strokeStyle = 'rgba(42, 32, 18, 0.6)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 448, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 434, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const rIn = i % 5 === 0 ? 410 : 434;
        ctx.strokeStyle = i % 5 === 0 ? '#241A0E' : 'rgba(42, 32, 18, 0.55)';
        ctx.lineWidth = i % 5 === 0 ? 4.5 : 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * 448, cy + Math.sin(a) * 448);
        ctx.stroke();
      }

      // Recessed crosshair seconds & vintage Swiss typography
      ctx.strokeStyle = 'rgba(42, 32, 18, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 280);
      ctx.lineTo(cx, cy + 280);
      ctx.moveTo(cx - 280, cy);
      ctx.lineTo(cx + 280, cy);
      ctx.stroke();

      ctx.fillStyle = '#241A0E';
      ctx.font = '600 42px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('ORVEL', cx, cy - 160);
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('GENÈVE · AUTOMATIC', cx, cy + 195);
    } else if (style === 'chrono') {
      // Deep midnight navy sunburst chronograph dial + gold chapter markings + guilloché subdials
      const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size * 0.52);
      grad.addColorStop(0, '#1D335E');
      grad.addColorStop(0.55, '#0F1C38');
      grad.addColorStop(1, '#070F21');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      for (let i = 0; i < 240; i++) {
        const a = (i / 240) * Math.PI * 2;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(4,8,18,0.07)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * size * 0.52, cy + Math.sin(a) * size * 0.52);
        ctx.stroke();
      }

      // Precision fifth-second track
      ctx.strokeStyle = 'rgba(232, 196, 118, 0.78)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 452, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * Math.PI * 2 - Math.PI / 2;
        const isHour = i % 10 === 0;
        const isSec = i % 2 === 0;
        const rIn = isHour ? 414 : isSec ? 434 : 441;
        ctx.strokeStyle = isHour ? '#E8C476' : 'rgba(244, 240, 250, 0.62)';
        ctx.lineWidth = isHour ? 5 : isSec ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * 452, cy + Math.sin(a) * 452);
        ctx.stroke();
      }

      // 3 Sub-dials with concentric guilloché grooves and crisp numerals
      const subConfigs: [number, number, string[]][] = [
        [cx - 176, cy + 12, ['30', '10', '20']],
        [cx, cy + 184, ['60', '20', '40']],
        [cx + 176, cy + 12, ['12', '4', '8']],
      ];
      for (const [sx, sy] of subConfigs) {
        ctx.fillStyle = '#081022';
        ctx.beginPath();
        ctx.arc(sx, sy, 108, 0, Math.PI * 2);
        ctx.fill();

        // Concentric snailing rings
        for (let r = 20; r < 96; r += 9) {
          ctx.strokeStyle = 'rgba(255,255,255,0.06)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.strokeStyle = '#E8C476';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 106, 0, Math.PI * 2);
        ctx.stroke();

        for (let t = 0; t < 24; t++) {
          const a = (t / 24) * Math.PI * 2;
          const maj = t % 6 === 0;
          ctx.strokeStyle = maj ? '#F7DF9C' : 'rgba(244, 240, 250, 0.72)';
          ctx.lineWidth = maj ? 3.5 : 1.6;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(a) * (maj ? 76 : 86), sy + Math.sin(a) * (maj ? 76 : 86));
          ctx.lineTo(sx + Math.cos(a) * 98, sy + Math.sin(a) * 98);
          ctx.stroke();
        }
      }

      ctx.fillStyle = '#F5DFA8';
      ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('ORVEL', cx, cy - 204);
      ctx.fillStyle = 'rgba(244,240,250,0.78)';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('CHRONOGRAPH · 18K', cx, cy - 166);
    } else {
      // Ivory silvered flinqué/guilloché rectangular Roman numeral tank dial
      const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.56);
      grad.addColorStop(0, '#FDFBF5');
      grad.addColorStop(0.7, '#F3EDE0');
      grad.addColorStop(1, '#E4DCCB');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Authentic radiating flinqué wavy guilloché engine turning
      ctx.strokeStyle = 'rgba(155, 142, 118, 0.22)';
      ctx.lineWidth = 2;
      for (let r = 36; r < 400; r += 18) {
        ctx.beginPath();
        ctx.rect(cx - r * 0.72, cy - r, r * 1.44, r * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        ctx.strokeStyle = 'rgba(165, 152, 128, 0.12)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * 460, cy + Math.sin(a) * 560);
        ctx.stroke();
      }

      // Inner railroad minute track with individual tick segments
      const rL = 228;
      const rT = 148;
      const rW = size - 456;
      const rH = size - 296;
      ctx.strokeStyle = '#181520';
      ctx.lineWidth = 4.2;
      ctx.strokeRect(rL, rT, rW, rH);
      ctx.lineWidth = 2.4;
      ctx.strokeRect(rL + 20, rT + 20, rW - 40, rH - 40);

      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const scale = Math.min((rW * 0.5) / Math.max(Math.abs(dx), 0.001), (rH * 0.5) / Math.max(Math.abs(dy), 0.001));
        const px = cx + dx * scale;
        const py = cy + dy * scale;
        const inScale = Math.min((rW * 0.5 - 20) / Math.max(Math.abs(dx), 0.001), (rH * 0.5 - 20) / Math.max(Math.abs(dy), 0.001));
        ctx.strokeStyle = '#181520';
        ctx.lineWidth = i % 5 === 0 ? 4.5 : 2;
        ctx.beginPath();
        ctx.moveTo(cx + dx * inScale, cy + dy * inScale);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      const romans: [string, number, number, number][] = [
        ['XII', cx, 232, 0],
        ['I', cx + 178, 258, 0.25],
        ['II', cx + 228, 384, 0.72],
        ['III', cx + 234, cy + 10, Math.PI / 2],
        ['IV', cx + 228, 650, -0.72],
        ['V', cx + 178, 774, -0.25],
        ['VI', cx, 800, 0],
        ['VII', cx - 178, 774, 0.25],
        ['VIII', cx - 228, 650, 0.72],
        ['IX', cx - 234, cy + 10, -Math.PI / 2],
        ['X', cx - 228, 384, -0.72],
        ['XI', cx - 178, 258, -0.25],
      ];
      ctx.fillStyle = '#14121B';
      ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const [label, rx, ry, rot] of romans) {
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(rot);
        ctx.fillText(label, 0, 0);
        ctx.restore();
      }
      ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('ORVEL', cx, cy - 108);
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SWISS', cx, cy + 132);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createEngravingTexture(
  text: string,
  metalHex: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Derive subtle specular sheen & edge tone directly from the active metal swatch
    const baseCol = new THREE.Color(metalHex);
    const sheenCol = baseCol.clone().lerp(new THREE.Color('#FFFFFF'), 0.24);
    const deepCol = baseCol.clone().multiplyScalar(0.84);
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, `#${deepCol.getHexString()}`);
    grad.addColorStop(0.5, `#${sheenCol.getHexString()}`);
    grad.addColorStop(1, `#${deepCol.getHexString()}`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle dark vignette tint for realistic machined metal tone
    ctx.fillStyle = 'rgba(20, 18, 27, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle brushed hairline streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    for (let y = 4; y < canvas.height; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Hairline engraving channel border
    ctx.strokeStyle = 'rgba(20, 18, 27, 0.48)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

    const clean = text.trim().toUpperCase();
    if (clean.length > 0) {
      ctx.font = '600 54px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.fillText(clean, canvas.width / 2 + 1.5, canvas.height / 2 + 2);
      ctx.fillStyle = '#09070E';
      ctx.fillText(clean, canvas.width / 2, canvas.height / 2);
    } else {
      ctx.font = '600 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(20, 18, 27, 0.68)';
      ctx.fillText('ORVEL · ATELIER', canvas.width / 2, canvas.height / 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.48,
    );
    grad.addColorStop(0, 'rgba(4, 3, 8, 0.72)');
    grad.addColorStop(0.45, 'rgba(6, 5, 11, 0.36)');
    grad.addColorStop(0.8, 'rgba(8, 6, 14, 0.08)');
    grad.addColorStop(1, 'rgba(8, 6, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      1,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(235, 226, 255, 0.85)');
    grad.addColorStop(0.65, 'rgba(199, 184, 234, 0.25)');
    grad.addColorStop(1, 'rgba(199, 184, 234, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSilkShaderMaterial(initialDarkMode: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScrollVelocity: { value: 0 },
      uDarkFactor: { value: initialDarkMode ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying float vElevation;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uScrollVelocity;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float dist = distance(uv, uMouse * 0.5 + 0.5);
        float wave1 = sin(pos.x * 0.85 + uTime * 0.55) * cos(pos.y * 0.65 + uTime * 0.42);
        float wave2 = sin((pos.x + pos.y) * 1.4 - uTime * 0.7 + uScrollVelocity * 0.4);
        float ripple = exp(-dist * 3.5) * sin(dist * 18.0 - uTime * 2.4) * 0.22;
        float elev = wave1 * 0.42 + wave2 * 0.18 + ripple;
        pos.z += elev;
        vElevation = elev;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying float vElevation;
      uniform float uTime;
      uniform float uDarkFactor;

      void main() {
        float fold = smoothstep(-0.55, 0.65, vElevation);
        float sheen = pow(max(0.0, 0.5 + 0.5 * sin(vUv.x * 6.0 + vElevation * 4.0 + uTime * 0.3)), 3.0);

        // Pearl Daylight palette (#F8F6FC -> #ECE6F5 -> #D9D0EC)
        vec3 pearlBase = vec3(0.955, 0.945, 0.985);
        vec3 pearlSilk = vec3(0.895, 0.865, 0.945);
        vec3 pearlGlint = vec3(0.99, 0.985, 1.0);
        vec3 pearlCol = mix(pearlSilk, pearlBase, fold) + pearlGlint * sheen * 0.08;

        // Obsidian Studio palette (#100E16 -> #1B1726 -> #2C253D)
        vec3 obsBase = vec3(0.055, 0.048, 0.078);
        vec3 obsSilk = vec3(0.115, 0.098, 0.165);
        vec3 obsGlint = vec3(0.78, 0.72, 0.92);
        vec3 obsCol = mix(obsBase, obsSilk, fold) + obsGlint * sheen * 0.16;

        vec3 finalCol = mix(pearlCol, obsCol, uDarkFactor);
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

export const ChromaticAberrationShader = {
  uniforms: {
    tDiffuse: { value: null },
    uAmount: { value: 0.0007 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uAmount;
    varying vec2 vUv;

    void main() {
      vec2 dir = vUv - 0.5;
      float dist = length(dir);
      vec2 offset = dir * uAmount * dist;
      float r = texture2D(tDiffuse, vUv - offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv + offset).b;
      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `,
};
