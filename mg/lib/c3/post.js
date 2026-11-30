// Post chain for the c3 cartoon engine (no `postprocessing` dependency):
//   scene (MSAA, HalfFloat, depth texture) -> world ink lines -> lens blur pre + main -> Neutral tone map -> grade -> screen
// Shader bodies come from mromidev/claude-animated-shorts (MIT), see shaders.js.
import * as THREE from "three";
import { SH } from "./shaders.js";

export const NOINK = 3;

const EFFECT_HEAD = `
#include <packing>
uniform sampler2D inputBuffer;
uniform sampler2D depthBuffer;
uniform vec2 resolution;
uniform vec2 texelSize;
uniform float cameraNear;
uniform float cameraFar;
varying vec2 vUv;
float readDepth(vec2 uv) { return texture2D(depthBuffer, uv).x; }
float getViewZ(float d) { return perspectiveDepthToViewZ(d, cameraNear, cameraFar); }
`;

const NEUTRAL = `
vec3 neutralTM(vec3 color) {
  const float startCompression = 0.8 - 0.04;
  const float desaturation = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) return color;
  const float d = 1.0 - startCompression;
  float newPeak = 1.0 - d * d / (peak + d - startCompression);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desaturation * (peak - newPeak) + 1.0);
  return mix(color, newPeak * vec3(1.0), g);
}`;

// ---------------- grade presets (grade.ts GRADE_DAY2 / GRADE_GOLDEN2 + own night) ----------------
const E_CB = [0.0, -0.18733, 1.8556], E_CR = [1.5748, -0.46813, 0.0];
const tintRGB = (cb, cr) => new THREE.Vector3(cb * E_CB[0] + cr * E_CR[0], cb * E_CB[1] + cr * E_CR[1], cb * E_CB[2] + cr * E_CR[2]);
const KX = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
function monoTangents(ky) {
  const n = KX.length, h = [], d = [], m = new Array(n).fill(0);
  for (let k = 0; k < n - 1; k++) { h.push(KX[k + 1] - KX[k]); d.push((ky[k + 1] - ky[k]) / h[k]); }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let k = 1; k < n - 1; k++) {
    if (d[k - 1] * d[k] <= 0) { m[k] = 0; continue; }
    const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1];
    m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]);
  }
  return m;
}
export const GRADES = {
  day: { ky: [0, 0.1, 0.28, 0.6, 0.835, 0.945, 1], sat: [1.0, 1.05, 1.0], tintS: [0.01, 0.002], tintM: [0, 0], tintH: [0.006, 0], vig: [0.12, 0.45] },
  golden: { ky: [0, 0.09, 0.245, 0.54, 0.8, 0.93, 1], sat: [1.0, 1.12, 1.15], tintS: [0.02, 0.002], tintM: [0, 0], tintH: [-0.012, 0.006], vig: [0.2, 0.4] },
  night: { ky: [0, 0.1, 0.27, 0.56, 0.8, 0.93, 1], sat: [1.05, 1.15, 1.05], tintS: [0.035, -0.01], tintM: [0.02, -0.006], tintH: [0, 0], vig: [0.22, 0.38] },
};

const fsMat = (fragmentShader, uniforms, defines) => new THREE.ShaderMaterial({
  vertexShader: SH.FS_VERT, fragmentShader, uniforms, defines: defines || {}, depthTest: false, depthWrite: false,
});

export class Post {
  constructor(renderer, w, h, opts = {}) {
    this.r = renderer; this.w = w; this.h = h;
    const rt = (o) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, generateMipmaps: false, depthBuffer: false }, o));
    // MSAA scene buffer; a second non-MSAA pass writes the depth texture (MSAA depth resolve is unreliable on SwiftShader)
    this.sceneRT = rt({ depthBuffer: true, samples: opts.samples ?? 4 });
    this.depthRT = rt({ type: THREE.UnsignedByteType, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType),
      minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.normRT = rt({ depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.maskRT = rt({ type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.a = rt({ minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.b = rt({ minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const texel = new THREE.Vector2(1 / w, 1 / h), res = new THREE.Vector2(w, h);
    this.depthOnly = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
    this.normalMat = new THREE.ShaderMaterial({ vertexShader: SH.NORMAL_VERT, fragmentShader: SH.NORMAL_FRAG, side: THREE.DoubleSide,
      uniforms: { tCut: { value: null }, cut: { value: 0 }, cutUv: { value: new THREE.Matrix3() } } });
    this.normalMat.onBeforeRender = (_r, _s, _c, _g, object, group) => {
      const mat = object.material, gi = (group && group.materialIndex) || 0;
      const src = Array.isArray(mat) ? mat[gi] : mat, u = this.normalMat.uniforms;
      const map = src && src.alphaTest > 0 ? src.map : null;
      u.tCut.value = map; u.cut.value = map ? src.alphaTest : 0;
      if (map) { map.updateMatrix(); u.cutUv.value.copy(map.matrix); }
      this.normalMat.uniformsNeedUpdate = true;
    };
    const I = Object.assign({ widthNear: 5.1, widthFar: 3.3, distNear: 6, distFar: 90, creaseScale: 0.8, depthLo: 0.01, depthHi: 0.03,
      angleLo: 35, angleHi: 50, concaveGain: 0.7, farOpacity: 0.95, fadeNear: 150, fadeFar: 450, strength: 1 }, opts.ink || {});
    this.maskMat = fsMat(SH.MASK_FRAG, {
      tNormal: { value: this.normRT.texture }, tDepth: { value: this.normRT.depthTexture }, tMainDepth: { value: this.depthRT.depthTexture },
      texel: { value: texel }, cNear: { value: 0.2 }, cFar: { value: 1500 }, p00: { value: 1 }, p11: { value: 1 },
      wNear: { value: I.widthNear }, wFar: { value: I.widthFar }, dNear: { value: I.distNear }, dFar: { value: I.distFar },
      creaseScale: { value: I.creaseScale }, depthLo: { value: I.depthLo }, depthHi: { value: I.depthHi },
      cosLo: { value: Math.cos(I.angleLo * Math.PI / 180) }, cosHi: { value: Math.cos(I.angleHi * Math.PI / 180) },
      concaveGain: { value: I.concaveGain }, farOpacity: { value: I.farOpacity }, fadeNear: { value: I.fadeNear }, fadeFar: { value: I.fadeFar },
      strength: { value: I.strength }, useMain: { value: 1 }, pxScale: { value: h / 1920 }, fogRange: { value: new THREE.Vector2() }, fogStart: { value: 60 },
    });
    this.compMat = fsMat(SH.COMP_FRAG, {
      inputBuffer: { value: this.sceneRT.texture }, tMask: { value: this.maskRT.texture }, tNormal: { value: this.normRT.texture },
      texel: { value: texel }, inkColor: { value: new THREE.Color("#030303") }, debug: { value: 0 }, fogColor: { value: new THREE.Color() }, fogInk: { value: 0.3 },
    });
    const lensU = () => ({ inputBuffer: { value: null }, depthBuffer: { value: this.depthRT.depthTexture }, resolution: { value: res }, texelSize: { value: texel },
      cameraNear: { value: 0.2 }, cameraFar: { value: 1500 }, focus: { value: 10 }, cInf: { value: 0 }, nearScale: { value: 1.2 }, maxCoC: { value: 24 } });
    const lensFrag = EFFECT_HEAD + SH.LENS + `
void main() { vec4 o; mainImage(texture2D(inputBuffer, vUv), vUv, readDepth(vUv), o); gl_FragColor = o; }`;
    this.lensPre = fsMat(lensFrag, lensU(), { TAPS: 16, SPREAD: "0.2870", NEAR_TAPS: 0, ROT: "0.6100" });
    this.lensMain = fsMat(lensFrag, lensU(), { TAPS: 64, SPREAD: "0.9580", NEAR_TAPS: 32, ROT: "0.0000" });
    const finalFrag = EFFECT_HEAD + NEUTRAL + SH.GRADE + `
uniform float exposure; uniform vec3 flashCol; uniform float flash;
void main() {
  vec4 c = texture2D(inputBuffer, vUv);
  vec3 tm = clamp(neutralTM(c.rgb * exposure), 0.0, 1.0);
  vec4 o; mainImage(vec4(tm, 1.0), vUv, o);
  vec3 s = mix(o.rgb * 12.92, 1.055 * pow(max(o.rgb, 0.0), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), o.rgb));
  gl_FragColor = vec4(mix(s, flashCol, flash), 1.0);
}`;
    this.finalMat = fsMat(finalFrag, {
      inputBuffer: { value: null }, depthBuffer: { value: null }, resolution: { value: res }, texelSize: { value: texel }, cameraNear: { value: 0.2 }, cameraFar: { value: 1500 },
      gradeKy: { value: GRADES.day.ky.slice() }, gradeKm: { value: monoTangents(GRADES.day.ky) }, gradeSat: { value: new THREE.Vector3() },
      gradeTintS: { value: new THREE.Vector3() }, gradeTintM: { value: new THREE.Vector3() }, gradeTintH: { value: new THREE.Vector3() },
      gradeVig: { value: new THREE.Vector2() }, gradeAmount: { value: 1 }, exposure: { value: 1 }, flashCol: { value: new THREE.Color(1, 1, 1) }, flash: { value: 0 },
    });
    this.setGrade("day");
    this.fsScene = new THREE.Scene(); this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.maskMat); this.quad.frustumCulled = false; this.fsScene.add(this.quad);
    this.clearCol = new THREE.Color();
  }
  setGrade(name, q, t = 0) {
    const p = GRADES[name] || GRADES.day, Q = q ? GRADES[q] : null, L = (a, b) => a + (b - a) * t;
    const r = Q ? { ky: p.ky.map((v, i) => L(v, Q.ky[i])), sat: p.sat.map((v, i) => L(v, Q.sat[i])), tintS: p.tintS.map((v, i) => L(v, Q.tintS[i])),
      tintM: p.tintM.map((v, i) => L(v, Q.tintM[i])), tintH: p.tintH.map((v, i) => L(v, Q.tintH[i])), vig: p.vig.map((v, i) => L(v, Q.vig[i])) } : p;
    const u = this.finalMat.uniforms;
    u.gradeKy.value = r.ky.slice(); u.gradeKm.value = monoTangents(r.ky); u.gradeSat.value.set(...r.sat);
    u.gradeTintS.value = tintRGB(...r.tintS); u.gradeTintM.value = tintRGB(...r.tintM); u.gradeTintH.value = tintRGB(...r.tintH); u.gradeVig.value.set(...r.vig);
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.fsScene, this.fsCam); }
  /** o: { focus (m along view axis), cInf (px blur at infinity, 0 = sharp), flash 0..1, flashCol, exposure, ink: bool } */
  render(scene, cam, o = {}) {
    const r = this.r;
    r.autoClear = true;
    cam.layers.enable(NOINK);
    // 1) colour
    r.setRenderTarget(this.sceneRT); r.clear(); r.render(scene, cam);
    // 2) depth of everything (cards included), no MSAA
    const ov = scene.overrideMaterial, bg = scene.background, sa = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    scene.overrideMaterial = null;
    const hidden = [];
    scene.traverse((m) => { if (m.isMesh && m.material && (m.material.depthWrite === false || m.material.transparent)) { if (m.visible) { hidden.push(m); m.visible = false; } } });
    r.setRenderTarget(this.depthRT); r.clear(); r.render(scene, cam);
    for (const m of hidden) m.visible = true;
    // 3) world-only normals
    let src = this.sceneRT;
    if (o.ink !== false) {
      r.getClearColor(this.clearCol); const ca = r.getClearAlpha();
      cam.layers.disable(NOINK);
      scene.overrideMaterial = this.normalMat; scene.background = null;
      r.setClearColor(0x000000, 0); r.setRenderTarget(this.normRT); r.clear(); r.render(scene, cam);
      cam.layers.enable(NOINK); scene.overrideMaterial = ov; scene.background = bg; r.setClearColor(this.clearCol, ca);
      const u = this.maskMat.uniforms, e = cam.projectionMatrix.elements;
      u.cNear.value = cam.near; u.cFar.value = cam.far; u.p00.value = e[0]; u.p11.value = e[5];
      if (scene.fog && scene.fog.isFog) { u.fogRange.value.set(scene.fog.near, scene.fog.far); this.compMat.uniforms.fogColor.value.copy(scene.fog.color); }
      else u.fogRange.value.set(0, 0);
      this.pass(this.maskMat, this.maskRT);
      this.pass(this.compMat, this.a); src = this.a;
    }
    r.shadowMap.autoUpdate = sa;
    // 4) lens blur
    const cInf = o.cInf || 0;
    if (cInf > 0.25) {
      for (const m of [this.lensPre, this.lensMain]) {
        const u = m.uniforms; u.focus.value = Math.max(0.3, o.focus || 10); u.cInf.value = cInf; u.cameraNear.value = cam.near; u.cameraFar.value = cam.far;
      }
      const t1 = src === this.a ? this.b : this.a;
      this.lensPre.uniforms.inputBuffer.value = src.texture; this.pass(this.lensPre, t1);
      const t2 = t1 === this.a ? this.b : this.a;
      this.lensMain.uniforms.inputBuffer.value = t1.texture; this.pass(this.lensMain, t2);
      src = t2;
    }
    // 5) tone map + grade + flash -> canvas
    const fu = this.finalMat.uniforms;
    fu.inputBuffer.value = src.texture; fu.exposure.value = o.exposure ?? 1; fu.flash.value = o.flash || 0;
    if (o.flashCol) fu.flashCol.value.set(o.flashCol);
    this.pass(this.finalMat, null);
  }
}
