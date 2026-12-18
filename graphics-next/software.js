// Inverse-transpose of the world's linear transform. Scaling a building in
// one direction must not skew its surface normals or reverse them on mirrors.
function rwNormalMatrix(m){
 const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10]
 const A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=c*h-b*i,E=a*i-c*g,F=b*g-a*h,G=b*f-c*e,H=c*d-a*f,I=a*e-b*d
 const det=a*A+b*B+c*C
 if(!Number.isFinite(det)||Math.abs(det)<1e-12)return [1,0,0,0,1,0,0,0,1]
 const k=1/det
 return [A*k,B*k,C*k,D*k,E*k,F*k,G*k,H*k,I*k]
}
// Match Babylon's linear fog interval, but keep the sky/backdrop exempt.
function rwFogAmount(z,start,end){
 if(!(end>start))return 0
 return Math.max(0,Math.min(1,(z-start)/(end-start)))
}
function rwWrapUV(v,mode){
 if(mode===1)return v-Math.floor(v)
 if(mode===2){const n=v-Math.floor(v/2)*2;return n>1?2-n:n}
 return Math.min(1,Math.max(0,v))
}
// CPU fallback for browsers without WebGL. Rasterize the same Babylon scene,
// including the animated glTF meshes, textures, depth testing and near clipping.
window.RitsaSoftware=(canvas,B,scene,cam)=>{
 const ctx=canvas.getContext('2d',{alpha:false}),cache=new WeakMap()
 let W,H,f,fb,depth,img,eye,sy,cy,sp,cp,points,fogStart,fogEnd,fogR,fogG,fogB
 const lin=c=>Math.pow(Math.max(0,c),1/2.2)
 function texture(tex){
  if(!tex?.getContext)return null
  let a=cache.get(tex)
  if(!a){let c=tex.getContext(),{width:w,height:h}=c.canvas;a={w,h,d:c.getImageData(0,0,w,h).data};cache.set(tex,a)}
  return a
 }
 const minZ=.058
 function cut(a,b){
  let k=(minZ-a[2])/(b[2]-a[2]);return a.map((v,i)=>v+(b[i]-v)*k)
 }
 function tri(a,b,c,mat){
  if(a[2]<minZ||b[2]<minZ||c[2]<minZ){
   let p=[],prev=c
   for(let v of [a,b,c]){if((prev[2]<minZ)!==(v[2]<minZ)){let r=cut(prev,v);r[2]=minZ;p.push(r)}if(v[2]>=minZ)p.push(v);prev=v}
   if(p.length>2)tri(p[0],p[1],p[2],mat)
   if(p.length===4)tri(p[0],p[2],p[3],mat)
   return
  }
  let ia=1/a[2],ib=1/b[2],ic=1/c[2]
  let ax=W*.5+f*a[0]*ia,ay=H*.5-f*a[1]*ia,bx=W*.5+f*b[0]*ib,by=H*.5-f*b[1]*ib,cx=W*.5+f*c[0]*ic,cy=H*.5-f*c[1]*ic
  let l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bt=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
  if(l>r||t>bt)return
  let area=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if(Math.abs(area)<.025)return
  let au=(by-cy)/area,av=(cx-bx)/area,bu=(cy-ay)/area,bv=(ax-cx)/area
  let {tex,R,G,Bl,alpha,lit,fog,us,vs,uo,vo,wu,wv}=mat
  for(let y=t;y<=bt;y++){
   let p=au*(l-cx)+av*(y-cy),q=bu*(l-cx)+bv*(y-cy)
   for(let x=l;x<=r;x++,p+=au,q+=bu){
    if(p<-.00001||q<-.00001||p+q>1.00001)continue
    let A=p*ia,D=q*ib,C=(1-p-q)*ic,iz=A+D+C,j=y*W+x
    if(iz<=depth[j])continue
    let u=1/iz,rad=1,cr=R,cg=G,cb=Bl,opacity=1
    if(a.length>6){
     cr=255*(A*a[6]+D*b[6]+C*c[6])*u
     cg=255*(A*a[7]+D*b[7]+C*c[7])*u
     cb=255*(A*a[8]+D*b[8]+C*c[8])*u
    }
    if(tex){
     let tx=(A*a[3]+D*b[3]+C*c[3])*u,ty=1-(A*a[4]+D*b[4]+C*c[4])*u
     if(mat.cloth)ty=1-ty
     tx=rwWrapUV(tx*us+uo,wu);ty=rwWrapUV(ty*vs+vo,wv)
     let m=((Math.min(tex.h-1,Math.max(0,ty*tex.h|0))*tex.w)+Math.min(tex.w-1,Math.max(0,tx*tex.w|0)))*4
     cr=tex.d[m]*(mat.cloth?cr/255:1);cg=tex.d[m+1]*(mat.cloth?cg/255:1);cb=tex.d[m+2]*(mat.cloth?cb/255:1);opacity=tex.d[m+3]/255
    }
    if(opacity<(mat.cutout?.39:.003))continue
    if(mat.cutout)opacity=1
    if(lit){
     rad=(A*a[5]+D*b[5]+C*c[5])*u
     let warm=0
     for(let k=0;k<points.length;k++){
      let o=points[k],dx=(x-W*.5)*u/f-o.x,dy=(H*.5-y)*u/f-o.y,dz=u-o.z
      let g=Math.max(0,1-(dx*dx+dy*dy+dz*dz)*o.inv)
      warm+=g*g*o.i
     }
     if(mat.cloth){rad=.79+.35*rad;warm=Math.min(.09,warm*.28)}
     cr*=rad+warm;cg*=rad+warm*.8;cb*=rad+warm*.56
    }
    if(fog&&u>fogStart){const q=rwFogAmount(u,fogStart,fogEnd);cr+=(fogR-cr)*q;cg+=(fogG-cg)*q;cb+=(fogB-cb)*q}
    if(!alpha)depth[j]=iz
    j*=4;fb[j]=cr*opacity+fb[j]*(1-opacity);fb[j+1]=cg*opacity+fb[j+1]*(1-opacity);fb[j+2]=cb*opacity+fb[j+2]*(1-opacity)
   }
  }
 }
 function view(x,y,z){
  x-=eye.x;y-=eye.y;z-=eye.z
  const zz=x*sy+z*cy
  return [x*cy-z*sy,y*cp+zz*sp,zz*cp-y*sp]
 }
 function mesh(o){
  if(!o.isEnabled()||!o.isVisible||!o.material||!o.getTotalVertices())return
  if(o.name.startsWith('GLB/')){
   o.computeWorldMatrix(true)
   const {centerWorld:c,radiusWorld:r}=o.getBoundingInfo().boundingSphere
   const [X,Y,Z]=view(c.x,c.y,c.z)
   if(Z+r<minZ||Math.abs(X)>r+(Z+r)*.5*W/f||Math.abs(Y)>r+(Z+r)*.5*H/f)return
  }
  const m=o.material
  if(o.skeleton){window.RitsaExpressions(o);o.skeleton.prepare();o.applySkeleton(o.skeleton)}
  let wm=o.computeWorldMatrix(true).m,p=o.getVerticesData('position'),n=o.getVerticesData('normal'),uv=o.getVerticesData('uv'),col=o.getVerticesData('color'),ix=o.getIndices()
  if(!n||!p||!ix)return
  const base=m.albedoColor||m.diffuseColor,unlit=m.disableLighting
  let tex=m.rwPixels||texture(m.diffuseTexture),color=unlit&&!tex?m.emissiveColor:base
  let power=m.albedoColor?lin:v=>v
  const map=m.albedoTexture||m.diffuseTexture,nm=rwNormalMatrix(wm)
  let mat={tex,fog:scene.fogMode===B.Scene.FOGMODE_LINEAR&&m.fogEnabled!==false,us:map?.uScale??1,vs:map?.vScale??1,uo:map?.uOffset??0,vo:map?.vOffset??0,wu:map?.wrapU??0,wv:map?.wrapV??0,cutout:m.name==='Fronds'||m.transparencyMode===B.Material.MATERIAL_ALPHATEST,R:255*power(color.r),G:255*power(color.g),Bl:255*power(color.b),lit:!unlit,cloth:!!m.rwPixels,alpha:!!m.disableDepthWrite}
  const verts=[]
  for(let i=0,k=0;i<p.length;i+=3,k++){
   let x=p[i],y=p[i+1],z=p[i+2]
   let v=view(x*wm[0]+y*wm[4]+z*wm[8]+wm[12],x*wm[1]+y*wm[5]+z*wm[9]+wm[13],x*wm[2]+y*wm[6]+z*wm[10]+wm[14])
   x=n[i];y=n[i+1];z=n[i+2]
   let nx=x*nm[0]+y*nm[1]+z*nm[2],ny=x*nm[3]+y*nm[4]+z*nm[5],nz=x*nm[6]+y*nm[7]+z*nm[8]
   const d=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=d;ny*=d;nz*=d
   let sun=Math.max(0,-nx*.38+ny*.77-nz*.49)
   v.push(uv?uv[k*2]:0,uv?uv[k*2+1]:0,.75*scene.lights[0].intensity+ny*.081+sun*.47*scene.lights[1].intensity)
   if(col){let j=k*(col.length*3/p.length);v.push(lin(col[j]),lin(col[j+1]),lin(col[j+2]))}
   verts.push(v)
  }
  for(let i=0;i<ix.length;i+=3){
   let a=verts[ix[i]],b=verts[ix[i+1]],c=verts[ix[i+2]]
   if(a[2]<minZ&&b[2]<minZ&&c[2]<minZ)continue
   
   tri(a,b,c,mat)
  }
 }
 let blurCanvas,blurCtx,still
 return (quality,moving,portrait,time)=>{
  let scale=Math.min(1,(moving?[350,460,590]:[520,760,1060])[quality]/Math.max(canvas.clientWidth,canvas.clientHeight))
  let w=Math.max(1,Math.round(canvas.clientWidth*scale)),h=Math.max(1,Math.round(canvas.clientHeight*scale))
  if(W!==w||H!==h){canvas.width=W=w;canvas.height=H=h;img=ctx.createImageData(W,H);fb=img.data;depth=new Float32Array(W*H)}
  f=.5*H/Math.tan(cam.fov*.5);eye=cam.position;sy=Math.sin(cam.rotation.y);cy=Math.cos(cam.rotation.y);sp=Math.sin(cam.rotation.x);cp=Math.cos(cam.rotation.x)
  fogStart=scene.fogStart;fogEnd=scene.fogEnd;fogR=255*scene.fogColor.r;fogG=255*scene.fogColor.g;fogB=255*scene.fogColor.b
  const hero=portrait?new Set(portrait.getChildMeshes()):null
  window.RitsaSkinFrame(scene)
  if(still&&still.root===portrait&&time>still.time&&W===still.w&&H===still.h&&cam.fov===still.fov){
   fb.set(still.color);depth.set(still.z)
   for(const body of hero)mesh(body)
   ctx.putImageData(img,0,0)
   return
  }
  still=null
  for(let y=0;y<H;y++){
   let j=y*W*4,b=scene.clearColor
   for(let i=j;i<j+W*4;i+=4){fb[i]=b.r*218+60*y/H;fb[i+1]=b.g*230+42*y/H;fb[i+2]=b.b*256;fb[i+3]=255}
  }
  depth.fill(0)
  points=scene.lights.slice(2).map(o=>{let [x,y,z]=view(o.position.x,o.position.y,o.position.z);return {x,y,z,inv:1/o.range**2,i:o.intensity*.236}})
  // Babylon 7.54.3 deduplicates CPU skinning by scene frame, not by render id.
  // This fallback owns the draw loop and never calls Scene.render().

  for(let alpha of [false,true])for(let o of scene.meshes)if(!hero?.has(o)&&!!o.material?.disableDepthWrite===alpha)mesh(o)
  if(hero){
   // Blur only the surroundings. Keep per-pixel depth for counters and props.
   if(!blurCanvas||blurCanvas.width!==W||blurCanvas.height!==H){
    blurCanvas=document.createElement('canvas');blurCanvas.width=W;blurCanvas.height=H
    blurCtx=blurCanvas.getContext('2d',{alpha:false})
   }
   blurCtx.putImageData(img,0,0)
   ctx.save();ctx.filter='blur('+Math.max(1.6,H*.005)+'px)'
   ctx.drawImage(blurCanvas,-5,-5,W+10,H+10);ctx.restore()
   const color=ctx.getImageData(0,0,W,H).data
   still={root:portrait,w:W,h:H,fov:cam.fov,time,color,z:depth.slice()}
   fb.set(color)
   for(const body of hero)mesh(body)
  }
  ctx.putImageData(img,0,0)
 }
}

window.RitsaSkinFrame=scene=>{
 scene._frameId++
 scene.incrementRenderId()
}

// Babylon CPU skinning starts from its bind positions each frame.
// Apply sparse position deltas first, without accumulating previous expressions.
const rwFaces=new WeakMap()
window.RitsaExpressions=body=>{
 const manager=body.morphTargetManager
 if(!manager)return
 let face=rwFaces.get(body)
 if(!face){
  const pos=body.setPositionsForCPUSkinning(),base=pos.slice(),targets=[]
  for(let i=0;i<manager.numTargets;i++){
   const target=manager.getTarget(i),p=target.getPositions(),index=[],delta=[]
   if(!p)continue
   for(let j=0;j<p.length;j++)if(Math.abs(p[j]-base[j])>1e-6){
    index.push(j);delta.push(p[j]-base[j])
   }
   targets.push({target,index,delta})
  }
  face={pos,base,targets};rwFaces.set(body,face)
 }
 const {pos,base,targets}=face
 pos.set(base)
 for(const {target,index,delta} of targets)if(target.influence)
  for(let j=0;j<index.length;j++)pos[index[j]]+=target.influence*delta[j]
}
