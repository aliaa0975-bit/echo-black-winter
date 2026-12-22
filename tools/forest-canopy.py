import numpy as np, json, sys
from pathlib import Path
root=Path.cwd()
def attributes(asset,id,part):
 d=root/asset
 j=json.load(open(d/(asset+'.gltf')))
 p=j['meshes'][id]['primitives'][part]
 def arr(i):
  a=j['accessors'][i];b=j['bufferViews'][a['bufferView']]
  dtype={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]
  dim={'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]
  return np.memmap(d/(asset+'.bin'),dtype=dtype,mode='r',offset=b.get('byteOffset',0)+a.get('byteOffset',0),shape=(a['count'],dim))
 return [arr(p['attributes'][a]) for a in ['POSITION','NORMAL','TEXCOORD_0']]+[arr(p['indices']).reshape((-1,3))]
def connected(t):
 hi=np.maximum.accumulate(np.max(t,axis=1))
 lo=np.minimum.accumulate(np.min(t,axis=1)[::-1])[::-1]
 cuts=np.nonzero(hi[:-1]<lo[1:])[0]
 return np.r_[0,hi[cuts]+1,hi[-1]+1].astype('i4'),np.r_[0,cuts+1,len(t)]
def groups(t):
 edges,faces=connected(t)
 wood=np.diff(edges)>10
 idx=np.r_[np.nonzero(wood&~np.r_[False,wood[:-1]])[0],len(wood)]
 return edges[idx],faces[idx]
# Group the scanned/modeled twig clusters in the source mesh. A group
# consists of the wood stems and all subsequent little needles. SVD fits
# each repeat of the same sprig to the prototype's coordinate frame.
import ctypes as C, subprocess
from scipy.ndimage import gaussian_filter
out=Path(sys.argv[1]).resolve()
bake=C.CDLL(str(root/"bake.so"))
ptr=C.c_void_p
bake.draw.argtypes=[ptr,ptr,ptr,C.c_int,ptr,C.c_int,ptr,C.c_float,C.c_float]
bake.save.argtypes=[C.c_char_p,C.c_int]
def source(m,part):
    mesh=json.loads((root/m/(m+'.gltf')).read_text())
    material=mesh['materials'][mesh['meshes'][0]['primitives'][part]['material']]
    texture=material.get('pbrMetallicRoughness',{}).get('baseColorTexture')
    if texture:
        path=mesh['images'][mesh['textures'][texture['index']]['source']]['uri']
    else:
        path='textures/'+m+('_trunk_a' if m=='fir_tree_01' else '_branches')+'_diff_1k.jpg'
    args=['convert',str(root/m/path)]
    if 'twig' in path:
        mask=root/m/'mask.jpg'
        if not mask.exists():
            mask=root/m/'mask.png'
            if not mask.exists():
                subprocess.run(['ffmpeg','-loglevel','error','-i',str(root/m/'alpha.png'),'-frames:v','1','-pix_fmt','gray',str(mask)],check=True)
        args += [str(mask),'-alpha','off','-compose','CopyOpacity','-composite']
    colors=subprocess.check_output(args+['-depth','8','-resize','1024x1024!','rgba:-'])
    assert len(colors)==1024*1024*4
    return colors
def render(xyz,uv,tri,col,view,light=.94,edge=.09):
    pos,st,faces,mat=[np.ascontiguousarray(a,dtype=t) for a,t in zip((xyz,uv,tri,view),('<f4','<f4','<u4','<f4'))]
    bake.draw(pos.ctypes.data,st.ctypes.data,faces.ctypes.data,len(tri),C.c_char_p(col),1024,mat.ctypes.data,light,edge)
def finish(name,width,height,rate,mobile):
    file=root/(name+'.rgba')
    bake.save(str(file).encode(),rate)
    assert file.stat().st_size==4*width*height
    # Game atlases are generated directly by the CPU rasterizer. WebP is
    # just the delivery codec. The alpha plane stays lossless.
    cmd=['convert','-size',str(width)+'x'+str(height),'-depth','8','rgba:'+str(file)]
    for lite in [False,True]:
        dst=out/('low' if lite else '')/(name+'.webp')
        subprocess.run(cmd+(['-resize',str(mobile)+'x'] if lite else [])+['-quality','90','-define','webp:exact=true',str(dst)],check=True)
        print(dst.name,'kb',dst.stat().st_size//1024)
def unit(a):
    return a/max(1e-8,np.linalg.norm(a))
def camera(x,y,z,center,x0,y0,u,v,sx,sy):
    origin=np.array([x0+sx/2,y0+sy/2,0])
    mat=np.array([x*sx/u,-y*sy/v,z])
    return np.column_stack((mat,origin-mat@center))
species=[('fir_tree_01','crown',2,19.12,7.52),('fir_sapling_medium','young',1,9.,5.87)]
def grove():
    # Three orthographic views of each crown at distance. The skeleton is
    # left out on mature trees, which stream a separate collision-aligned
    # trunk to the same cutoff distance.
    W,H,M=512,1024,4
    bake.start(W*3*M,H*2*M)
    for row,(name,tag,part,h,span) in enumerate(species):
        for j in ([0,3,2] if row==0 else [0,1,2]):
            v,n,uv,t=attributes(name,0,j)
            colors=source(name,j)
            for i in range(3):
                a=i*np.pi/3
                view=camera(np.array([np.cos(a),0,np.sin(a)]),np.array([0,1,0]),np.array([-np.sin(a),0,np.cos(a)]),
                    np.array([0,h/2,0]),W*i*M,H*row*M,span,h,W*M,H*M)
                render(v,uv,t,colors,view,1.01 if j==part else .77,.063)
        print('baked distance',tag)
    finish('canopy',3*W,H*2,M,768)
def foliage():
    # Three local projections for each of the eleven sprig shapes. Two
    # projections are retained up close, with folded strips for parallax.
    W,H,M=256,256,3
    bake.start(W*6*M,H*6*M)
    page=0
    for row,(name,tag,part,h,span) in enumerate(species):
        v,n,uv,t=attributes(name,0,part)
        colors=source(name,part)
        e,f=groups(t)
        assert e[0]==0 and e[-1]==len(v)
        bounds=np.array([span,h,span])
        low=np.array([-span/2,0,-span/2])
        probes=np.array([48,96,48])
        voxel=lambda x:np.clip(((x-low)/bounds*probes).astype(int),0,probes-1)
        density=np.zeros(probes,dtype=np.float32)
        np.add.at(density,tuple(voxel(v[::31]).T),1)
        density=gaussian_filter(density,sigma=2.35)
        density/=np.percentile(density[density>1],92)
        clouds=[]
        for size in dict.fromkeys(np.diff(e)):
            groupsOfSameSize=np.where(np.diff(e)==size)[0]
            i=groupsOfSameSize[0]
            A=v[e[i]:e[i+1]].astype(float)
            center=A.mean(axis=0)
            A-=center
            u,s,axes=np.linalg.svd(A,full_matrices=False)
            y=axes[0];x=axes[1]
            card=[]
            for rotation in range(3):
                a=np.pi*rotation/3
                right=np.cos(a)*x+np.sin(a)*axes[2]
                forward=np.cross(right,y)
                m=np.column_stack((right,y,forward))
                pts=A@m
                b=pts.min(axis=0);zmax=pts.max(axis=0)
                mid=(zmax+b)*.5;l=(zmax-b)*1.067
                X=page%6;Y=page//6;page+=1
                view=camera(right,y,forward,m@mid,X*W*M,Y*H*M,l[0],l[1],W*M,H*M)
                render(A,uv[e[i]:e[i+1]],t[f[i]:f[i+1]]-int(e[i]),colors,view,1.04,.18)
                card.append((m,mid,l,X,Y))
            norm=np.linalg.norm(A[::9])
            for i in groupsOfSameSize:
                B=v[e[i]:e[i+1]:9].astype(float)
                origin=B.mean(axis=0)
                B-=origin
                left,_,right=np.linalg.svd(A[::9].T@B)
                orient=left@right
                scale=np.linalg.norm(B)/norm
                origin-=A[::9].mean(axis=0)@orient*scale
                ao=.45+.5*np.exp(-1.49*density[tuple(voxel(origin))])
                clouds.append((card,orient,scale,origin,ao))
        for lite in [False,True]:
            vertices=[];normals=[];uvs=[];faces=[]
            for i,(cards,R,scale,origin,ao) in enumerate(clouds):
                # Thin evenly by branch, independent of camera and frame.
                seed=((i+1)*.61803398874989)%1
                if lite and seed>(.58 if row==0 else .88):continue
                inflate=(1.48 if row==0 else 1.27) if lite else 1.
                sides=1 if lite else 2 if row==0 else 3
                nseg=(1 if row==0 else 2) if lite else (2 if row==0 else 3)
                for j in range(sides):
                    m,mid,l,X,Y=cards[(j+i)%3]
                    reorient=m.T@R
                    base=len(vertices)
                    normal=reorient[2]
                    if normal[1]<0:normal=-normal
                    for k in range(nseg+1):
                        f0=k/nseg
                        sag=(.21 if i%2 else -.24)*l[2]*(1.-(2*f0-1)**2)
                        for side in (0,1):
                            local=mid+[l[0]*(side-.5)*inflate,l[1]*(f0-.5)*inflate,sag]
                            vertices.append(local@reorient*scale+origin)
                            normals.append(normal*ao)
                            uvs.append([(X+side)/6.,1-(Y+1-f0)/6.])
                        if k:
                            a=base+2*k
                            faces.extend([a-2,a-1,a,a-1,a+1,a])
            size=len(vertices)
            assert 0<size<=65535
            path=root/(tag+('-mobile' if lite else '')+'.sprigs')
            with path.open('wb') as fp:
                np.array([size,len(faces)],dtype='<u4').tofile(fp)
                np.array(vertices,dtype='<f4').tofile(fp)
                np.array(normals,dtype='<f4').tofile(fp)
                np.array(uvs,dtype='<f4').tofile(fp)
                np.array(faces,dtype='<u4').tofile(fp)
            print(path.name,'vertices',size,'triangles',len(faces)//3)
    finish('sprigs',W*6,H*6,M,768)
if __name__=='__main__':
    foliage()
    grove()
