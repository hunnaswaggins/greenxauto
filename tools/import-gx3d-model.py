#!/usr/bin/env python3
"""Offline converter: material-separated static GLB -> existing GreenXAuto mesh API.
Requires Python 3, numpy, trimesh. No network calls. Never copies source textures.
Review asset rights, badges, physical scale and visual quality before deployment.
"""
import argparse, base64, hashlib, json, re
from pathlib import Path
import numpy as np
import trimesh

ROLES={'paint','glass','roof','rubber','alloy','dark','chrome','headlamp','tail','brake'}
ID='tesla-model3-2017-2023-v1'
START='/* GX3D_BAKED_MODEL3_START */'; END='/* GX3D_BAKED_MODEL3_END */'

def fail(msg): raise SystemExit(msg)
def vec(a): return base64.b64encode(np.asarray(a,dtype='<f4').tobytes()).decode('ascii')
def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('glb',type=Path);p.add_argument('--inspect',action='store_true');p.add_argument('--config',type=Path);p.add_argument('--editor',type=Path,default=Path('js/gx3d-model.js'));p.add_argument('--report',type=Path,default=Path('models3d/model3-import-report.json'))
 a=p.parse_args()
 if a.glb.suffix.lower()!='.glb': fail('Use a static, uncompressed GLB exported from Blender or other trusted modeler.')
 scene=trimesh.load(a.glb,force='scene',process=False)
 entries=[]
 for node in scene.graph.nodes_geometry:
  tf,key=scene.graph[node];m=scene.geometry[key];mat=getattr(getattr(m.visual,'material',None),'name',None) or '(unnamed)';entries.append((node,key,mat,tf,m))
 if a.inspect:
  print(json.dumps({'bounds':scene.bounds.tolist(),'parts':[{'node':n,'geometry':k,'material':m,'triangles':len(g.faces)} for n,k,m,t,g in entries]},indent=2));return
 if not a.config:fail('Provide --config after inspecting the mesh and assigning materials explicitly.')
 cfg=json.loads(a.config.read_text());required=['source','rights','badgeFreeReviewed','nose','materials'];
 if any(k not in cfg for k in required) or cfg['badgeFreeReviewed'] is not True or not str(cfg['rights']).strip() or not str(cfg['source']).strip():fail('Record source, redistribution/public display rights and explicit badge-free review first.')
 nose={'+X':[1,0,0],'-X':[-1,0,0],'+Z':[0,0,1],'-Z':[0,0,-1]}.get(cfg['nose'])
 if nose is None:fail('Source GLB must be Y-up; nose must be +X, -X, +Z or -Z.')
 n=np.array(nose);rot=np.stack([-n,[0,1,0],np.cross([0,1,0],n)])
 groups={};removed=[];bounds=[];partinfo=[]
 for node,key,mat,tf,m in entries:
  role=cfg.get('nodes',{}).get(node,cfg['materials'].get(mat))
  if role is None:fail(f'Unmapped part: {node!r} (material {mat!r}); assign role or explicitly skip after inspection.')
  if role=='skip':removed.append({'node':node,'material':mat});continue
  if role not in ROLES:fail(f'Unknown material role: {role}')
  v=trimesh.transform_points(m.vertices,tf)@rot.T; normal=np.asarray(m.vertex_normals)@np.linalg.inv(tf[:3,:3])@rot.T
  normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-12)
  faces=np.asarray(m.faces).copy()
  if np.linalg.det(tf[:3,:3])<0:faces=faces[:,[0,2,1]]
  q=v[faces];nr=normal[faces];valid=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)>1e-12;q=q[valid];nr=nr[valid]
  if not len(q):continue
  if not np.isfinite(q).all() or not np.isfinite(nr).all():fail('Nonfinite geometry or normals.')
  groups.setdefault(role,[]).append((q.reshape(-1,3),nr.reshape(-1,3)));bounds.append(q.reshape(-1,3));partinfo.append({'node':node,'material':mat,'role':role,'triangles':len(q)})
 for role in ['paint','glass','rubber','alloy','headlamp','tail']:
  if role not in groups:fail(f'Required separately assigned role is absent: {role}')
 allv=np.concatenate(bounds);lo=allv.min(0);hi=allv.max(0);span=hi-lo
 if span[0]<=0:fail('Zero length.')
 scale=4.695/span[0];center=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]);actual=span*scale
 if not 1.30<=actual[1]<=1.60 or not 1.70<=actual[2]<=2.25:fail(f'Unexpected dimensions after scale {actual.tolist()}; check orientation and remove surrounding objects.')
 packed={};triangles=0
 for role,items in groups.items():
  v=(np.concatenate([x for x,y in items])-center)*scale;nr=np.concatenate([y for x,y in items]);triangles+=len(v)//3
  axis=np.argmax(abs(nr),axis=1);uv=np.column_stack([np.where(axis==0,v[:,2]/1.85+.5,v[:,0]/4.695+.5),np.where(axis==1,v[:,2]/1.85+.5,v[:,1]/1.445)])
  packed[role]={'positions':vec(v),'normals':vec(nr),'uv':vec(uv)}
 if triangles>300000:fail(f'{triangles:,} triangles exceeds browser budget of 300,000. Retopologize/simplify without losing paint boundaries first.')
 data=json.dumps(packed,separators=(',',':'));source=a.editor.read_text()
 if START not in source or END not in source:fail('This editor does not contain the GX3D baked mesh integration; install the update first.')
 new=source.split(START,1)[0]+START+'\nconst bakedModel3='+data+';\n'+END+source.split(END,1)[1];a.editor.write_text(new)
 report={'id':ID,'source':cfg['source'],'rights':cfg['rights'],'badgeFreeReviewed':True,'sourceSha256':hashlib.sha256(a.glb.read_bytes()).hexdigest(),'sourceNose':cfg['nose'],'triangleCount':triangles,'actualBoundsMeters':actual.tolist(),'uniformScale':scale,'parts':partinfo,'excludedParts':removed,'texturesImported':False,'notes':'Material roles assigned by human. Badge and license assertions are not automatic clearance. Editor uses provisional planar decal projection.'}
 a.report.parent.mkdir(parents=True,exist_ok=True);a.report.write_text(json.dumps(report,indent=2)+'\n');print(f'Prepared {triangles:,} triangles, {len(packed)} materials. Editor file: {a.editor}. Report: {a.report}.')
if __name__=='__main__': main()
