import sys,glob,os
from PIL import Image,ImageDraw
d,o,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);F=sorted(glob.glob(d+'/*.jpg'))[a:b];c=int(sys.argv[5]) if len(sys.argv)>5 else 7;w=270;h=480
S=Image.new('RGB',(c*w,-(-len(F)//c)*h))
for i,f in enumerate(F):
    S.paste(Image.open(f).resize((w,h)),(i%c*w,i//c*h));ImageDraw.Draw(S).text((i%c*w+6,i//c*h+6),os.path.basename(f)[1:-4],fill='black')
S.save(o,quality=88)
