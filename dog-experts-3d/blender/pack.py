"""PNG renders → webp + js3d/room-data.js.  python3 pack.py SRC PEOPLE [mult]"""
import sys,json,os,glob
from PIL import Image
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));src,ppl=sys.argv[1:3];m=int(sys.argv[3]) if len(sys.argv)>3 else 1
pos=json.load(open(src+'/pos.json'));out={}
for f in glob.glob(D+'/img/room/*'):os.remove(f)
for n,(x,y) in pos.items():
    im=Image.open(f'{src}/{n}.png').convert('RGBA')
    if m>1: im=im.resize((im.width*m,im.height*m),Image.LANCZOS)
    im.save(f'{D}/img/room/{n}.webp',quality=90,alpha_quality=95,method=4);out[n]=[x,y]
open(D+'/js3d/room-data.js','w').write('/* top-left corner of every room picture in logical pixels (written by the Blender render) */\nconst ROOM3D='+json.dumps(out,separators=(',',':'))+';\n')
for f in glob.glob(ppl+'/*.png'):
    n=os.path.basename(f)[:-4]
    if n.endswith('_v'):continue
    im=Image.open(f)
    if im.width!=1760:continue
    im.save(f'{D}/img/people/{n}.webp',quality=90,alpha_quality=95,method=4)
for i in range(4): Image.open(f'{D}/blender/textures/dog{i}.png').save(f'{D}/img/dog{i}.webp',quality=88)
