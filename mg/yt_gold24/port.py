# Erzeugt p2c_ports.js: Sets aus ys_toilet, ys_coin, ys_lufthansa (je in eigener IIFE, Gruppen versetzt)
import re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def lines(f, a, b): return open('../' + f + '/scene.html').read().split('\n')[a - 1:b]
def port(name, f, a, b, offs, exports, fix=lambda s: s):
    body = '\n'.join(lines(f, a, b))
    body = body.replace("E.lam('", "E.lam('" + name + "_")
    body = fix(body)
    head = (f"const {name} = (function () {{\n"
            f"  const OFFS = {offs};\n"
            f"  const grp = n => grp2('{name}_' + n, OFFS[n]);\n"
            f"  const col = (k, c) => E.lam('{name}_' + k, {{color: c}});\n")
    return head + body + f"\n  return {{{', '.join(exports)}}};\n}})();\n"
out = ['// ===================== portierte Sets (automatisch aus port.py) =====================',
       "function grp2(name, ox) { const g = new THREE.Group(); g.position.x = ox; E.root.add(g); SETS[name] = g; g.userData.x0 = ox; return g }"]
# Toilette: Toilette, Palastzimmer PAL (IX 300), Palast aussen EX, Autos, Werkstatt WS (WX -300)
out.append(port('TL', 'ys_toilet', 30, 160, "{PAL: -20000, EX: -21000, WS: -22000}",
  ['toilet', 'PAL', 'TOI', 'PLINTH', 'PIPE', 'HOLE', 'WIN', 'WSHARDS', 'EX', 'GATEL', 'GATER', 'CAR1', 'CAR2', 'CTOI', 'WS', 'CHUNKS', 'CASH']))
# Muenze: EX (aussen + Hochbahn + Schubkarre BAR), IN (Saal IX 300), PO (Labor PX -300)
out.append(port('CN', 'ys_coin', 29, 141, "{EX: -23000, IN: -24000, PO: -25000}",
  ['coin', 'EX', 'BAR', 'IN', 'CASE', 'GLASS', 'SHARDS', 'HCOIN', 'PO']))
# Fracht: AP (Halle aussen + Jet), van, IN (Tresor IX 400)
def fixap(s):
    s = re.sub(r"  // Schild\n  const sign = ctex.*?\n.*?\n  G\(new THREE.PlaneGeometry\(12, 2.25\).*?\n",
               "  // Schild (austauschbar)\n  SIGN = G(new THREE.PlaneGeometry(12, 2.25), new THREE.MeshBasicMaterial({map: signTex('CARGO', '#1f3a6e', '#fff', 1024, 192, 104), fog: false}), 0, 6.6, -9.93, AP);\n", s, flags=re.S)
    s = s.replace("const AP = grp('AP');", "const AP = grp('AP'); let SIGN, JET;").replace("const jet = new THREE.Group(); AP.add(jet);", "const jet = new THREE.Group(); AP.add(jet); JET = jet;")
    return s
out.append(port('CG', 'ys_lufthansa', 30, 130, "{AP: -26000, IN: -27000}",
  ['AP', 'SIGN', 'JET', 'van', 'VAN', 'IN', 'MONEY', 'JEWEL', 'VDOOR', 'vaultDoor'], fixap))
open('p2c_ports.js', 'w').write('\n'.join(out))
print('ok')
