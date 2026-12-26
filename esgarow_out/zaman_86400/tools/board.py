import glob
from PIL import Image,ImageDraw,ImageFont
import subprocess
F=sorted(glob.glob('chk/[01]*.png'));N=[f'{int(float(p[4:10]))//60}:{int(float(p[4:10]))%60:02d}' for p in F]
f=ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','DejaVu Sans:bold']).decode(),24);w,h=540,960
def board(a,b,out):
    n=b-a;c=3;r=-(-n//c);im=Image.new('RGB',(c*(w+24)+24,r*(h+70)+24),'#1b1a18');d=ImageDraw.Draw(im)
    for i in range(n):
        x=24+(i%c)*(w+24);y=54+(i//c)*(h+70);im.paste(Image.open(F[a+i]).convert('RGB'),(x,y));d.text((x,y-34),f'{a+i+1}.  {N[a+i]}',font=f,fill='#E5C130')
    im.save(out,quality=92)
for k in range(0,len(F),9): board(k,min(k+9,len(F)),f'chk/b{k//9}.jpg')
