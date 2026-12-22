"""Pictures for the right wall: a painted sunset and four dog portraits. Run: python3 textures.py"""
import os, sys, math, random
sys.argv = ['x', os.path.dirname(os.path.abspath(__file__))+'/textures', '10', '32', 'none']
from people import *
from PIL import Image, ImageDraw, ImageFilter
def paint_sunset():
    W, H = 460, 560; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); st = [(0, (52, 38, 92)), (.35, (142, 78, 150)), (.62, (240, 128, 112)), (.8, (255, 196, 110))]
    for y in range(H):
        u = y/H; a = max((s for s in st if s[0] <= u), key=lambda s: s[0]); b = next((s for s in st if s[0] > u), a); k = 0 if a is b else (u-a[0])/(b[0]-a[0]); d.line([(0, y), (W, y)], tuple(int(p+(q-p)*k) for p, q in zip(a[1], b[1])))
    g = Image.new('RGB', (W, H)); ImageDraw.Draw(g).ellipse((130, 250, 330, 450), fill=(150, 90, 40)); g = g.filter(ImageFilter.GaussianBlur(40)); from PIL import ImageChops; im = ImageChops.add(im, g); d = ImageDraw.Draw(im); d.ellipse((178, 300, 282, 404), fill=(255, 238, 180))
    r = random.Random(3)
    for base, c, amp in ((400, (122, 66, 120), 46), (445, (78, 46, 96), 34), (490, (44, 30, 66), 22)):
        ph = r.random()*6; d.polygon([(0, H)]+[(x, base-amp*math.sin(x/70+ph)-amp*.5*math.sin(x/29+ph*2)) for x in range(0, W+4, 4)]+[(W, H)], fill=c)
    for i in range(12): x = 14+i*40; h = r.randint(40, 80); [d.polygon([(x, 560-h+j*12), (x-9-j*4, 560-h+30+j*14), (x+9+j*4, 560-h+30+j*14)], fill=(28, 20, 46)) for j in range(4)]
    im.save(OUT+'/sunset.png')
paint_sunset()
for i, (B, T, E, ears) in enumerate((('#3a2c26', '#cf8f4e', '#33251e', 'up'), ('#f6f3ec', '#f6f3ec', '#2a2226', 'flop'), ('#f09544', '#fff4e4', '#d9782c', 'up'), ('#3b3640', '#6a6474', '#2a2630', 'flop'))):
    reset(); S = setup(420, 480, 48, '#a8c8e8', .8); S.view_settings.exposure = .25; g = G(Matrix.Scale(U, 4), 'p').sub(rz=-.5)
    beast(g, B, T, ([(-5, 0, 3), (0, 0, 9)], [6, 5]), (3, -.4, 16, 5.6), [], ([(-8, 0, 2), (-9, 0, 3)], [1, 1], B), (ears, E), 2.6, ([(2, -.4, 4), (3, -.4, 10)], [4.4, 3.8]))
    if i == 1: [g.ball(x, y, z, r, mat('#2a2226', .7), 16) for x, y, z, r in ((5.6, -4.2, 18.6, 1.6), (3.6, -3.4, 7, 1.7), (1, -4.6, 11, 1.2), (6.4, 2, 19.6, 1.1))]
    g.torus(1.2, 0, 11, 4.2, .8, fabric(['#d2303f', '#3f78d8', '#2f8a58', '#f0c64a'][i], 2))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 27*U; o = bpy.data.objects.new('c', cam); lib.COL.objects.link(o); o.location = (2.6*U, -10, 13.5*U); o.rotation_euler = (math.pi/2, 0, 0); S.camera = o
    light('SUN', (-9, -18, 20), 2.6, '#ffeed8', .3, target=(0, 0, 0)); f = OUT+'/_d.png'; S.render.filepath = f; bpy.ops.render.render(write_still=True)
    bg = Image.new('RGBA', (420, 480), ['#8fc0e6', '#f2b8c6', '#9ed8b8', '#f4d58a'][i]); d = ImageDraw.Draw(bg); d.ellipse((-160, 330, 580, 760), fill=['#7fb86a', '#e58ba3', '#5fae80', '#e0a94e'][i]); bg.alpha_composite(Image.open(f)); bg.convert('RGB').save(OUT+'/dog%d.png' % i); os.remove(f)
