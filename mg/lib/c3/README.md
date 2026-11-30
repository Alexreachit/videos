# c3 – Cartoon-3D-Engine (Look aus dem Skill "cartoon-audio-short")
Port von github.com/mromidev/claude-animated-shorts (MIT) ohne Remotion/postprocessing, als klassisches Skript für unsere Pipeline (produce.py, file://, Andrew-Stimme).
- Quellen: shade.js, cardshade.js, lights.js, paint.js, toon.js (TS->JS per node stripTypeScriptTypes), shaders.js (aus ink.ts/lensblur.ts/grade.ts), post.js + engine.js (eigen), three.cjs (r160).
- Nach JEDER Änderung: `python3 mg/lib/c3/bundle.py` -> c3.js (globale THREE + C3). Szene lädt `<script src="../lib/c3/c3.js">`.
- API: `E = new C3.Engine(stage,{w:1080,h:1920})`, `E.lam(key,{map|color})` (Zwei-Ton-Material), `E.box(...)`, `E.add(geo,mat,x,y,z)`,
  `E.render(t,{light:'day'|'golden'|'night', cam:{pos,look,fov,roll}, dof:{cInf,focus}, people:[{o,x,y,z,fo,side,mirror,scale,seed}], fx:[...], flash})`.
- Figuren: toon.js bodyFront/bodySide (Outfit {jacket,pants,boots,skin,hat,...}, FrontOpts {expr,mode,look,blink,lift,wave,tilt,phase}). STYLE.brows/nose = false (Alex' Regel).
- Texturen: paint.js (cobbleHD, grassHD, stoneHD, planksHD, beamHD, roofHD, facadeHD, cloudHD, waterNear/Far …) + rep(tex,x,y).
- Test: mg/c3_test/scene.html (~3 s/Bild in SwiftShader).
