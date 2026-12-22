"""Cut the main figures out of a picture (GrabCut, hand polygon) -> public/live/<name>_pop.png, so they can step out of the frame."""
import cv2,numpy as np,sys,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
im=cv2.imread(R+'/public/sehife_05.jpg');h,w=im.shape[:2];ox,oy=int(.555*w),int(.33*h)
P=np.int32([[0,440],[60,370],[125,340],[105,215],[108,185],[180,85],[222,85],[165,195],[180,190],[225,190],[250,250],[300,275],[296,180],[340,75],[385,70],[335,190],[375,185],[405,235],[440,250],[455,290],[500,280],[540,285],[560,200],[600,182],[625,235],[650,250],[680,208],[690,225],[655,300],[745,258],[775,350],[740,380],[705,420],[735,520],[712,602],[690,560],[655,610],[600,620],[560,600],[530,560],[532,630],[505,630],[440,665],[400,660],[330,640],[285,665],[265,695],[215,690],[180,665],[140,640],[70,665],[35,655],[30,560],[0,540]])
m=np.zeros((h,w),np.uint8);pts=P+[ox,oy];cv2.fillPoly(m,[pts],1);big=cv2.dilate(m,np.ones((13,13)));core=cv2.erode(m,np.ones((41,41)))
g=np.full((h,w),cv2.GC_BGD,np.uint8);g[big>0]=cv2.GC_PR_FGD;g[core>0]=cv2.GC_FGD
cv2.polylines(g,[np.int32([[308,182],[322,150],[345,112],[376,76]])+[ox,oy]],False,1,7)
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
y0,y1,x0,x1=oy,int(.975*h),ox-30,int(.98*w);sub=im[y0:y1,x0:x1];gm=g[y0:y1,x0:x1].copy()
cv2.grabCut(sub,gm,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
a=((gm==1)|(gm==3)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(st[1:,4])).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5)))
blade=np.zeros_like(a);cv2.fillPoly(blade,[np.int32([[306,180],[322,184],[352,138],[379,73],[345,103],[318,150]])+[30,0]],1);a|=blade
a=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.1);a=np.clip((a-.35)/.5,0,1)
cv2.imwrite(R+'/public/live/sehife_05_pop.png',np.dstack([sub,(a*255).astype(np.uint8)]));print(x0/w,y0/h,x1/w,y1/h)
bg=np.full(sub.shape,(168,212,236),np.uint8);cv2.imwrite(sys.argv[1],(sub*a[...,None]+bg*(1-a[...,None])).astype(np.uint8))
