"""Shared helpers: colours, materials, primitive meshes. Local units = the game's logical pixels."""
import bpy, math, random
from mathutils import Vector, Matrix
U = 1/40                      # one logical pixel at the back wall = 1/40 Blender unit
COL = bpy.context.scene.collection

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global COL
    COL = bpy.context.scene.collection
    MATS.clear()

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)
def shade(h, k):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) for i in (0, 2, 4)]
    f = lambda v: max(0, min(255, round(v+(255-v)*k if k > 0 else v*(1+k))))
    return '#%02x%02x%02x' % tuple(f(v) for v in c)

MATS = {}
def mat(c, rough=.6, metal=0, emit=0, kind=None, scale=1, bump=.3, c2=None, sheen=0, coat=0, trans=0, alpha=1):
    """kind: None | 'fabric' | 'wood' | 'noise' | 'knit' | 'leather'"""
    key = (c, rough, metal, emit, kind, scale, bump, c2, sheen, coat, trans, alpha)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(c); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N.get('Principled BSDF') or N.new('ShaderNodeBsdfPrincipled')
    out = N.get('Material Output') or N.new('ShaderNodeOutputMaterial')
    L.new(b.outputs[0], out.inputs[0])
    b.inputs['Base Color'].default_value = (*lin(c), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['Alpha'].default_value = alpha
    if emit:
        b.inputs['Emission Color'].default_value = (*lin(c), 1); b.inputs['Emission Strength'].default_value = emit
    if kind:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0])
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        mix.inputs[6].default_value = (*lin(c), 1); mix.inputs[7].default_value = (*lin(c2 or shade(c, -.32)), 1)
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        if kind == 'wood':
            mp.inputs['Scale'].default_value = (scale*1.0, scale*.09, scale*1.0)
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 7; n.inputs['Distortion'].default_value = 1.2
        elif kind == 'woodz':
            mp.inputs['Scale'].default_value = (scale*1.0, scale*1.0, scale*.08)
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 7; n.inputs['Distortion'].default_value = 1.2
        elif kind == 'woodx':
            mp.inputs['Scale'].default_value = (scale*.08, scale*1.0, scale*1.0)
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 7; n.inputs['Distortion'].default_value = 1.2
        elif kind == 'knit':
            mp.inputs['Scale'].default_value = (scale,)*3
            n = N.new('ShaderNodeTexWave'); n.inputs['Scale'].default_value = 1; n.inputs['Distortion'].default_value = 2; n.inputs['Detail'].default_value = 1
        else:
            mp.inputs['Scale'].default_value = (scale,)*3
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 4 if kind != 'leather' else 9
        L.new(mp.outputs[0], n.inputs['Vector'])
        fac = n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0]
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .35; r.inputs[2].default_value = .7
        L.new(fac, r.inputs[0]); L.new(r.outputs[0], mix.inputs[0]); L.new(mix.outputs[2], b.inputs['Base Color'])
        L.new(fac, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    MATS[key] = m
    return m
def fabric(c, scale=1.1, **k): return mat(c, .92, kind='fabric', scale=scale, c2=shade(c, -.18), sheen=.4, bump=.5, **k)

class G:
    """A placed group: origin + scale; everything added is in local logical pixels (x right, y away from us, z up)."""
    def __init__(s, M, layer, state=None): s.M = M; s.layer = layer; s.state = state; s.obs = []
    def sub(s, x=0, y=0, z=0, rz=0, rx=0, ry=0, sc=1):
        g = G(s.M @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Scale(sc, 4), s.layer, s.state); g.obs = s.obs; return g
    def add(s, verts, faces, m, smooth=True, name='o', bevel=0, subd=0, angle=None):
        me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.validate(); me.update()
        if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
        o = bpy.data.objects.new(name, me); COL.objects.link(o); o.matrix_world = s.M
        o.data.materials.append(m if not isinstance(m, str) else mat(m))
        o['layer'] = s.layer; o['state'] = s.state or ''
        if bevel:
            b = o.modifiers.new('b', 'BEVEL'); b.width = bevel*s.M.to_scale().x if False else bevel; b.segments = 3; b.limit_method = 'ANGLE'
            w = o.modifiers.new('n', 'WEIGHTED_NORMAL'); w.keep_sharp = False
        if subd:
            q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = subd
        s.obs.append(o); return o
    def box(s, x0, x1, y0, y1, z0, z1, m, r=.6):
        v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
        f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        r = min(r, .45*min(abs(x1-x0), abs(y1-y0), abs(z1-z0)))
        return s.add(v, f, m, bevel=r)
    def se(s, x, y, z, rx, ry, rz, m, e1=1, e2=1, nu=40, nv=20, dent=0):
        """superellipsoid: e=1 sphere, small e = boxy pillow"""
        c = lambda w, e: math.copysign(abs(math.cos(w))**e, math.cos(w)); n_ = lambda w, e: math.copysign(abs(math.sin(w))**e, math.sin(w))
        V = []; F = []
        for j in range(1, nv):
            v = -math.pi/2+math.pi*j/nv
            for i in range(nu):
                u = 2*math.pi*i/nu
                V.append((x+rx*c(v, e1)*c(u, e2), y+ry*c(v, e1)*n_(u, e2), z+rz*n_(v, e1)))
        a = len(V); V += [(x, y, z-rz), (x, y, z+rz)]
        for j in range(nv-2):
            for i in range(nu): F.append((j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+(i+1) % nu, (j+1)*nu+i))
        for i in range(nu): F.append((a, (i+1) % nu, i)); F.append((a+1, (nv-2)*nu+i, (nv-2)*nu+(i+1) % nu))
        return s.add(V, F, m)
    def ball(s, x, y, z, r, m, n=20): return s.se(x, y, z, r, r, r, m, nu=n, nv=max(6, n//2))
    def lathe(s, x, y, prof, m, n=40, ry=1):
        """prof: [(radius, z)…] from bottom to top"""
        V = []; F = []
        for r, z in prof:
            for i in range(n): a = 2*math.pi*i/n; V.append((x+r*math.cos(a), y+r*ry*math.sin(a), z))
        for j in range(len(prof)-1):
            for i in range(n): F.append((j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i))
        F.append(tuple(range(n-1, -1, -1))); F.append(tuple((len(prof)-1)*n+i for i in range(n)))
        o = s.add(V, F, m); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(50); return o
    def cyl(s, x, y, z0, z1, r, m, r2=None, n=28): return s.lathe(x, y, [(r, z0), (r2 if r2 is not None else r, z1)], m, n)
    def tube(s, pts, r, m, closed=False, res=8, spline='smooth'):
        """tube through points; r = number or list"""
        cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 5; cu.use_fill_caps = True; cu.resolution_u = res
        rs = r if isinstance(r, (list, tuple)) else [r]*len(pts)
        if spline == 'smooth':
            sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
            for p, q, rr in zip(sp.bezier_points, pts, rs): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = rr
        else:
            sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1)
            for p, q, rr in zip(sp.points, pts, rs): p.co = (*q, 1); p.radius = rr
        sp.use_cyclic_u = closed
        o = bpy.data.objects.new('t', cu); COL.objects.link(o); o.matrix_world = s.M; cu.materials.append(m if not isinstance(m, str) else mat(m))
        o['layer'] = s.layer; o['state'] = s.state or ''; s.obs.append(o); return o
    def limb(s, pts, r, m):
        """tube with round ends"""
        rs = r if isinstance(r, (list, tuple)) else [r]*len(pts)
        s.tube(pts, rs, m); s.ball(*pts[0], rs[0], m, 16); s.ball(*pts[-1], rs[-1], m, 16)
    def torus(s, x, y, z, R, r, m, axis='z', n=48):
        P = []
        for i in range(n):
            a = 2*math.pi*i/n; c, d = R*math.cos(a), R*math.sin(a)
            P.append({'z': (x+c, y+d, z), 'y': (x+c, y, z+d), 'x': (x, y+c, z+d)}[axis])
        return s.tube(P, r, m, True, 2, 'poly')

def light(kind, loc, energy, color, size=1, rot=None, spot=None, target=None, size_y=None):
    l = bpy.data.lights.new(kind, kind); l.energy = energy; l.color = lin(color)
    if kind == 'AREA':
        l.size = size
        if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    elif kind == 'SUN': l.angle = size
    else: l.shadow_soft_size = size
    if spot: l.spot_size = spot; l.spot_blend = .9
    o = bpy.data.objects.new(kind, l); COL.objects.link(o); o.location = loc
    if target is not None: o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False
    return o

def setup(w, h, samples, world='#2a2444', strength=.6):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 100
    r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.use_persistent_data = True
    c = s.cycles; c.device = 'CPU'; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.adaptive_threshold = .03
    c.max_bounces = 5; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    W = bpy.data.worlds.new('w'); s.world = W; W.use_nodes = True
    bg = W.node_tree.nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground')
    ow = W.node_tree.nodes.get('World Output') or W.node_tree.nodes.new('ShaderNodeOutputWorld')
    W.node_tree.links.new(bg.outputs[0], ow.inputs[0])
    bg.inputs[0].default_value = (*lin(world), 1); bg.inputs[1].default_value = strength
    return s
