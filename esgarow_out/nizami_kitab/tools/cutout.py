"""Cut figures out of a picture (GrabCut + hand polygon) -> public/live/<name>_pop.png + src/pops.json, so they can step out of the frame.
usage: cutout.py [test.jpg]   polygons are in 800x450 coordinates of the picture."""
import cv2,numpy as np,sys,os,json
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
P5=[[0,440],[60,370],[125,340],[105,215],[108,185],[180,85],[222,85],[165,195],[180,190],[225,190],[250,250],[300,275],[296,180],[340,75],[385,70],[335,190],[375,185],[405,235],[440,250],[455,290],[500,280],[540,285],[560,200],[600,182],[625,235],[650,250],[680,208],[690,225],[655,300],[745,258],[775,350],[740,380],[705,420],[735,520],[712,602],[690,560],[655,610],[600,620],[560,600],[530,560],[532,630],[505,630],[440,665],[400,660],[330,640],[285,665],[265,695],[215,690],[180,665],[140,640],[70,665],[35,655],[30,560],[0,540]]
F={'p_03':[[437,205],[455,203],[485,215],[503,222],[495,205],[500,170],[508,156],[530,158],[538,180],[572,195],[607,243],[614,264],[590,264],[574,252],[587,268],[605,275],[634,315],[620,318],[592,300],[588,320],[582,345],[565,385],[555,400],[543,400],[546,380],[552,360],[535,338],[526,355],[522,377],[503,367],[508,345],[500,326],[480,336],[466,365],[464,400],[448,400],[453,370],[443,352],[448,330],[468,310],[468,282],[455,268],[435,273],[423,264],[428,235]],
 'p_10':[[212,116],[235,118],[245,140],[240,165],[260,200],[290,195],[325,178],[347,183],[350,215],[342,247],[322,252],[310,270],[307,300],[320,330],[317,357],[300,367],[288,350],[298,335],[288,316],[272,330],[270,360],[277,397],[256,397],[253,350],[238,317],[200,318],[167,313],[148,335],[140,397],[118,397],[126,350],[116,332],[100,335],[103,270],[123,238],[148,233],[163,200],[183,172],[173,155],[203,138]],
 'p_30':[[375,56],[402,53],[412,70],[412,115],[427,150],[442,200],[452,233],[480,237],[472,250],[447,247],[457,300],[452,370],[442,392],[420,432],[238,420],[248,395],[288,365],[298,300],[303,250],[318,190],[313,152],[262,165],[288,138],[323,110],[343,75]],
 'p_46':[[575,100],[745,145],[750,200],[662,410],[478,337],[483,300]]}
pops={};sheet=[]
for name in ['sehife_05']+list(F):
    im=cv2.imread(f'{R}/public/{name}.jpg');h,w=im.shape[:2]
    pts=(np.int32(P5)+[int(.555*w),int(.33*h)]) if name=='sehife_05' else (np.float32(F[name])*[w/800,h/450]).astype(np.int32)
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[pts],1);k=13 if name=='sehife_05' else 9
    big=cv2.dilate(m,np.ones((k,k)));core=cv2.erode(m,np.ones((41,41) if name=='sehife_05' else (27,27)))
    g=np.full((h,w),cv2.GC_BGD,np.uint8);g[big>0]=cv2.GC_PR_FGD;g[core>0]=cv2.GC_FGD
    for ln in {'p_03':[[[472,335],[459,362],[457,393]],[[578,325],[562,368],[551,392]],[[522,335],[515,366]]]}.get(name,[]): cv2.polylines(g,[(np.float32(ln)*[w/800,h/450]).astype(np.int32)],False,1,9)
    blade=np.zeros_like(m)
    if name=='sehife_05':
        o=[int(.555*w),int(.33*h)];cv2.polylines(g,[np.int32([[308,182],[322,150],[345,112],[376,76]])+o],False,1,7);cv2.fillPoly(blade,[np.int32([[306,180],[322,184],[352,138],[379,73],[345,103],[318,150]])+o],1)
        x0,y0,x1,y1=int(.555*w)-30,int(.33*h),int(.98*w),int(.975*h)
    else: x0,y0=np.maximum(pts.min(0)-24,0);x1,y1=np.minimum(pts.max(0)+24,[w,h])
    sub=im[y0:y1,x0:x1];gm=g[y0:y1,x0:x1].copy()
    if name=='p_46': a=m[y0:y1,x0:x1].copy()
    else:
        cv2.grabCut(sub,gm,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);a=((gm==1)|(gm==3)).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(st[1:,4])).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5)))|blade[y0:y1,x0:x1]
    a=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.1);a=np.clip((a-.35)/.5,0,1)
    cv2.imwrite(f'{R}/public/live/{name}_pop.png',np.dstack([sub,(a*255).astype(np.uint8)]));pops[name]=dict(x=round(x0/w,5),y=round(y0/h,5),w=round((x1-x0)/w,5),h=round((y1-y0)/h,5))
    t=(sub*a[...,None]+np.float32([168,212,236])*(1-a[...,None])).astype(np.uint8);sheet.append(cv2.resize(t,(int(t.shape[1]*420/t.shape[0]),420)))
json.dump(pops,open(R+'/src/pops.json','w'),indent=1)
if len(sys.argv)>1: cv2.imwrite(sys.argv[1],np.hstack(sheet))
