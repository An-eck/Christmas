"""Dog Experts room. Run: python3 room.py OUT_DIR [scale] [samples] [layer,layer…|all] [on|off|both] [--save]
The game's 2.5D room is a true perspective: horizon at y=46, back wall at depth D (scale k=1), floor y = 46 + 82k."""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1]); SCALE = float(sys.argv[2]) if len(sys.argv) > 2 else 5; SAMP = int(sys.argv[3]) if len(sys.argv) > 3 else 48
ONLY = sys.argv[4] if len(sys.argv) > 4 else 'all'; LAMP = sys.argv[5] if len(sys.argv) > 5 else 'both'
os.makedirs(OUT, exist_ok=True)
reset(); import lib; COL = lib.COL
D, HZ, EY, W_, H_ = 330., 46., 82., 384, 216
data = json.load(open(HERE+'/game-data.json')); rng = random.Random(5)
Yk = lambda k: D*(1/k-1)                       # world depth (px) at perspective scale k
kf = lambda py, z=0: (py-HZ)/(EY-z)            # scale of a floor point (or of the plane z)
def fl(px, py, z=0):                           # screen point on the plane z → world px coords
    k = kf(py, z); return ((px-192)/k, Yk(k), z)
yf = lambda x: 128+(72-x)/72*88 if x < 72 else 128+(x-312)/72*88 if x > 312 else 128
kw = lambda x: kf(yf(x))                       # scale at a side-wall column
def wall(x, v, off=0):                         # point on a side wall: screen column x, height fraction v (0 top … 1 floor), off = out of the wall
    k = kw(x); s = 1 if x < 192 else -1; return ((x-192)/k+s*off, Yk(k), 104*(1-v))
WORLD = Matrix.Scale(U, 4)
def at(px, py, layer, state=None, z=0):        # group standing on the floor at a screen point, scaled so local units = screen pixels there
    k = kf(py, z); x, y, _ = fl(px, py, z); return G(WORLD @ Matrix.Translation((x, y, z)) @ Matrix.Scale(1/k, 4), layer, state)
def wg(layer, state=None): return G(WORLD.copy(), layer, state)

# ───────── shell
g = wg('bg'); B = 104
xl0, xr0 = -120, 120; pn = wall(0, 1); XN = -pn[0]+0; YN = pn[1]
def ext(t): return (120+(XN-120)*t, YN*t)      # side wall line, t=0 back … 1 screen edge
XE, YE = ext(1.25)
WP = mat('#463a76', .85, kind='noise', scale=.9, c2='#40356e', bump=.12); WP2 = mat('#6a5b9e', .6)
WAIN = mat('#5b3a4e', .5, kind='woodz', scale=9, c2='#482c3d', bump=.25); TRIM = mat('#83586f', .42, kind='woodx', scale=8, c2='#6d4659', bump=.2)
# back wall with a hole for the window (glass 86..146 × 40..92)
wx0, wx1, wz0, wz1 = 86-192, 146-192, 36, 88
def quadwall(x0, x1, z0, z1, m): g.add([(x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1)], [(0, 1, 2, 3)], m, False)
quadwall(-120, wx0, 0, B, WP); quadwall(wx1, 120, 0, B, WP); quadwall(wx0, wx1, 0, wz0, WP); quadwall(wx0, wx1, wz1, B, WP)
# little embossed diamonds and paws on the wallpaper
def paw(gr, x, z, s, m, y=-.25):
    gr.se(x, y, z, 1.5*s, .3, 1.2*s, m, nu=14, nv=8)
    for dx, dz in ((-1.7, 1.6), (-.6, 2.4), (.6, 2.4), (1.7, 1.6)): gr.se(x+dx*s, y, z+dz*s, .55*s, .25, .75*s, m, nu=10, nv=6)
for j, z in enumerate(range(42, 102, 10)):
    for i in range(-11, 12):
        x = i*10.4+(j % 2)*5.2
        if wx0-8 < x < wx1+8 or abs(x) > 117: continue
        paw(g, x, z, .72, WP2)
# side walls (left one with the doorway)
def swall(side):
    s = -1 if side == 'l' else 1
    def P(px, v): x, y, z = wall(px, v); return (x, y, z)
    def Q(a, b, v0, v1, m):
        g.add([P(a, v1), P(b, v1), P(b, v0), P(a, v0)], [(0, 1, 2, 3)], m, False)
    far = (-120 if s < 0 else 120)
    e = -30 if s < 0 else 414
    if s < 0:
        dx0, dx1, dv = 16, 46, .36
        Q(e, dx0, 0, 1, WP); Q(dx1, 72, 0, 1, WP); Q(dx0, dx1, 0, dv, WP)
    else: Q(312, e, 0, 1, WP)
    # wainscot boards + chair rail
    cols = [72-i*4 for i in range(0, 26)] if s < 0 else [312+i*4 for i in range(0, 26)]
    for a, b in zip(cols, cols[1:]):
        if s < 0 and not (max(a, b) <= 14 or min(a, b) >= 48): continue
        p0, p1 = wall(a, 1), wall(b, 1); n = 1 if s < 0 else -1
        V = []
        for (px, py, _), io in ((p0, .12), (p1, -.12)):
            for o in (0, 1.2):
                for z in (0, 30): V.append((px+n*o, py, z))
        g.add(V, [(0, 1, 5, 4), (2, 6, 7, 3), (1, 3, 7, 5), (0, 2, 3, 1), (4, 5, 7, 6)], WAIN, bevel=.35)
    rails = [(-30, 13), (49, 72)] if s < 0 else [(312, 414)]
    for a, b in rails:
        for z, r in ((31, 1.1), (2.4, 2.2)):
            pa, pb = wall(a, 1), wall(b, 1); n = 1 if s < 0 else -1
            g.tube([(pa[0]+n*1.2, pa[1], z), (pb[0]+n*1.2, pb[1], z)], r, TRIM, spline='poly')
    for j, v in enumerate([.06, .16, .26, .36, .46, .56]):
        for i in range(9):
            px = (70-i*8-(j % 2)*4) if s < 0 else (315+i*8+(j % 2)*4)
            if s < 0 and 12 < px < 50 and v > .3: continue
            x, y, z = wall(px, v); gg = g.sub(x, y, z, rz=math.radians(80 if s < 0 else -80)); paw(gg, 0, 0, .72, WP2)
swall('l'); swall('r')
for x in range(-120, 120, 10): g.box(x+.15, x+9.85, -1.3, 0, 0, 30, WAIN, .5)
g.box(-120, 120, -2.6, 0, 30, 32.2, TRIM, .6); g.box(-120, 120, -2.2, 0, 0, 4.6, TRIM, .6)
g.box(-120, 120, -2.4, 0, B-3.6, B, mat('#4a3a63', .5), .6)                     # cornice
# floor: long boards running towards us
for i in range(-15, 15):
    x = i*8.6; off = rng.random()*60; y = 6
    while y > YE*1.05-60:
        ln = 60+rng.random()*30; y1 = y-(off if y == 6 else ln); k = rng.uniform(-.16, .1)
        g.box(x+.12, x+8.48, y1+.12, y, -2, rng.uniform(-.06, .02), mat(shade('#7c5342', round(k, 1)), .38, kind='wood', scale=11, c2=shade('#5d3b2f', round(k, 1)), bump=.18, coat=.15), .25); y = y1
# ceiling + beams
CE = mat('#251d40', .9); g.add([(-130, 1, B), (130, 1, B), (130, YE, B), (-130, YE, B)], [(3, 2, 1, 0)], CE, False)
BM = mat('#4b3040', .55, kind='wood', scale=8, c2='#38222f', bump=.3)
for x in (-96, -48, 0, 48, 96): g.box(x-3.4, x+3.4, YE, 0, B-5, B+1, BM, .7)
# window: frame, mullions, sill
FR = mat('#50301f', .42, kind='woodz', scale=9, c2='#3b2115', bump=.2)
for a, b, c, d in ((84, 86.6, 38, 94), (145.4, 148, 38, 94)): g.box(a-192, b-192, -3, 2, 128-d, 128-c, FR, .5)
g.box(-108, -44, -3, 2, 87.4, 90, FR, .5); g.box(-108, -44, -3, 2, 34, 36.6, FR, .5)
g.box(115-192, 117-192, -1.6, 1, 36, 88, FR, .4); g.box(86-192, 146-192, -1.6, 1, 62.6, 64.6, FR, .4)
g.box(82-192, 150-192, -14, 0, 31.6, 34, mat('#8d6078', .4, kind='woodx', scale=8, c2='#744a61'), .8)
g.tube([(74-192, -5, 95), (158-192, -5, 95)], .9, mat('#c9a24a', .3, 1), spline='poly')
for x in (73, 159): g.ball(x-192, -5, 95, 1.9, mat('#e9c15c', .25, 1))
# door frame
FRD = mat('#5d3821', .45, kind='woodz', scale=9, c2='#432514', bump=.25)
def wbeam(a, b, v0, v1, d, m, lay=g, back=1.5):
    pa, pb = wall(a, v1), wall(b, v1); zt = 104*(1-v0); zb = 104*(1-v1)
    V = [(p[0]+o, p[1], z) for p in (pa, pb) for o in ((-back, d) if a < 192 else (back, -d)) for z in (zb, zt)]
    return lay.add(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, bevel=.35)
wbeam(12.5, 15.8, .33, 1, 1.8, FRD); wbeam(46.2, 48.5, .33, 1, 1.8, FRD); wbeam(12.5, 48.5, .325, .36, 1.8, FRD)
# snowy doorstep mat
gm = at(43, 200, 'bg');

# ───────── door leaf (rendered at several angles): hinge at the far edge, swings into the room
def door(th, st):
    gd = wg('door', st); h, f = wall(46, 1), wall(16, 1); L = math.hypot(f[0]-h[0], f[1]-h[1]); a0 = math.atan2(f[1]-h[1], f[0]-h[0])
    q = gd.sub(h[0]+.4, h[1], 0, rz=a0+th); Z = 66.4; WD = mat('#7a4a2b', .45, kind='woodz', scale=8, c2='#5c3419', bump=.3)
    n = 5
    for i in range(n): q.box(L*i/n+.12, L*(i+1)/n-.12, -1.2, 1.2, .5, Z-.4, WD, .4)
    q.box(.6, L-.6, -.7, .7, .8, Z-.8, mat('#4a2a16', .7), .1)
    for z in (14, 52): q.box(1, L-1, 1, 2.2, z-3, z+3, mat('#64391f', .45, kind='woodx', scale=8, c2='#4a2813'), .5)
    q.ball(L*.87, 2.6, 25, 1.4, mat('#e9c15c', .2, 1)); q.cyl(L*.87, 1.6, 23, 27, 1.2, mat('#c9a24a', .3, 1))
    wp = wall(26.5, 1); w = q.sub(math.hypot(wp[0]-h[0], wp[1]-h[1]), 2.4, 47.5, sc=.74); PG = mat('#256b45', .8)
    for i in range(70):
        a = i/70*6.283+rng.random()*.1; r = 6.3+rng.uniform(-.9, .9); w.se(r*math.cos(a), rng.uniform(-.2, 1.1), r*math.sin(a), 1.25, .8, 1.0, mat(rng.choice(['#256b45', '#2f8053', '#1d5637']), .8), nu=8, nv=6)
    for i in range(9): a = i/9*6.283; w.ball(6.4*math.cos(a), 1.5, 6.4*math.sin(a), .75, mat(['#e8414f', '#f0c64a'][i % 2], .25, coat=.5), 12)
    w.se(-1.7, 1.8, -6, 1.9, .7, 1.2, fabric('#d0303f')); w.se(1.7, 1.8, -6, 1.9, .7, 1.2, fabric('#d0303f')); w.ball(0, 2.1, -6, .8, fabric('#a82230'), 12)
NDOOR = 8
for i in range(NDOOR+1): door(1.72*i/NDOOR, 'd%d' % i)

# ───────── bookcase on the left wall (columns 49..71, sticks out 7), books taken from the running game
def bookcase():
    b = wg('bookcase'); WD = mat('#8a5730', .45, kind='woodz', scale=8, c2='#6a3f20', bump=.25); DK = mat('#3a2112', .7)
    def slab(a, bb, v0, v1, d0, d1, m, r=.3):
        pa, pb = wall(a, v1), wall(bb, v1); V = [(p[0]+o, p[1], z) for p in (pa, pb) for o in (d0, d1) for z in (104*(1-v1), 104*(1-v0))]
        return b.add(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, bevel=r)
    slab(49, 71, .16, .9, .1, .5, DK, .05)
    slab(48.4, 49.6, .15, 1, 0, 7.4, WD); slab(70.6, 71.6, .15, 1, 0, 7.4, WD); slab(48.4, 71.6, .145, .165, 0, 7.8, WD)
    slab(49, 71, .9, 1, 0, 7, WD)
    for k in range(5): v = .18+k*.145; slab(49.4, 70.8, v+.12, v+.137, 0, 7.2, WD, .2)
    cols = ['#a83a3a', '#345e9c', '#3a8550', '#c79f34', '#734b8a', '#d8799b', '#47888a', '#93603a']
    for i, q in enumerate(data['books']):
        c = '#7e1c30' if q['secret'] else '#e9b949' if (q['k'] == 2 and q['x'] <= 60 <= q['x1']) else rng.choice(cols)
        m = mat(c, .5, kind='leather', scale=20, bump=.1); a, z = q['x0'], q['x1']+1; o = slab(a+.08, z-.08, q['v0'], q['v1'], .6, q['d'], m, .28)
        if i % 2 or q['secret']:
            GOLD = mat('#f0c64a', .3, .8); h = q['v1']-q['v0']
            for vv in (q['v0']+h*.14, q['v1']-h*.18): slab(a+.08, z-.08, vv, vv+.008, q['d']-.4, q['d']+.12, GOLD, .02)
    # pine garland on the end board
    p = wall(49, .17); e = b.sub(p[0], p[1]-.8, 0)
    for i in range(34):
        u = i/33; e.se(.4+u*6.6, rng.uniform(-.8, 0), 86.6-math.sin(u*3.14)*2.3+rng.uniform(-.5, .5), .9, .6, .8, mat(rng.choice(['#256b45', '#2f8053']), .8), nu=8, nv=6)
    for i, u in enumerate((.12, .38, .62, .88)): e.ball(.4+u*6.6, -1, 86-math.sin(u*3.14)*2.3, .55, mat(['#ff5a62', '#ffd166', '#7bdff2', '#ff5a62'][i], .3, emit=1.6), 10)
bookcase()
def sock():
    p = wall(49, .37); q = wg('sock').sub(p[0]+3.2, p[1]-1.1, p[2], sc=.62); RD = fabric('#d2303f', 2); WH = fabric('#f7f3ea', 2)
    q.limb([(0, 0, -1), (0, 0, -6), (.6, 0, -8.4)], [2, 2, 2.2], RD); q.limb([(.6, 0, -8.6), (3.6, 0, -9.6)], [2.1, 1.8], RD); q.ball(4, 0, -9.7, 1.75, WH, 14)
    q.se(0, 0, 0, 2.7, 2.2, 1.5, WH, .7, .8); q.torus(0, 0, 2.2, .8, .22, '#e7d9bd', 'y')
sock()
def niche():
    n = wg('niche'); DK = mat('#2a140c', .9)
    def P(px, v, o): x, y, z = wall(px, v); return (x+o, y, z)
    n.add([P(46, 1, -9), P(72.6, 1, -9), P(72.6, .14, -9), P(46, .14, -9), P(46, 1, .3), P(72.6, 1, .3), P(72.6, .14, .3), P(46, .14, .3)], [(0, 1, 2, 3), (0, 4, 5, 1), (3, 2, 6, 7), (1, 5, 6, 2), (0, 3, 7, 4)], mat('#8a4a22', .9), False)
    OR = mat('#ff8f1f', .42, kind='noise', scale=26, c2='#f27a10', bump=.15); LF = mat('#3f9a48', .5); r = 3.3
    a, z = P(56, 1, 0), P(72.4, 1, 0)
    for row, cnt in enumerate((7, 7, 6, 6, 5, 4, 3, 2)):
        for i in range(cnt):
            u = 1-(i+.5+(row % 2)*.5)/7.6; o = 2.4-row*.75+rng.uniform(-.4, .4); x, y, h = a[0]+(z[0]-a[0])*u+o, a[1]+(z[1]-a[1])*u, r+row*5.2
            n.ball(x, y, h, r, OR, 24)
            if rng.random() < .6: n.se(x+1.2, y-1, h+r, 1.8, .9, .35, LF, nu=10, nv=6)
niche()

# ───────── window things
def curtain():
    c = wg('curtain'); m = fabric('#cf6c8f', 1.4); V = []; F = []; nx, nz = 120, 16
    for j in range(nz+1):
        z = 94-j/nz*66; kk = D/(D-17); zz = EY-(EY-z)/kk
        for i in range(nx+1):
            u = i/nx; V.append(((76-192+u*42)/kk, -17-2.4*math.sin(u*math.pi*15)*(.75+.25*j/nz)-.5*math.sin(u*40+j), zz))
    for j in range(nz):
        for i in range(nx): a = j*(nx+1)+i; F.append((a, a+nx+1, a+nx+2, a+1))
    c.add(V, F, m)
curtain()
def pine(gr, pts, n, r, seed=1, needles=('#256b45', '#2f8053', '#1d5637')):
    q = random.Random(seed)
    for i in range(n):
        u = q.random()*(len(pts)-1); a = int(u); f = u-a; p = [pts[a][t]*(1-f)+pts[min(a+1, len(pts)-1)][t]*f for t in range(3)]
        an = q.random()*6.283; d = Vector((q.uniform(-.7, .7), math.cos(an), math.sin(an))).normalized()*r*q.uniform(.7, 1.25)
        gr.tube([p, (p[0]+d.x, p[1]+d.y, p[2]+d.z)], [.34, .1], mat(q.choice(needles), .75), spline='poly')
def garland():
    c = wg('garland'); P = [(x-192, -8, 128-(34+5*math.sin((x-74)/84*math.pi))-1.5) for x in range(74, 159, 4)]
    c.tube(P, .8, mat('#1d5637', .8)); pine(c, P, 760, 2.5, 3)
    for i, x in enumerate(range(80, 157, 8)): c.ball(x-192, -10, 128-(34+5*math.sin((x-74)/84*math.pi))-3, 1.15, mat(['#ff4f5c', '#ffd166', '#7bdff2'][i % 3], .3, emit=.9), 14)
garland()
def bow():
    c = wg('bow').sub(116-192, -11, 128-35); R = fabric('#d92f42', 2)
    for s in (-1, 1):
        c.se(s*2.3, 0, .3, 2.1, 1, 1.5, R, .9, .9); c.tube([(s*.4, .2, -.4), (s*1.2, .2, -2.8), (s*1.7, .1, -5.2)], [.55, .7, .8], R)
    c.ball(0, -.5, .1, .95, fabric('#b02233', 2), 14)
bow()
def vase():
    c = wg('vase').sub(94-192, -6, 34); c.lathe(0, 0, [(2.4, 0), (3.1, 4.4), (3.6, 4.6), (3.6, 6), (3, 6), (2.9, 5.2)], mat('#b5613a', .7, kind='noise', scale=6))
    leaves(c, 0, 0, 5, 7, 7, 2, 4)
def leaves(c, x, y, z, n, L, w, seed, col=('#5fae70', '#4a9a5e', '#79c487')):
    q = random.Random(seed)
    for i in range(n):
        a = i/n*6.283+q.uniform(-.3, .3); ln = L*q.uniform(.75, 1.15); lean = q.uniform(.25, .75); V = []; F = []; N = 10
        for j in range(N+1):
            u = j/N; r = ln*lean*(u+u*u*.5); zz = z+ln*(u*1.05-u*u*.55*lean*1.4); ww = w*math.sin(math.pi*min(1, u*.92+.06))**.8*.5
            for s in (-1, 0, 1): V.append((x+math.cos(a)*r-math.sin(a)*s*ww, y+math.sin(a)*r+math.cos(a)*s*ww, zz+(abs(s)*.25*w*.5)))
        for j in range(N):
            for s in (0, 1): b = j*3+s; F.append((b, b+1, b+4, b+3))
        o = c.add(V, F, mat(col[i % len(col)], .45, coat=.2)); so = o.modifiers.new('t', 'SOLIDIFY'); so.thickness = .15
vase()
def catbed():
    c = wg('catbed').sub(134-192, -8, 34); P = fabric('#8f6cc2', 1.4)
    c.se(0, 0, 1.2, 10, 7, 1.6, P, .8); c.torus(0, 0, 2.2, 9.2, 1.9, P) if False else None
    c.tube([(9.4*math.cos(a/24*6.283), 6.4*math.sin(a/24*6.283), 2.3) for a in range(24)], 1.9, P, True); c.se(0, 0, 2.6, 8, 5, 1.1, fabric('#e2d6f2', 1.4))
catbed()

# ───────── pictures on the right wall
def frame(layer, a, b, v0, v1, col, tex, state=None):
    q = wg(layer, state); wbeam(a, b, v0, v1, 2, mat(col, .4, kind='woodz', scale=8), q, 0)
    pts = [wall(a+1.3, v1-.02, 2.25), wall(b-1.3, v1-.02, 2.25), wall(b-1.3, v0+.02, 2.25), wall(a+1.3, v0+.02, 2.25)]
    m = bpy.data.materials.new('pic'); m.use_nodes = True; N = m.node_tree.nodes; bs = N['Principled BSDF']; im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(tex); im.extension = 'EXTEND'
    m.node_tree.links.new(im.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .35
    o = q.add(pts, [(0, 1, 2, 3)], m, False); uv = o.data.uv_layers.new(); 
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
TEX = HERE+'/textures/'
if os.path.exists(TEX+'sunset.png'): frame('pic0', 330, 352, .37, .63, '#efe3cb', TEX+'sunset.png')
for i in range(4):
    if os.path.exists(TEX+'dog%d.png' % i): frame('pic1', 356, 372, .41, .59, '#4a2f42', TEX+'dog%d.png' % i, 'p%d' % i)

# ───────── sofa
SOF, SOFD = fabric('#93628a', 1.2), fabric('#71466a', 1.2)
s = at(150, 148, 'sofa')
s.box(-52, 52, 4, 46, 3, 10, SOFD, 1.5); s.se(0, 41, 19, 52.5, 6.5, 15, SOFD, .35, .3)
for i in range(3): s.se(-34.6+i*34.6, 21, 12.2, 17.6, 20.5, 4.6, SOF, .5, .35)
for x in (-49, 49):
    for y in (7, 42): s.lathe(x, y, [(1.1, 0), (1.8, 3.4)], mat('#3a2416', .4))
def backcush(i, layer):
    q = at(150, 148, layer).sub(-34.6+i*34.6, 33, 24, rx=-.16); q.se(0, 0, 0, 16.7, 4.8, 10.5, SOF, .55, .45)
    for bx in (-8, 0, 8): q.ball(bx, -4.6, 1.5, .8, SOFD, 10)
backcush(1, 'sofa'); backcush(2, 'sofa'); backcush(0, 'cush0')
a_ = at(150, 148, 'sofaarms')
for x in (-56, 56): a_.box(x-3.9, x+3.9, 0, 44, 2.6, 22, SOF, 1.8); a_.se(x, 21.5, 23, 5, 23, 4.2, SOF, .6, .3)
for x, y, c, r in ((-40, 14, '#f0c56a', .5),): pass

# ───────── record player on its table
t_ = at(218, 140, 'record'); TW = mat('#96653f', .4, kind='woodx', scale=8, c2='#744a2b', bump=.2)
t_.box(-10.4, 10.4, 0, 15, 14.4, 16.4, TW, .5); t_.box(-9.4, 9.4, 1.5, 14, 5, 6, TW, .3)
for x in (-8.8, 8.8):
    for y in (1.6, 13.4): t_.cyl(x, y, 0, 15, .75, mat('#5e3a20', .5), .95)
for i in range(9): t_.box(-7.6+i*1.7, -6.5+i*1.7, 2.5, 13, 6, 12.3, mat(['#d8799b', '#345e9c', '#f0c64a', '#3a8550', '#a83a3a', '#efe6d2', '#47888a', '#734b8a', '#c86b3a'][i], .6), .1)
t_.box(-8.4, 8.4, 1.5, 14, 16.4, 20.2, mat('#3a2c40', .35, coat=.4), .7)
t_.cyl(-1.4, 8, 20.2, 20.6, 5.4, mat('#8a8c94', .25, 1)); t_.cyl(-1.4, 8, 20.6, 21, 5.6, mat('#141218', .22, coat=.6), n=48); t_.cyl(-1.4, 8, 21, 21.12, 1.7, mat('#e07a9a', .5))
for r in (2.4, 3.1, 3.8, 4.5, 5.1): t_.torus(-1.4, 8, 21, r, .045, mat('#34323c', .2))
t_.cyl(6, 11.5, 20.2, 23, .8, mat('#c9c1b0', .25, 1)); t_.tube([(6, 11.5, 22.6), (5.6, 7, 22.6), (2.6, 5, 21.8)], .28, mat('#e4dccb', .25, 1))

# ───────── Christmas tree: thousands of needles, baubles; the bulbs light up in the game itself
def tree():
    q = at(244, 150, 'tree'); q.cyl(0, 10, 0, 8, 2.1, mat('#6a4326', .8, kind='woodz', scale=8)); q.lathe(0, 10, [(5, 0), (6, 4.4), (5.4, 4.4)], mat('#c8963e', .5, kind='knit', scale=5))
    rr = random.Random(9); verts, faces, mi = [], [], []; mats = [mat(c, .7) for c in ('#1d5b39', '#277046', '#348a58', '#164a2e')]
    tiers = 4; th = 58/tiers
    for tn in range(9):
        z0 = 7+tn*5.9; R = 20.5*(1-tn/9.6)**.93; nb = int(9+R*1.7)
        for b in range(nb):
            a = b/nb*6.283+tn*.7+rr.uniform(-.1, .1); L = R*rr.uniform(.88, 1.06); drop = .22
            for s_ in range(int(L*5.2)):
                u = (s_+rr.random())/(L*5.2); r0 = u*L; x = math.cos(a)*r0; y = math.sin(a)*r0; z = z0+7.4*(1-u)-r0*drop+u*u*2.2
                for side in (-1, 1):
                    aa = a+side*rr.uniform(.45, 1.1); ln = rr.uniform(1.8, 3)*(1.05-u*.45); dx, dy, dz = math.cos(aa)*ln, math.sin(aa)*ln, rr.uniform(-.5, 1.1)
                    n = len(verts); w = .2; verts += [(x-w*math.sin(aa), 10+y+w*math.cos(aa), z), (x+w*math.sin(aa), 10+y-w*math.cos(aa), z+.1), (x+dx, 10+y+dy, z+dz)]; faces.append((n, n+1, n+2)); mi.append(rr.randrange(4))
    o = q.add(verts, faces, mats[0], False)
    for m in mats[1:]: o.data.materials.append(m)
    o.data.polygons.foreach_set('material_index', mi)
    q.lathe(0, 10, [(13, 7), (7, 26), (3, 46), (.3, 63)], mat('#123d26', .9), 20)
    for i in range(34):
        u = (i+.5)/34; z = 9+u*48; R = 19*(1-u)**.95+1.4; a = -math.pi/2+((i*2.399) % 3.0-1.5); c = ['#e8414f', '#f0c64a', '#e8414f', '#8fd3f0', '#f3a6c4'][i % 5]
        q.ball(math.cos(a)*R, 10+math.sin(a)*R, z, 1.35 if i % 3 else 1.7, mat(c, .16, .35, coat=.8), 18)
    # star
    V = []
    for i in range(10): a = math.pi/2+i*math.pi/5; r = 5 if i % 2 == 0 else 2.2; V.append((r*math.cos(a), 0, r*math.sin(a)))
    V += [(0, -1.3, 0), (0, 1.3, 0)]; F = [(i, (i+1) % 10, 10) for i in range(10)]+[((i+1) % 10, i, 11) for i in range(10)]
    q.sub(0, 8, 67.5).add(V, F, mat('#ffd75e', .25, .5, emit=.7), False)
tree()
GIF = [(0, 9, 8, '#d2303f', '#f6d060'), (10, 7, 6, '#2f8a58', '#f0525e'), (-9, 8, 7, '#3f78d8', '#f5f3ef'), (18, 6, 10, '#dd84a5', '#fff6e8')]
for i, (dx, w, h, c, rb) in enumerate(GIF):
    for st in ('shut', 'open'):
        q = at(230+dx+w/2, 150, 'gift%d' % i, st); P = mat(c, .45, coat=.3); R = mat(rb, .35, sheen=.3); w2 = w/2
        hh = h-1.4 if st == 'shut' else h-2.4
        q.box(-w2, w2, 0, w, 0, hh, P, .25); q.box(-.55, .55, -.12, w+.1, 0, hh+.02, R, .05); q.box(-w2-.1, w2+.1, w2-.55, w2+.55, 0, hh+.02, R, .05)
        lid = q if st == 'shut' else q.sub(1, w*.55, h-.4, ry=.35, rx=-.5).sub(0, 0, -hh)
        lid.box(-w2-.35, w2+.35, -.35, w+.35, hh, hh+1.7, P, .25); lid.box(-.55, .55, -.45, w+.45, hh, hh+1.8, R, .05)
        for s_ in (-1, 1): lid.se(s_*1.5, w2, hh+2.6, 1.4, .7, .95, R, nu=16, nv=10)
        lid.ball(0, w2, hh+2.3, .6, R, 10)
        if st == 'open': q.box(-w2+.5, w2-.5, .5, w-.5, hh-.1, hh+.08, mat(shade(c, -.6), .9), .05)

# ───────── big plant (six stages) in a clay pot
for st in range(6):
    q = at(76, 146, 'plant', 'g%d' % st); q.lathe(0, 5, [(3.6, 0), (4.8, 6.6), (5.4, 6.8), (5.4, 8.6), (4.6, 8.6), (4.4, 7.4)], mat('#c06a3e', .7, kind='noise', scale=5)); q.cyl(0, 5, 7.2, 7.7, 4.4, mat('#3a2618', .95))
    leaves(q, 0, 5, 7.5, 9+st, 15+st*2.6, 4.2+st*.25, 7)
    if st == 5:
        q.tube([(0, 4, 8), (.8, 3, 26), (0, 2, 41)], .5, mat('#4a9a5e', .5))
        for i in range(8): a = i/8*6.283; q.se(math.cos(a)*2.3, 1.6, 42+math.sin(a)*2.3, 1.7, .7, 1.7, mat('#ff97c9', .5), nu=14, nv=8)
        q.ball(0, 1, 42, 1.5, mat('#ffd166', .6), 14)

# ───────── arched floor lamp + armchair
q = at(71, 206, 'lamp'); DKM = mat('#4a3f56', .3, .8)
q.lathe(0, 0, [(7, 0), (7, .9), (2, 1.8), (.9, 2.4)], DKM); q.tube([(0, 0, 1), (0, 0, 50), (1, 0, 68), (6, 0, 77), (14, 0, 79.5), (21, 0, 78.5), (25, 0, 76)], .75, DKM)
q.lathe(25, 0, [(8.6, 67.6), (8.3, 68), (5.4, 75.6), (5.2, 76)], mat('#f3cf94', .8, kind='knit', scale=4, trans=.0)) ; LS = q.obs[-1]
q.ball(25, 0, 69.4, 2.6, mat('#ffe9b8', .4))
LAMPPOS = (q.M @ Vector((25, 0, 66)))
q = at(100, 205, 'armchair'); AC, ACD = fabric('#9c4a5e', 1.4), fabric('#763546', 1.4)
q.box(-19, 19, 4, 27, 3, 9, ACD, 1.5); q.se(0, 13, 12.5, 14.6, 13.6, 4.6, AC, .5, .4); q.se(0, 25.5, 24, 17.5, 4.6, 17.5, AC, .5, .5)
for x, z in ((-7, 27), (0, 27), (7, 27), (-3.5, 33), (3.5, 33)): q.ball(x, 20.9, z, .8, ACD, 10)
for x in (-13, 13): q.lathe(x, 5, [(.9, 0), (1.5, 3.4)], mat('#5e3a20', .4))
q = at(100, 205, 'chairarms')
for x in (-18, 18): q.box(x-3.7, x+3.7, 0, 25, 2.6, 22.5, AC, 1.6); q.se(x, 12.5, 24, 4.6, 13.6, 3.7, AC, .6, .35)
q = at(100, 205, 'plaid')                                                     # checked blanket over the left of the back
V = []; F = []; nx, nz = 14, 44
for j in range(nz+1):
    u = j/nz
    for i in range(nx+1):
        x = -15.6+i/nx*11.5; w = .35*math.sin(i*1.3+j*.25)
        if u < .12: y, z = 25+(.12-u)*36, 42.4-(.12-u)*22
        elif u < .75: t = (u-.12)/.63; y, z = 24.6-5.2*math.sin(min(1, t*3)*1.57), 42.6-t*26
        else: t = (u-.75)/.25; y, z = 19.4-t*18, 17.4-t*1
        V.append((x, y+w-.3, z+(.35 if u >= .75 else 0)))
for j in range(nz):
    for i in range(nx): a = j*(nx+1)+i; F.append((a, a+1, a+nx+2, a+nx+1))
o = q.add(V, F, fabric('#e18aa6', 2)); o.data.materials.append(fabric('#f4e8d2', 2)); o.data.materials.append(fabric('#b8587a', 2))
for p in o.data.polygons: i, j = p.index % nx, p.index//nx; p.material_index = 1 if (i % 5 == 2 or j % 6 == 2) and not (i % 5 == 2 and j % 6 == 2) else 2 if (i % 5 == 2) else 0
so = o.modifiers.new('t', 'SOLIDIFY'); so.thickness = .5

# ───────── rug: braided oval, traced from the game's ellipse
q = wg('rug'); RC = ['#e58ba3', '#a8628a', '#c9748f', '#f0dcc4', '#8f5078', '#dd8199']
def ell(s, n=120): return [Vector(fl(196+70*s*math.cos(a/n*6.2832), 178.5+15.4*s*math.sin(a/n*6.2832))) for a in range(n)]
rings = 26
for i in range(rings):
    s_ = (rings-i-.5)/rings; pts = ell(s_); m = fabric(RC[(i//2) % 6], 3); q.tube([(p.x, p.y, .35+.12*(i % 2)) for p in pts], .95, m, True, 2, 'poly')
pts = ell(1.0); q.add([(p.x, p.y, .3) for p in pts], [tuple(reversed(range(len(pts))))], fabric('#8f5078'), False)
for i, p in enumerate(ell(1.01, 150)): o2 = ell(1.05, 150)[i]; q.tube([(p.x, p.y, .4), (o2.x, o2.y, .1)], .22, mat('#f4e8d2', .9), spline='poly')

# ───────── Ashlyn's desk along the right wall, with its things
ZD = 10.6; WT = mat('#dcb583', .38, kind='wood', scale=9, c2='#c0935f', bump=.15, coat=.2)
def desk():
    q = wg('desk'); a, b = wall(343.1, 1), wall(369.3, 1); w = 18.2
    def poly(z0, z1, pts, m, r=.3):
        n = len(pts); V = [(x, y, z) for z in (z0, z1) for x, y in pts]; F = [tuple(reversed(range(n))), tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]; q.add(V, F, m, bevel=r)
    A, C = (a[0]-.3, a[1]), (b[0]-.3, b[1])
    poly(ZD-1.1, ZD, [(C[0]-w, C[1]), C, A, (A[0]-w, A[1])], WT)
    L = lambda t, u: (A[0]+(C[0]-A[0])*t-w*u, A[1]+(C[1]-A[1])*t)
    CR = mat('#e4dccf', .5); poly(.3, ZD-1.1, [L(.32, .96), L(.32, .1), L(.02, .1), L(.02, .96)], CR)
    for i in range(3): z0 = .7+i*2.95; p = [L(.31, .985), L(.31, .94), L(.03, .94), L(.03, .985)]; poly(z0, z0+2.6, p, mat('#efe8dc', .45), .15); x, y = L(.17, 1.0); q.box(x-.3, x+.1, y-1.6, y+1.6, z0+1.2, z0+1.6, mat('#5a5a64', .3, 1), .1)
    MT = mat('#3a3a46', .35, .8)
    for t, u in ((.97, .95), (.97, .06)): x, y = L(t, u); q.cyl(x, y, 0, ZD-1, .55, MT)
    x0, y0 = L(.97, .95); x1, y1 = L(.97, .06); q.tube([(x0, y0, 3), (x1, y1, 3)], .35, MT, spline='poly')
    return L
L_ = desk()
def onz(px, py): return fl(px, py, ZD)
def dtop(s, u):                                 # the game's onTop()
    fy = 166+32*s; wx = 312+(fy-128)*72/88; ty = fy-17; x = wx-30+30*u; y = ty+2-2*u; return x, y
for st in ('on', 'off'):
    k = (161-46)/(82-ZD); q = at(343, 161, 'monitor', st, ZD); FM = mat('#34343f', .35, coat=.3); r = q.sub(-1.5, 0, 0, rz=math.radians(14))
    r.lathe(1.5, 0, [(4.6, 0), (4.6, .6), (1, 1.1)], FM); r.box(2, 3.4, -1, 1, .6, 9, FM, .3)
    r.box(-.2, 1.6, -13, 13, 4.2, 20, FM, .6); r.box(1.4, 3.6, -8, 8, 7, 17, FM, 1)
    r.box(-.45, -.1, -12.2, 12.2, 5, 19.2, mat('#6f95ff', .4, emit=.5) if st == 'on' else mat('#15161d', .15, coat=.6), .1)
q = wg('desk'); KB = mat('#30323b', .5)
p0, p1 = onz(*dtop(.55, .18)), onz(*dtop(.76, .18)); ang = math.atan2(p1[1]-p0[1], p1[0]-p0[0]); ln = math.hypot(p1[0]-p0[0], p1[1]-p0[1]); kb = q.sub(p0[0], p0[1], ZD, rz=ang)
kb.box(-.5, ln+.5, -1.9, 1.9, 0, .6, KB, .2)
for i in range(11):
    for j in range(4): kb.box(-.1+i*(ln+.2)/11, .15+(i+.62)*(ln+.2)/11, -1.6+j*.82, -.95+j*.82, .5, .95, mat(['#6a6f86', '#8a90ab'][(i+j) % 7 == 0], .5), .08)
q = wg('mug'); p = onz(*dtop(.95, .55)); q = q.sub(p[0]+1.1, p[1], ZD, sc=1/1.8); q.lathe(0, 0, [(2, 0), (2.5, .4), (2.5, 5.2), (2.1, 5.2), (2.1, 4.4)], mat('#f3e6cd', .3, coat=.5)); q.cyl(0, 0, 4, 4.5, 2.1, mat('#6e432a', .4)); q.torus(2.9, 0, 2.7, 1.4, .4, mat('#f3e6cd', .3), 'y')
q.se(0, -2.5, 2.6, 1, .25, .9, mat('#e8414f', .4), nu=12, nv=8)
p = onz(*dtop(.08, .6))
for st, h in enumerate((8, 8, 7, 4, 2)):
    q = wg('cane', 'c%d' % st).sub(p[0]+.3, p[1], ZD, sc=1/1.5)
    if st == 4: q.cyl(0, 0, 0, 2.4, .35, mat('#efe3cb', .6)); continue
    P = [(0, 0, i*.5) for i in range(int(h*2)+1)]
    if st < 2: P += [(1.6-1.6*math.cos(t/8*3.14*(1 if st == 0 else .5)), 0, h+1.6*math.sin(t/8*3.14*(1 if st == 0 else .5))) for t in range(1, 9)]
    for i in range(len(P)-1): q.tube([P[i], P[i+1]], .62, mat(['#f7f2ea', '#e8303f'][(i//2) % 2], .2, coat=.8), spline='poly')
q = at(342, 200, 'pc'); BK = mat('#22222b', .3, coat=.4); q.box(-4, 4, 0, 14, .5, 15.4, BK, .6); q.box(-3.4, 1.4, -.25, .2, 1.2, 14.6, mat('#30303c', .4), .3)
for z in (4.6, 9.6): q.torus(-1, -.3, z, 1.9, .16, mat('#555564', .3), 'y'); [q.sub(-1, -.25, z, ry=a*1.257).se(1, 0, 0, .9, .08, .3, mat('#3d3d4a', .4), nu=8, nv=6) for a in range(5)]

# ───────── office chair (eight turns)
for i in range(8):
    q = at(318, 184, 'chair', 'r%d' % i).sub(0, 7, 0, rz=i*math.pi/4); SE = fabric('#5b4b86', 1.6); PL = mat('#2a2536', .35, coat=.3)
    for a in range(5): an = a*1.2566+.3; q.tube([(0, 0, 2.6), (math.cos(an)*7, math.sin(an)*7, 1.5)], .7, PL, spline='poly'); q.ball(math.cos(an)*7, math.sin(an)*7, .95, .95, PL, 12)
    q.cyl(0, 0, 2, 8, .9, mat('#8a8a98', .25, 1)); q.se(0, 0, 9.6, 8, 7.6, 1.9, SE, .5, .5); q.tube([(-7, 0, 8), (-9.6, 0, 11), (-9.8, 0, 17)], .7, PL); q.sub(-9.2, 0, 20, ry=-.1).se(0, 0, 0, 1.9, 6.8, 9.2, SE, .55, .55)

# ───────── Lisa's suitcase: closed by itself, or open on the floor
LE = mat('#d67a45', .45, kind='leather', scale=14, c2='#b9602f', bump=.12, coat=.15); LD = mat('#8a4a26', .5, kind='leather', scale=14); BR = mat('#efc766', .25, 1)
q = at(169, 206, 'case', 'shut'); q.box(-9, 9, 0, 7, 1.4, 20, LE, 1.6); q.box(-9.15, 9.15, 3.1, 3.9, 1.3, 20.1, LD, .3); q.tube([(-3, 3.5, 20), (-2.6, 3.5, 23.4), (2.6, 3.5, 23.4), (3, 3.5, 20)], .75, LD)
for x in (-5.4, 5.4): q.box(x-.8, x+.8, -.2, 7.2, 1.35, 20.1, LD, .2); q.box(x-1, x+1, -.45, 0, 13, 15, BR, .2)
for x in (-7, 7): q.cyl(x, 3.5, 0, 1.6, 1, mat('#1c1c22', .4))
q.cyl(1, -.1, 7, 7.1, .1, LD); [q.se(x, -.05, z, 2, .15, 1.5, mat(c, .4), nu=16, nv=8) for x, z, c in ((-1.6, 8, '#7bdff2'), (2, 10.6, '#ffd166'))]
q = at(171, 206, 'case', 'open'); LN = fabric('#f0c9a4', 2)
q.box(-13, 13, 0, 13, 0, 6, LE, .9); q.box(-12, 12, 1, 12, 4.8, 6.12, mat('#5e2f18', .9), .2)
q2 = q.sub(0, 13, 6, rx=-.12); q2.box(-13, 13, 0, 4, 0, 13.6, LE, 1); q2.box(-11.8, 11.8, -.12, .5, 1.1, 12.4, LN, .4)
for x in (-5.5, 5.5): q2.box(x-.6, x+.6, -.4, 0, .8, 12.6, LD, .15); q.box(x-.9, x+.9, -.4, .1, 3.6, 5.4, BR, .15)
q = at(171, 206, 'case', 'flat'); q.box(-13.5, 13.5, 0, 14, .6, 12, LE, 1.6); q.box(-13.65, 13.65, -.12, 14.1, 6, 6.8, LD, .2); q.tube([(-3.4, -.2, 5), (-3, -1.4, 3.6), (3, -1.4, 3.6), (3.4, -.2, 5)], .7, LD)
for x in (-8, 8): q.box(x-1, x+1, -.4, 0, 5.4, 7.6, BR, .2)
CL = ['#4a80e0', '#f0525e', '#f7d060', '#3a3a50', '#7fe09a', '#ff9fd8', '#f7f4ee']
for n in range(1, 8):                                                        # the clothes pile grows while she packs
    q = at(171, 206, 'clothes', 'n%d' % n)
    for i in range(n): q.sub(-7.8+(i*7) % 17, 6+(i % 2)*2-2, 6.4+(i//3)*1.7, rz=.2*((i*5) % 3-1)).se(0, 0, 0, 5, 3.6, 1.1, fabric(CL[i], 2), .5, .5)
for i, c in enumerate(CL): at(171, 206, 'cloth%d' % i).sub(0, 0, 3, rz=.2).se(0, 0, 0, 4, 2.4, 1.7, fabric(c, 2), .6, .55)
q = at(130, 206, 'pile')
for i in range(5): q.sub(-3+(i % 3)*4.4, 3+(i % 2)*2, 1.2+(i//2)*1.9, rz=.3*((i*3) % 4-1.5)).se(0, 0, 0, 5, 3.4, 1.15, fabric(CL[(i*2) % 7], 2), .5, .5)

# ───────── poufs, cushions, dog bed, bone, mat, skates
def pouf(gr, c, h=12, r=10, knit=True):
    m = fabric(c, 1.6); gr.se(0, r*.62, h/2, r, r*.72, h/2, m, .62, 1, nu=64)
    for i in range(12):
        a = i/12*6.283; P = [((r+.05)*math.copysign(abs(math.cos(v))**.62, math.cos(v))*math.cos(a), r*.62+(r*.72+.05)*abs(math.cos(v))**.62*math.sin(a), h/2+(h/2+.05)*math.copysign(abs(math.sin(v))**.62, math.sin(v))) for v in [-1.5+3*t/14 for t in range(15)]]
        gr.tube(P, .3, fabric(shade(c, -.25), 2))
    gr.se(0, r*.62, h+.1, 1.3, 1, .5, fabric(shade(c, -.25)), nu=14, nv=8)
pouf(at(208, 208, 'pouf'), '#de86a0')
HK = [(274, 144, '#f2c65a'), (312, 144, '#8f6cc2'), (264, 157, '#5cc4b0'), (304, 171, '#ee525e'), (278, 170, '#7db4dc')]
for i, (x, y, c) in enumerate(HK):
    for st in ('plain', 'xmas'):
        q = at(x, y, 'hc%d' % i, st)
        if st == 'plain': pouf(q, c, 9.5)
        else:
            cc = '#2f8a58' if i % 2 else '#d2303f'; q.se(0, 6.2, 4.8, 10, 7.2, 4.8, fabric(cc, 1.6), .62, 1); WH = mat('#ffffff', .7)
            for dx, dy, s_ in ((-4.6, 3.4, 1), (1.4, 5.4, 1.2), (5.6, 2.6, .9), (-1.2, 9, .9)):
                for a in range(3):
                    ca, sa = math.cos(a*1.047), math.sin(a*1.047); f = lambda d: (dx+ca*d, dy+sa*d*.8, 4.8+4.85*max(0, 1-((dx+ca*d)/10)**2-((dy+sa*d*.8-6.2)/7.2)**2)**.31)
                    q.tube([f(-1.7*s_), f(0), f(1.7*s_)], .22, WH)
q = at(276, 212.5, 'dogbed'); PK = fabric('#d06a92', 1.6)
q.se(0, 8, 1, 13, 8.5, 1.2, PK, .8); q.tube([(12.6*math.cos(a/28*6.283), 8+8*math.sin(a/28*6.283), 2.1) for a in range(28)], 2, PK, True); q.se(0, 8, 1.8, 11, 7, 1.1, fabric('#f4d3df', 1.6))
q = at(276, 209, 'bone'); BO = mat('#f7f1e2', .4, coat=.3); q.tube([(-4.4, 1, 2.6), (4.4, 1, 2.6)], 1.05, BO, spline='poly'); [q.ball(s_*4.9, 1, 2.6+t*1.1, 1.35, BO, 16) for s_ in (-1, 1) for t in (-1, 1)]
q = at(252, 211.5, 'mat'); q.se(0, 6, .4, 13.4, 7, .6, fabric('#9a78cc', 1.6), .3); q.torus(0, 0, 0, 1, .1, '#ffffff') if False else None
for i in range(3): q.tube([((10.6-i*3.4)*math.cos(a/40*6.283), 6+(5.4-i*1.7)*math.sin(a/40*6.283), .98) for a in range(40)], .22, mat('#e9d8ff', .8), True)
q = at(358, 209, 'skates')
for dx in (-4, 4):
    r = q.sub(dx, 2, 0, rz=.35, sc=1.05); WH = mat('#f8f5ef', .35, coat=.4); r.limb([(-1, 0, 3.6), (1.6, 0, 3.3)], [1.5, 1.35], WH); r.limb([(-1, 0, 4), (-1.1, 0, 7.4)], [1.45, 1.6], WH); r.torus(-1.1, 0, 8, 1.4, .4, fabric('#ff9fd8', 2)); r.box(-2.4, 3, -.7, .7, 1.7, 2.3, mat('#b8bcc6', .3, .8), .15)
    for x in (-1.6, 2.1):
        for y in (-.9, .9): r.sub(x, y, .95, rx=1.57).cyl(0, 0, -.4, .4, .95, mat('#ff7cc8', .4), n=18)
    for i in range(3): r.tube([(.4-.35*i, -1.35, 4.2+i*1.1), (.7-.4*i, 1.2, 4.4+i*1.1)], .14, mat('#ff9fd8', .5), spline='poly')

# ───────── hookah
q = at(292, 152, 'hookah').sub(0, 4, 0); GLS = mat('#7e4fd0', .06, coat=1, kind='noise', scale=.25, c2='#5a34a8', bump=0); BRS = mat('#f0be58', .28, .55, coat=.6)
q.lathe(0, 0, [(4.6, 0), (5.6, .7), (7, 4), (7.1, 6.6), (5.6, 9.6), (2.8, 12), (2.1, 14), (2.5, 14.6)], GLS); q.torus(0, 0, .7, 5, .7, BRS); q.torus(0, 0, 14.4, 2.3, .6, BRS)
for i in range(9): a = i/9*6.283; q.se(7*math.cos(a), 7*math.sin(a), 5.4, .7, .7, 1.5, mat('#f0d070', .25, .8), nu=10, nv=8)
q.lathe(0, 0, [(.9, 14), (.8, 17), (1.9, 18), (.8, 19), (.8, 22), (2.1, 23), (.8, 24.4), (.7, 28), (1.6, 28.8), (.7, 29.6)], BRS); q.lathe(0, 0, [(.7, 29.6), (6.8, 30.3), (7.2, 31), (.8, 30.8)], BRS); q.lathe(0, 0, [(1.6, 31), (3.4, 34), (4, 36.6), (3.4, 36.6)], mat('#c9623e', .6, kind='noise', scale=5)); q.lathe(0, 0, [(4.2, 36.5), (4.2, 37), (.2, 37.6)], mat('#dfe3ec', .25, 1))
for x, y in ((-1.7, -1), (1.6, -.6), (0, 1.6)): q.box(x-1.1, x+1.1, y-1.1, y+1.1, 37.4, 39.4, mat('#453e42', .9, kind='noise', scale=8), .35)
q.tube([(5.4, -3, 30.4), (5.6, -3.4, 27.8)], .35, mat('#d2303f', .8)); q.ball(5.6, -3.4, 26.8, .8, mat('#d2303f', .8), 12)

# ───────── light
P = lambda x, y, z: (x*U, y*U, z*U)
light('AREA', P(20, -150, 98), 58, '#ffdcb4', 2.6, target=P(0, -40, 0), size_y=1.6)          # soft ceiling light
light('AREA', P(0, -345, 120), 46, '#ffe3cc', 4.5, target=P(0, -20, 30), size_y=2.5)          # fill from our side
light('AREA', P(-76, 14, 62), 16, '#8fb4ff', 1.5, target=P(-60, -60, 0), size_y=1.3)          # moonlight through the window
light('AREA', P(-20, -95, 88), 20, '#ffd2b0', 3.2, target=P(0, 0, 44), size_y=.8)                # wash on the back wall
light('POINT', P(-84, -62, 74), 2.6, '#ffcf9a', .3)                                            # bookcase
light('POINT', P(52, -78, 40), 2.4, '#ffc676', .25)                                            # tree
light('POINT', P(96, -14, 74), 1.3, '#ff9fd0', .3)                                             # neon
lampL = [light('SPOT', LAMPPOS, 26, '#ffc27a', .1, spot=2.1, target=LAMPPOS+Vector((.1, 0, -1))), light('POINT', LAMPPOS+Vector((0, 0, .09)), 2.2, '#ffc27a', .16)]
S = setup(int(W_*SCALE), int(H_*SCALE), SAMP, '#6a5a9a', .32); S.view_settings.exposure = 1.35
cam = bpy.data.cameras.new('cam'); cam.sensor_width = 36; cam.lens = 36*D/W_; cam.shift_y = -(108-HZ)/W_; cam.clip_start = .01; cam.clip_end = 100
co = bpy.data.objects.new('cam', cam); COL.objects.link(co); co.location = (0, -D*U, EY*U); co.rotation_euler = (math.pi/2, 0, 0); S.camera = co

# ───────── render: one picture per layer, lit and shadowed by the whole room
DEF = {'door': None, 'pic1': 'p0', 'plant': 'g0', 'monitor': 'off', 'cane': 'c0', 'chair': 'r0', 'case': 'shut', 'clothes': None, 'niche': None, 'bone': '', 'pile': None, 'mat': None}
for i in range(4): DEF['gift%d' % i] = 'shut'
for i in range(5): DEF['hc%d' % i] = 'plain'
for i in range(7): DEF['cloth%d' % i] = None
for l in ('niche', 'pile', 'mat', 'garland_', 'curtain', 'bow', 'sock', 'skates_', 'case', 'chair', 'cush0_'): DEF.setdefault(l, None)
NOCAST = {'curtain', 'bow', 'sock', 'case', 'chair', 'door'}          # things that move: their shadow is drawn by the game
obs = [o for o in S.objects if 'layer' in o]
jobs = []
for o in obs:
    j = (o['layer'], o['state'])
    if j not in jobs: jobs.append(j)
from bpy_extras.object_utils import world_to_camera_view as w2c
def rect(os_):
    dg = bpy.context.evaluated_depsgraph_get(); xs, ys = [], []
    for o in os_:
        e = o.evaluated_get(dg)
        for c in e.bound_box: v = w2c(S, co, o.matrix_world @ Vector(c)); xs.append(v.x); ys.append(1-v.y)
    pad = .006; return max(0, min(xs)-pad), max(0, min(ys)-pad*1.6), min(1, max(xs)+pad), min(1, max(ys)+pad*1.6)
HOLD = {'sofaarms': ('sofa',), 'chairarms': ('armchair',)}               # hidden by these: cut out, so contact faces don't show up black
SKIP = {'tree': ('gift', 'hc'), 'bone': ('dogbed',), 'cush0': ('sofa',), 'sofa': ('sofaarms', 'cush0'), 'armchair': ('chairarms', 'plaid'), 'plaid': ('armchair', 'chairarms'), 'clothes': ('case',), 'niche': ('bookcase', 'bg'), 'plant': ('bookcase', 'lamp'), 'gift0': ('tree', 'hc'), 'gift1': ('tree', 'hc', 'gift3'), 'gift2': ('tree',), 'gift3': ('tree', 'hc', 'gift1'), 'mat': ('dogbed',), 'dogbed': ('bone',), 'bg': ('rug', 'skates', 'pouf', 'bone', 'cush0', 'gift'), 'desk': ('mug', 'cane', 'monitor'), 'rug': ('skates', 'pouf')}
def go(layer, state, lamp):
    mine = []
    for o in obs:
        me = o['layer'] == layer and o['state'] == state; other = not me and o['layer'] != layer and DEF.get(o['layer'], '') == o['state'] and o['layer'] not in NOCAST and DEF.get(o['layer'], '') is not None
        if o['layer'].startswith(SKIP.get(layer, ('~',)) or ('~',)): other = False
        hold = o['layer'] in HOLD.get(layer, ()); o.is_holdout = hold
        o.hide_render = not (me or other); o.visible_camera = me or hold
        if me: mine.append(o)
    for l in lampL: l.hide_render = lamp == 'off'
    bs = LSM.node_tree.nodes['Principled BSDF']; bs.inputs['Emission Color'].default_value = (*lin('#ffcf8a'), 1); bs.inputs['Emission Strength'].default_value = .85 if lamp == 'on' else 0
    x0, y0, x1, y1 = (0, 0, 1, 1) if layer == 'bg' else rect(mine); r = S.render; r.use_border = True; r.use_crop_to_border = True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0, x1, 1-y1, 1-y0
    name = layer+('-'+state if state else '')+'.'+lamp; r.filepath = OUT+'/'+name+'.png'; bpy.ops.render.render(write_still=True)
    WW, HH = r.resolution_x, r.resolution_y
    return name, [math.floor(x0*WW+.5)/SCALE, math.floor(y0*HH+.5)/SCALE]
LSM = LS.data.materials[0]
if '--save' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=HERE+'/dog-experts-room.blend', compress=True)
sel = jobs if ONLY == 'all' else [j for j in jobs if j[0] in ONLY.split(',')]
mf = OUT+'/pos.json'; pos = json.load(open(mf)) if os.path.exists(mf) else {}
if ONLY != 'none':
    for l, st in sel:
        small = l.startswith(('cloth', 'cane')) or st == 'xmas' or (l.startswith('gift') and st == 'open') or (l == 'chair' and st != 'r0') or l in ('bow', 'sock', 'vase', 'bone', 'niche', 'pic0', 'pic1')
        for lamp in (('on',) if small and LAMP == 'both' else ('on', 'off') if LAMP == 'both' else (LAMP,)):
            n, p = go(l, st, lamp); pos[n] = p; json.dump(pos, open(mf, 'w')); print('DONE', n, p, flush=True)
    if ONLY == 'all' or 'full' in sys.argv: pass
if '--full' in sys.argv:                          # a whole-room preview
    for o in obs: d = DEF.get(o['layer'], ''); d = {'case': 'shut', 'chair': 'r0', 'sock': '', 'bow': '', 'door': 'd0'}.get(o['layer'], d); o.hide_render = d != o['state']; o.visible_camera = True
    S.render.use_border = False; S.render.filepath = OUT+'/full.png'; bpy.ops.render.render(write_still=True)
