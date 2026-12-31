import * as THREE from 'three';
import './styles/main.css';
import { QRCore } from './qr/qrCore.js';
import { SoundFX } from './audio/soundFX.js';
import { ZONES, SEASONS, TIMES, MODULE_STYLES } from './config/zones.js';
import { downloadQRPng } from './qr/pngExporter.js';
import {
  makeTex,
  createBlossomSprigTexture,
  mapleSprigTex,
  bambooSprigTex,
  sakuraSpringTex,
  sakuraSummerTex,
  sakuraAutumnTex,
  SEASON_TEX,
  stoneColorTex,
  stoneBumpTex,
  roofColorTex,
  roofBumpTex,
  woodTex,
  vermilionTex,
  barkTex,
  shojiTex,
  plasterTex,
  grassTex,
  ishigakiTex,
  zenSandTex,
  createChochinTex,
  chochinRedTex,
  chochinPinkTex,
  chochinGoldTex,
  glowSpriteTex,
  graniteTex,
  cloudTex,
  bambooCulmTex,
  bambooBumpTex,
  pebbleBedTex,
  waterCausticTex
} from './graphics/textures.js';

// =========================================================================
  // 5. THREE.JS SCENE, GRADIENT SKY & PBR MATERIALS
  // =========================================================================
  const container = document.getElementById('canvas-wrap');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 260);

  const IS_MOBILE = window.matchMedia('(pointer: coarse)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth <= 768;
  if (IS_MOBILE) document.body.classList.add('is-mobile');

  const renderer = new THREE.WebGLRenderer({ antialias: !IS_MOBILE, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.35 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(0x7cb8ff, 0x3b2434, 0.52);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xffe4b5, 1.88);
  sunLight.position.set(34, 42, 24);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(IS_MOBILE ? 1024 : 2048, IS_MOBILE ? 1024 : 2048);
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.03;
  sunLight.shadow.camera.near = 2; sunLight.shadow.camera.far = 135;
  const sd = 56;
  sunLight.shadow.camera.left = -sd; sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd; sunLight.shadow.camera.bottom = -sd;
  scene.add(sunLight);

  // Warm blossom rim-bounce light from opposite side for rich 3D depth
  const rimLight = new THREE.DirectionalLight(0xff8cb8, 0.42);
  rimLight.position.set(-28, 18, -22);
  scene.add(rimLight);

  const skyUniforms = {
    topColor: { value: new THREE.Color(0x1552b8) },
    midColor: { value: new THREE.Color(0x53a7f5) },
    botColor: { value: new THREE.Color(0xffdfba) },
    sunDir:   { value: new THREE.Vector3(34, 42, 24).normalize() }
  };
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(180, 36, 24),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 topColor,midColor,botColor,sunDir; varying vec3 vW;
        void main(){
          vec3 dir = normalize(vW);
          float h = dir.y;
          vec3 c = h > 0.14 ? mix(midColor, topColor, smoothstep(0.14, 0.72, h)) : mix(botColor, midColor, smoothstep(-0.04, 0.14, h));
          float sunAmt = max(dot(dir, normalize(sunDir)), 0.0);
          c += vec3(1.0, 0.88, 0.68) * pow(sunAmt, 14.0) * 0.42;
          c += vec3(1.0, 0.96, 0.86) * smoothstep(0.9965, 0.9992, sunAmt) * 1.1;
          gl_FragColor = vec4(c, 1.0);
        }`
    })
  ));

  // Shared PBR Materials
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneColorTex, bumpMap: stoneBumpTex, bumpScale: 0.06, roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ map: roofColorTex, bumpMap: roofBumpTex, bumpScale: 0.07, roughness: 0.46, metalness: 0.18, side: THREE.DoubleSide });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodTex, bumpScale: 0.04, roughness: 0.78 });
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: 0.10, roughness: 0.92 });
  const vermilionMat = new THREE.MeshStandardMaterial({ map: vermilionTex, roughness: 0.34, metalness: 0.08 });
  const plasterMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.86 });
  const ishigakiMat = new THREE.MeshStandardMaterial({ map: ishigakiTex, bumpMap: ishigakiTex, bumpScale: 0.09, roughness: 0.9 });
  const shojiMat = new THREE.MeshStandardMaterial({ map: shojiTex, emissive: 0xffc86b, emissiveMap: shojiTex, emissiveIntensity: 0.18, roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4bc42, metalness: 0.62, roughness: 0.28 });
  const stoneTrimMat = new THREE.MeshStandardMaterial({ map: graniteTex, bumpMap: graniteTex, bumpScale: 0.05, roughness: 0.90 });
  const lanternRedMat = new THREE.MeshStandardMaterial({ map: chochinRedTex, emissive: 0xff4a36, emissiveMap: chochinRedTex, emissiveIntensity: 0.42, roughness: 0.55 });
  const lanternGoldMat = new THREE.MeshStandardMaterial({ map: chochinGoldTex, emissive: 0xffb830, emissiveMap: chochinGoldTex, emissiveIntensity: 0.45, roughness: 0.55 });
  const lanternPinkMat = new THREE.MeshStandardMaterial({ map: chochinPinkTex, emissive: 0xff70a6, emissiveMap: chochinPinkTex, emissiveIntensity: 0.40, roughness: 0.55 });
  const bambooMat = new THREE.MeshStandardMaterial({ map: bambooCulmTex, bumpMap: bambooBumpTex, bumpScale: 0.06, roughness: 0.42, metalness: 0.05 });
  const swayBamboos = [];
  const floatingPads = [];
  const zenSandMat = new THREE.MeshStandardMaterial({ map: zenSandTex, roughness: 0.95 });

  // Shared Sakura Foliage Material (swapped smoothly by season!)
  const sakuraSprigMat = new THREE.MeshStandardMaterial({
    map: sakuraSpringTex, alphaTest: 0.26, side: THREE.DoubleSide, roughness: 0.68,
    emissive: 0xd6286e, emissiveIntensity: 0.14
  });
  const mapleSprigMat = new THREE.MeshStandardMaterial({
    map: mapleSprigTex, alphaTest: 0.26, side: THREE.DoubleSide, roughness: 0.68,
    emissive: 0xb82214, emissiveIntensity: 0.12
  });
  const sakuraCoreMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0.02 });
  const mapleCoreMat  = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0.02 });
  const bambooSprigMat = new THREE.MeshStandardMaterial({
    map: bambooSprigTex, alphaTest: 0.28, side: THREE.DoubleSide, roughness: 0.68,
    emissive: 0x2b8a3e, emissiveIntensity: 0.06
  });

  const obstacles = [];
  const swayingLanterns = [];
  const interactiveTargets = []; // clickable objects in 1st-person POV!
  const swayTrees = []; // trees that sway when clicked or in wind
  const koiFishList = [];
  const waterRipples = [];
  let shrineBell = null, bellVel = 0, bellAngle = 0;

  // =========================================================================
  // 6. SMOOTH CURVED JAPANESE ARCHITECTURE (NO STACKED BOXES!)
  // =========================================================================
  function createSweepingRoof(width, depth, height = 2.4, ridgeGold = true) {
    const g = new THREE.Group();
    // Smooth parametric hip-and-gable curved Japanese roof (Sori concave sweep!)
    const segs = 20;
    const geo = new THREE.PlaneGeometry(width, depth, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const nx = Math.abs(x) / (width * 0.5);
      const nz = Math.abs(z) / (depth * 0.5);
      const dist = Math.max(nx, nz); // pyramidal hip profile
      // Concave sori curve: steep near ridge, sweeps gently & curls slightly up at corners!
      const baseY = Math.pow(Math.max(0, 1 - dist), 1.55) * height;
      const cornerCurl = Math.pow(nx * nz, 2.2) * 0.58;
      pos.setY(i, baseY + cornerCurl);
    }
    geo.computeVertexNormals();

    const roofMesh = new THREE.Mesh(geo, roofMat);
    roofMesh.castShadow = true; roofMesh.receiveShadow = true;
    g.add(roofMesh);

    // Dark wooden underside rafters
    const under = new THREE.Mesh(new THREE.BoxGeometry(width * 0.88, 0.14, depth * 0.88), woodMat);
    under.position.y = 0.06; g.add(under);

    // Main Ridge Beam + Golden Shachihoko Finials
    const ridgeLen = Math.max(width, depth) * 0.28;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(width >= depth ? ridgeLen : 0.36, 0.32, width >= depth ? 0.36 : ridgeLen), roofMat);
    ridge.position.y = height + 0.12; g.add(ridge);
    if (ridgeGold) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(width >= depth ? ridgeLen + 0.16 : 0.4, 0.1, width >= depth ? 0.4 : ridgeLen + 0.16), goldMat);
      cap.position.y = height + 0.3; g.add(cap);
      [-1, 1].forEach(s => {
        const fin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 6), goldMat);
        fin.position.set(width >= depth ? s * ridgeLen * 0.48 : 0, height + 0.54, width >= depth ? 0 : s * ridgeLen * 0.48);
        fin.rotation.z = width >= depth ? -s * 0.28 : 0; g.add(fin);
      });
    }
    return g;
  }

  // Grand Curved-Kasagi O-Torii with Interactive Hanging Suzu Bell!
  function createGrandTorii(scale = 1, withBell = false) {
    const g = new THREE.Group();
    const h = 5.5 * scale;
    [-2.3 * scale, 2.3 * scale].forEach(px => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.54 * scale, 0.88 * scale, 14), stoneTrimMat);
      ped.position.set(px, 0.44 * scale, 0); g.add(ped);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.34 * scale, h, 16), vermilionMat);
      col.position.set(px, h * 0.5, 0); col.castShadow = true; g.add(col);
    });
    const nuki = new THREE.Mesh(new THREE.BoxGeometry(6.1 * scale, 0.34 * scale, 0.3 * scale), vermilionMat);
    nuki.position.y = h * 0.78; nuki.castShadow = true; g.add(nuki);

    // Sweeping curved upper Kasagi beam using CatmullRomCurve3 + TubeGeometry!
    const kasagiCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.85 * scale, h * 1.02, 0),
      new THREE.Vector3(-2.1 * scale, h * 0.96, 0),
      new THREE.Vector3(0, h * 0.94, 0),
      new THREE.Vector3(2.1 * scale, h * 0.96, 0),
      new THREE.Vector3(3.85 * scale, h * 1.02, 0)
    ]);
    const kasagi = new THREE.Mesh(new THREE.TubeGeometry(kasagiCurve, 24, 0.24 * scale, 8, false), vermilionMat);
    kasagi.castShadow = true; g.add(kasagi);
    const capCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.95 * scale, h * 1.06, 0),
      new THREE.Vector3(-2.1 * scale, h * 1.0, 0),
      new THREE.Vector3(0, h * 0.98, 0),
      new THREE.Vector3(2.1 * scale, h * 1.0, 0),
      new THREE.Vector3(3.95 * scale, h * 1.06, 0)
    ]);
    const kasagiCap = new THREE.Mesh(new THREE.TubeGeometry(capCurve, 24, 0.16 * scale, 6, false), roofMat);
    g.add(kasagiCap);

    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.64 * scale, 0.9 * scale, 0.22 * scale), woodMat);
    tablet.position.y = h * 0.86; g.add(tablet);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.44 * scale, 0.68 * scale, 0.25 * scale), goldMat);
    crest.position.y = h * 0.86; g.add(crest);

    if (withBell) {
      const bellPivot = new THREE.Group();
      bellPivot.position.set(0, h * 0.76, 0);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 1.95, 10), new THREE.MeshStandardMaterial({ color: 0xf4e4c1, roughness: 0.9 }));
      rope.position.y = -0.98; bellPivot.add(rope);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), goldMat);
      bell.position.y = -0.45; bellPivot.add(bell);
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 8), vermilionMat);
      tassel.position.y = -2.1; bellPivot.add(tassel);
      bell.userData = { type: 'bell' };
      rope.userData = { type: 'bell' };
      interactiveTargets.push(bell, rope);
      g.add(bellPivot);
      shrineBell = bellPivot;
    }
    return g;
  }

  // Grand Multi-Tiered Japanese Shrine Hall / Castle Keep
  function createGrandShrineHall(x, z, rotY, tiers = 2, baseW = 11.2, baseD = 8.4) {
    const g = new THREE.Group();
    const baseH = 1.7;
    const ishigaki = new THREE.Mesh(new THREE.CylinderGeometry(baseW * 0.64, baseW * 0.75, baseH, 4), ishigakiMat);
    ishigaki.rotation.y = Math.PI / 4; ishigaki.scale.set(1, 1, baseD / baseW);
    ishigaki.position.y = baseH * 0.5; ishigaki.receiveShadow = true; g.add(ishigaki);

    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.42, 0.68), stoneMat);
      step.position.set(0, 0.21 + s * 0.38, baseD * 0.5 + 1.2 - s * 0.4); g.add(step);
    }

    let curY = baseH;
    for (let t = 0; t < tiers; t++) {
      const sc = Math.pow(0.76, t), w = baseW * sc, d = baseD * sc, h = t === 0 ? 3.8 : 3.1;
      if (t === 0) {
        const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 1.9, 0.26, d + 1.9), woodMat);
        deck.position.y = curY + 0.13; g.add(deck);
        for (let px = -w * 0.52; px <= w * 0.53; px += w * 0.26) {
          const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, h, 10), vermilionMat);
          c1.position.set(px, curY + h * 0.5, d * 0.5 + 0.68); c1.castShadow = true; g.add(c1);
        }
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 1.8, 0.14, 0.14), vermilionMat);
        rail.position.set(0, curY + 1.12, d * 0.5 + 0.75); g.add(rail);
      }
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasterMat);
      body.position.y = curY + h * 0.5; body.castShadow = true; body.receiveShadow = true; g.add(body);

      const winCount = t === 0 ? 3 : 2;
      for (let i = 0; i < winCount; i++) {
        const wx = ((i - (winCount - 1) / 2) / winCount) * (w * 0.84);
        const sh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h * 0.58, 0.14), shojiMat);
        sh.position.set(wx, curY + h * 0.46, d * 0.5 + 0.04); g.add(sh);
        const shB = sh.clone(); shB.position.z = -d * 0.5 - 0.04; g.add(shB);
      }
      const roof = createSweepingRoof(w + 3.6, d + 3.4, t === tiers - 1 ? 2.9 : 1.75, t === tiers - 1);
      roof.position.y = curY + h - 0.08; g.add(roof);
      curY += h + 1.25;
    }

    [-2.2, 2.2].forEach(lx => {
      const l = createLantern(lanternRedMat, 0.95);
      l.position.set(lx, baseH + 3.05, baseD * 0.5 + 1.18); g.add(l);
    });

    g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
    const rot90 = Math.abs(Math.sin(rotY)) > 0.5;
    obstacles.push({ x, z, hw: (rot90 ? baseD : baseW) * 0.56 + 0.8, hd: (rot90 ? baseW : baseD) * 0.56 + 0.8 });
  }

  // Monumental 5-Story Gojunoto Pagoda (Skyline Landmark, NOT on QR!)
  function createMonumentalPagoda(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.8, 8.8), ishigakiMat);
    base.position.y = 0.9; g.add(base);
    let curY = 1.8;
    for (let t = 0; t < 5; t++) {
      const sc = 1 - t * 0.13, bw = 5.2 * sc, bh = 2.75 * (1 - t * 0.05);
      const core = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bw), vermilionMat);
      core.position.y = curY + bh * 0.5; core.castShadow = true; g.add(core);
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, bh * 0.5, bw * 0.48), shojiMat);
      w1.position.y = curY + bh * 0.5; g.add(w1);
      const w2 = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.48, bh * 0.5, bw + 0.1), shojiMat);
      w2.position.y = curY + bh * 0.5; g.add(w2);
      const roof = createSweepingRoof(bw + 3.6 * sc, bw + 3.6 * sc, 1.45, t === 4);
      roof.position.y = curY + bh - 0.06; g.add(roof);
      curY += bh + 0.72;
    }
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 4.6, 10), goldMat);
    spire.position.y = curY + 2.4; g.add(spire);
    g.position.set(x, 0, z); scene.add(g);
    obstacles.push({ x, z, hw: 4.9, hd: 4.9 });
  }

  function createLantern(mat, scale = 1) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34 * scale, 14, 10), mat);
    body.scale.set(0.86, 1.28, 0.86); g.add(body);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * scale, 0.22 * scale, 0.13 * scale, 10), woodMat);
    top.position.y = 0.44 * scale; g.add(top);
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * scale, 0.14 * scale, 0.13 * scale, 10), woodMat);
    bot.position.y = -0.44 * scale; g.add(bot);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTex, color: mat === lanternRedMat ? 0xff7043 : (mat === lanternPinkMat ? 0xffa6c9 : 0xffd166),
      transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.scale.set(1.65 * scale, 1.85 * scale, 1);
    g.add(halo);
    swayingLanterns.push({ mesh: g, halo, phase: Math.random() * Math.PI * 2 });
    return g;
  }

  // Interactive Kyoto Stone Lantern (Toro with hexagonal base, pierced firebox, flared kasa roof & hoju finial!)
  function createInteractiveStoneLantern(x, z, withLight = false) {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.22, 6), stoneTrimMat);
    plinth.position.y = 0.11; plinth.castShadow = true; g.add(plinth);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.28, 6), stoneTrimMat);
    base.position.y = 0.34; g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 1.05, 6), stoneTrimMat);
    stem.position.y = 0.96; stem.castShadow = true; g.add(stem);
    const chudai = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.26, 0.22, 6), stoneTrimMat);
    chudai.position.y = 1.54; g.add(chudai);

    const fireMat = new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffa62b, emissiveIntensity: 1.05, roughness: 0.35 });
    const fire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 6), fireMat);
    fire.position.y = 1.86; g.add(fire);
    // 6 stone corner mullions framing the firebox
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.06), stoneTrimMat);
      post.position.set(Math.cos(a) * 0.29, 1.86, Math.sin(a) * 0.29); g.add(post);
    }

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.44, 6), stoneTrimMat);
    roof.position.y = 2.28; roof.castShadow = true; g.add(roof);
    const hoju = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), stoneTrimMat);
    hoju.scale.set(1, 1.35, 1); hoju.position.y = 2.56; g.add(hoju);

    let ptLight = null;
    if (withLight) {
      ptLight = new THREE.PointLight(0xffb347, 1.25, 12, 2);
      ptLight.position.y = 1.9; g.add(ptLight);
    }

    const fireHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTex, color: 0xffb84d, transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    fireHalo.scale.set(2.2, 2.2, 1); fireHalo.position.y = 1.86; g.add(fireHalo);
    fire.userData = { type: 'lantern', lit: true, mat: fireMat, light: ptLight, halo: fireHalo };
    roof.userData = fire.userData;
    interactiveTargets.push(fire, roof);

    g.position.set(x, 0, z);
    scene.add(g);
  }

  function createLanternGarland(x1, z1, x2, z2, y = 5.4, count = 7) {
    const mats = [lanternRedMat, lanternPinkMat, lanternGoldMat];
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      pts.push(new THREE.Vector3(x1 + (x2 - x1) * t, y + 0.36 - Math.sin(t * Math.PI) * 0.85, z1 + (z2 - z1) * t));
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x3b2420 })));
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const l = createLantern(mats[i % 3], 0.72);
      l.position.set(x1 + (x2 - x1) * t, y - Math.sin(t * Math.PI) * 0.85, z1 + (z2 - z1) * t);
      scene.add(l);
    }
  }

  // =========================================================================
  // 7. LUSH ORGANIC TREES (Tapered Curved Limbs + Dense Alpha-Cutout Canopy!)
  // =========================================================================
  function createTaperedTube(curve, tubularSegs, rStart, rEnd, radialSegs, mat) {
    const geo = new THREE.TubeGeometry(curve, tubularSegs, 1, radialSegs, false);
    const pos = geo.attributes.position;
    const frames = curve.computeFrenetFrames(tubularSegs, false);
    const pt = new THREE.Vector3();
    const v = new THREE.Vector3();
    const ringSize = radialSegs + 1;
    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      const rad = rStart + (rEnd - rStart) * Math.pow(t, 0.82);
      curve.getPointAt(t, pt);
      for (let j = 0; j < ringSize; j++) {
        const idx = i * ringSize + j;
        v.fromBufferAttribute(pos, idx).sub(pt).multiplyScalar(rad).add(pt);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  function createRealisticTree(x, z, scale = 1, foliageMat = sakuraSprigMat, registerObstacle = true, isInteractive = true) {
    const g = new THREE.Group();

    // Graceful tapered gnarled cherry/maple trunk
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.24 * scale, 1.35 * scale, -0.14 * scale),
      new THREE.Vector3(-0.26 * scale, 2.75 * scale, 0.16 * scale),
      new THREE.Vector3(0.08 * scale, 3.85 * scale, -0.06 * scale)
    ]);
    const trunk = createTaperedTube(trunkCurve, 16, 0.46 * scale, 0.20 * scale, 10, barkMat);
    g.add(trunk);

    // Organic ground-hugging root flares
    for (let r = 0; r < 5; r++) {
      const a = (r / 5) * Math.PI * 2 + 0.25;
      const rc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.22 * scale, 0.55 * scale, Math.sin(a) * 0.22 * scale),
        new THREE.Vector3(Math.cos(a) * 0.65 * scale, 0.18 * scale, Math.sin(a) * 0.65 * scale),
        new THREE.Vector3(Math.cos(a) * 1.15 * scale, 0.02 * scale, Math.sin(a) * 1.15 * scale)
      ]);
      g.add(createTaperedTube(rc, 8, 0.18 * scale, 0.05 * scale, 7, barkMat));
    }

    // 7 Sweeping curved primary limbs + dense layered umbrella blossom canopy!
    const branchTips = [
      [0.0,  5.2,  0.0],
      [-2.5, 4.3,  1.1],
      [2.6,  4.4, -0.9],
      [0.9,  4.2,  2.4],
      [-1.0, 4.3, -2.3],
      [-2.0, 4.7, -1.6],
      [1.9,  4.8,  1.6]
    ];
    const cardGeo = new THREE.PlaneGeometry(2.45 * scale, 2.45 * scale);

    branchTips.forEach(([tx, ty, tz], bi) => {
      const midX = tx * 0.48, midY = (2.5 + ty) * 0.52, midZ = tz * 0.48;
      const bCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, (2.35 + (bi % 3) * 0.32) * scale, 0),
        new THREE.Vector3(midX * scale, midY * scale, midZ * scale),
        new THREE.Vector3(tx * scale, ty * scale, tz * scale)
      ]);
      g.add(createTaperedTube(bCurve, 10, 0.18 * scale, 0.06 * scale, 7, barkMat));

      // Pure painterly feathered canopy cloud (zero polygonal ball facets ever visible!)
      const cardCount = IS_MOBILE ? 15 : 26;
      for (let k = 0; k < cardCount; k++) {
        const card = new THREE.Mesh(cardGeo, foliageMat);
        const layer = k / cardCount; // 0 = dense inner volume, 1 = airy outer fringes
        const ang = k * 2.39996 + bi * 1.1; // golden-angle distribution
        const rad = (0.18 + Math.sqrt(layer) * 1.68) * scale;
        const ox = Math.cos(ang) * rad;
        const oy = ((layer < 0.35 ? -0.15 : 0.28) + (Math.random() - 0.5) * 1.15) * scale;
        const oz = Math.sin(ang) * rad;
        card.position.set(tx * scale + ox, (ty + 0.22) * scale + oy, tz * scale + oz);
        card.rotation.set(
          (Math.random() - 0.5) * 1.2,
          Math.random() * Math.PI * 2,
          (Math.random() - 0.5) * 0.9
        );
        const cs = (layer < 0.35 ? 1.02 : 0.68) + Math.random() * 0.42;
        card.scale.set(cs, cs, cs);
        card.castShadow = (k % 3 === 0);
        g.add(card);
      }
    });

    const ao = new THREE.Mesh(
      new THREE.CircleGeometry(2.6 * scale, 20),
      new THREE.MeshBasicMaterial({ color: 0x0d1f14, transparent: true, opacity: 0.28, depthWrite: false })
    );
    ao.rotation.x = -Math.PI / 2; ao.position.y = 0.03; g.add(ao);
    g.position.set(x, 0, z);
    const swayRec = { mesh: g, phase: Math.random() * Math.PI * 2, gust: 0 };
    swayTrees.push(swayRec);

    if (isInteractive) {
      trunk.userData = { type: 'tree', swayRec, worldPos: new THREE.Vector3(x, 4.2 * scale, z) };
      interactiveTargets.push(trunk);
    }

    if (registerObstacle) {
      scene.add(g);
      obstacles.push({ x, z, hw: 0.75 * scale, hd: 0.75 * scale });
    }
    return g;
  }

  // Lush Instanced 3D Moss-Garden Grass Tufts & Stepping Stones
  function buildGardenFoliageDetails() {
    const bladeGeo = new THREE.PlaneGeometry(0.45, 0.52);
    bladeGeo.translate(0, 0.24, 0);
    const grassTuftTex = makeTex(128, (ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      const cols = ['#204f24', '#2e6e2e', '#418c38', '#5ba846', '#72bd54'];
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const bx = s * 0.14 + t * s * 0.72;
        const spread = (t - 0.5) * 34 + (Math.random() - 0.5) * 10;
        const topY = s * (0.16 + Math.random() * 0.34);
        const g = ctx.createLinearGradient(bx, s, bx + spread, topY);
        g.addColorStop(0, '#183c1c'); g.addColorStop(1, cols[i % cols.length]);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx - 5.5, s);
        ctx.quadraticCurveTo(bx + spread * 0.45, s * 0.55, bx + spread, topY);
        ctx.quadraticCurveTo(bx + spread * 0.55 + 4, s * 0.55, bx + 5.5, s);
        ctx.closePath(); ctx.fill();
      }
    }, 1, 1, true);
    const tuftMat = new THREE.MeshStandardMaterial({ map: grassTuftTex, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.85 });
    const count = IS_MOBILE ? 260 : 640;
    const inst = new THREE.InstancedMesh(bladeGeo, tuftMat, count);
    const dummy = new THREE.Object3D();
    let placed = 0;
    for (let tries = 0; tries < 2400 && placed < count; tries++) {
      const gx = (Math.random() - 0.5) * 96;
      const gz = (Math.random() - 0.5) * 96;
      // Keep stone paths & QR plazas clear
      if (Math.abs(gx) < 4.2 || Math.abs(gz) < 4.2) continue;
      if (Math.hypot(gx, gz) < 10.5) continue;
      if (Math.hypot(gx, gz + 25) < 7.2 || Math.hypot(gx - 25, gz) < 7.2 || Math.hypot(gx, gz - 25) < 7.2 || Math.hypot(gx + 25, gz) < 7.2) continue;
      dummy.position.set(gx, 0, gz);
      dummy.rotation.y = Math.random() * Math.PI * 2;
      const sc = 0.75 + Math.random() * 0.75;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      inst.setMatrixAt(placed++, dummy.matrix);
    }
    inst.count = placed;
    scene.add(inst);
  }

  // Realistic Multi-Octave Fractal Mountain Ranges & Gullied Concave Mt. Fuji!
  const cloudSprites = [];
  function ridgeFbm(x, seed) {
    let val = 0, amp = 0.55, freq = 1.0;
    for (let o = 0; o < 5; o++) {
      const s = Math.sin(x * freq + seed * (o + 1.7));
      val += (1.0 - Math.abs(s)) * amp;
      freq *= 2.08; amp *= 0.48;
    }
    return val;
  }

  function buildHorizonMountains() {
    const fujiPts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const r = Math.max(4.8, 52 * Math.pow(1 - t, 1.48));
      const y = t * 40 - (i === 20 ? 0.9 : 0);
      fujiPts.push(new THREE.Vector2(r, y));
    }
    const fujiGeo = new THREE.LatheGeometry(fujiPts, 72);
    const fp = fujiGeo.attributes.position;
    const fujiCol = new Float32Array(fp.count * 3);
    const fBase = new THREE.Color(0x28384d), fRock = new THREE.Color(0x4f5a75), fSnow = new THREE.Color(0xf4f1f8);
    const tmp = new THREE.Color();
    for (let i = 0; i < fp.count; i++) {
      let x = fp.getX(i), y = fp.getY(i), z = fp.getZ(i);
      const ang = Math.atan2(z, x);
      const rad = Math.hypot(x, z);
      const gully = (Math.sin(ang * 13) * 0.5 + Math.cos(ang * 23 + 0.8) * 0.35 + Math.sin(ang * 37) * 0.15) * (1 - Math.max(0, y - 34) / 8);
      const rDisp = rad > 0.1 ? rad + gully * 1.45 * (y / 38) : rad;
      if (rad > 0.1) { fp.setX(i, Math.cos(ang) * rDisp); fp.setZ(i, Math.sin(ang) * rDisp); }
      const snowLine = 24.5 + gully * 5.2;
      if (y > snowLine) tmp.copy(fRock).lerp(fSnow, Math.min(1, (y - snowLine) / 2.2));
      else tmp.copy(fBase).lerp(fRock, Math.min(1, Math.max(0, y / 22)));
      fujiCol[i*3] = tmp.r; fujiCol[i*3+1] = tmp.g; fujiCol[i*3+2] = tmp.b;
    }
    fujiGeo.setAttribute('color', new THREE.BufferAttribute(fujiCol, 3));
    fujiGeo.computeVertexNormals();
    const fujiMesh = new THREE.Mesh(fujiGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.02 }));
    fujiMesh.position.set(-48, -1.5, -126); scene.add(fujiMesh);

    [
      { rad: 88,  minH: 5,  amp: 13, botHex: 0x163326, topHex: 0x2e5846, seed: 1.3, segs: 160, yOff: -1.8 },
      { rad: 112, minH: 9,  amp: 20, botHex: 0x243b4a, topHex: 0x4b6378, seed: 3.7, segs: 160, yOff: -1.8 },
      { rad: 138, minH: 14, amp: 26, botHex: 0x3b486b, topHex: 0x7b88b0, seed: 7.1, segs: 160, yOff: -1.8 }
    ].forEach((cfg) => {
      const rGeo = new THREE.CylinderGeometry(cfg.rad, cfg.rad + 18, 1, cfg.segs, 10, true);
      const pos = rGeo.attributes.position;
      const cols = new Float32Array(pos.count * 3);
      const cB = new THREE.Color(cfg.botHex), cT = new THREE.Color(cfg.topHex);
      const cMist = new THREE.Color(0xd9e4f2);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const ang = Math.atan2(z, x);
        const hFrac = y + 0.5;
        const ridge = ridgeFbm(ang * 3.0, cfg.seed);
        const targetH = cfg.minH + ridge * cfg.amp;
        const microSlope = (hFrac > 0.15 && hFrac < 0.98) ? Math.sin(ang * 29 + hFrac * 9) * 1.15 : 0;
        pos.setY(i, hFrac * targetH);
        const rad = Math.hypot(x, z) + microSlope;
        pos.setX(i, Math.cos(ang) * rad);
        pos.setZ(i, Math.sin(ang) * rad);
        tmp.copy(cB).lerp(cT, Math.pow(hFrac, 0.8));
        if (hFrac < 0.28) tmp.lerp(cMist, (1 - hFrac / 0.28) * 0.18);
        cols[i*3] = tmp.r; cols[i*3+1] = tmp.g; cols[i*3+2] = tmp.b;
      }
      rGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      rGeo.computeVertexNormals();
      const m = new THREE.Mesh(rGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, side: THREE.BackSide }));
      m.position.y = cfg.yOff; scene.add(m);
    });

    const cMat = new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.58, depthWrite: false });
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 85 + Math.random() * 52;
      const sp = new THREE.Sprite(cMat.clone());
      sp.position.set(Math.cos(ang) * dist, 36 + Math.random() * 22, Math.sin(ang) * dist);
      const w = 30 + Math.random() * 24;
      sp.scale.set(w, w * 0.44, 1);
      scene.add(sp);
      cloudSprites.push({ sprite: sp, ang, dist, speed: 0.006 + Math.random() * 0.008, baseY: sp.position.y });
    }
  }

  function buildWorld() {
    buildHorizonMountains();

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.94 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    buildGardenFoliageDetails();

    const center = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 9.4, 0.18, 36), stoneMat);
    center.position.y = 0.09; center.receiveShadow = true; scene.add(center);

    const ns = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 46), stoneMat); ns.position.y = 0.07; ns.receiveShadow = true; scene.add(ns);
    const ew = new THREE.Mesh(new THREE.BoxGeometry(46, 0.14, 5.6), stoneMat); ew.position.y = 0.07; ew.receiveShadow = true; scene.add(ew);

    // Senbon Torii Colonnade (First gate has interactive golden Suzu shrine bell!)
    [-9.2, -13.0, -16.6].forEach((tz, i) => {
      const t = createGrandTorii(1.22 - i * 0.06, i === 0);
      t.position.set(0, 0, tz); scene.add(t);
    });
    const tE = createGrandTorii(1.16); tE.position.set(11.2, 0, 0); tE.rotation.y = Math.PI / 2; scene.add(tE);
    const tS = createGrandTorii(1.16); tS.position.set(0, 0, 11.2); scene.add(tS);
    const tW = createGrandTorii(1.16); tW.position.set(-11.2, 0, 0); tW.rotation.y = Math.PI / 2; scene.add(tW);

    createLanternGarland(-7, -7, 7, -7, 5.6, 8);
    createLanternGarland(-7, 7, 7, 7, 5.6, 8);
    createLanternGarland(-7, -7, -7, 7, 5.6, 8);
    createLanternGarland(7, -7, 7, 7, 5.6, 8);

    // Grand Japanese Shrine Halls & 5-Story Pagodas framing the sanctuary
    createGrandShrineHall(-17.5, -17.5, Math.PI / 4, 2, 11.2, 8.2);
    createGrandShrineHall(17.5, -17.5, -Math.PI / 4, 2, 11.2, 8.2);
    createGrandShrineHall(17.5, 17.5, -3 * Math.PI / 4, 2, 10.6, 8.0);
    createGrandShrineHall(-17.5, 17.5, 3 * Math.PI / 4, 2, 10.6, 8.0);

    createMonumentalPagoda(36, -30);
    createMonumentalPagoda(-36, -30);
    createGrandShrineHall(0, -43, 0, 3, 15.2, 9.6);
    createGrandShrineHall(43, 0, -Math.PI / 2, 2, 12.6, 8.5);
    createGrandShrineHall(-43, 0, Math.PI / 2, 2, 12.6, 8.5);
    createGrandShrineHall(0, 43, Math.PI, 2, 12.6, 8.5);

    // Interactive Stone Lanterns (4 closest carry real warm PointLights!)
    [-8, -14.5, 8, 14.5].forEach((d, i) => {
      createInteractiveStoneLantern(-3.6, d, i === 0);
      createInteractiveStoneLantern(3.6, d, i === 2);
      createInteractiveStoneLantern(d, -3.6, i === 1);
      createInteractiveStoneLantern(d, 3.6, i === 3);
    });

    // Scenic Organic Sakura & Maple Trees around the village
    const trees = [
      [-9.8, -22, 1.22, sakuraSprigMat], [9.8, -22, 1.18, sakuraSprigMat],
      [22, -9.8, 1.18, mapleSprigMat],   [22, 9.8, 1.22, mapleSprigMat],
      [-22, -9.8, 1.18, sakuraSprigMat], [-22, 9.8, 1.18, sakuraSprigMat],
      [-9.8, 22, 1.18, sakuraSprigMat],  [9.8, 22, 1.18, sakuraSprigMat],
      [-13, -35, 1.32, sakuraSprigMat],  [13, -35, 1.32, sakuraSprigMat]
    ];
    trees.forEach(([tx, tz, sc, mat]) => createRealisticTree(tx, tz, sc, mat, true, true));

    // Soft ambient fireflies (Hotaru) floating gently across the shrine garden!
    const ffMat = new THREE.SpriteMaterial({
      map: glowSpriteTex, color: 0xffe878, transparent: true, opacity: 0.8,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    window.__fireflies = [];
    const ffCount = IS_MOBILE ? 22 : 42;
    for (let i = 0; i < ffCount; i++) {
      const sp = new THREE.Sprite(ffMat.clone());
      const fx = (Math.random() - 0.5) * 62;
      const fz = (Math.random() - 0.5) * 62;
      const fy = 0.8 + Math.random() * 4.2;
      sp.position.set(fx, fy, fz);
      const fs = 0.36 + Math.random() * 0.38;
      sp.scale.set(fs, fs, 1);
      scene.add(sp);
      window.__fireflies.push({ sp, bx: fx, by: fy, bz: fz, phase: Math.random() * Math.PI * 2, spd: 0.7 + Math.random() * 0.9 });
    }
  }

  // =========================================================================
  // 8. 4 PURE-NATURE LIVING QR ALTARS (Sakura, Momiji, Koi, Bamboo)
  // =========================================================================
  const plazaObjects = {};

  function buildKoiCenterpiece(zoneX, zoneZ) {
    const g = new THREE.Group();

    // Recessed dark river-pebble pond bed beneath the water
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.06, 9.6),
      new THREE.MeshStandardMaterial({ map: pebbleBedTex, roughness: 0.92 })
    );
    bed.position.y = 0.04; bed.receiveShadow = true; g.add(bed);

    // Deep reflective emerald pond surface + scrolling caustics shimmer
    const water = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.16, 9.4),
      new THREE.MeshStandardMaterial({
        map: waterCausticTex, color: 0x0f9d92, transparent: true, opacity: 0.58,
        roughness: 0.06, metalness: 0.42
      })
    );
    water.position.y = 0.24;
    water.userData = { type: 'water', zoneX, zoneZ };
    interactiveTargets.push(water);
    g.add(water);

    // Natural mossy Kyoto river boulders framing the pond corners & rim
    const boulderMat = new THREE.MeshStandardMaterial({ map: graniteTex, bumpMap: graniteTex, bumpScale: 0.08, roughness: 0.88 });
    [
      [-4.5, -4.3, 0.72], [-3.8, -4.6, 0.48], [4.4, -4.4, 0.68], [4.7, -3.6, 0.44],
      [-4.4, 4.4, 0.66],  [-3.6, 4.7, 0.46],  [4.5, 4.3, 0.74],  [3.7, 4.6, 0.45],
      [-4.7, 0.3, 0.52],  [4.7, -0.4, 0.56],  [0.2, -4.7, 0.46]
    ].forEach(([rx, rz, rr], idx) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 1), boulderMat);
      rock.scale.set(1.25 + (idx % 3) * 0.12, 0.62 + (idx % 2) * 0.15, 1.1);
      rock.position.set(rx, rr * 0.36, rz);
      rock.rotation.set(idx * 0.4, idx * 1.1, idx * 0.2);
      rock.castShadow = true; rock.receiveShadow = true;
      g.add(rock);
    });

    // 14 varied notched lily pads + 6 lush multi-tiered blooming pink & ivory lotus flowers!
    const padMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.52, metalness: 0.06 });
    const padLightMat = new THREE.MeshStandardMaterial({ color: 0x1e7e3e, roughness: 0.55 });
    const lotusPinkMat = new THREE.MeshStandardMaterial({ color: 0xff8fbd, emissive: 0xff4d94, emissiveIntensity: 0.20, roughness: 0.40, side: THREE.DoubleSide });
    const lotusIvoryMat = new THREE.MeshStandardMaterial({ color: 0xfff0f6, emissive: 0xffb3d4, emissiveIntensity: 0.16, roughness: 0.42, side: THREE.DoubleSide });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 0.32 });

    const padSpecs = [
      [-2.9, -2.6, 0.78, true,  0], [-1.9, -3.1, 0.52, false, 0],
      [2.8,  -2.4, 0.76, true,  1], [3.4,  -1.6, 0.48, false, 0],
      [-2.5,  2.7, 0.74, true,  0], [-3.2,  1.9, 0.50, false, 0],
      [2.6,   2.6, 0.80, true,  1], [1.7,   3.2, 0.54, false, 0],
      [0.0,   0.0, 0.72, true,  0], [-0.85, 0.65, 0.46, false, 0],
      [0.85, -0.75, 0.50, true, 1], [-3.4, -0.6, 0.56, false, 0],
      [3.5,   0.5, 0.58, false, 0], [0.4,   3.4, 0.48, false, 0]
    ];
    padSpecs.forEach(([px, pz, pr, hasLotus, colorType], idx) => {
      const padGroup = new THREE.Group();
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(pr, pr, 0.035, 22, 1, false, 0, Math.PI * 1.84),
        idx % 2 === 0 ? padMat : padLightMat
      );
      pad.rotation.y = idx * 1.45;
      pad.receiveShadow = true;
      padGroup.add(pad);
      if (hasLotus) {
        const lMat = colorType === 0 ? lotusPinkMat : lotusIvoryMat;
        // Outer petal ring (8 petals) + Inner petal ring (6 petals) + Golden stamen
        for (let p = 0; p < 8; p++) {
          const ang = (p / 8) * Math.PI * 2;
          const pet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), lMat);
          pet.scale.set(0.58, 1.55, 0.22);
          pet.position.set(Math.cos(ang) * 0.21, 0.11, Math.sin(ang) * 0.21);
          pet.rotation.set(0.68, -ang + Math.PI / 2, 0);
          padGroup.add(pet);
        }
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2 + 0.3;
          const pet = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), lMat);
          pet.scale.set(0.52, 1.4, 0.20);
          pet.position.set(Math.cos(ang) * 0.12, 0.16, Math.sin(ang) * 0.12);
          pet.rotation.set(0.35, -ang + Math.PI / 2, 0);
          padGroup.add(pet);
        }
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), centerMat);
        core.position.y = 0.13; padGroup.add(core);
      }
      padGroup.position.set(px, 0.34, pz);
      g.add(padGroup);
      floatingPads.push({ mesh: padGroup, baseY: 0.34, phase: idx * 0.8 });
    });

    // 10 Articulated Japanese Koi Fish (Kohaku, Sanke, Yamabuki, Tancho) with dorsal fin & swishing forked tail
    const koiSpecs = [
      { base: 0xfbfaf6, mark: 0xe03a1e, mark2: null },
      { base: 0xfbfaf6, mark: 0xe03a1e, mark2: 0x1e1e24 },
      { base: 0xfacc15, mark: 0xf59e0b, mark2: null },
      { base: 0xfbfaf6, mark: 0xe11d48, mark2: null },
      { base: 0xf97316, mark: 0xfbfaf6, mark2: 0x1e1e24 },
      { base: 0xfbfaf6, mark: 0xef4444, mark2: null },
      { base: 0xfde047, mark: 0xf97316, mark2: null },
      { base: 0xfbfaf6, mark: 0xdc2626, mark2: 0x1c1c22 },
      { base: 0xfb923c, mark: 0xfef08a, mark2: null },
      { base: 0xfbfaf6, mark: 0xe03a1e, mark2: null }
    ];
    const finMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.80, side: THREE.DoubleSide, roughness: 0.25 });
    koiSpecs.forEach((ks, i) => {
      const koi = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10), new THREE.MeshStandardMaterial({ color: ks.base, roughness: 0.20, metalness: 0.08 }));
      body.scale.set(0.62, 0.50, 2.15); koi.add(body);
      const mark = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: ks.mark, roughness: 0.22 }));
      mark.scale.set(0.68, 0.42, 1.28); mark.position.set(0, 0.045, 0.08); koi.add(mark);
      if (ks.mark2) {
        const m2 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshStandardMaterial({ color: ks.mark2, roughness: 0.25 }));
        m2.scale.set(0.65, 0.40, 0.9); m2.position.set(0.03, 0.04, -0.15); koi.add(m2);
      }
      // Dorsal fin
      const dorsal = new THREE.Mesh(new THREE.CircleGeometry(0.14, 8), finMat);
      dorsal.scale.set(0.45, 1.5, 1); dorsal.rotation.y = Math.PI / 2; dorsal.position.set(0, 0.13, -0.02); koi.add(dorsal);
      // Pectoral fins
      [-1, 1].forEach(s => {
        const pf = new THREE.Mesh(new THREE.CircleGeometry(0.17, 8), finMat);
        pf.rotation.x = -Math.PI / 2; pf.scale.set(1.35, 0.65, 1);
        pf.position.set(s * 0.18, -0.02, 0.08); pf.rotation.z = -s * 0.45; koi.add(pf);
      });
      // Forked tail fin
      const tailGroup = new THREE.Group();
      tailGroup.position.z = -0.40;
      [-1, 1].forEach(s => {
        const lobe = new THREE.Mesh(new THREE.CircleGeometry(0.17, 8), finMat);
        lobe.scale.set(0.55, 1.4, 1); lobe.rotation.y = Math.PI / 2; lobe.rotation.x = s * 0.42;
        lobe.position.set(0, s * 0.06, -0.14); tailGroup.add(lobe);
      });
      koi.add(tailGroup);
      const sc = 0.88 + (i % 3) * 0.14;
      koi.scale.set(sc, sc, sc);
      koi.position.y = 0.40 + (i % 2) * 0.06;
      g.add(koi);
      koiFishList.push({
        mesh: koi, tail: tailGroup, baseY: koi.position.y,
        radius: 1.45 + (i % 4) * 0.72,
        speed: (0.42 + (i % 5) * 0.07) * (i % 2 === 0 ? 1 : -1),
        angle: (i / koiSpecs.length) * Math.PI * 2, boost: 0
      });
    });
    return g;
  }

  function buildBambooCenterpiece() {
    const g = new THREE.Group();
    const cardGeo = new THREE.PlaneGeometry(2.15, 2.15);
    const nodeRingMat = new THREE.MeshStandardMaterial({ color: 0xcbd894, roughness: 0.65 });

    // 26 lush segmented Kyoto Arashiyama bamboo culms with raised 3D node rings & swaying wind animation!
    const culmSpecs = [
      // Inner sculptural cluster
      [-2.3, -2.1, 6.2, 0.125], [-1.7, -2.5, 5.2, 0.105], [-2.7, -1.3, 5.6, 0.11],
      [2.2,  -2.0, 6.5, 0.13],  [1.6,  -2.6, 4.9, 0.10],  [2.7,  -1.2, 5.8, 0.115],
      [-2.2,  2.2, 5.9, 0.12],  [-1.5,  2.6, 4.8, 0.10],  [-2.8,  1.4, 5.3, 0.11],
      [2.3,   2.2, 6.3, 0.125], [1.6,   2.7, 5.1, 0.105], [2.8,   1.3, 5.5, 0.11],
      // Tall outer framing grove around the Zen courtyard
      [-3.8, -3.5, 7.1, 0.135], [-3.2, -3.9, 6.4, 0.12],  [-4.1, -2.4, 6.8, 0.13],
      [3.8,  -3.4, 7.2, 0.135], [3.1,  -3.9, 6.1, 0.115], [4.1,  -2.2, 6.6, 0.125],
      [-3.8,  3.5, 6.9, 0.13],  [-3.1,  3.9, 5.9, 0.115], [-4.1,  2.3, 6.4, 0.12],
      [3.7,   3.5, 7.0, 0.13],  [3.0,   3.9, 6.2, 0.12],  [4.1,   2.4, 6.5, 0.125],
      [-3.9,  0.1, 6.3, 0.12],  [3.9,  -0.2, 6.7, 0.125]
    ];

    culmSpecs.forEach(([bx, bz, h, rad], idx) => {
      // Pivot at base (bx, 0, bz) so the entire bamboo culm sways gracefully from the root!
      const stalkPivot = new THREE.Group();
      stalkPivot.position.set(bx, 0, bz);
      const leanX = Math.sin(idx * 2.1) * 0.42;
      const leanZ = Math.cos(idx * 1.7) * 0.42;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(leanX * 0.38, h * 0.45, leanZ * 0.38),
        new THREE.Vector3(leanX, h, leanZ)
      ]);
      const stalk = createTaperedTube(curve, 14, rad, rad * 0.52, 9, bambooMat);
      stalkPivot.add(stalk);

      // Raised 3D bamboo node rings (ruas bambu) along each culm
      const nodes = Math.floor(h / 0.85);
      for (let n = 1; n < nodes; n++) {
        const t = n / nodes;
        const pt = curve.getPointAt(t);
        const curR = rad + (rad * 0.52 - rad) * Math.pow(t, 0.82);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(curR * 1.06, 0.018, 6, 12), nodeRingMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.copy(pt);
        stalkPivot.add(ring);
      }

      // Dense layered alpha-cutout bamboo leaf canopies near upper nodes
      for (let k = 0; k < 7; k++) {
        const t = 0.58 + (k / 7) * 0.40;
        const pt = curve.getPointAt(t);
        const leaf = new THREE.Mesh(cardGeo, bambooSprigMat);
        leaf.position.set(pt.x + (Math.random() - 0.5) * 1.1, pt.y + (Math.random() - 0.4) * 0.7, pt.z + (Math.random() - 0.5) * 1.1);
        leaf.rotation.set((Math.random() - 0.5) * 0.85, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.5);
        const ls = 0.72 + Math.random() * 0.48;
        leaf.scale.set(ls, ls, ls);
        stalkPivot.add(leaf);
      }

      g.add(stalkPivot);
      swayBamboos.push({
        mesh: stalkPivot,
        phase: idx * 0.65 + Math.random() * 1.5,
        amp: 0.026 + (h / 7.2) * 0.028,
        spd: 1.35 + (idx % 4) * 0.18
      });
    });

    // Sculpted Kyoto Stone Tsukubai Water Basin + Bamboo Shishi-Odoshi Spout + Mossy Zen Rocks
    const rockMat = new THREE.MeshStandardMaterial({ map: graniteTex, bumpMap: graniteTex, bumpScale: 0.08, roughness: 0.90 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.46, 0.55, 12), rockMat);
    basin.position.set(0, 0.28, 0); basin.castShadow = true; g.add(basin);
    const basinWater = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 16),
      new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.08, metalness: 0.35 })
    );
    basinWater.rotation.x = -Math.PI / 2; basinWater.position.set(0, 0.56, 0); g.add(basinWater);
    // Bamboo spout pole + angled spout
    const spoutPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.05, 8), bambooMat);
    spoutPost.position.set(0, 0.52, -0.72); g.add(spoutPost);
    const spoutPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.75, 8), bambooMat);
    spoutPipe.rotation.x = Math.PI / 2 + 0.22; spoutPipe.position.set(0, 0.88, -0.38); g.add(spoutPipe);

    [[-1.35, 0.95, 0.68], [1.45, -0.85, 0.58], [-0.45, 1.55, 0.48], [1.15, 1.25, 0.42]].forEach(([rx, rz, rr], idx) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 1), rockMat);
      rock.scale.set(1.32, 0.72, 1.12); rock.position.set(rx, rr * 0.40, rz);
      rock.rotation.set(idx * 0.5, idx * 1.2, 0); rock.castShadow = true; g.add(rock);
    });
    return g;
  }

  function buildAllQRPlazas() {
    ZONES.forEach(zone => {
      const group = new THREE.Group();
      group.position.set(zone.x, 0, zone.z);

      const plinthMat = zone.id === 'bamboo'
        ? zenSandMat
        : new THREE.MeshStandardMaterial({ color: zone.lightHex, roughness: 0.85 });
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.3, 10.8), plinthMat);
      plinth.position.y = 0.15; plinth.receiveShadow = true;
      plinth.userData = { type: 'plaza', zoneId: zone.id };
      group.add(plinth);
      interactiveTargets.push(plinth);

      const border = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.2, 11.6), ishigakiMat);
      border.position.y = 0.1; group.add(border);

      const ringMat = new THREE.MeshBasicMaterial({ color: zone.accentHex, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(6.4, 6.75, 44), ringMat);
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12; group.add(ring);

      const qrGroup = new THREE.Group();
      qrGroup.position.y = 0.31; group.add(qrGroup);

      let sculpture;
      if (zone.id === 'sakura') sculpture = createRealisticTree(0, 0, 1.24, sakuraSprigMat, false, false);
      else if (zone.id === 'momiji') sculpture = createRealisticTree(0, 0, 1.22, mapleSprigMat, false, false);
      else if (zone.id === 'koi') sculpture = buildKoiCenterpiece(zone.x, zone.z);
      else sculpture = buildBambooCenterpiece();
      sculpture.position.y = 0.3;
      group.add(sculpture);

      scene.add(group);
      plazaObjects[zone.id] = { zone, group, qrGroup, sculpture, ringMat, revealProgress: 0, targetReveal: 0 };
    });
  }

  let currentQR = null, moduleStyleIdx = 0;
  function createBeveledTileGeo(style, cell) {
    if (style === 'dot') {
      const g = new THREE.SphereGeometry(cell * 0.45, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62);
      g.scale(1, 0.52, 1);
      g.translate(0, 0.01, 0);
      return g;
    }
    const shape = new THREE.Shape();
    if (style === 'petal') {
      const rOuter = cell * 0.48, rInner = cell * 0.25;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        const aMid = a + Math.PI / 5;
        const px = Math.cos(a) * rOuter, py = Math.sin(a) * rOuter;
        const ix = Math.cos(aMid) * rInner, iy = Math.sin(aMid) * rInner;
        if (k === 0) shape.moveTo(px, py);
        const nx = Math.cos(((k + 1) / 5) * Math.PI * 2 - Math.PI / 2) * rOuter;
        const ny = Math.sin(((k + 1) / 5) * Math.PI * 2 - Math.PI / 2) * rOuter;
        shape.quadraticCurveTo(ix * 1.15, iy * 1.15, nx, ny);
      }
      shape.closePath();
    } else {
      const h = cell * 0.42, rad = cell * 0.14;
      shape.moveTo(-h + rad, -h);
      shape.lineTo(h - rad, -h); shape.quadraticCurveTo(h, -h, h, -h + rad);
      shape.lineTo(h, h - rad); shape.quadraticCurveTo(h, h, h - rad, h);
      shape.lineTo(-h + rad, h); shape.quadraticCurveTo(-h, h, -h, h - rad);
      shape.lineTo(-h, -h + rad); shape.quadraticCurveTo(-h, -h, -h + rad, -h);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.11, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: cell * 0.055, bevelThickness: 0.045 });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0.045, 0);
    geo.computeVertexNormals();
    return geo;
  }

  function updateAllPlazasQR(text) {
    currentQR = QRCore.encode(text);
    const n = currentQR.size, boardSize = 8.4, cell = boardSize / n, start = -boardSize / 2 + cell / 2;
    const darkCoords = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (currentQR.isDark(r, c)) darkCoords.push([r, c]);

    const style = MODULE_STYLES[moduleStyleIdx].key;
    const tileGeo = createBeveledTileGeo(style, cell);
    const frameGoldMat = new THREE.MeshStandardMaterial({ color: 0xe6b64c, metalness: 0.72, roughness: 0.24 });

    const dummy = new THREE.Object3D();
    ZONES.forEach(zone => {
      const po = plazaObjects[zone.id];
      while (po.qrGroup.children.length) {
        const ch = po.qrGroup.children.pop();
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material && ch.material !== frameGoldMat) ch.material.dispose();
      }
      const tileMat = new THREE.MeshStandardMaterial({
        color: zone.darkHex, roughness: 0.24, metalness: 0.16,
        emissive: zone.accentHex, emissiveIntensity: 0.06
      });
      const inst = new THREE.InstancedMesh(tileGeo, tileMat, darkCoords.length);
      inst.castShadow = true; inst.receiveShadow = true;
      darkCoords.forEach(([r, c], idx) => {
        const ripple = Math.sin(r * 0.65) * Math.cos(c * 0.65) * 0.032;
        dummy.position.set(start + c * cell, ripple, start + r * cell);
        dummy.rotation.set(0, style === 'petal' ? ((r + c) % 5) * 0.35 : 0, 0);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      po.qrGroup.add(inst);

      [[0, 0], [0, n - 7], [n - 7, 0]].forEach(([fr, fc]) => {
        const fCx = start + (fc + 3) * cell;
        const fCz = start + (fr + 3) * cell;
        const fw = cell * 7.12, fh = 0.035, thick = 0.07;
        [[0, -fw/2, fw, thick], [0, fw/2, fw, thick], [-fw/2, 0, thick, fw], [fw/2, 0, thick, fw]].forEach(([ox, oz, sx, sz]) => {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(sx, fh, sz), frameGoldMat);
          bar.position.set(fCx + ox, 0.02, fCz + oz);
          po.qrGroup.add(bar);
        });
      });
    });
  }

  // =========================================================================
  // 9. FALLING SAKURA PETALS + INTERACTIVE PETAL BURST & WATER RIPPLES
  // =========================================================================
  const PETAL_COUNT = IS_MOBILE ? 200 : 440;
  const petalMat = new THREE.MeshBasicMaterial({ color: 0xffbfd9, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const petalMesh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.14, 5), petalMat, PETAL_COUNT);
  const petalData = [];
  const petalDummy = new THREE.Object3D();
  for (let i = 0; i < PETAL_COUNT; i++) {
    petalData.push({
      x: (Math.random() - 0.5) * 92, y: Math.random() * 24 + 0.5, z: (Math.random() - 0.5) * 92,
      vy: 0.55 + Math.random() * 0.7, vx: 0.4 + Math.random() * 0.55,
      rot: Math.random() * Math.PI * 2, phase: Math.random() * Math.PI * 2
    });
  }
  scene.add(petalMesh);

  function burstPetalsAt(pos) {
    let count = 0;
    for (let i = 0; i < PETAL_COUNT && count < 55; i++) {
      const p = petalData[i];
      p.x = pos.x + (Math.random() - 0.5) * 3.8;
      p.y = pos.y + (Math.random() - 0.2) * 2.4;
      p.z = pos.z + (Math.random() - 0.5) * 3.8;
      p.vx = (Math.random() - 0.2) * 2.2;
      count++;
    }
  }

  function spawnWaterRipple(x, z) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.26, 28), mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, 0.65, z);
    scene.add(mesh);
    waterRipples.push({ mesh, mat, age: 0 });
    koiFishList.forEach(k => { k.boost = 1.6; });
  }

  function animatePetals(dt, elapsed) {
    for (let i = 0; i < PETAL_COUNT; i++) {
      const p = petalData[i];
      p.y -= p.vy * dt;
      p.x += (Math.sin(elapsed * 0.9 + p.phase) * 0.65 + p.vx * 0.35) * dt;
      p.z += Math.cos(elapsed * 0.7 + p.phase) * 0.45 * dt;
      p.vx += (0.5 - p.vx) * dt * 0.4;
      if (p.y < 0.1) { p.y = 20 + Math.random() * 6; p.x = (Math.random() - 0.5) * 90; p.z = (Math.random() - 0.5) * 90; }
      petalDummy.position.set(p.x, p.y, p.z);
      petalDummy.rotation.set(elapsed * 1.4 + p.rot, elapsed * 1.1 + p.phase, p.rot);
      petalDummy.updateMatrix();
      petalMesh.setMatrixAt(i, petalDummy.matrix);
    }
    petalMesh.instanceMatrix.needsUpdate = true;
  }

  // =========================================================================
  // 10. FIRST-PERSON POV, ORBIT INSPECT & WORLD INTERACTION RAYCAST
  // =========================================================================
  const player = { x: 0, y: 2.15, z: 4.6, yaw: 0, pitch: 0.04, targetYaw: 0, targetPitch: 0.04, vx: 0, vz: 0, speed: 9.6, bobTime: 0 };
  const keys = {}, touchMove = { forward: false, backward: false, left: false, right: false };
  const joyState = { active: false, pointerId: null, x: 0, y: 0, maxR: 34 };
  let mode = 'walk', activeInspectZone = null, nearestZone = null, travelState = null;
  let inspectOrbitYaw = 0.78, inspectReveal = 1.0, inspectCamBlend = 0, savedWalkPose = null;
  let isDragging = false, lookPointerId = null, lastX = 0, lastY = 0, dragDist = 0, pointerLocked = false;
  const raycaster = new THREE.Raycaster();

  function applyPlayerCam(bobY = 0) {
    camera.position.set(player.x, player.y + bobY, player.z);
    camera.quaternion.setFromEuler(new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ'));
  }

  // Virtual Analog Joystick (Multi-Touch Safe!)
  const joyZone = document.getElementById('joystick-zone');
  const joyKnob = document.getElementById('joystick-knob');
  function updateJoyFromPointer(clientX, clientY) {
    const rect = joyZone.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = clientX - cx, dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > joyState.maxR) { dx = (dx / dist) * joyState.maxR; dy = (dy / dist) * joyState.maxR; }
    joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    const nx = dx / joyState.maxR, ny = dy / joyState.maxR;
    const mag = Math.hypot(nx, ny);
    if (mag < 0.12) { joyState.x = 0; joyState.y = 0; }
    else { joyState.x = nx; joyState.y = -ny; }
  }
  if (joyZone) {
    joyZone.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      joyState.active = true; joyState.pointerId = e.pointerId;
      joyZone.classList.add('active');
      if (joyZone.setPointerCapture) joyZone.setPointerCapture(e.pointerId);
      updateJoyFromPointer(e.clientX, e.clientY);
    });
    joyZone.addEventListener('pointermove', (e) => {
      if (!joyState.active || e.pointerId !== joyState.pointerId) return;
      e.preventDefault();
      updateJoyFromPointer(e.clientX, e.clientY);
    });
    const resetJoy = (e) => {
      if (!joyState.active || (e && e.pointerId !== joyState.pointerId)) return;
      joyState.active = false; joyState.pointerId = null; joyState.x = 0; joyState.y = 0;
      joyZone.classList.remove('active');
      joyKnob.style.transform = 'translate(0px, 0px)';
    };
    joyZone.addEventListener('pointerup', resetJoy);
    joyZone.addEventListener('pointercancel', resetJoy);
  }

  container.addEventListener('pointerdown', (e) => {
    if (lookPointerId !== null) return;
    isDragging = true; lookPointerId = e.pointerId;
    lastX = e.clientX; lastY = e.clientY; dragDist = 0;
    container.classList.add('dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (mode === 'inspect' && isDragging && e.pointerId === lookPointerId) {
      const dx = e.clientX - lastX;
      lastX = e.clientX; lastY = e.clientY;
      inspectOrbitYaw -= dx * 0.008;
      return;
    }
    if (mode !== 'walk') return;
    if (pointerLocked) {
      player.targetYaw -= (e.movementX || 0) * 0.0024;
      player.targetPitch = Math.max(-1.05, Math.min(1.05, player.targetPitch - (e.movementY || 0) * 0.0024));
    } else if (isDragging && e.pointerId === lookPointerId) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      lastX = e.clientX; lastY = e.clientY;
      const sens = IS_MOBILE ? 0.0056 : 0.0042;
      player.targetYaw -= dx * sens;
      player.targetPitch = Math.max(-1.05, Math.min(1.05, player.targetPitch - dy * (sens * 0.85)));
    }
  });

  window.addEventListener('pointercancel', (e) => {
    if (e.pointerId === lookPointerId) { isDragging = false; lookPointerId = null; container.classList.remove('dragging'); }
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging || e.pointerId !== lookPointerId) return;
    isDragging = false; lookPointerId = null; container.classList.remove('dragging');
    if (dragDist < 8 && mode === 'walk') {
      const rect = renderer.domElement.getBoundingClientRect();
      const m = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(m, camera);
      const hits = raycaster.intersectObjects(interactiveTargets, false);
      if (hits.length > 0 && hits[0].distance < 25) {
        const ud = hits[0].object.userData;
        if (ud.type === 'plaza') {
          const z = ZONES.find(item => item.id === ud.zoneId);
          if (z) enterInspect(z);
        } else if (ud.type === 'bell') {
          bellVel = 3.2; SoundFX.playBell(); showToast('Suzu Bell');
        } else if (ud.type === 'lantern') {
          ud.lit = !ud.lit;
          ud.mat.emissiveIntensity = ud.lit ? 1.1 : 0.04;
          if (ud.light) ud.light.intensity = ud.lit ? 1.25 : 0;
          SoundFX.playSpark();
        } else if (ud.type === 'tree') {
          ud.swayRec.gust = 1.0;
          burstPetalsAt(ud.worldPos);
          SoundFX.playWind();
        } else if (ud.type === 'water') {
          spawnWaterRipple(hits[0].point.x, hits[0].point.z);
          SoundFX.playWater();
        }
      }
    }
  });

  document.addEventListener('pointerlockchange', () => {
    pointerLocked = document.pointerLockElement === renderer.domElement;
    const b = document.getElementById('btn-fps-lock');
    b.classList.toggle('active', pointerLocked);
    b.textContent = pointerLocked ? 'FPS: On' : 'FPS';
  });

  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') {
      if (e.key === 'Enter') applyQRInput();
      return;
    }
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (k === 'm') toggleMapModal();
    if (k === 'e') {
      if (mode === 'inspect') exitInspect();
      else if (mode === 'walk' && nearestZone) enterInspect(nearestZone);
    }
    if (k === 'escape') {
      if (document.getElementById('map-modal').classList.contains('open')) toggleMapModal(false);
      else if (mode === 'inspect') exitInspect();
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  document.querySelectorAll('.dpad-btn').forEach(btn => {
    const dir = btn.dataset.move;
    const on = (e) => { e.preventDefault(); touchMove[dir] = true; btn.classList.add('pressed'); };
    const off = () => { touchMove[dir] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off);
    btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
  });

  function resolveCollision(nx, nz) {
    let x = Math.max(-44, Math.min(44, nx)), z = Math.max(-44, Math.min(44, nz));
    const pad = 0.7;
    for (const ob of obstacles) {
      if (Math.abs(x - ob.x) < ob.hw + pad && Math.abs(z - ob.z) < ob.hd + pad) {
        const dx = x - ob.x, dz = z - ob.z;
        const ox = (ob.hw + pad) - Math.abs(dx), oz = (ob.hd + pad) - Math.abs(dz);
        if (ox < oz) x += dx > 0 ? ox : -ox; else z += dz > 0 ? oz : -oz;
      }
    }
    return [x, z];
  }

  function updateWalk(dt) {
    let fwd = joyState.y, strafe = joyState.x;
    if (keys['w'] || keys['arrowup'] || touchMove.forward) fwd += 1;
    if (keys['s'] || keys['arrowdown'] || touchMove.backward) fwd -= 1;
    if (keys['a'] || touchMove.left) strafe -= 1;
    if (keys['d'] || touchMove.right) strafe += 1;
    if (keys['arrowleft'] || keys['q']) player.targetYaw += 2.0 * dt;
    if (keys['arrowright']) player.targetYaw -= 2.0 * dt;

    const lookLerp = Math.min(1, dt * 14);
    player.yaw += (player.targetYaw - player.yaw) * lookLerp;
    player.pitch += (player.targetPitch - player.pitch) * lookLerp;

    const mag = Math.hypot(fwd, strafe);
    let tvx = 0, tvz = 0;
    if (mag > 0.01) {
      const scaleSpd = Math.min(1, mag);
      fwd /= mag; strafe /= mag;
      const s = Math.sin(player.yaw), c = Math.cos(player.yaw);
      tvx = (-s * fwd + c * strafe) * player.speed * scaleSpd;
      tvz = (-c * fwd - s * strafe) * player.speed * scaleSpd;
    }
    const velLerp = Math.min(1, dt * 10);
    player.vx += (tvx - player.vx) * velLerp;
    player.vz += (tvz - player.vz) * velLerp;
    const spd = Math.hypot(player.vx, player.vz);
    if (spd > 0.05) {
      const [nx, nz] = resolveCollision(player.x + player.vx * dt, player.z + player.vz * dt);
      player.x = nx; player.z = nz;
      player.bobTime += dt * (4 + spd * 0.72);
    }
    applyPlayerCam(spd > 0.25 ? Math.sin(player.bobTime) * Math.min(0.055, spd * 0.006) : 0);

    let closest = null, bestD = 12.2;
    ZONES.forEach(z => { const dist = Math.hypot(player.x - z.x, player.z - z.z); if (dist < bestD) { bestD = dist; closest = z; } });
    nearestZone = closest;

    const prompt = document.getElementById('interact-prompt');
    const ret = document.getElementById('reticle');
    if (nearestZone) {
      document.getElementById('prompt-title').textContent = `${nearestZone.icon} ${nearestZone.name}`;
      prompt.classList.add('visible'); ret.classList.add('near');
    } else {
      prompt.classList.remove('visible'); ret.classList.remove('near');
    }
  }

  function enterInspect(zone) {
    if (document.pointerLockElement) document.exitPointerLock();
    mode = 'inspect'; activeInspectZone = zone; inspectReveal = 1.0; inspectCamBlend = 0;
    savedWalkPose = { pos: camera.position.clone(), quat: camera.quaternion.clone() };
    plazaObjects[zone.id].targetReveal = 1.0;
    document.getElementById('reveal-slider').value = '100';
    document.body.classList.add('inspect-active');
    document.getElementById('interact-prompt').classList.remove('visible');
    document.getElementById('inspect-zone-name').textContent = `${zone.icon} ${zone.name}`;
    document.getElementById('inspect-bar').classList.add('visible');
    SoundFX.playReveal(true);
  }

  function exitInspect() {
    if (!activeInspectZone) return;
    plazaObjects[activeInspectZone.id].targetReveal = 0;
    activeInspectZone = null; mode = 'walk';
    document.body.classList.remove('inspect-active');
    document.getElementById('inspect-bar').classList.remove('visible');
    applyPlayerCam(0);
    SoundFX.playReveal(false);
  }

  function fastTravelTo(zone, autoInspect = false) {
    toggleMapModal(false);
    if (mode === 'inspect') exitInspect();
    travelState = { fromX: player.x, fromZ: player.z, toX: zone.entryX, toZ: zone.entryZ, toYaw: zone.entryYaw, t: 0, zone, autoInspect };
    mode = 'travel';
  }

  function updateTravel(dt) {
    if (!travelState) return;
    travelState.t = Math.min(1, travelState.t + dt * 1.5);
    const ease = 1 - Math.pow(1 - travelState.t, 3);
    player.x = travelState.fromX + (travelState.toX - travelState.fromX) * ease;
    player.z = travelState.fromZ + (travelState.toZ - travelState.fromZ) * ease;
    player.yaw = player.targetYaw = travelState.toYaw; player.pitch = player.targetPitch = -0.04;
    applyPlayerCam(Math.sin(travelState.t * Math.PI) * 1.9);
    if (travelState.t >= 1) {
      const dest = travelState.zone, open = travelState.autoInspect;
      travelState = null; mode = 'walk';
      if (open) enterInspect(dest);
    }
  }

  function updateInspectCam(dt) {
    if (!activeInspectZone) return;
    inspectCamBlend = Math.min(1, inspectCamBlend + dt * 2.5);
    const z = activeInspectZone;
    // Smooth continuous blend between 3D Orbit View (reveal=0) and Top-Down Scan View (reveal=1)!
    const r = (1 - inspectReveal) * 11.2;
    const camX = z.x + Math.cos(inspectOrbitYaw) * r;
    const camZ = z.z + Math.sin(inspectOrbitYaw) * r + inspectReveal * 0.01;
    const camY = 6.2 + inspectReveal * 6.0;
    const desiredPos = new THREE.Vector3(camX, camY, camZ);
    const lookY = 2.0 * (1 - inspectReveal) + 0.3 * inspectReveal;
    const lookMat = new THREE.Matrix4().lookAt(desiredPos, new THREE.Vector3(z.x, lookY, z.z), new THREE.Vector3(0, 1, 0));
    const desiredQuat = new THREE.Quaternion().setFromRotationMatrix(lookMat);

    if (inspectCamBlend < 1) {
      const ease = 1 - Math.pow(1 - inspectCamBlend, 3);
      camera.position.lerpVectors(savedWalkPose.pos, desiredPos, ease);
      camera.quaternion.slerpQuaternions(savedWalkPose.quat, desiredQuat, ease);
    } else {
      camera.position.lerp(desiredPos, Math.min(1, dt * 8));
      camera.quaternion.slerp(desiredQuat, Math.min(1, dt * 8));
    }
  }

  // =========================================================================
  // 11. MINIMAP, PNG EXPORTER & UI EVENTS
  // =========================================================================
  const miniCanvas = document.getElementById('minimap-canvas');
  const mctx = miniCanvas.getContext('2d');
  function drawMinimap() {
    const w = miniCanvas.width, h = miniCanvas.height, cx = w / 2, cy = h / 2;
    const isNight = document.body.classList.contains('night-ui');
    mctx.clearRect(0, 0, w, h);
    mctx.fillStyle = isNight ? '#1b142b' : '#fdf3f7';
    mctx.fillRect(0, 0, w, h);
    mctx.strokeStyle = isNight ? 'rgba(255,255,255,0.16)' : 'rgba(180,50,100,0.22)';
    mctx.lineWidth = 10;
    mctx.beginPath(); mctx.moveTo(cx, 20); mctx.lineTo(cx, h - 20); mctx.moveTo(20, cy); mctx.lineTo(w - 20, cy); mctx.stroke();

    const scale = 2.05;
    ZONES.forEach(z => {
      mctx.fillStyle = z.color;
      mctx.beginPath(); mctx.arc(cx + z.x * scale, cy + z.z * scale, 10, 0, Math.PI * 2); mctx.fill();
      mctx.strokeStyle = '#fff'; mctx.lineWidth = 2; mctx.stroke();
    });

    const ux = cx + player.x * scale, uy = cy + player.z * scale, ang = -player.yaw - Math.PI / 2;
    mctx.fillStyle = 'rgba(226, 85, 135, 0.28)';
    mctx.beginPath(); mctx.moveTo(ux, uy); mctx.arc(ux, uy, 26, ang - 0.45, ang + 0.45); mctx.closePath(); mctx.fill();
    mctx.fillStyle = isNight ? '#fff' : '#22151d';
    mctx.beginPath(); mctx.arc(ux, uy, 5.5, 0, Math.PI * 2); mctx.fill();
  }

  

  let timeIdx = 0, seasonIdx = 0;
  function applyTime(idx) {
    timeIdx = idx % TIMES.length;
    const t = TIMES[timeIdx];
    skyUniforms.topColor.value.setHex(t.topHex);
    skyUniforms.midColor.value.setHex(t.midHex);
    skyUniforms.botColor.value.setHex(t.botHex);
    scene.fog = new THREE.FogExp2(t.fog, t.fogD);
    hemiLight.color.setHex(t.hemiSky); hemiLight.groundColor.setHex(t.hemiGnd); hemiLight.intensity = t.hemiI;
    sunLight.color.setHex(t.sunC); sunLight.intensity = t.sunI; sunLight.position.set(...t.sunP);
    skyUniforms.sunDir.value.set(...t.sunP).normalize();
    lanternRedMat.emissiveIntensity = t.glow; lanternGoldMat.emissiveIntensity = t.glow; lanternPinkMat.emissiveIntensity = t.glow;
    shojiMat.emissiveIntensity = t.shoji;
    document.body.classList.toggle('night-ui', t.nightUI);
    document.getElementById('btn-time').textContent = t.label;
  }

  function applySeason(idx) {
    seasonIdx = idx % SEASONS.length;
    sakuraSprigMat.map = SEASON_TEX[seasonIdx];
    sakuraSprigMat.needsUpdate = true;
    const coreTint = [0xffffff, 0x52c468, 0xff8c38][seasonIdx];
    sakuraCoreMat.color.setHex(coreTint);
    petalMat.color.setHex(SEASONS[seasonIdx].petalHex);
    document.getElementById('btn-season').textContent = SEASONS[seasonIdx].label;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function applyQRInput() {
    updateAllPlazasQR(document.getElementById('qr-input').value.trim());
    showToast('QR updated');
  }

  function buildMapModalCards() {
    const grid = document.getElementById('zone-grid');
    grid.innerHTML = '';
    ZONES.forEach(z => {
      const card = document.createElement('div');
      card.className = 'zone-card';
      card.innerHTML = `
        <div class="zone-row">
          <div class="zone-badge" style="background:${z.color}">${z.icon}</div>
          <div><h3>${z.name}</h3><span>${z.jp}</span></div>
        </div>
        <div class="zone-btns">
          <button class="btn-ghost" data-act="walk" data-id="${z.id}">Jalan</button>
          <button class="btn-accent" data-act="scan" data-id="${z.id}">Scan</button>
        </div>`;
      grid.appendChild(card);
    });
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-id]');
      if (!btn) return;
      const zone = ZONES.find(item => item.id === btn.dataset.id);
      if (zone) fastTravelTo(zone, btn.dataset.act === 'scan');
    });
  }

  function toggleMapModal(force) {
    const modal = document.getElementById('map-modal');
    const next = typeof force === 'boolean' ? force : !modal.classList.contains('open');
    modal.classList.toggle('open', next);
    if (next && document.pointerLockElement) document.exitPointerLock();
  }

  document.getElementById('btn-apply-qr').addEventListener('click', applyQRInput);
  document.getElementById('btn-time').addEventListener('click', () => applyTime(timeIdx + 1));
  document.getElementById('btn-season').addEventListener('click', () => applySeason(seasonIdx + 1));
  document.getElementById('btn-audio').addEventListener('click', () => {
    const on = SoundFX.toggle(), b = document.getElementById('btn-audio');
    b.textContent = on ? 'Audio' : 'Mute'; b.classList.toggle('active', on);
  });
  document.getElementById('btn-fps-lock').addEventListener('click', () => {
    if (mode !== 'walk') exitInspect();
    if (renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock();
  });
  document.getElementById('minimap-card').addEventListener('click', () => toggleMapModal(true));
  document.getElementById('btn-open-map').addEventListener('click', () => toggleMapModal(true));
  document.getElementById('btn-close-map').addEventListener('click', () => toggleMapModal(false));
  document.getElementById('map-modal').addEventListener('click', (e) => { if (e.target.id === 'map-modal') toggleMapModal(false); });
  document.getElementById('interact-prompt').addEventListener('click', () => { if (nearestZone && mode === 'walk') enterInspect(nearestZone); });
  document.getElementById('btn-exit-inspect').addEventListener('click', exitInspect);

  document.getElementById('reveal-slider').addEventListener('input', (e) => {
    if (!activeInspectZone) return;
    inspectReveal = Number(e.target.value) / 100;
    plazaObjects[activeInspectZone.id].targetReveal = inspectReveal;
  });
  document.getElementById('btn-module-style').addEventListener('click', () => {
    moduleStyleIdx = (moduleStyleIdx + 1) % MODULE_STYLES.length;
    document.getElementById('btn-module-style').textContent = MODULE_STYLES[moduleStyleIdx].label;
    updateAllPlazasQR(document.getElementById('qr-input').value.trim());
  });
  document.getElementById('btn-download-png').addEventListener('click', () => { if (activeInspectZone) downloadQRPng(activeInspectZone, currentQR, MODULE_STYLES, moduleStyleIdx, showToast); });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // =========================================================================
  // 12. INIT & MAIN LOOP
  // =========================================================================
  buildWorld();
  buildAllQRPlazas();
  updateAllPlazasQR(document.getElementById('qr-input').value);
  buildMapModalCards();
  applyTime(0);
  applySeason(0);
  applyPlayerCam(0);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (mode === 'walk') updateWalk(dt);
    else if (mode === 'travel') updateTravel(dt);
    else if (mode === 'inspect') updateInspectCam(dt);

    // Shrine Bell physics pendulum
    if (shrineBell) {
      const accel = -14 * bellAngle - 2.2 * bellVel;
      bellVel += accel * dt;
      bellAngle += bellVel * dt;
      shrineBell.rotation.z = bellAngle;
    }

    // Wind & interactive gust sway on organic trees
    for (const st of swayTrees) {
      st.gust = Math.max(0, st.gust - dt * 1.1);
      const amp = 0.014 + st.gust * 0.09;
      st.mesh.rotation.z = Math.sin(elapsed * (1.8 + st.gust * 8) + st.phase) * amp;
    }

    // Smooth 3D -> 2D sculpture transition
    ZONES.forEach(z => {
      const po = plazaObjects[z.id];
      po.revealProgress += (po.targetReveal - po.revealProgress) * Math.min(1, dt * 7);
      const s = Math.max(0.001, 1 - po.revealProgress);
      po.sculpture.scale.set(s, s, s);
      po.sculpture.position.y = 0.3 + po.revealProgress * 2.1;
      po.sculpture.visible = s > 0.02;
      po.ringMat.opacity = 0.35 + Math.sin(elapsed * 2.5) * 0.16;
    });

    const isNight = (timeIdx === 2), isDusk = (timeIdx === 1);
    for (const item of swayingLanterns) {
      item.mesh.rotation.z = Math.sin(elapsed * 1.55 + item.phase) * 0.075;
      if (item.halo) {
        const baseOp = isNight ? 0.62 : (isDusk ? 0.44 : 0.14);
        item.halo.material.opacity = baseOp * (0.88 + Math.sin(elapsed * 4.2 + item.phase * 3) * 0.12);
      }
    }
    for (const cl of cloudSprites) {
      cl.ang += cl.speed * dt;
      cl.sprite.position.x = Math.cos(cl.ang) * cl.dist;
      cl.sprite.position.z = Math.sin(cl.ang) * cl.dist;
      cl.sprite.material.opacity = isNight ? 0.14 : (isDusk ? 0.42 : 0.64);
    }
    if (window.__fireflies) {
      for (const ff of window.__fireflies) {
        ff.sp.visible = (isNight || isDusk);
        if (ff.sp.visible) {
          ff.sp.position.y = ff.by + Math.sin(elapsed * ff.spd + ff.phase) * 0.45;
          ff.sp.position.x = ff.bx + Math.cos(elapsed * ff.spd * 0.6 + ff.phase) * 0.55;
          ff.sp.material.opacity = (isNight ? 0.92 : 0.48) * (0.45 + 0.55 * Math.sin(elapsed * 3.1 + ff.phase));
        }
      }
    }

    for (const koi of koiFishList) {
      koi.boost = Math.max(0, koi.boost - dt * 0.9);
      koi.angle += koi.speed * (1 + koi.boost) * dt;
      koi.mesh.position.x = Math.cos(koi.angle) * koi.radius;
      koi.mesh.position.z = Math.sin(koi.angle) * koi.radius;
      koi.mesh.position.y = (koi.baseY || 0.42) + Math.sin(elapsed * 2.4 + koi.angle * 2) * 0.025;
      koi.mesh.rotation.y = -koi.angle + (koi.speed > 0 ? 0 : Math.PI);
      if (koi.tail) koi.tail.rotation.y = Math.sin(elapsed * 9.0 + koi.angle * 3) * 0.40;
    }
    for (const pad of floatingPads) {
      pad.mesh.position.y = pad.baseY + Math.sin(elapsed * 1.6 + pad.phase) * 0.015;
    }
    for (const sb of swayBamboos) {
      sb.mesh.rotation.z = Math.sin(elapsed * sb.spd + sb.phase) * sb.amp;
      sb.mesh.rotation.x = Math.cos(elapsed * sb.spd * 0.78 + sb.phase) * sb.amp * 0.68;
    }

    // Water ripples animation
    for (let i = waterRipples.length - 1; i >= 0; i--) {
      const rp = waterRipples[i];
      rp.age += dt;
      const sc = 1 + rp.age * 7.5;
      rp.mesh.scale.set(sc, sc, 1);
      rp.mat.opacity = Math.max(0, 0.75 * (1 - rp.age / 1.1));
      if (rp.age >= 1.1) {
        scene.remove(rp.mesh); rp.mesh.geometry.dispose(); rp.mat.dispose();
        waterRipples.splice(i, 1);
      }
    }

    animatePetals(dt, elapsed);
    drawMinimap();
    waterCausticTex.offset.x = (elapsed * 0.03) % 1;
    waterCausticTex.offset.y = (elapsed * 0.02) % 1;
    renderer.render(scene, camera);
  }

  animate();

