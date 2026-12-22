import cv2,numpy as np,onnxruntime as ort,glob,os
P='/home/user/Sual-Z-ngiri/esgarow_out/nizami_kitab/public/'
s=ort.InferenceSession('depth/m2.onnx');inp=s.get_inputs()[0];print(inp.name,inp.shape)
fs=sorted(glob.glob(P+'sehife_*.jpg')+glob.glob(P+'p_*.jpg'));os.makedirs('dm',exist_ok=True);tiles=[]
for f in fs:
    im=cv2.imread(f);h,w=im.shape[:2]
    def run(x):
        a=cv2.resize(x,(256,256),interpolation=cv2.INTER_AREA)[:,:,::-1].astype(np.float32)/255
        a=((a-[.485,.456,.406])/[.229,.224,.225]).astype(np.float32).transpose(2,0,1)[None]
        return s.run(None,{inp.name:a})[0].squeeze()
    d=(run(im)+run(im[:,::-1])[:,::-1])/2
    lo,hi=np.percentile(d,[2,98]);d=np.clip((d-lo)/(hi-lo),0,1).astype(np.float32)
    d=cv2.resize(d,(960,540),interpolation=cv2.INTER_CUBIC)
    g=cv2.resize(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(960,540)).astype(np.float32)/255
    # guided filter for edges
    r=(31,31);e=1e-3;b=lambda x:cv2.blur(x,r)
    mg,md=b(g),b(d);A=(b(g*d)-mg*md)/(b(g*g)-mg*mg+e);B=md-A*mg
    q=np.clip(b(A)*g+b(B),0,1)*.6+d*.4
    q=cv2.GaussianBlur(q,(0,0),7)
    n=os.path.basename(f)[:-4];cv2.imwrite(f'dm/{n}.png',(np.clip(q,0,1)*65535).astype(np.uint16))
    tiles.append(np.hstack([cv2.resize(im,(240,135)),cv2.cvtColor((cv2.resize(np.clip(q,0,1),(240,135))*255).astype(np.uint8),cv2.COLOR_GRAY2BGR)]))
while len(tiles)%4: tiles.append(tiles[0]*0)
cv2.imwrite('dm_sheet.jpg',np.vstack([np.hstack(tiles[i:i+4]) for i in range(0,len(tiles),4)]));print(len(fs))
