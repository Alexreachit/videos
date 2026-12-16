# Tag 18 (aus erd19/Tag 17). Gemeinsame Rechnungen fuer Blender-Szene (scene.py) und HTML-Overlay (anchors.py): Timeline, Kamera, Arbeiter-Posen.
# Reines Python (kein bpy/mathutils), damit es lokal und in Blender gleich rechnet.
import json, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
W, H = 1080, 1920
LENS, SENSOR = 30.0, 36.0            # Sensor vertikal angepasst
_D = json.load(open(os.path.join(HERE, "voice", "durs.json")))
LEAD, GAP, TAIL = .05, .12, 1.4
ST = []; t = LEAD
for d in _D: ST.append((t, t + d)); t += d + GAP
DUR = ST[-1][1] + TAIL
NF = int(math.ceil(DUR * FPS))
_WORDS = json.load(open(os.path.join(HERE, "voice", "words.json")))
def wt(i, word):
    for w in _WORDS[i]:
        if w[0].lower().startswith(word.lower()): return ST[i][0] + w[1]
    return ST[i][0]
# Schnittpunkte (Tag 14): 0 Hook: Riesenbombe ueber dem Loch, 1 Regeln (Luftbild), 2 Zahl, 3 kaboom_kai + Mamuel/Elias/m., 4 Rechnung, 5 Elias am Zuendknopf, 6 Bombe runter + Countdown + Knall, 7 Abstieg, 8 Erde, 9 Kommentar
DEPTH0 = 1440938.3                      # Tiefe vor Tag 19
DEPTH = 1448126.3                       # Tiefe nach Tag 19 (Probegraben mit Diamant-Schaufeln: 1.198 x 10 Stiche x 0,6 m = 7.188 m)
KOLA, CRUST = 12262., 40000.
T_DESC0 = wt(6, "eins") + .25 + 2.2     # Schnitt in den Schacht (Tag 14: Riesenexplosion 2,2 s stehen lassen)
T_DESC1 = T_DESC0 + 1.95               # unten angekommen
T_VEIN = T_DESC1
T_UP = ST[8][0] - .05                   # unten bleiben bis zum All (keine Lena-Szene)
T_BLAKE = T_UP                          # (Szene: ab hier wieder Oberflaeche)
T_SPACE = ST[8][0] - .05
T_ZOOM_END = T_SPACE + 1.9
T_BACK = ST[9][0] - .05
T_FOLLOW = 999.
T_RISE = T_DESC0
T_SCOOP = 0.0
PIT_R = 2.6
# Bohrer (Wunsch der Community, Tag 8): Turm auf zwei Traegern ueber dem Loch, Gestaenge bis zum Boden
DRILL = (1.6 * math.cos(math.radians(75)), 1.6 * math.sin(math.radians(75)))
T_RMIN = -1.                           # rmin ist seit Tag 9 Bohrmeister (goldener Helm)
T_BIG = -1.                             # Baldis Riesenbohrer steht seit Tag 10 (immer gross)
T_TURBO = -10.                          # laeuft dauerhaft mit voller Drehzahl
# Tag 12: Gabriel (Top-Kommentar Tag 11 "Wo bin ich") – Kamera sucht ihn in der Menge, goldener Helm als Preis
GAB = 18                                # innerer Ring, rechts vom Loch (schaut zum Loch = zur Kamera)
GAB_HEAD = lambda: [POS[GAB][0], POS[GAB][1], 1.72 * POS[GAB][3]]
T_HIER = -10.; T_KLAR = T_HIER
T_GOLD = -1.                            # Gabriel traegt seit Tag 12 den goldenen Helm
# Tag 15: neuester Follower Alex Harvart + Daniel, D.ftb, Jan (ELIAS_* = Jans Platz) – vorderste Reihe am rechten Gassenrand; Elias steht davor in der Gasse am Zuendkasten
NEWEST = 105; TRIO = [145, -1, 241]   # Tag 18: Huss Huss = NEWEST; TRIO nur noch Kamera-Ziel (Louis = -1 am Kasten)
ELIAS_ROOT = [3.3, -6.4, 0.]; ELIAS_YAW = math.atan2(6.4, -3.3)          # schaut zum Loch
ELIAS_FWD = [math.cos(ELIAS_YAW), math.sin(ELIAS_YAW), 0.]
BOX_XY = [ELIAS_ROOT[0] + ELIAS_FWD[0] * .58, ELIAS_ROOT[1] + ELIAS_FWD[1] * .58]   # Zuendkasten vor Elias
T_UND = wt(3, "Und")
def head_of(i): return [ELIAS_ROOT[0], ELIAS_ROOT[1], 1.72] if i < 0 else [POS[i][0], POS[i][1], 1.72 * POS[i][3]]
# Laster: Joel (mit Anhaenger) + Konsti (zweiter Laster, faehrt voraus)
T_TRUCK_IN = ST[5][0] - .05
T_TRUCK_STOP = T_TRUCK_IN
T_LOAD = -10.
T_GO = 1e9                              # Tag 17: Laster bleiben stehen
T_DOPPELT = wt(6 - 1, "doppelt")
TRUCK_X, Y_START, Y_STOP = .3, -12.6, -12.6   # Anhaenger-Ende bei y = -4.6 (vor Chef/Lena)
KONSTI_DX = 20.5                        # Tag 17: Konsti mit 2 Anhaengern steht weiter vorn (lokal +X = Fahrtrichtung)
# Riesenbombe (haengt von Anfang an ueber dem Loch, wird bei "Achtung" abgelassen)
T_DYN0 = ST[6][0] - .05
T_DROP = wt(6, "Drei") - .1             # Bombe ist unten im Loch
T_PRESS = wt(6, "eins") - .02           # Elias haut auf den Knopf
T_BOOM = wt(6, "eins") + .25
DYN_XY = (.5, -.9); BOMB_Z = 3.9       # Tag 15: Auto (2,9 m lang) muss ins Loch passen
T_ARRIVE = 4.6                          # Tag 17: beide Laster setzen im Hook rueckwaerts bis ans Loch
def truck_y(t):
    if t < T_ARRIVE: return Y_STOP - 22. * (1 - t / T_ARRIVE) ** 2
    if t < T_GO: return Y_STOP
    d = t - T_GO; return Y_STOP - 1.3 * d * d
def truck_vis(t): return not (ST[3][0] <= t < ST[4][0] or ST[5][0] - .05 <= t < ST[6][0] - .05 or t >= T_BACK)   # + Schluss: Kamera fuhr sonst durch den Boeller-Anhaenger   # genau die Kamera-Schnitte   # Tag 17: Laster im Bild, ausser in der Nahaufnahme der Neuen (Anhaenger staende vor der Kamera)
def load(t): return 0.                      # Tag 17: keine Erde, Ladung = Riesen-Boeller
JOEL_ANCH = lambda t: [TRUCK_X + .5, truck_y(t) - 2.05, 3.35]
RMIN_ROOT = [DRILL[0] - 1.25, DRILL[1] - .42, .33]; RMIN_YAW = -.6   # steht auf dem vorderen Traeger am Steuerpult
# ---------------------------------------------------------------- kleine Vektor-Helfer
def add(a, b): return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
def sub(a, b): return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
def mul(a, s): return [a[0] * s, a[1] * s, a[2] * s]
def dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def norm(a): l = math.sqrt(dot(a, a)) or 1; return mul(a, 1 / l)
def lerp(a, b, u): return a + (b - a) * u
def vlerp(a, b, u): return [lerp(a[i], b[i], u) for i in range(3)]
def cl(x, a=0., b=1.): return max(a, min(b, x))
def ease(u): u = cl(u); return u * u * (3 - 2 * u)
def rot_y(v, a): c, s = math.cos(a), math.sin(a); return [c * v[0] + s * v[2], v[1], -s * v[0] + c * v[2]]
def rot_z(v, a): c, s = math.cos(a), math.sin(a); return [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]]

# ---------------------------------------------------------------- Erde (im All, weit weg vom Boden)
G = [0., 0., -4000.]; R = 10.
PIN = add(G, [0, 0, R])                # Grabstelle (Deutschland nach oben gedreht)
CUT_DIR = norm([1, -1, 1])             # ausgeschnittenes Achtel (x>0, y<0, z>0)
def face_pt(r, ang=math.radians(48)):  # Punkt auf der Schnittflaeche y=0 (x>0, z>0), Radius r
    return add(G, [r * math.cos(ang), 0, r * math.sin(ang)])
R_CRUST, R_MANTLE, R_OUTER, R_INNER = R, R * (1 - 2900 / 6370), R * (1 - 5100 / 6370), 0
CRUST_VIS = .22                        # Kruste zur Sichtbarkeit dicker (echt: 40 km = 0,06)
ANCH_EARTH = {"crust": face_pt(R - CRUST_VIS / 2, math.radians(70)), "mantle": face_pt((R_MANTLE + R - CRUST_VIS) / 2, math.radians(62)),
              "outer": face_pt((R_OUTER + R_MANTLE) / 2, math.radians(52)), "inner": face_pt(R_OUTER * .45, math.radians(40)), "pin": PIN, "center": G}

# ---------------------------------------------------------------- Arbeiter (schaut in +X, Loch bei 0,0)
CHEF_ROOT = [.55, -3.75, 0.]; CHEF_YAW = math.pi / 2
GHOST_ROOT = [-.95, -3.85, 0.]; GHOST_YAW = math.pi / 2
BLAKE_ROOT = GHOST_ROOT; BLAKE_YAW = GHOST_YAW
LENA_ROOT = [2.05, -3.7, 0.]; LENA_YAW = math.pi / 2
# Menge: 664 Instanzen (+ Chef + Blake = 666), deterministisch, damit Overlay-Anker passen
import random as _r
_rnd = _r.Random(23); POS = []
for r_, sp_ in [(3.75 + .9 * k, .88 + .01 * k) for k in range(19)]:
    n_ = int(2 * math.pi * r_ / sp_)
    for j in range(n_):
        a_ = (j + .5 * (k_ := 0)) / n_ * 2 * math.pi + _rnd.uniform(-.05, .05); rr_ = r_ + _rnd.uniform(-.15, .15)
        x_, y_ = math.cos(a_) * rr_, math.sin(a_) * rr_; yaw_ = math.atan2(-y_, -x_) + _rnd.uniform(-.12, .12); sc_ = _rnd.uniform(.93, 1.06)
        if y_ < -2.4 and abs(x_ - .5) < 3.1: continue
        if y_ < 0 and abs(x_ - .3) < 3.6 and rr_ > 6: continue
        POS.append((x_, y_, yaw_, sc_))
POS_ALL = list(POS); POS = POS[:1191]                      # Tag 18: + 7 Sonderfiguren = 1.198 Arbeiter
KARL = 12                             # Emilio (Top-Kommentar Tag 7): innerer Ring, links vom Loch

HIP = .95
def dig_pose(t, ph=0.0, active=True):
    """bend (Vorbeugen, rad), twist (Drehung zum Haufen), sa (Schaufelwinkel relativ zum Oberkoerper), scoop (0..1 Erde auf Schaufel)"""
    if not active: return dict(bend=.12, twist=0., sa=-.35, scoop=0., p=0.)
    p = ((t + ph) / 1.15) % 1.0
    K = [(0.0, .30, 0.00, -1.05), (.32, .78, 0.00, -1.15), (.55, .45, 0.25, -1.75), (.78, .38, 0.85, -1.95), (1.0, .30, 0.00, -1.05)]
    for k in range(len(K) - 1):
        a, b = K[k], K[k + 1]
        if a[0] <= p <= b[0]:
            u = ease((p - a[0]) / (b[0] - a[0])); break
    bend, twist, sa = lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)
    scoop = 1.0 if .36 < p < .74 else 0.0
    return dict(bend=bend, twist=twist, sa=sa, scoop=scoop, p=p)
SHOULDER_L, SHOULDER_R = [.0, .21, .55], [.0, -.21, .55]
GRIP_O = [.30, -.02, .30]             # obere Hand (Schaufel-Ursprung) im Oberkoerper-Raum
HANDLE = 1.15
def spine_to_world(root, yaw, pose, v):
    """Punkt im Oberkoerper-Raum -> Welt"""
    w = rot_y(v, pose["bend"]); w = rot_z(w, pose["twist"]); w = [w[0], w[1], w[2] + HIP]; w = rot_z(w, yaw); return add(root, w)
def shovel_dir(pose): return rot_y([0, 0, -1], pose["sa"])            # Stiel-Richtung im Oberkoerper-Raum
def grips(pose):
    d = shovel_dir(pose); return GRIP_O, add(GRIP_O, mul(d, .48)), add(GRIP_O, mul(d, HANDLE))   # obere Hand, untere Hand, Blatt
def elbow(s, h, hint, l1=.31, l2=.31):
    d = sub(h, s); L = math.sqrt(dot(d, d)); L2 = min(L, l1 + l2 - .005); u = norm(d)
    a = (l1 * l1 - l2 * l2 + L2 * L2) / (2 * L2); hh = math.sqrt(max(0., l1 * l1 - a * a))
    n = norm(sub(hint, mul(u, dot(hint, u)))); return add(add(s, mul(u, a)), mul(n, hh))
def head_world(root, yaw, pose): return spine_to_world(root, yaw, pose, [.04, 0, .80])

# ---------------------------------------------------------------- Kamera
def _dep(t):
    """Kameratiefe im Schacht: von 81,6 km bis zum neuen Boden"""
    if t <= T_DESC0: return DEPTH0 - 6.
    u = ease(cl((t - T_DESC0) / (T_DESC1 - T_DESC0)))
    return lerp(DEPTH0 - 6., DEPTH + 2.9, u)
def cam_z(t): return 4.5 - _dep(t)
def depth_at(t):
    if t < T_DESC0: return DEPTH0
    if t < T_UP: return min(max(_dep(t), DEPTH0), DEPTH)
    return DEPTH
ZB = 4.5 - DEPTH - 2.9                                          # = -DEPTH + 1.6
def cam_at(t):
    sm = lambda a, b: ease((t - a) / (b - a))
    if t < ST[1][0]:                     # HOOK Tag 17: Laster setzen zurueck (Joel, dann Konsti mit 2 Anhaengern voller Riesen-Boeller)
        y = truck_y(t); tJ = wt(0, "Joel") - .3; tK = wt(0, "Konsti") - .35
        if t < tJ:                       # tief neben der Gasse, Laster kommen rueckwaerts heran, Boeller-Ladung im Blick
            u = ease(cl(t / tJ)); p = [lerp(3.3, 2.9, u), lerp(-8.2, -7.2, u), lerp(1.5, 2.6, u)]
            return p, [TRUCK_X, y - lerp(3.5, 5.5, u), lerp(1.6, 1.8, u)]
        if t < tK:                       # Joels Fahrerhaus
            u = ease(cl((t - tJ) / (tK - tJ))); p = [lerp(3.1, 3.3, u), lerp(-10.8, -12.2, u), lerp(2.7, 2.9, u)]
            return p, [TRUCK_X, Y_STOP - 1.8 - .6 * u, 2.0]
        u = ease(cl((t - tK) / (ST[1][0] - tK)))   # an Konstis zwei Anhaengern entlang
        p = [lerp(3.4, 3.2, u), lerp(-17.5, -27.5, u), lerp(3.4, 4.2, u)]
        return p, [TRUCK_X, lerp(-21.5, -31.5, u), 1.4]
    if t < ST[3][0]:                     # Luftbild: alle Arbeiter oben am Loch (Regeln + Zahl), Bombe haengt in der Mitte
        u = (t - ST[1][0]) / (ST[3][0] - ST[1][0]); u = cl(u) * .35 + ease(u) * .65; h = lerp(30., 13., u); a = lerp(-1.0, .15, u)
        return [math.sin(a) * lerp(21, 15, u), -math.cos(a) * lerp(21, 15, u), h], [0, 0, 0]
    if t < ST[4][0]:                     # rival noob vorne am Gassenrand, dann Schwenk zu barsan/Alan/Trey
        Hn = head_of(NEWEST); u = sm(T_UND - .25, T_UND + .55)
        p = vlerp(vlerp([-1.7, -4.5, 2.2], [-1.5, -4.7, 2.15], sm(ST[3][0], T_UND)), [-1.9, -6.9, 2.4], u)
        tg = vlerp([Hn[0], Hn[1], Hn[2] - .35], [4.2, -7.0, 1.25], u)
        return p, tg
    if t < ST[5][0] - .05:               # langsam um die Menge
        u = sm(ST[4][0], ST[5][0] - .05); a = lerp(-.4, .45, u)
        return [math.sin(a) * 19., -math.cos(a) * 19., lerp(7.5, 9.0, u)], [0, 0, 0]
    if t < ST[6][0] - .05:               # Elias am Zuendkasten (von der Lochseite, leicht von oben)
        u = sm(ST[5][0] - .05, ST[6][0] - .05); E = ELIAS_ROOT
        return vlerp([E[0] - 2.0, E[1] + 1.7, 2.05], [E[0] - 1.7, E[1] + 1.35, 1.9], u), [E[0] + .1, E[1] - .1, lerp(.95, .85, u)]
    if t < T_DESC0:                      # Dynamit: erhoeht aufs Loch, nach der Explosion Wackeln + zurueck
        u = sm(T_DYN0, T_BOOM); b = max(0., t - T_BOOM); k = math.exp(-b * 1.8) * (1. if b > 0 else 0.)
        p = vlerp([5.9, -8.4, 5.4], [5.2, -7.6, 4.6], u); p = add(p, mul(norm(sub(p, [0, 0, 1])), min(b, 1.1) * 8.5))
        sh = [.3 * k * math.sin(b * 61), .3 * k * math.sin(b * 47 + 1), .22 * k * math.sin(b * 53 + 2)]
        tz = lerp(lerp(1.6, .9, ease(cl((t - T_DYN0) / max(.1, T_DROP - T_DYN0)))), 3.2, ease(min(b / 1.1, 1.)))   # Tag 19: Blick auf die Menge (kein Buendel), nach dem Tausch hoch zum Glitzer
        return add(p, sh), add([DYN_XY[0] * .6, DYN_XY[1] * .6, tz], sh)
    if t < T_DESC0:
        return [math.sin(a) * 19., -math.cos(a) * 19., lerp(7.5, 9.0, u)], [0, 0, 0]
    if t < T_DESC1:
        z = cam_z(t); return [.2, -.4, z], [0, 0, z - 40]
    if t < T_UP:                         # unten: zu den Arbeitern drehen
        u = sm(T_DESC1 + .02, T_DESC1 + .85); z = ZB
        p = vlerp([.2, -.4, z], [0., -1.9, z + .3], u); tg = vlerp([0, 0, z - 40], [0., 2.5, z - .4], u)
        return add(p, [0, max(0., t - T_DESC1 - .85) * .06, 0]), tg
    if t < T_SPACE:                      # Lena mit pinkem Helm
        u = sm(T_UP, T_SPACE); return vlerp([2.55, -.45, 1.75], [2.45, -.7, 1.7], u), vlerp([2.05, -3.0, 1.05], [2.05, -3.05, 1.05], u)
    if t < T_BACK:
        u = ease((t - T_SPACE) / (T_ZOOM_END - T_SPACE)); u = 1 - (1 - u) ** 1.6
        dist = math.exp(lerp(math.log(.9), math.log(35.5), u))
        tgt = vlerp(PIN, G, ease(u))
        d0, d1 = norm([-.3, .5, 1.0]), norm([18, -26, 16])
        dirn = norm(vlerp(d0, d1, ease(u)))
        drift = max(0., t - T_ZOOM_END) * .12
        return add(tgt, mul(dirn, dist - drift)), tgt
    u = sm(T_BACK, DUR)
    return vlerp([1.4, -8.0, 2.4], [1.0, -7.2, 2.3], u), vlerp([.3, -3.1, .6], [.3, -3.1, .6], u)

def project(cam, tgt, X):
    f = norm(sub(tgt, cam)); r = norm(cross(f, [0, 0, 1])); up = cross(r, f)
    d = sub(X, cam); zc = dot(d, f)
    if zc < .01: return None
    k = LENS / SENSOR * H
    return [W / 2 + dot(d, r) / zc * k, H / 2 - dot(d, up) / zc * k]

def rig_z(t): return 0.                  # Turm steht seit Tag 8
def big(t):                              # Riesenbohrer-Faktor (Gestaenge/Bohrkopf), mit Ueberschwingen
    u = cl((t - T_BIG) / .55); return 1. + 1.2 * (1 - math.cos(u * math.pi * 1.5) * math.exp(-3.5 * u)) if t > T_BIG else 1.
def rig_vis(t): return not (T_SPACE <= t < T_BACK)
W0, W1, RAMP = 2.2, 3.6, .8             # Umdrehungen/s vor/nach dem Anwerfen
def spin(t):
    r = W0 * t
    if t > T_TURBO: d = t - T_TURBO; r += (W1 - W0) * (d * d / (2 * RAMP) if d < RAMP else RAMP / 2 + d - RAMP)
    return 2 * math.pi * r
