// c3 = "cartoon 3D" engine for Roundhead Stories (ported from mromidev/claude-animated-shorts, MIT):
// flat 2D bean-head character cards (toon.js Pen) in a painted 3D toon world (paint.js textures, two-tone light),
// ink outlines, lens blur, Neutral tone map + grade (post.js). Deterministic: everything comes from render(t, shot).
import * as THREE from "three";
import { TONE, CHAR, twoTone, untone } from "./shade.js";
import { cardShade, blobMaterial, CARD_K } from "./cardshade.js";
import { LIGHTS, LOOK } from "./lights.js";
import { Pen, bodyFront, bodySide, fxContact, fxShadow } from "./toon.js";
import { cloudHD } from "./paint.js";
import { Post, NOINK } from "./post.js";

// own night preset (moonlight: cool, blue shade, no warm rim)
LIGHTS.night = Object.assign({}, LIGHTS.day, {
  az: 60, el: 35, lit: [0.62, 0.72, 1.05], shade: [0.16, 0.18, 0.36], lift: [0.03, 0.05, 0.14], term: 0.15,
  charTint: [0.78, 0.84, 1.0], charShade: 0.82, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.82, 0.84, 1.0],
  fog: "#1d2f5c", fogNear: 20, fogFar: 220, sunCol: "#b8c8ff", sunI: 1.2, sky: "#5d6fa8", ground: "#2a2b40", hemiI: 0.4,
});
LOOK.night = Object.assign({}, LOOK.day, {
  sky: { c: ["#2d4580", "#24396e", "#1b2c5a", "#142147", "#0d1633"], e: [0, 4, 10, 20, 40] },
  cloud: { lit: "#8a98c8", mid: "#5c6a9e", shade: "#3a4578" }, bounce: [0, 0, 0], sat: 1.05,
});

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SU = 0.00216; // metres per character design unit (1000 units = 2.16 m card)
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
const q = (v, n = 120) => Math.round(v * n) / n;
const fkey = (o) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : typeof v === "function" ? undefined : v));
const tier = (d) => (d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4]);

// ---------------- canvas pool (one canvas per distinct drawing, reused across frames) ----------------
class Pool {
  constructor() { this.live = new Map(); this.free = []; this.reqs = []; }
  req(key, w, h, k, draw) { const r = { key: `${w}x${h}|${key}`, w, h, k, draw, tex: null }; this.reqs.push(r); return r; }
  flush() {
    const want = new Map();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        if (i >= 0) e = this.free.splice(i, 1)[0];
        else {
          const cv = document.createElement("canvas"); cv.width = r.w; cv.height = r.h;
          const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
          e = { cv, tex, w: r.w, h: r.h };
        }
        const g = e.cv.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

class Actor {
  constructor(parent) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh); this.r = null;
  }
  bind() { const t = this.r && this.r.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
class Fx {
  constructor(parent) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat); this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh); this.r = null;
  }
  bind(kind) {
    const t = this.r && this.r.tex; if (!t) return;
    if (kind === "blob") {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else if (kind === "soft") { this.soft.map = t; this.mesh.material = this.soft; this.mesh.renderOrder = 2; }
    else { this.mat.map = t; this.mesh.material = this.mat; this.mesh.renderOrder = 0; }
  }
}

const discTex = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.6, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };

export class Engine {
  /** stage: DOM element; o: { w, h, samples, shadowSize } */
  constructor(stage, o = {}) {
    const w = this.w = o.w || 1080, h = this.h = o.h || 1920;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, stencil: false, powerPreference: "high-performance" });
    r.setPixelRatio(1); r.setSize(w, h, false);
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.style.cssText = `position:absolute;left:0;top:0;width:${o.cssW || w}px;height:${o.cssH || h}px`;
    stage.appendChild(r.domElement);
    this.scene = new THREE.Scene();
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.cam = new THREE.PerspectiveCamera(40, w / h, 0.2, 1500);
    this.post = new Post(r, w, h, { samples: o.samples ?? 4, ink: o.ink });
    this.fog = new THREE.Fog("#bccbec", 25, 420); this.scene.fog = this.fog;
    // sky
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); this.scene.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunDisc.layers.set(NOINK); this.sunDisc.frustumCulled = false; this.scene.add(this.sunDisc);
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(2.2, 2.2, 2.0), fog: false, depthWrite: false }));
    this.moon.layers.set(NOINK); this.moon.frustumCulled = false; this.scene.add(this.moon);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(o.shadowSize || 2048, o.shadowSize || 2048);
    this.scene.add(this.hemi, this.sun, this.sun.target);
    // clouds (painted billboards far away)
    this.cloudMaps = {}; this.clouds = [];
    for (const k of ["day", "golden", "night"]) this.cloudMaps[k] = [0, 1, 2, 3].map((i) => cloudHD(i, LOOK[k].cloud));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60, cw = 130 + (i % 4) * 30;
      const m = new THREE.Mesh(CARD, new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(cw, cw / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); this.scene.add(m);
    }
    this.pool = new Pool(); this.actors = []; this.fxs = [];
    this.mats = new Map();
  }
  /** cached two-tone Lambert material */
  lam(key, make) { let m = this.mats.get(key); if (!m) { const p = typeof make === "function" ? make() : make; m = twoTone(new THREE.MeshLambertMaterial(p)); this.mats.set(key, m); } return m; }
  /** add a mesh to the world (casts + receives shadow, ink on) */
  add(geo, mat, x = 0, y = 0, z = 0, parent) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || this.root).add(m); return m;
  }
  /** box from min corner to max corner with texture tiled every `tile` metres (0 = one image per face) */
  box(x0, y0, z0, x1, y1, z1, mat, tile = 0, parent) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    if (tile) { const uv = g.attributes.uv, pos = g.attributes.position, nrm = g.attributes.normal;
      for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i));
        const px = pos.getX(i) + (x1 - x0) / 2, py = pos.getY(i) + (y1 - y0) / 2, pz = pos.getZ(i) + (z1 - z0) / 2;
        if (nx > 0.5) uv.setXY(i, pz / tile, py / tile); else if (ny > 0.5) uv.setXY(i, px / tile, pz / tile); else uv.setXY(i, px / tile, py / tile); } }
    return this.add(g, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, parent);
  }
  actor(i) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  fx(i) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** shot: { light:'day'|'golden'|'night', cam:{pos:[x,y,z], look:[x,y,z], fov, roll}, sunAz, sunEl, dof:{cInf, focus?:[x,y,z]},
   *         flash, people:[{o, x,y,z, fo, side, mirror, scale, yaw, blob}], fx:[{key,cw,ch,draw,x,y,z,w,h,flat,rot,soft,face}] } */
  render(t, shot) {
    const L = LIGHTS[shot.light || "day"], K = LOOK[shot.light || "day"], cam = this.cam, c = shot.cam;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); if (c.roll) cam.rotateZ(c.roll);
    cam.fov = c.fov || 40; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focusPt = V(...(shot.dof && shot.dof.focus ? shot.dof.focus : c.look)), dist = cam.position.distanceTo(focusPt);
    // camera-relative sun (az from the camera's forward axis, + = screen right)
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd); fwd.y = 0; fwd.normalize();
    const az = THREE.MathUtils.degToRad(shot.sunAz ?? L.az), el = THREE.MathUtils.degToRad(shot.sunEl ?? L.el);
    const fx = fwd.x, fz = fwd.z, hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    const sunDir = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunDir = sunDir;
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, shot.shadowR || 60);
    const sfoc = V(...(shot.shadowAt || c.look));
    this.sun.position.copy(sfoc).addScaledVector(sunDir, 220); this.sun.target.position.copy(sfoc);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms; K.sky.c.forEach((hx2, i) => untone(hx2, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = shot.fogNear ?? L.fogNear; this.fog.far = shot.fogFar ?? L.fogFar;
    this.sunDisc.visible = shot.light === "golden";
    if (this.sunDisc.visible) { this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900); this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7))); }
    this.moon.visible = shot.light === "night" && shot.moon !== false;
    if (this.moon.visible) { const md = sunDir.clone(); md.y = Math.max(md.y, 0.25); md.normalize(); this.moon.position.copy(cam.position).addScaledVector(md, 900); this.moon.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(2.4))); }
    for (let i = 0; i < this.clouds.length; i++) { const m = this.clouds[i]; m.lookAt(cam.position.x, m.position.y, cam.position.z); m.material.map = this.cloudMaps[shot.light || "day"][i % 4]; m.visible = shot.clouds !== false; }
    // ---- characters + effect cards ----
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    const sx = sunDir.dot(right), sy = -sunDir.y;
    let ai = 0, fi = 0; const placed = [];
    const blobs = [], fxList = (shot.fx || []).slice();
    for (const p of shot.people || []) {
      const d = cam.position.distanceTo(V(p.x, p.y + 1.2, p.z)) / (p.scale || 1);
      const [cw, ch] = tier(d), mirror = !!p.mirror;
      const light = Math.round(Math.atan2(sy, sx * (mirror ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);
      const opts = Object.assign({}, p.fo || {}, { light, seed: p.seed || 1 });
      const okey = p.okey || fkey(p.o);
      const key = `${p.side ? "S" : "F"}|${okey}|${fkey(opts)}`;
      const a = this.actor(ai++);
      a.r = this.pool.req(key, cw, ch, cw / 600, (pen) => (p.side ? bodySide(pen, p.o, opts) : bodyFront(pen, p.o, opts)));
      placed.push([a, p]);
      if (p.blob !== false) blobs.push(p);
    }
    for (const p of blobs) {
      const s = p.scale || 1;
      const b = { key: "blob|c", cw: 128, ch: 128, draw: (pen) => fxContact(pen, "#3a3550"), x: p.x, y: p.y + 0.02, z: p.z, w: 0.6 * s, h: 0.42 * s, flat: true, kind: "blob" };
      fxList.push(b);
    }
    const fxPlaced = [];
    for (const f of fxList) { const x = this.fx(fi++); x.r = this.pool.req(f.key, f.cw, f.ch, f.k || 1, f.draw); fxPlaced.push([x, f]); }
    this.pool.flush();
    for (const [a, p] of placed) {
      a.bind(); const m = a.mesh; m.visible = true;
      m.position.set(p.x, p.y, p.z);
      const yaw = p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
      m.rotation.set(0, yaw, p.roll || 0);
      const s = p.scale || 1; m.scale.set(mirror(p) * s, s, s);
    }
    for (let i = placed.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (const [x, f] of fxPlaced) {
      x.bind(f.kind || (f.soft ? "soft" : "cut")); const m = x.mesh; m.visible = true;
      m.position.set(f.x, f.y, f.z); m.scale.set(f.w, f.h, 1);
      if (f.flat) m.rotation.set(-Math.PI / 2, 0, f.rot || 0, "YXZ");
      else { const yaw = f.yaw ?? Math.atan2(cam.position.x - f.x, cam.position.z - f.z); m.rotation.set(0, yaw, f.rot || 0, "YXZ"); }
    }
    for (let i = fxPlaced.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    // ---- post ----
    const fwd3 = new THREE.Vector3(); cam.getWorldDirection(fwd3);
    const focus = Math.max(0.3, focusPt.clone().sub(cam.position).dot(fwd3));
    this.post.setGrade(shot.light || "day", shot.grade2, shot.gradeT || 0);
    this.post.render(this.scene, cam, { focus, cInf: shot.dof ? shot.dof.cInf || 0 : 0, flash: shot.flash || 0, flashCol: shot.flashCol, exposure: shot.exposure, ink: shot.ink });
  }
}
const mirror = (p) => (p.mirror ? -1 : 1);

export { THREE, LIGHTS, LOOK, NOINK };
