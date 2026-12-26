import glob
from PIL import Image,ImageDraw,ImageFont
import subprocess
F=sorted(glob.glob('chk/[01]*.png'));N=['0:00–0:04','0:04–0:08','0:08–0:13','0:13–0:18','0:18–0:24','0:24–0:30','0:30–0:37','0:37–0:42','0:42–0:45','0:45–0:54','0:54–1:02','1:02–1:08','1:08–1:14','1:14–1:20','1:20–1:25','1:25–1:40','1:40–1:48']
f=ImageFont.truetype(subprocess.check_output(['fc-match','-f','%{file}','DejaVu Sans:bold']).decode(),24);w,h=540,960
def board(a,b,out):
    n=b-a;c=3;r=-(-n//c);im=Image.new('RGB',(c*(w+24)+24,r*(h+70)+24),'#1b1a18');d=ImageDraw.Draw(im)
    for i in range(n):
        x=24+(i%c)*(w+24);y=54+(i//c)*(h+70);im.paste(Image.open(F[a+i]).convert('RGB'),(x,y));d.text((x,y-34),f'{a+i+1}.  {N[a+i]}',font=f,fill='#E5C130')
    im.save(out,quality=92)
board(0,6,'chk/sehneler_1.jpg');board(6,12,'chk/sehneler_2.jpg');board(12,17,'chk/sehneler_3.jpg')
