import numpy as np,cv2,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/');r=np.random.default_rng(3)
def fbm(w,h,n0,o=6,ax=1,ay=1):
    out=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(o):
        n=n0*2**i;g=r.random((max(3,int(n*h/w*ay)),max(3,int(n*ax)))).astype(np.float32);out+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.55
    out/=t;return (out-out.mean())/out.std()
W,H=1600,960
b=np.ones((H,W,3),np.float32)*np.float32([168,212,236])            # warm ivory BGR
b*=(1+.022*fbm(W,H,4,5)+.012*fbm(W,H,60,4)+.016*r.standard_normal((H,W)).astype(np.float32))[...,None]
f=np.zeros((H*2,W*2),np.uint8)                                       # fibres
for _ in range(5200):
    x,y,a,l=r.random()*W*2,r.random()*H*2,r.normal(0,.6),r.uniform(8,46);c=r.normal(0,.5);pts=[]
    for k in range(6): pts.append([x,y]);x+=np.cos(a)*l/5;y+=np.sin(a)*l/5;a+=c*.3
    cv2.polylines(f,[np.int32(pts)],False,int(r.uniform(40,170)),1,cv2.LINE_AA)
f=cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255;b*=(1-.17*f)[...,None]
X,Y=np.meshgrid(np.arange(W),np.arange(H));d=np.minimum.reduce([X,W-1-X,Y,H-1-Y]).astype(np.float32)
e=np.exp(-np.clip(d+7*fbm(W,H,14,4),0,None)/42);b*=1-e[...,None]*np.float32([.44,.29,.17])
for _ in range(90):
    x,y=int(r.random()*W),int(r.random()*H);m=np.zeros((H,W),np.float32);cv2.circle(m,(x,y),int(r.integers(1,4)),1,-1);b*=1-cv2.GaussianBlur(m,(0,0),1)[...,None]*r.uniform(.1,.35)
cv2.imwrite(P+'perqament.jpg',np.clip(b,0,255).astype(np.uint8),[1,93])
W,H=1920,1080;g=fbm(W,H,3,4,.6,3);Y,X=np.mgrid[0:H,0:W].astype(np.float32)
rings=np.sin((Y+26*g+10*fbm(W,H,5,3))/7.5)*.5+.5;fine=fbm(W,H,14,5,.25,9);pl=180
v=.62+.16*rings+.075*fine+.05*fbm(W,H,2,3);seed=r.uniform(-.09,.09,8);v+=seed[(Y//pl).astype(int)]
gap=np.minimum(Y%pl,pl-Y%pl);v*=1-.85*np.exp(-(gap/2.2)**2);v+=.10*np.exp(-((Y%pl-5)/2.)**2)
w=np.clip(v,0.02,1.2)[...,None]*np.float32([34,62,112]);cv2.imwrite(P+'masa.jpg',np.clip(w,0,255).astype(np.uint8),[1,92])
