import numpy as np, trimesh, json, base64, os
from scipy.interpolate import PchipInterpolator, RegularGridInterpolator
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates
from skimage.measure import marching_cubes
from PIL import Image, ImageDraw
from pathlib import Path
from matplotlib.path import Path as Poly
L,W,H=4.695,1.85,1.445
# x,z,y canonical mapping: front -X, vehicle left +Z
# pixel landmarks from the five-view sheet; source art is not embedded in output
sx=lambda p:(np.asarray(p)-520)/800*L
sy=lambda p:(1031-np.asarray(p))/271*H
# upper view is mirrored, aligned by nose and tail
sx2=lambda p:(512-np.asarray(p))/800*L
sy2=lambda p:(320-np.asarray(p))/276*H
tx=lambda p:(498.5-np.asarray(p))/767*L
tz=lambda p:(np.asarray(p)-537)/312*W
fz=lambda p:(np.asarray(p)-1159.5)/344*W
fy=lambda p:(316-np.asarray(p))/266*H
rz=lambda p:(1159-np.asarray(p))/348*W
ry=lambda p:(703-np.asarray(p))/271*H
# left/right roof profiles independently traced from outlines (front -> rear)
roofL=[(310,850),(345,829),(391,802),(444,780),(502,765),(558,759),(613,760),(670,765),(727,778),(781,796),(833,815),(865,827),(903,833)]
roofR=[(718,138),(682,115),(640,91),(586,68),(531,54),(475,46),(420,44),(362,50),(301,65),(250,81),(190,101),(151,116),(122,121)]
# belt/deck in side views, includes body beneath cabin. Distinct hood crown, rear deck lip.
beltL=[(120,918),(129,908),(154,893),(190,878),(231,865),(276,857),(322,852),(371,852),(460,850),(557,847),(650,842),(735,837),(805,834),(869,830),(909,832),(920,914)]
beltR=[(911,205),(897,189),(869,171),(828,153),(785,144),(738,139),(688,138),(613,137),(520,135),(420,131),(300,129),(212,129),(155,121),(122,120)]
# actual body outline from overhead, mirrors omitted. Symmetrize independently traced sides.
planA=[(882,537),(880,505),(872,470),(857,436),(835,410),(803,391),(766,383),(714,381),(662,384),(592,385),(518,383),(442,383),(366,382),(290,380),(230,381),(188,390),(154,410),(134,439),(120,480),(115,537)]
planB=[(882,537),(879,573),(868,610),(851,643),(825,669),(791,685),(752,692),(699,691),(648,689),(579,690),(506,690),(431,691),(354,693),(276,693),(220,692),(177,681),(149,658),(130,622),(119,580),(115,537)]
# exact front/rear longitudinal outer profiles (used in rounded intersection)
# Left body silhouette, wheel arches cut independently; center nose/rear changes with height.
sidepoly=[(120,918),(130,906),(154,891),(190,876),(231,864),(276,856),(322,852),(371,851),(460,849),(557,847),(650,842),(735,837),(805,834),(869,830),(910,832),(905,849),(911,876),(921,915),(918,943),(909,967),(896,983),(860,993),(797,1000),(690,1001),(520,1001),(350,1001),(210,999),(155,996),(125,990),(119,984),(135,976),(130,966),(124,963),(121,946),(123,937)]
# second side profile including fascia differences
sidepoly2=[(911,205),(897,189),(869,171),(828,153),(785,144),(738,139),(688,138),(613,137),(520,135),(420,131),(300,129),(212,129),(155,121),(122,120),(130,138),(127,155),(129,170),(123,188),(112,207),(115,236),(120,256),(133,269),(168,279),(210,284),(350,286),(520,286),(700,285),(850,283),(892,279),(912,270),(899,263),(897,254),(909,246),(908,231)]
# plan width of greenhouse at belt line, from side-window outer boundaries in overhead
cabplan=[(679,412),(651,408),(619,403),(575,400),(525,400),(470,401),(412,404),(350,410),(300,415),(250,424),(215,435),(192,452),(181,480)]
# side roof rail and window masks (one is mirrored; both are recorded)
winL=[(359,850),(382,832),(426,806),(483,786),(542,776),(604,775),(663,779),(721,794),(758,805),(781,818),(765,829),(726,839),(663,844),(578,848),(483,850),(407,850)]
winR=[(674,135),(647,115),(601,92),(549,74),(490,62),(429,60),(368,65),(311,80),(267,97),(254,101),(266,112),(303,122),(368,127),(447,131),(530,134),(611,135)]

def ip(xs,ys):
 idx=np.argsort(xs); return PchipInterpolator(np.array(xs)[idx],np.array(ys)[idx],extrapolate=False)
def prof(pts,xx,yy): return ip(xx([p[0] for p in pts]),yy([p[1] for p in pts]))
pa=prof(planA,tx,lambda p:abs(tz(p)));pb=prof(planB,tx,lambda p:abs(tz(p)))
r1=prof(roofL,sx,sy);r2=prof(roofR,sx2,sy2)
b1=prof(beltL[:-1],sx,sy);b2=prof(beltR[:-1],sx2,sy2)
# signed distance image in physical units using rasterized polygons; negative inside.
def mask_sdf(poly,origin,step,shape):
 im=Image.new('1',(shape[0],shape[1]),0);ImageDraw.Draw(im).polygon([tuple((np.array(p)-origin)/step) for p in poly],fill=1)
 a=np.asarray(im).T if False else np.asarray(im).T # x,y
 return (distance_transform_edt(~a)-distance_transform_edt(a))*step
step=.009
xs=np.arange(-2.47,2.48,step);ys=np.arange(-.04,1.57,step);zs=np.arange(-132,133)*step
X=xs[:,None,None];Y=ys[None,:,None];Z=zs[None,None,:];A=abs(Z)
# Build continuous signed distances in 3 mutually orthogonal families.
planpoly=[(tx(x),tz(y)) for x,y in planA]+[(tx(x),tz(y)) for x,y in planB[::-1]]
# ensure masks use identical coordinate lattice as volume
plan=mask_sdf(planpoly,np.array([xs[0],zs[0]]),step,(len(xs),len(zs)))[:,None,:];plan=(plan+plan[:,:,::-1])*.5
s1=mask_sdf([(sx(x),sy(y)) for x,y in sidepoly],np.array([xs[0],ys[0]]),step,(len(xs),len(ys)))[:,:,None]
s2=mask_sdf([(sx2(x),sy2(y)) for x,y in sidepoly2],np.array([xs[0],ys[0]]),step,(len(xs),len(ys)))[:,:,None]
side=.55*s1+.45*s2
# Since side drawing is at shoulder, lift hood crown and taper rocker/shoulders in transverse section.
# At center hood is lower than fenders near nose, crowned at rear of hood and deck.
# Body shape is smooth intersection of independent orthogonal constraints, not a sedan template.
def smmax(a,b,k):
 h=np.maximum(k-abs(a-b),0)/k; return np.maximum(a,b)+h*h*k*.25
# inset plan at sill, shoulder and bumper corners; center side seam curvature retained
low=np.clip((.43-Y)/.26,0,1); high=np.clip((Y-.69)/.36,0,1)
end=np.clip((abs(X)-1.45)/.86,0,1)
# shoulder breaks and stronger fenders above axles
fender=np.exp(-((X+1.506)/.46)**2)+np.exp(-((X-1.369)/.46)**2)
# width taper applies at low y and above shoulder, slight side door concavity
inset=.085*low**1.35 + .070*high**2 + .012*np.exp(-((Y-.51)/.16)**2)*(1-np.minimum(1,fender))
# front center scoop and high outer fenders; rear deck slightly crowned
hoodzone=np.exp(-((X+1.94)/.53)**2)
crown=.046*(1-np.minimum(A/.93,1)**2)*(1-1.7*hoodzone)
# smooth radius controlled by location, larger on bumpers, tighter on side shoulder
body=smmax(plan+inset,side-crown,.115+.070*end)
# front/rear transverse outline constraints. Body below windshield, no mirrors/wheels.
front_outline=[(989,191),(993,173),(1009,158),(1032,142),(1071,139),(1247,139),(1285,143),(1308,158),(1324,176),(1330,194),(1330,246),(1325,275),(1316,287),(1005,287),(995,278),(989,253)]
rear_outline=[(985,552),(991,539),(1016,524),(1040,516),(1090,514),(1234,514),(1284,520),(1310,530),(1329,553),(1332,583),(1330,636),(1323,660),(1311,674),(1007,674),(994,663),(987,637)]
ff=mask_sdf([(fy(y),fz(x)) for x,y in front_outline],np.array([ys[0],zs[0]]),step,(len(ys),len(zs)))[None,:,:]
rr=mask_sdf([(ry(y),rz(x)) for x,y in rear_outline],np.array([ys[0],zs[0]]),step,(len(ys),len(zs)))[None,:,:]
# influence increases towards ends, fading completely in central cabin area
body=smmax(body,ff-.60*np.clip((X+2.27)/.70,0,1),.035)
body=smmax(body,rr-.60*np.clip((2.30-X)/.65,0,1),.035)
# Sculpt real fascia relief in the signed surface before extracting the mesh.
# Nose center is slightly recessed above the intake; corners retain a stronger shoulder.
frontWeight=np.exp(-((X+2.28)/.34)**2)
rearWeight=np.exp(-((X-2.29)/.30)**2)
intake=np.exp(-((Y-.265)/.085)**2)*np.exp(-(A/.58)**6)
frontSculpt= .040*intake + .022*np.exp(-((Y-.60)/.12)**2)*np.exp(-(A/.54)**4) + .023*np.exp(-((Y-.43)/.065)**2)*np.exp(-((A-.72)/.13)**2)
rearSculpt=.032*np.exp(-((Y-.65)/.13)**2)*np.exp(-(A/.58)**6)+.018*np.exp(-((Y-.19)/.075)**2)*np.exp(-(A/.72)**6)
body=body+frontWeight*frontSculpt+rearWeight*rearSculpt
# Low-amplitude body creases, sculpted into the surface rather than painted on.
sideWeight=np.exp(-((A-.89)/.16)**2)*np.exp(-(X/1.29)**6)
body+=sideWeight*(.012*np.exp(-((Y-.30)/.047)**2)-.013*np.exp(-((Y-.76)/.069)**2))
hoodWeight=np.exp(-((X+1.69)/.47)**2)*np.exp(-((Y-.86)/.19)**2)
body+=hoodWeight*(-.017*np.exp(-((A-.59)/.125)**2)+.010*np.exp(-((A-.36)/.16)**2))
# wheel arch voids through outer side walls: round cylindrical holes, with real inner wheel well
for axle in [-1.506,1.369]:
 r=np.sqrt((X-axle)**2+(Y-.338)**2)
 # only carve beyond inner shoulder, leave core and floor
 hole=np.maximum(r-.402,.565-A)
 body=smmax(body,-hole,.014)
# generate cabin from side roof traces and overhead belt envelope, with explicit front and rear cutoffs.
# x points in actual calibrated reference; roof profile is weighted average where both exist.
xx=xs
rp=np.nanmean(np.stack([r1(xx),r2(xx)]),axis=0)
# A/C pillar root positions mapped from overhead glass and side views. Front root ~ -1.17; rear ~1.88.
roofx=np.array([-1.24,-1.14,-.96,-.75,-.50,-.25,.0,.25,.50,.75,1.0,1.25,1.50,1.72,1.87,1.93])
roofy=np.array([.875,.945,1.085,1.22,1.335,1.412,1.445,1.437,1.415,1.37,1.31,1.235,1.145,1.06,.975,.91])
# replace central height using measured outlines; physical dimension fixes roof maximum
for i,x in enumerate(roofx):
 if -.95<=x<=1.5:
  v=np.interp(x,xx,np.nan_to_num(rp,nan=0));
  if v>.9:roofy[i]=.82*v+.18*roofy[i]
roofy+=np.maximum(0,1.445-roofy.max())*np.exp(-(roofx/.6)**2)
roofcurve=ip(roofx,roofy)
# greenhouse breadth at base and rail from actual top window outlines; explicitly tapered ends
# convert top plan traced window widths into physical stations, with shoulder overlap at front and rear
cabx=np.array([-1.28,-1.18,-1.00,-.80,-.50,-.2,.15,.5,.85,1.15,1.4,1.65,1.83,1.96])
cabw=np.array([.53,.70,.755,.772,.775,.775,.77,.763,.74,.72,.68,.61,.50,.28])
# cabin base spans side glass at belt; roof glass narrower (top view) and slopes away at edges
cabbase=np.array([.83,.84,.86,.875,.884,.894,.90,.91,.925,.945,.955,.965,.954,.92])
cw=ip(cabx,cabw);cb=ip(cabx,cabbase)
# cabin generated as separate continuous indexed patches; top and side materials have explicit boundaries.
# geometry from multi-view cross-section: front/rear longitudinal rake and roof cross section
# t is x fraction; v across canopy, edge curves vary x to round glass corners
parts={}
colors={'paint':[.91,.94,.95],'glass':[.10,.15,.19],'roof':[.042,.055,.071],'rubber':[.033,.037,.04],'alloy':[.39,.42,.45],'dark':[.065,.075,.085],'chrome':[.65,.70,.75],'headlamp':[.62,.73,.81],'tail':[.65,.025,.04],'brake':[.47,.065,.055]}
def add(role,v,f,n=None):
 v=np.asarray(v,float);f=np.asarray(f,int); q=v[f]; valid=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)>1e-10;f=f[valid]
 if not len(f):return
 if n is None:
  m=trimesh.Trimesh(v,f,process=False);n=m.vertex_normals
 n=np.asarray(n);parts.setdefault(role,[]).append((v[f].reshape(-1,3),n[f].reshape(-1,3)))
# mesh from SDF, explicit normals orientation
print('marching cubes',body.shape,flush=True)
body=gaussian_filter(body.astype(np.float32),2.8)
v,f,_,_=marching_cubes(body,0,spacing=(step,step,step),gradient_direction='ascent',step_size=3)
v+=np.array([xs[0],ys[0],zs[0]])
mesh=trimesh.Trimesh(v,f,process=False);mesh.fix_normals();v=mesh.vertices;f=mesh.faces;n=mesh.vertex_normals
print('body',len(f),mesh.bounds,flush=True)
add('paint',v,f,n)
# build ray projection maps from the actual signed field. The first intersection is interpolated.
def depth_map(axis,reverse):
 a=np.moveaxis(body,axis,-1); b=a<=0; idx=np.argmax(b[...,::-1] if reverse else b,axis=-1);valid=np.any(b,axis=-1)
 if reverse:idx=a.shape[-1]-1-idx
 j=np.clip(idx+(1 if reverse else -1),0,a.shape[-1]-1)
 aa=np.take_along_axis(a,idx[...,None],axis=-1)[...,0];bb=np.take_along_axis(a,j[...,None],axis=-1)[...,0]
 frac=np.clip(-aa/np.where(abs(bb-aa)<1e-8,1e-8,bb-aa),0,1); coords=[xs,ys,zs][axis]; out=coords[0]+(idx+frac*(j-idx))*step;out[~valid]=np.nan
 # fill tiny missing areas for boundary projection
 good=np.isfinite(out);nearest=distance_transform_edt(~good,return_distances=False,return_indices=True);out=out[tuple(nearest)];return RegularGridInterpolator(tuple(c for i,c in enumerate([xs,ys,zs]) if i!=axis),out,bounds_error=False,fill_value=None)
proj={key:(ax,sg,depth_map(ax,sg>0)) for key,ax,sg in [('front',0,-1),('rear',0,1),('left',2,1),('right',2,-1),('top',1,1)]}
def project(key,p,off=.003):
 ax,sg,fun=proj[key];p=np.atleast_2d(p);vv=np.empty((len(p),3));cols=[i for i in range(3) if i!=ax];vv[:,cols]=p;vv[:,ax]=fun(p)+sg*(off+.007);return vv
# front/rear/side masks rendered as tessellated material geometry, NOT copied textures.
# polygon triangulated by small grid with shapely clipping for precise edge.
from shapely.geometry import Polygon, box
from shapely.ops import triangulate

def polygon(role,key,pts,off=.003,spacing=.018):
 pts=np.asarray(pts)
 if len(pts)<=15 and role in ('headlamp','tail','dark'):
  for _ in range(2):
   nxt=np.roll(pts,-1,axis=0);pts=np.stack([.78*pts+.22*nxt,.22*pts+.78*nxt],1).reshape(-1,2)
 poly=Polygon(pts).buffer(0);lo=np.array(poly.bounds[:2]);hi=np.array(poly.bounds[2:]);verts=[];faces=[]
 for a in np.arange(lo[0],hi[0],spacing):
  for b in np.arange(lo[1],hi[1],spacing):
   cut=poly.intersection(box(a,b,a+spacing,b+spacing))
   if cut.is_empty:continue
   for tri in triangulate(cut):
    if not cut.covers(tri.representative_point()):continue
    co=np.asarray(tri.exterior.coords)[:3];p=project(key,co,off);j=len(verts);verts.extend(p);faces.append([j,j+1,j+2])
 if not faces:return
 v=np.array(verts);f=np.array(faces);ax,sg,_=proj[key];normal=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);rev=normal[:,ax]*sg<0;f[rev]=f[rev][:,[0,2,1]]
 # gradient normals from actual surface
 g=[]
 for i in range(3):
  pp=v.copy();pp[:,i]+=step;mm=v.copy();mm[:,i]-=step
  p=(pp-np.array([xs[0],ys[0],zs[0]]))/step;m=(mm-np.array([xs[0],ys[0],zs[0]]))/step
  g.append(map_coordinates(body,p.T,order=1,mode='nearest')-map_coordinates(body,m.T,order=1,mode='nearest'))
 n=np.array(g).T;n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
 # Reject projection spill onto surfaces facing a different direction. In the top lamp case,
 # choose only steep upward faces; front lamp owns the forward-facing fascia.
 threshold=.30 if key in ('front','rear') else .34 if key in ('left','right') else .50
 good=(n[f].mean(1)[:,ax]*sg)>threshold
 add(role,v,f[good],n)
from shapely.geometry import LineString
def line(role,key,pts,width=.004,off=.006):
 poly=LineString(pts).buffer(max(.008,width)/2,cap_style=1,join_style=1);polygon(role,key,list(poly.exterior.coords),off,.014)
# One curved headlamp housing, combining front and overhead contours in a shared oblique chart.
from scipy.spatial import ConvexHull
origin=np.array([xs[0],ys[0],zs[0]])
def field(p):return map_coordinates(body,((p-origin)/step).T,order=1,mode='nearest')
def smooth_closed(pts,iterations=2):
 pts=np.asarray(pts)
 for _ in range(iterations):
  nxt=np.roll(pts,-1,axis=0);pts=np.stack([.78*pts+.22*nxt,.22*pts+.78*nxt],1).reshape(-1,2)
 return pts

def lamp(sign,frontpoly,toppoly,rear=False):
 direction=np.array([.79,.30,sign*.54] if rear else [-.73,.48,sign*.48]);direction/=np.linalg.norm(direction)
 # basis for common chart: horizontal across lamp, perpendicular to view ray
 e1=np.cross([0,1,0],direction);e1/=np.linalg.norm(e1);e2=np.cross(direction,e1)
 front3=project('rear' if rear else 'front',frontpoly,-.007);top3=project(('left' if sign>0 else 'right') if rear else 'top',toppoly,-.007)
 center=np.mean(np.concatenate([front3,top3]),axis=0)
 coords=lambda p:np.stack([(p-center)@e1,(p-center)@e2],1)
 # convex envelope is intentional: combine the two silhouettes as a contiguous optical housing.
 pp=np.concatenate([coords(front3),coords(top3)]);hull=pp[ConvexHull(pp).vertices];hull=smooth_closed(hull,2)
 # generate ray origin and search for first intersection along the oblique ray.
 def cast(uv,off):
  base=center+uv[:,0,None]*e1+uv[:,1,None]*e2
  ts=np.linspace(.38,-.38,90);p=base[:,None,:]+ts[None,:,None]*direction;vals=field(p.reshape(-1,3)).reshape(len(base),-1)
  inside=vals<=0;idx=np.argmax(inside,axis=1);ok=np.any(inside,axis=1)&(idx>0)
  i=np.maximum(idx-1,0);j=idx;row=np.arange(len(base));a=vals[row,i];b=vals[row,j];t=ts[i]+np.clip(a/np.maximum(a-b,1e-8),0,1)*(ts[j]-ts[i]);v=base+(t+off)[:,None]*direction
  return v,ok
 def optical(role,pts,off):
  poly=Polygon(pts).buffer(0);lo=np.array(poly.bounds[:2]);hi=np.array(poly.bounds[2:]);uv=[];fs=[];spacing=.012
  for a in np.arange(lo[0],hi[0],spacing):
   for b in np.arange(lo[1],hi[1],spacing):
    cut=poly.intersection(box(a,b,a+spacing,b+spacing))
    if cut.is_empty:continue
    for tri in triangulate(cut):
     if not cut.covers(tri.representative_point()):continue
     j=len(uv);uv.extend(np.asarray(tri.exterior.coords)[:3]);fs.append([j,j+1,j+2])
  if not fs:return
  v,ok=cast(np.array(uv),off);fs=np.array(fs);fs=fs[ok[fs].all(1)];g=[]
  for i in range(3):
   q=v.copy();q[:,i]+=step;t=v.copy();t[:,i]-=step;g.append(field(q)-field(t))
  n=np.array(g).T;n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);facing=(n[fs].mean(1)@direction)>.12;fs=fs[facing];nn=np.cross(v[fs[:,1]]-v[fs[:,0]],v[fs[:,2]]-v[fs[:,0]]);rev=nn@direction<0;fs[rev]=fs[rev][:,[0,2,1]];add(role,v,fs,n)
 # dark surround and integrated reflector, then inner dark optical cavity.
 mid=hull.mean(0);optical('dark',hull,.008);optical('tail' if rear else 'headlamp',mid+(hull-mid)*.89,.011)
 # offset inner shape toward outer side; chrome/light perimeter remains continuous.
 inner=mid+(hull-mid)*np.array([.73,.53])+np.array([0,-.008]);optical('dark',inner,.014)
 if not rear:
  span=np.ptp(inner,axis=0);phi=np.linspace(0,2*np.pi,28,endpoint=False)
  for scale in [-.16,.12]:
   c=inner.mean(0)+[sign*span[0]*scale,0];rr=np.array([min(.035,span[0]*.14),min(.020,span[1]*.29)])
   optic=c+np.stack([np.cos(phi),np.sin(phi)],1)*rr
   optical('chrome',optic,.017);optical('headlamp',c+(optic-c)*.66,.019)
 else:
  # small clear strip inside red wraparound tail housing
  optical('chrome',mid+(hull-mid)*np.array([.57,.13])+np.array([0,-.012]),.017)

# parametric surface helpers with averaged vertex normals

def grid(role,func,us,vs,outward=None):
 u,vv=np.meshgrid(us,vs,indexing='ij');v=np.asarray(func(u,vv)).reshape(-1,3);k=len(vs);a=(np.arange(len(us)-1)[:,None]*k+np.arange(k-1)).ravel();f=np.concatenate([np.stack([a,a+k,a+k+1],1),np.stack([a,a+k+1,a+1],1)])
 if outward is not None:
  c=v[f].mean(1);ns=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);r=(ns*outward(c)).sum(1)<0;f[r]=f[r][:,[0,2,1]]
 m=trimesh.Trimesh(v,f,process=False);n=m.vertex_normals
 if isinstance(role,str):add(role,v,f,n)
 else:
  uvs=np.stack([u.ravel(),vv.ravel()],1)[f].mean(1);roles=role(uvs[:,0],uvs[:,1]);
  for r in set(roles):add(r,v,f[roles==r],n)
# cabin cross section from belt to roof: flatter top and sharply defined window shoulders.
# use measured side profile for roof peak and vary x of transverse sections near ends.
from scipy.interpolate import PchipInterpolator
crossV=np.array([0,.30,.55,.70,.78,.86,.93,1.]);crossY=np.array([1,.997,.979,.925,.80,.57,.31,0.]);crossZ=np.array([0,.32,.57,.70,.77,.85,.93,1.]);cy=ip(crossV,crossY);cz=ip(crossV,crossZ)
def cab(u,v):
 a0=abs(v);rail=.69+.22*np.exp(-((u+1.19)/.33)**2)+.13*np.exp(-((u-1.83)/.37)**2)
 a=np.where(a0<=.69,a0*rail/.69,rail+(a0-.69)*(1-rail)/.31);v=np.sign(v)*a; x=u+.16*a**3*np.exp(-((u+1.15)/.27)**2)-.20*a**3*np.exp(-((u-1.78)/.34)**2);xx=np.clip(x,cabx[0],cabx[-1]);w=cw(xx);base=cb(xx);top=roofcurve(np.clip(u,roofx[0],roofx[-1]));
 # ends follow hood/deck surface, tuck into shell instead of hovering
 z=np.sign(v)*w*cz(a); # base follows ray-cast upper shell, with a tiny overlap
 by=proj['top'][2](np.stack([xx.ravel(),z.ravel()],1)).reshape(u.shape)-.008
 base=np.minimum(base,by+.018)
 y=base+(np.maximum(top,base+.002)-base)*cy(a);return np.stack([xx,y,z],-1)
def cabmat(u,v):
 a=abs(v);r=np.full(u.shape,'glass',dtype='<U10');
 r[(a<.69)&(u>-.55-.025*a*a)&(u<.83+.04*a*a)]='roof'
 r[(a<.69)&((abs(u+.55+.025*a*a)<.013)|(abs(u-.83-.04*a*a)<.013))]='dark'
 r[(a>=.69)&(a<.735)]='paint';r[(a>=.735)&(a<.748)]='chrome'
 r[(a>.971)]='paint';r[(a>.957)&(a<=.971)]='chrome';r[(a>.748)&(a<.957)&(abs(u-(.08+(a-.75)*.34))<.023)]='dark'
 r[(a>.748)&(a<.957)&(abs(u-(1.14+(a-.75)*.22))<.018)]='dark'
 r[(u<-1.205+.16*a*a)|(u>1.89-.14*a*a)]='paint'
 return r
us=np.unique(np.r_[np.linspace(-1.24,1.93,150),roofx,[-.654,-.626,.816,.844]]);vs=np.unique(np.r_[np.linspace(-1,1,72),np.array([-.971,-.957,-.748,-.735,-.69,.69,.735,.748,.957,.971])]);grid(cabmat,cab,us,vs,lambda p:np.stack([np.zeros(len(p)),np.ones(len(p))*.6,np.sign(p[:,2])*.5],1))
# project detail landmarks directly from front, rear, sides, top. Symmetric where appropriate.
F=lambda pts,sign=1: [(fy(y),sign*fz(x)) for x,y in pts]
R=lambda pts,sign=1: [(ry(y),sign*rz(x)) for x,y in pts]
S=lambda pts: [(sx(x),sy(y)) for x,y in pts]
T=lambda pts,sign=1: [(tx(x),sign*tz(y)) for x,y in pts]
for sign in [-1,1]:
 # front lens from supplied front view. inset dark surround, chrome reflector and DRL.
 lens=[(1306,158),(1314,165),(1315,179),(1311,191),(1297,198),(1274,200),(1243,196),(1255,185),(1283,171)]
 topLens=[(792,400),(811,405),(830,419),(843,435),(852,462),(839,450),(824,430),(803,413)]
 lamp(sign,F(lens,sign),T(topLens,-sign))
 polygon('dark','front',F([(1268,233),(1315,231),(1314,239),(1296,243),(1282,242)],sign),.004)
 line('chrome','front',F([(1280,237),(1298,239),(1310,236)],sign),.004,.006)
 # rear lens with characteristic stepped optical shape
 rearLens=[(1303,528),(1312,533),(1317,546),(1314,558),(1294,561),(1282,552),(1233,551),(1240,538),(1258,532)]
 sideLens=[(832,851),(858,852),(878,858),(889,863),(886,872),(874,875),(855,867)]
 lamp(sign,R(rearLens,-sign),S(sideLens),rear=True)
 polygon('tail','rear',R([(1242,638),(1260,636),(1290,636),(1297,641),(1292,644),(1250,644)],sign),.005)
 key='left' if sign>0 else 'right'
 for pts in [[(349,855),(347,891),(348,942),(351,967),(359,978),(385,980),(645,980),(664,974),(679,959),(704,919),(733,866),(735,850)],[(554,852),(550,883),(548,920),(547,980)],[(353,990),(535,990),(652,990)]]:line('dark',key,S(pts),.0035,.004)
 for pts in [[(495,870),(531,866),(533,871),(524,874),(495,874)],[(666,865),(701,861),(704,866),(696,870),(666,870)]]:polygon('dark',key,S(pts),.006,.012)
 polygon('dark',key,S([(309,888),(335,885),(324,897)]),.005)
 # Tail lamp wraps through both rear and side views as one optical housing.
 line('dark',key,S([(859,877),(861,896),(851,908),(825,914)]),.003,.004)
 # side headlight edge links the two projected surfaces (small)
 # Side headlamp is visible from the front-projected curved surface; no duplicate layer.
 # hood seam based on overhead boundary, follows hood perimeter
 line('dark','top',T([(676,410),(713,409),(758,414),(797,428),(830,447),(851,477),(862,508),(865,537)],sign),.004,.004)
 # rear trunk seam on deck from plan view
 # Rear shut line is mapped from the rear view to avoid duplicate projected edges.
polygon('dark','front',F([(1063,269),(1069,261),(1090,257),(1230,257),(1252,261),(1259,269),(1254,274),(1068,274)]),.005)
for y in [263,267,270]:line('alloy','front',F([(1080,y),(1240,y)]),.003,.007)
# Hood seam is owned by top projection.
line('dark','rear',R([(1008,551),(1042,553),(1049,570),(1057,585),(1074,591),(1244,591),(1262,585),(1270,570),(1277,553),(1310,551)]),.004,.004)
line('dark','rear',R([(992,606),(1325,606)]),.003,.004)
polygon('dark','rear',R([(1021,669),(1040,660),(1277,660),(1297,669),(1291,676),(1028,676)]),.004)
# wheels with authentic 10-spoke wheel pattern from both profile images.
def revolve(role,x,sg,profile):
 pr=np.array(profile);u=np.linspace(0,2*np.pi,65);t=np.linspace(0,len(pr)-1,(len(pr)-1)*2+1)
 def fun(a,b):
  d=np.interp(b,np.arange(len(pr)),pr[:,0]);r=np.interp(b,np.arange(len(pr)),pr[:,1]);return np.stack([x+r*np.cos(a),.338+r*np.sin(a),sg*(.786+d)],-1)
 grid(role,fun,u,t,lambda p:np.stack([p[:,0]-x,p[:,1]-.338,sg*(abs(p[:,2])-.786)],1))
def ell(role,c,r):
 c=np.array(c);r=np.array(r);grid(role,lambda a,b:np.stack([np.cos(a)*np.cos(b),np.sin(b),np.sin(a)*np.cos(b)],-1)*r+c,np.linspace(0,2*np.pi,28),np.linspace(-np.pi/2,np.pi/2,14),lambda p:(p-c)/r**2)
for x in [-1.506,1.369]:
 for sg in [-1,1]:
  revolve('rubber',x,sg,[(-.12,.217),(-.12,.286),(-.102,.324),(-.065,.338),(.062,.338),(.105,.325),(.124,.292),(.125,.224)])
  revolve('alloy',x,sg,[(.125,.231),(.137,.231),(.138,.219),(.119,.207)])
  revolve('dark',x,sg,[(.090,.211),(.090,.001)]);revolve('alloy',x,sg,[(.101,.182),(.101,.001)])
  ell('brake',[x+.13,.365,sg*.899],[.045,.080,.025])
  for k in range(10):
   a=k*2*np.pi/10;p=lambda r,d,z:[x+r*np.cos(a+d),.338+r*np.sin(a+d),sg*(.786+z)]
   v=np.array([p(.055,-.17,.137),p(.217,-.105,.137),p(.217,.105,.137),p(.065,.16,.137)])
   add('alloy',v,[[0,1,2],[0,2,3]],np.tile([0,0,sg],(4,1)))
   v=np.array([p(.064,-.14,.139),p(.216,-.085,.139),p(.216,-.035,.139),p(.070,-.06,.139)])
   add('chrome',v,[[0,1,2],[0,2,3]],np.tile([0,0,sg],(4,1)))
  revolve('alloy',x,sg,[(.136,.060),(.146,.053),(.146,.001)])
  for k in range(5):
   a=k*2*np.pi/5;ell('dark',[x+.037*np.cos(a),.338+.037*np.sin(a),sg*.934],[.007,.007,.004])
# sculpted mirror housing anchored at side A pillar, no logos
for sg in [-1,1]:
 ell('dark',[-.91,.893,sg*.84],[.075,.031,.105]);
 def mir(a,b):
  t=np.cos(b);cx=-.875;z=sg*(.984+.013*np.cos(a)*t);return np.stack([cx+.138*np.cos(a)*t,z*0+.950+.058*np.sin(b),z+sg*.111*np.sin(a)*t],-1)
 grid(lambda a,b:np.where(b<-.23,'dark','paint'),mir,np.linspace(0,2*np.pi,42),np.linspace(-np.pi/2,np.pi/2,20),lambda p:(p-np.array([-.875,.950,sg*.984]))/np.array([.138,.058,.111])**2)
 ell('glass',[-.760,.951,sg*.984],[.014,.043,.085])
# output material-separated nonindexed mesh (builder schema)
packed={};stats={};allv=[]
enc=lambda a:base64.b64encode(np.asarray(a,dtype='<f4').tobytes()).decode('ascii')
for role,ls in parts.items():
 v=np.concatenate([p[0] for p in ls]);n=np.concatenate([p[1] for p in ls]);
 # align overall length to nominal, without moving wheel centers or altering track
 v[:,0]+=-.055*np.clip((-v[:,0]-1.506)/.79,0,1)**1.5+.033*np.clip((v[:,0]-1.369)/.945,0,1)**1.5;l=np.linalg.norm(n,axis=1);n[l<.001]=[0,1,0];n/=np.linalg.norm(n,axis=1)[:,None];ax=np.argmax(abs(n),axis=1);uv=np.column_stack([np.where(ax==0,v[:,2]/W+.5,v[:,0]/L+.5),np.where(ax==1,v[:,2]/W+.5,v[:,1]/H)])
 assert np.isfinite(v).all() and np.isfinite(n).all();packed[role]={'positions':enc(v),'normals':enc(n),'uv':enc(uv)};stats[role]=len(v)//3;allv.append(v)
base=Path(__file__).resolve().parent;source=(base/'js/gx3d-model.js').read_text();marker='/* GX3D_BAKED_MODEL3_START */';endmarker='/* GX3D_BAKED_MODEL3_END */';source=source.split(marker,1)[0]+marker+'\nconst bakedModel3='+json.dumps(packed,separators=(',',':'))+';\n'+endmarker+source.split(endmarker,1)[1];
# retain V13 generic mesh implementation and paint system; replace only baked Tesla materials
start=source.index('function importedModel3');end=source.index('function createVehicle',start)
old=source[start:end];old=old.replace('materials:{...materials}', 'materials:'+json.dumps(colors,separators=(',',':')))
# actual function has custom materials; inspect and patch return material object explicitly below
import re
old=re.sub(r'materials:\{\.\.\.materials[^}]*\}', 'materials:'+json.dumps(colors,separators=(',',':')),old)
source=source[:start]+old+source[end:];(base/'js/gx3d-model.js').write_text(source)
vv=np.concatenate(allv);report={'method':'Five-view traced silhouette SDF intersection with transverse shaping, independently reconstructed cabin, and multi-view projected geometric details; no external vehicle mesh/texture','triangles':stats,'bounds': [vv.min(0).tolist(),vv.max(0).tolist()],'source':'Tesla Model 3 Five-View Blueprint.png','limitations':'Drawings are inconsistent and not calibrated photos; curved surfaces and hidden details inferred. No claim of 90% likeness or print fitment. Source image not distributed.'};(base/'models3d/model3-reconstruction-report.json').write_text(json.dumps(report,indent=2));print(report,flush=True)
