"""3D people (one sprite sheet per person, 8×4 poses) and pets. Run: python3 people.py OUT_DIR [scale] [samples] [Name,Name…|all|pets]
Looks (hair, colours, glasses…) come from the running game: game-data.json."""
import sys, os, json, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
SCALE = float(sys.argv[2]) if len(sys.argv) > 2 else 5; SAMP = int(sys.argv[3]) if len(sys.argv) > 3 else 32; WHO = sys.argv[4] if len(sys.argv) > 4 else 'all'
data = json.load(open(HERE+'/game-data.json')); TEAM = data['teams']
CW, CH, BASE, EL = 44, 50, 37, math.radians(13)
POSES = ['idle', 'walk0', 'walk1', 'cup', 'give', 'thumb', 'scold0', 'scold1', 'sit', 'sitpat', 'type0', 'type1', 'bookw', 'pet', 'duck', 'push',
         'phone', 'lie', 'sitphone', 'smoke', 'fsit', 'fcup', 'fwave0', 'fwave1', 'fpat0', 'fpat1', 'fread', 'flotus', 'flotusA', 'fwrap', 'back', 'sitbounce']
SKN = lambda c: mat(c, .5, kind='noise', scale=.5, c2=shade(c, -.05), bump=0, sheen=.15)

def person(root, a, pose):
    front = pose[0] == 'f' ; yaw = 0 if front else math.pi*.93 if pose == 'back' else math.radians(52)
    if pose == 'lie': g0 = root.sub(-3, 0, 4.4, ry=math.radians(90), rz=0).sub(0, 0, -12, rz=math.radians(35)) if False else root.sub(-13, 0, 4.2).sub(0, 0, 0, ry=math.radians(86)).sub(0, 0, 0, rz=math.radians(62))
    else: g0 = root.sub(rz=yaw)
    F = lambda s, f, u: (s, -f, u)                                 # side, forward, up
    col = TEAM.get(a['team'], '#f25c54'); skin = SKN(a['skin']); coat = fabric(a['coat'], 1.8); pants = fabric(a.get('pants', '#3a3658'), 2); shoe = mat(a.get('shoe', '#2a2430'), .45, coat=.2)
    scarf = fabric(col, 2.2); hc = a['hair']; hair = mat(hc, .42, kind='knit', scale=1.3, c2=shade(hc, -.25), bump=.35, sheen=.25); tips = mat(a['tips'], .42, kind='knit', scale=1.3, c2=shade(a['tips'], -.25), bump=.35, sheen=.25) if a.get('tips') else hair
    sit = pose in ('sit', 'sitpat', 'type0', 'type1', 'sitphone', 'smoke', 'back', 'sitbounce') or (front and pose[:6] != 'flotus'); lotus = pose[:6] == 'flotus'; low = pose in ('pet', 'duck', 'push')
    dz = -6 if (sit and not front) or front else -3.2 if low else 0
    if front: dz = -6+(-.6 if lotus else 0)
    lean = .42 if low else 0
    # legs
    if lotus:
        for s in (-1, 1): g0.limb([F(s*2, 0, 1.1), F(s*6.4, 2.6, 1.2), F(s*.8, 5.2, .9)], [1.9, 1.8, 1.4], pants); g0.se(-s*1.6, -5.4, 1.1, 1.7, 1.1, .95, shoe)
    elif sit:
        q = 6.4 if front else 6.6
        for s in (-1, 1): g0.limb([F(s*1.9, 0, 1), F(s*2.1, 4.6, 1.3), F(s*2.1, 5.2, -1.4), F(s*2.1, 5, -6.4)], [1.9, 1.75, 1.6, 1.4], pants); g0.se(s*2.1, -6, -7.6, 1.6, 2.4, 1.25, shoe, .8)
        if a.get('boots'): [g0.cyl(s*2.1, -5, -7.4, -4.4, 1.6, shoe) for s in (-1, 1)]
    else:
        st = {'walk0': (2.9, -2.6), 'walk1': (-2.6, 2.9)}.get(pose, (0, 0))
        for s, f in ((-1, st[0]), (1, st[1])):
            kn = .8 if f == 0 else 1.2; k = 1 if not low else 2.6; lift = .9 if f < 0 else 0
            g0.limb([F(s*1.9, -.4 if low else 0, 7+dz), F(s*2, f*.45+k, 4+dz*.5), F(s*2, f, 1.6+lift)], [1.9, 1.7, 1.45], pants); g0.se(s*2, -f-.7, 1.05+lift, 1.6, 2.5, 1.1, shoe, .8)
            if a.get('boots'): g0.cyl(s*2, -f, .9+lift, 4+lift, 1.65, shoe)
    b = g0.sub(0, 0, 6+dz, rx=lean)                                   # everything above the hips
    # torso
    b.lathe(0, 0, [(0.2, -.2), (3.2, 0), (4.25, .9), (4.2, 3.4), (4.0, 6.2), (3.5, 8.4), (2.2, 9.8), (1.5, 10.2)], coat, 36, .74)
    if a.get('inner'):
        b.se(0, -2.35, 4.6, 1.5, 1, 4.6, fabric(a['inner'], 2), .7, .8)
        for s in (-1, 1): b.tube([(s*1.6, -3.2, .5), (s*1.7, -3.3, 5), (s*1.5, -2.7, 8.4)], .36, fabric(shade(a['coat'], .12), 2))
    else:
        b.tube([(0, -3.3, .4), (0, -3.35, 4.5), (0, -2.8, 8.4)], .14, mat(shade(a['coat'], -.4), .5)); [b.ball(.75, -3.25, z, .32, mat(shade(a['coat'], .45), .3), 10) for z in (2, 4.4, 6.8)]
    if a['pat'] in (1, 3):
        for z in (2, 5): b.tube([(4.33*math.cos(t/30*6.283), 4.33*.76*math.sin(t/30*6.283), z) for t in range(30)], .22, fabric(shade(a['coat'], .3 if a['pat'] == 1 else -.35), 2), True)
    b.torus(0, 0, 9.8, 2.35, 1.05, scarf); b.limb([(1.6, -2.4, 9.4), (1.9, -3.6, 7.6), (2, -3.8, 5)], [.8, 1, 1.05], scarf); b.box(1, 3, -4.3, -3.4, 4.2, 4.7, fabric(shade(col, .55), 2), .1)
    if a.get('neck'): b.ball(0, -3.5, 8.5, .42, mat(a['neck'], .2, .8), 10)
    # arms: hand targets (side, forward, up from the hips)
    rest = {-1: (-5.5, .6, 1.4), 1: (5.5, .6, 1.4)}; H = dict(rest); k = pose
    if k == 'walk0': H = {-1: (-5.3, -2.8, 2.4), 1: (5.3, 3.2, 2.8)}
    elif k == 'walk1': H = {-1: (-5.3, 3.2, 2.8), 1: (5.3, -2.8, 2.4)}
    elif k in ('give', 'push'): H = {-1: (-2, 7, 6), 1: (2, 7, 6)}
    elif k == 'cup': H[1] = (2.4, 5, 7)
    elif k == 'thumb': H[1] = (5.6, 3, 11.5)
    elif k == 'scold0': H = {-1: (-6, 1, 14), 1: (4, 6.4, 8)}
    elif k == 'scold1': H = {-1: (-5, 5.4, 8), 1: (6, 2, 14.4)}
    elif k in ('sitpat', 'pet'): H = {-1: (-2.6, 6.6, 3.4), 1: (3, 6, 2.8)}
    elif k == 'duck': H = {-1: (-3.6, 3.4, 2), 1: (3.6, 3.4, 2)}
    elif k in ('type0', 'type1'): H = {-1: (-1.4, 7.4, 4.6+(k == 'type1')*.8), 1: (8.4, -5.4, 3.2+(k == 'type0')*.9)}
    elif k == 'bookw': H = {-1: (-2.2, 4.6, 5), 1: (2.2, 4.6, 5)}
    elif k in ('phone', 'sitphone'): H[1] = (5.2, 1.4, 13)
    elif k == 'smoke': H[1] = (2, 6, 9.4); H[-1] = (-3, 4.6, 1.6)
    elif k == 'lie': H = {-1: (-7.5, 0, 9), 1: (7.5, 0, 9)}
    elif k in ('sit', 'back', 'sitbounce', 'fsit'): H = {-1: (-3.4, 4, 1.9), 1: (3.4, 4, 1.9)}
    elif k == 'fcup': H = {-1: (-3.4, 4, 1.9), 1: (1.6, 5, 5)}
    elif k in ('fwave0', 'fwave1'): H = {-1: (-3.4, 4, 1.9), 1: (6.4+(k == 'fwave1')*1.8, 2, 13.4)}
    elif k in ('fpat0', 'fpat1'): H = {-1: (-10.2, 2.6, 3.8-(k == 'fpat1')*1.7), 1: (3.4, 4, 1.9)}
    elif k == 'fread': H = {-1: (-4, 5, 4.2), 1: (4, 5, 4.2)}
    elif lotus: H = {-1: (-1.6, 4.6, 3.2), 1: (1.6, 4.6, 3.2)}
    elif k == 'fwrap': H = {-1: (-1.6, 4.4, 6), 1: (1.8, 4.4, 6)}
    for s in (-1, 1):
        sh = Vector((s*3.7, .2, 7.9)); hd = Vector(F(*H[s])); mid = (sh+hd)/2; d = (hd-sh).length; bulge = max(0, 7.6-d)*.42
        el = mid+Vector((s*(bulge*.75+.35), bulge*.35, -bulge*.55)); w = hd+(el-hd).normalized()*.7
        b.limb([sh, el, w], [1.55, 1.4, 1.25], coat); b.ball(*hd, 1.25, skin, 16); b.torus(*w, .9, .4, fabric(shade(a['coat'], .15), 2), 'z', 16) if False else None
        if k == 'thumb' and s == 1: b.limb([hd, hd+Vector((0, 0, 1.9))], .5, skin)
    # things in the hands
    if k in ('cup', 'fcup', 'fwrap') or lotus:
        c = Vector(F(*( (2.4, 5.9, 7) if k == 'cup' else (1.6, 5.8, 5) if k == 'fcup' else (0, 5.6, 5.4) if k == 'fwrap' else (0, 5.4, 3.4))))
        pc = lotus; q = b.sub(*c); q.lathe(0, 0, [(1.1, -1.6), (1.5, 1.9), (1.35, 1.9)], mat('#fbf7ee', .4)); q.cyl(0, 0, 1.6, 1.75, 1.35, mat('#ffffff' if pc else '#6e432a', .3)); q.lathe(0, 0, [(1.24, -.6), (1.4, .8)], mat('#c08650' if pc else '#e8414f', .7))
    if k in ('phone', 'sitphone'): b.sub(*F(4.9, .9, 15), rx=.1).box(-.35, .35, -1, 1, -1.9, 1.9, mat('#20202a', .2, coat=.6), .25)
    if k == 'bookw': b.sub(*F(0, 5.4, 6), rx=.5).box(-2.6, 2.6, -.5, .5, -1.8, 2, mat('#efbd4a', .5), .2)
    if k == 'fread':
        q = b.sub(*F(0, 5.8, 5.4), rx=.42); CV = mat('#efbd4a', .5, kind='leather', scale=9); PG = mat('#fbf6ea', .8)
        for s in (-1, 1): r = q.sub(0, 0, 0, rz=-s*.2); r.box(*sorted((s*.1, s*5.4)), -.35, .1, -3.6, 3.6, CV, .2); r.box(*sorted((s*.2, s*5)), .1, .75, -3.3, 3.45, PG, .15)
        q.cyl(0, -.2, -3.6, 3.6, .45, mat('#c8922e', .5)); w = q.sub(2.7, -.5, .3); DK = mat('#8a5a18', .5); w.se(0, 0, -.5, 1.1, .15, .85, DK, nu=12, nv=8); [w.se(x, 0, z, .42, .15, .5, DK, nu=8, nv=6) for x, z in ((-1.2, .6), (-.42, 1.15), (.42, 1.15), (1.2, .6))]
    if k == 'smoke': b.limb([F(2, 6.6, 9.9), F(.8, 5.4, 11.4)], .42, mat('#e8c060', .25, .9))
    if k == 'fwrap':
        PL = fabric('#e18aa6', 1.6); b.lathe(0, .2, [(6.2, -2.6), (6.7, 0), (6.6, 4), (6.2, 7.2), (4.6, 9.6), (3, 10.4)], PL, 40, .82)
        for z, r in ((-.6, 6.75), (2.4, 6.75), (5.4, 6.5), (8, 5.75)): b.tube([(r*math.cos(t/36*6.283), .2+r*.84*math.sin(t/36*6.283), z) for t in range(36)], .3, fabric('#f4e8d2', 2), True)
    # head
    tilt = .16 if k in ('fread',) else -.05 if lotus else 0
    h = b.sub(0, -.3 if front else 0, 15.5, rx=tilt-lean*.75, sc=1.1); h.se(0, 0, 0, 5.15, 4.75, 4.85, skin, .92, .95); b.cyl(0, 0, 9.4, 11.6, 1.5, skin)
    HS = a.get('hs', 'short'); L = {'long': 9.5, 'wavy': 9.5, 'mid': 6.5}.get(HS); longish = L or HS in ('bob', 'curlbob')
    if not longish: [h.se(s*5.05, .1, -.5, .75, 1, 1.35, skin, nu=16, nv=10) for s in (-1, 1)]
    INK = mat('#2a1a1e', .15, coat=1); WH = mat('#ffffff', .3)
    closed = k in ('fread', 'flotus', 'fwrap')
    for s in (-1, 1):
        if closed: h.tube([(s*1.95-1.05, -4.42, -.25), (s*1.95, -4.62, -.72), (s*1.95+1.05, -4.42, -.25)], .2, INK)
        else:
            big = 1.12 if not a['m'] else 1; h.se(s*1.95, -4.25, -.2, .92*big, .5, 1.28*big, INK, nu=20, nv=14); h.ball(s*1.95-.34, -4.78, .35, .36, WH, 10); h.ball(s*1.95+.34, -4.76, -.65, .18, WH, 8)
            if not a['m']: h.tube([(s*1.35, -4.62, .95), (s*2.2, -4.5, 1.12), (s*3.15, -3.95, .8)], .13, INK)
        by = 2.3 if k not in ('flotusA', 'scold0', 'scold1') else 1.75; an = .5 if k in ('flotusA', 'scold0', 'scold1') else .05
        h.tube([(s*1.2, -4.45, by-an), (s*2.1, -4.35, by+.2), (s*3.1, -3.9, by-.15+an)], .17, mat(shade(hc, -.35), .7))
        if not a['m']: h.se(s*3.3, -3.45, -1.7, .95, .4, .55, mat('#f59a96', .7, alpha=.75), nu=14, nv=8)
    h.ball(0, -4.75, -1.1, .5, SKN(shade(a['skin'], -.07)), 12); LIP = mat(a.get('lip') or ('#a85a50' if a['m'] else '#d4606e'), .45)
    if k in ('scold0', 'scold1', 'flotusA'): h.se(0, -4.3, -2.6, 1, .4, .8, mat('#7a2c30', .5), nu=16, nv=10)
    else: h.tube([(-1, -4.28, -2.25), (0, -4.38, -2.65), (1, -4.28, -2.25)], .2 if a['m'] else .26, LIP)
    if a['freck']: [h.ball(s*x, -4.35+x*.13, z, .14, mat('#bd7c5c', .8), 6) for s in (-1, 1) for x, z in ((2.2, -1.5), (3, -1.2), (2.7, -2))]
    bd = a.get('beard')
    if bd == 'mous': [h.sub(s*.95, -4.55, -1.85, ry=s*.25).se(0, 0, 0, 1.15, .4, .45, hair, nu=14, nv=8) for s in (-1, 1)]
    elif bd: h.se(0, -.55, -2.5, 4.75, 4.15, 3, hair, .9); h.se(0, -4.45, -2.5, 1.5, .5, .62, SKN(shade(a['skin'], -.06)), nu=16, nv=8); h.tube([(-.9, -4.85, -2.45), (0, -4.95, -2.7), (.9, -4.85, -2.45)], .22, LIP); [h.sub(s*1, -4.5, -1.75, ry=s*.2).se(0, 0, 0, 1.2, .45, .4, hair, nu=14, nv=8) for s in (-1, 1)]
    if a['ear']: [h.ball(s*5.3, -.6, -2.2, .48, mat(a.get('earC', '#f0c64a'), .15, .9), 10) for s in (-1, 1)]
    if a['glasses']:
        gl = a.get('gl'); gm = mat(a.get('glC', '#5a4048'), .25, .7); R_ = 1.75 if gl in ('big', 'thick', 'round') else 1.5
        for s in (-1, 1):
            h.torus(s*1.98, -4.95, -.15, R_, .26 if gl == 'thick' else .17, gm, 'y', 24); h.tube([(s*(1.98+R_), -4.8, .2), (s*5.15, -2.4, .4), (s*5.3, .4, .2)], .15, gm)
            if gl == 'sun': h.se(s*1.98, -4.98, -.15, R_, .12, R_, mat('#f09040', .1, alpha=.2, coat=1), nu=20, nv=8)
        h.tube([(-.5, -5, .15), (.5, -5, .15)], .16, gm, spline='poly')
    # hair
    S_ = lambda *p, **q: h.se(*p, hair, **q)
    if HS == 'fade': S_(0, .7, 1.7, 5.05, 4.75, 4.0)
    else: S_(0, 1.05, 1.35, 5.6, 5.0, 4.75)
    def lock(x, y, z0, ln, r, wv, ph, out=.0):
        n = 7; P = []; 
        for i in range(n): u = i/(n-1); P.append((x*(1+out*u)+wv*math.sin(u*7+ph), y+wv*.6*math.cos(u*6+ph), z0-ln*u))
        rs = [r*(1-.12*u/(n-1)-(.5 if u == n-1 else 0)) for u in range(n)]
        h.limb(P[:5], rs[:5], hair); h.limb(P[4:], rs[4:], tips)
    if not a['hat'] and (longish or HS in ('pony', 'ponyF', 'hbun', 'short') and not a['m']):
        for x, z, rx, ry_ in ((-2.7, 2.9, 2.7, .55), (.2, 3.5, 2.7, .1), (2.9, 2.7, 2.4, -.65)): h.sub(x, -3.25, z, ry=ry_).se(0, 0, 0, rx, 1.25, 1.35, hair, nu=24, nv=12)
    if L:
        wv = .55 if HS == 'wavy' else .12
        for i in range(11):
            an = -.35+i/10*(math.pi+.7); x, y = 5.0*math.cos(an), .5+4.2*math.sin(an); lock(x, y, 1.6, L*(1 if .3 < an < 2.8 else .92), 1.5, wv, i*1.7, .06)
    elif HS == 'bob':
        for i in range(11): an = -.45+i/10*(math.pi+.9); lock(5.0*math.cos(an), .5+4.2*math.sin(an), 1.4, 5.2, 1.6, .05, i, -.02)
    elif HS == 'curlbob':
        q = random.Random(4)
        for i in range(46): an = -.45+q.random()*(math.pi+.9); z = 3.6-q.random()*7.4; h.ball(5.2*math.cos(an), .6+4.6*math.sin(an), z, q.uniform(1.1, 1.6), hair, 12)
    elif HS == 'pony': h.limb([(0, 5.6, 2.6), (0, 8, 1), (.4, 8.2, -3), (0, 7, -5.4)], [1.3, 1.9, 1.6, .5], hair); h.torus(0, 5.9, 2.4, 1.1, .4, scarf, 'x', 16)
    elif HS == 'ponyF': h.limb([(3.4, 3.6, -1.5), (5.4, 1, -4), (4.6, -2.6, -6.4), (4.2, -3.4, -10.5)], [1.7, 1.8, 1.7, .6], hair); h.torus(4.9, 1.6, -3.6, 1.5, .4, scarf, 'z', 16)
    elif HS == 'hbun':
        q = random.Random(2); h.ball(0, 1.4, 7.6, 2.5, hair)
        for i in range(12): an = i/12*6.283; h.sub(1.5*math.cos(an), 1.4+1.5*math.sin(an), 7.4+q.uniform(-.7, 1.1), rz=an, ry=q.uniform(-.6, .6)).se(0, 0, 0, 1.6, 1, .8, hair, nu=12, nv=8)
        for s in (-1, 1): h.tube([(s*4.3, -2.6, 1.8), (s*4.9, -2.7, -.8), (s*4.6, -2.7, -3.2)], [.5, .42, .12], hair)
    elif HS == 'manbun': h.ball(0, 4.6, 4.6, 1.7, hair); [h.sub(x, -3.2, 3.6, rx=.3).se(0, 0, 0, 1.6, 1.2, 1, hair, nu=14, nv=8) for x in (-2.4, 0, 2.4)]
    elif HS == 'messy':
        q = random.Random(7)
        for i in range(30): an = q.random()*6.283; r = q.random()**.6*4.8; h.sub(r*math.cos(an), .3+r*math.sin(an)*.95, 5.4-r*r*.12, rz=an, ry=.7+q.uniform(-.5, .5)).se(0, 0, 0, 1.9, .8, .8, hair, nu=12, nv=8)
        for x in (-3, -1, 1.2, 3): h.sub(x, -3.7, 3.2, ry=.35*x/3+.2).se(0, 0, 0, 1.5, .8, 1.25, hair, nu=14, nv=8)
    elif HS == 'quiff':
        for i, x in enumerate((-2.8, -1.1, .7, 2.6)): h.sub(x, -2.5, 4.9+.35*(i % 2), rx=-.55, ry=.15).se(0, 0, 0, 1.55, 2.2, 1.6, hair, nu=16, nv=10)
    elif HS == 'fade': [h.sub(x, -2.6, 4, rx=-.2).se(0, 0, 0, 1.6, 1.8, 1, hair, nu=14, nv=8) for x in (-2.2, 0, 2.2)]
    elif a['m'] and not a['hat']: [h.sub(x, -3.1, 3.4, ry=.35).se(0, 0, 0, 1.9, 1.3, 1.2, hair, nu=16, nv=10) for x in (-2.6, -.4, 1.8)]
    if a['hat']:
        HT = fabric(col, 2.4); h.se(0, .5, 3.3, 5.95, 5.6, 5, HT, .85); h.torus(0, .3, 3.0, 5.45, 1.05, fabric(shade(col, .35), 3)); h.ball(0, .5, 9, 1.9, fabric('#fdfaf4', 3), 20)

# ───────── pets
def beast(g, B, T, body, head, legs, tail, ears, muzzle=2.2, belly=None, eye='open', hat=False, stripes=None, spots=None):
    """legs: [(hip, knee, paw, r, colour)], head: (x, y, z, r)"""
    b, t = fabric(B, 1.6), fabric(T, 1.6); INK = mat('#17110f', .15, coat=1); q = body; g.limb(q[0], q[1], b)
    if belly: g.limb(belly[0], belly[1], t)
    for p, r, c in legs: g.limb(p, r, fabric(c, 1.6))
    g.limb(tail[0], tail[1], fabric(tail[2], 1.6))
    hx, hy, hz, r = head; h = g.sub(hx, hy, hz, rz=-.55); h.se(0, 0, 0, r, r*.95, r*.93, b)
    h.se(r*.82, 0, -r*.24, r*(muzzle/3), r*.52, r*.46, t); h.se(r*(.82+muzzle/3), 0, -r*.08, r*.2, r*.24, r*.17, INK if ears[0] != 'cat' else mat('#f29aa6', .4))
    for s in (-1, 1):
        if eye == 'open': h.se(r*.78, s*r*.44, r*.2, r*.16, r*.15, r*.2, INK, nu=14, nv=10); h.ball(r*.92, s*r*.44-r*.03, r*.28, r*.055, mat('#ffffff', .3), 8)
        else: h.tube([(r*.8, s*r*.28, r*.12), (r*.88, s*r*.45, r*.03), (r*.72, s*r*.62, r*.12)], r*.05, INK)
        e = h.sub(-r*.05+(r*.3 if hat else 0), s*r*.66, r*.75)
        if ears[0] == 'flop': e.sub(0, s*r*.15, -r*.15, rx=-s*.5).se(0, 0, -r*.35, r*.32, r*.16, r*.62, fabric(ears[1], 1.6))
        else: e.lathe(0, 0, [(r*.34, -r*.12), (r*.24, r*.28), (r*.04, r*.72)], fabric(ears[1], 1.6), 14, .55); e.sub(r*.14, 0, 0).lathe(0, 0, [(r*.2, 0), (r*.02, r*.5)], fabric('#f2a9b0', 1.6), 12, .5)
    if stripes:
        for u in stripes: g.torus(u[0], u[1], u[2], u[3], .42, fabric('#c4601c', 2), 'x', 24)
    if hat: k = h.sub(-r*.22, 0, r*.8, ry=-.2, sc=.78); k.torus(0, 0, 0, r*.72, r*.22, fabric('#faf6ee', 3)); k.limb([(0, 0, .3), (0, 0, r*.8), (-r*.7, 0, r*1.25), (-r*1.15, 0, r*.95)], [r*.62, r*.45, r*.28, r*.12], fabric('#d2303f', 2)); k.ball(-r*1.2, 0, r*.8, r*.24, fabric('#faf6ee', 3), 14)
    return h
def leg4(z, r, c, swing=(0, 0, 0, 0), x0=-6, x1=6, w=1.8, foot=None):
    L = []
    for i, (x, s) in enumerate(((x0, -1), (x0, 1), (x1, -1), (x1, 1))):
        sw = swing[i]; L.append(([(x, s*w, z), (x+sw*.5+(-.6 if i < 2 else .2), s*w, z*.5), (x+sw, s*w, r*.9+(1 if abs(sw) > 2.9 and sw < 0 else 0))], [r*1.25, r, r*.95], c)); 
        if foot: L.append(([(x+sw, s*w, r*.8), (x+sw+.8, s*w, r*.8)], [r*1.02]*2, foot))
    return L
def gsd(g, k, C=('#4a362c', '#cf8f4e', '#33251e'), hat=True):
    B, T, E = C
    if k == 'belly':
        q = g.sub(0, 0, 5); beast(q, B, T, ([(-9, 0, 0), (0, 0, .4), (8, 0, 0)], [4.4, 4.8, 4]), (13.5, -1, .6, 4), [([(x, s*2, 2.5), (x+.6, s*2.4, 6.5), (x+1.8, s*2.2, 8.4)], [1.7, 1.3, 1.2], T) for x in (-7, 6) for s in (-1, 1)], ([(-12, 0, -1), (-17, 0, -2.4)], [1.6, .9], B), ('up', E), 2.6, ([(-7, -1, 2), (6, -1, 2)], [3.8, 3.8])); return
    if k in ('run0', 'run1'):
        sw = (5, 2, -5, -3) if k == 'run0' else (-5, -3, 4, 6)
        beast(g, B, T, ([(-10, 0, 11), (0, 0, 11.4), (9, 0, 12)], [3.9, 4.1, 4.4]), (15.5, -.6, 17.5, 4.3), leg4(9, 1.35, T, sw, -10, 9, 2), ([(-13, 0, 12), (-18, 0, 13), (-21, 0, 11)], [1.5, 1.8, .7], B), ('up', E), 2.7, ([(-7, 0, 9.4), (8, 0, 10)], [3.3, 3.7]), hat=hat); return
    beast(g, B, T, ([(-5, 0, 5.4), (-2, 0, 10), (2.4, 0, 15.4)], [5.2, 5, 4]), (5.6, -.5, 21.6, 4.9), [([(3.6, s*2.4, 12), (5, s*2.4, 6.4), (5.4, s*2.4, 1.4)], [1.9, 1.5, 1.45], T) for s in ((1,) if k == 'paw' else (-1, 1))]+([([(3.6, -2.4, 12.5), (7.4, -3, 11.2), (11, -3.2, 13.4)], [1.9, 1.5, 1.6], T)] if k == 'paw' else [])
          +[([(-4, s*4, 5.4), (0, s*4.6, 3), (1.8, s*4.4, 1.3)], [3.3, 2.1, 1.4], T) for s in (-1, 1)], ([(-9, 0, 2), (-14, -1.5, 1.6), (-17, -3, 2.6)], [1.7, 1.9, .7], B), ('up', E), 2.7, ([(3.2, -.5, 10), (4.4, -.5, 15.4)], [3.1, 3]), hat=hat)
def pup(g, k):
    B, T = '#e3ac68', '#f6dcb4'
    if k == 'sit': beast(g, B, T, ([(-3.4, 0, 3), (0, 0, 6.4)], [3, 2.5]), (3, -.4, 10.6, 3.2), [([(1.6, s*1.3, 5), (2.4, s*1.3, 1)], [1.1, .95], B) for s in (-1, 1)]+[([(-3, s*2.2, 2.4), (-.4, s*2.4, .9)], [1.6, .95], B) for s in (-1, 1)], ([(-6, 0, 1.6), (-9, 0, 2.6)], [.9, .4], B), ('flop', '#b57a3e'), 2.2, ([(1.4, -.4, 4), (2, -.4, 6.6)], [1.7, 1.6])); return
    beast(g, B, T, ([(-5, 0, 6), (4.4, 0, 6.4)], [2.4, 2.6]), (8, -.4, 10, 3.2), leg4(5, .95, B, (3, 1.4, -3, -1.6) if k == 'run0' else (-3, -1.6, 2.6, 3.4), -5, 4.6, 1.2), ([(-7, 0, 7), (-9.4, 0, 10), (-9, 0, 11.6)], [.9, .8, .4], B), ('flop', '#b57a3e'), 2.2, ([(-3, 0, 5), (4, 0, 5.2)], [1.9, 2]))
def cat(g, k):
    B, T = '#f09544', '#fff6e8'
    if k in ('loaf', 'watch'):
        beast(g, B, T, ([(-5, 0, 3.2), (3.4, 0, 3.2)], [3.5, 3.3]), (6.2, -1.6, 6.2, 3.2), [([(4.4, -2.6, .9), (6.4, -2.6, .9)], [.9, .9], T)], ([(-7, -1, 1.4), (-5, -3.8, 1), (0, -4.2, 1)], [1.1, 1, .7], B), ('cat', B), 1.5, eye='open' if k == 'watch' else 'shut', stripes=[(-4.6, 0, 3.2, 3.35), (-2, 0, 3.2, 3.4), (.6, 0, 3.2, 3.3)]); return
    if k == 'leap': beast(g, B, T, ([(-6, 0, 6), (5, 0, 6.6)], [2.4, 2.5]), (8.6, -.6, 10, 3), [([(5, s*1.2, 5.6), (10, s*1.2, 5)], [1.1, .85], T) for s in (-1, 1)]+[([(-6, s*1.2, 5.2), (-11.5, s*1.2, 5.4)], [1.3, .85], B) for s in (-1, 1)], ([(-8, 0, 7), (-12, 0, 9.4), (-15, 0, 9)], [.8, .75, .5], B), ('cat', B), 1.5, stripes=[(-4, 0, 6.1, 2.55), (-1.4, 0, 6.2, 2.6), (1.2, 0, 6.4, 2.6)]); return
    if k in ('butt0', 'butt1', 'low'):
        d = -1 if k == 'butt1' else 0; beast(g, B, T, ([(-4.6, 0, 7.4+d), (0, 0, 5.4+d*.5), (4, 0, 3.6)], [3, 2.6, 2.4]), (7.8, -1, 6 if k != 'low' else 4.4, 3), [([(-5, s*1.5, 6), (-4.8, s*1.5, 1)], [1.6, .95], B) for s in (-1, 1)]+[([(4.6, s*1.5, 2.6), (8.4, s*1.7, .9)], [1.1, .9], T) for s in (-1, 1)], ([(-6.6, 0, 9.4+d), (-7.4, 0, 13+d), (-6.6, 0, 17+d)], [.9, .8, .55], B), ('cat', B), 1.5, eye='shut', stripes=[(-4.4, 0, 7.3+d, 3.05), (-2, 0, 6.3+d, 2.85)]); return
    beast(g, B, T, ([(-5, 0, 6), (4.6, 0, 6.2)], [2.5, 2.6]), (8, -.6, 10.4, 3.05), leg4(5, .9, B, (0, 0, 0, 0), -5, 4.6, 1.3, T), ([(-7, 0, 7), (-9, 0, 10), (-8.4, 0, 13.4)], [.85, .8, .5], B), ('cat', B), 1.5, ([(-1, 0, 5), (4, 0, 5)], [2, 2.1]), stripes=[(-4, 0, 6, 2.65), (-1.4, 0, 6.05, 2.65), (1.2, 0, 6.1, 2.65)])
def bird(g, k):
    q = g.sub(0, 0, 3); q.se(0, 0, 0, 2.7, 2.2, 2.3, fabric('#7a7a90', 3)); q.se(.9, -.5, -.3, 2.1, 1.9, 1.9, fabric('#ee5a44', 3)); q.ball(1.7, -.2, 2, 1.6, fabric('#241c22', 3), 16); q.lathe(0, 0, [(0, 0), (.01, .1)], '#111111') if False else None
    q.limb([(3, -.5, 1.9), (4, -.7, 1.8)], [.5, .15], mat('#4a4038', .4)); q.ball(2.4, -1.35, 2.4, .32, mat('#ffffff', .3), 8); q.limb([(-2, 0, .2), (-4.6, 0, 1.2)], [.9, .4], fabric('#241c22', 3))
    if k == 'sit': q.sub(-.4, -2, .2).se(0, 0, 0, 2, .6, 1.3, fabric('#5c5c72', 3)); [q.tube([(x, 0, -2), (x, 0, -3)], .16, mat('#4a4038', .5), spline='poly') for x in (-.4, .6)]
    else: [q.limb([(0, s*1.4, .8), (-.8, s*3.6, 3.8 if k == 'fly0' else -1.2), (-1.6, s*5, 5 if k == 'fly0' else -2)], [1, .8, .3], fabric('#5c5c72', 3)) for s in (-1, 1)]
def snowman(g, k):
    SN = mat('#f7faff', .75, kind='noise', scale=2.5, c2='#dfe8f8', bump=.35); BLK = mat('#1c1a20', .35, coat=.3); RD = fabric('#d2303f', 2); W = mat('#6a4426', .8)
    g.se(0, 0, 6.4, 8, 7.4, 6.8, SN); g.ball(0, 0, 16.4, 5.6, SN, 30); g.ball(0, 0, 24.6, 4.6, SN, 30); [g.ball(s*1.6, -4.2, 25.6, .62, BLK, 10) for s in (-1, 1)]; g.limb([(0, -4.4, 24.4), (.9, -8, 24)], [.85, .15], mat('#f28a2a', .5)); [g.ball(x, -4.5+abs(x)*.12, 22.9+x*x*.12, .3, BLK, 8) for x in (-1.6, -.8, 0, .8, 1.6)]; [g.ball(0, -5.5+(z-16)*.05, z, .6, BLK, 10) for z in (14.6, 17.4)]
    g.torus(0, 0, 21, 3.9, 1.1, RD); g.limb([(2.4, -3.6, 20.6), (3.2, -5.2, 16)], [1, 1.2], RD); g.cyl(0, 0, 28, 28.7, 5.4, BLK); g.cyl(0, 0, 28.7, 34.6, 3.7, BLK); g.cyl(0, 0, 28.8, 30.2, 3.85, RD)
    g.tube([(-5, 0, 17), (-11, 0, 15)], .5, W); g.tube([(5, 0, 17.5), (9.4, -1, 21 if k == 'w0' else 19), (11.5, -1, 25 if k == 'w0' else 21)], .5, W); g.tube([(9.4, -1, 21 if k == 'w0' else 19), (11.6, -1, 21.6 if k == 'w0' else 18)], .35, W)
PETS = [(gsd, k) for k in ('sit', 'paw', 'belly', 'run0', 'run1')]+[(pup, k) for k in ('sit', 'run0', 'run1')]+[(cat, k) for k in ('loaf', 'watch', 'stand', 'leap', 'butt0', 'butt1', 'low')]+[(bird, 'sit'), (bird, 'fly0'), (bird, 'fly1'), (snowman, 'w0'), (snowman, 'w1')]

def stage(cols, rows, strength=.5):
    S = setup(int(cols*CW*SCALE), int(rows*CH*SCALE), SAMP, '#8a7ab8', strength); S.view_settings.exposure = .1
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(cols*CW, rows*CH)*U; o = bpy.data.objects.new('c', cam); lib.COL.objects.link(o)
    o.rotation_euler = (math.pi/2-EL, 0, 0); R3 = o.rotation_euler.to_matrix(); rt, up, bk = R3 @ Vector((1, 0, 0)), R3 @ Vector((0, 1, 0)), R3 @ Vector((0, 0, 1))
    o.location = bk*30; S.camera = o
    for e, c, d in ((3.0, '#ffe6c8', (-.45, -.9, 1.05)), (1.0, '#ffd0a0', (.9, -.7, .35)), (1.6, '#a9b8ff', (.3, 1, .8))):
        light('SUN', Vector(d)*20, e, c, .25, target=(0, 0, 0))
    def cell(i): c, r = i % cols, i//cols; return rt*((c+.5-cols/2)*CW*U)+up*((rows/2-r-BASE/CH)*CH*U)
    return S, cell
def sheet(name, items, cols):
    reset(); rows = math.ceil(len(items)/cols); S, cell = stage(cols, rows)
    for i, fn in enumerate(items): fn(G(Matrix.Translation(cell(i)) @ Matrix.Scale(U, 4), 'p'))
    S.render.filepath = OUT+'/'+name+'.png'; bpy.ops.render.render(write_still=True); print('DONE', name, flush=True)
if __name__ == '__main__':
    A = {a['name']: a for a in data['agents']}
    A['Courier'] = dict(name='Courier', team='dog', m=True, skin='#e8b08a', hair='#2a1d14', coat='#d0301f', hat=True, glasses=False, beard=False, freck=False, ear=False, pat=0, hs='short')
    names = list(A)+['pets'] if WHO == 'all' else WHO.split(',')
    for n in names:
        if n == 'pets': sheet('pets', [lambda g, f=f, k=k: f(g, k) for f, k in PETS], 8); continue
        ps = os.environ.get('POSES', '').split(',') if os.environ.get('POSES') else POSES
        sheet(n, [lambda g, p=p: person(g, A[n], p) for p in ps], 8)
