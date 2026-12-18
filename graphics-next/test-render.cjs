// Rendering math from production and a small actual CPU-rendered mesh.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const B=require(path.resolve(process.argv[2]||'dist-ci','babylon.js'))
const source=fs.readFileSync(path.join(__dirname,'software.js'),'utf8'),ctx={window:{},Math,Float32Array,Uint8ClampedArray,WeakMap,Set}
vm.runInNewContext(source,ctx)
const norm=ctx.rwNormalMatrix
assert.equal(typeof norm,'function')
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b)
const transform=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2],m[1]*v[0]+m[5]*v[1]+m[9]*v[2],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]]
const mul=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]
for(const scale of [[2,5,.3],[-2,5,.3],[.6,1,1.9]]){
 for(let k=0;k<64;k++){
  const m=B.Matrix.Compose(new B.Vector3(...scale),B.Quaternion.RotationYawPitchRoll(k*.11,k*.07,k*.04),B.Vector3.Zero()).m
  const n=mul(norm(m),[1,1,1]),t=transform(m,[1,-1,0])
  close(n.reduce((a,x,i)=>a+x*t[i],0),0)
 }
}
const mirror=B.Matrix.Scaling(-2,3,4).m
close(norm(mirror)[0],-.5);close(norm(mirror)[4],1/3)
assert(norm(B.Matrix.Scaling(0,1,1).m).every(Number.isFinite))
close(ctx.rwFogAmount(17,17,66),0);close(ctx.rwFogAmount(41.5,17,66),.5);close(ctx.rwFogAmount(100,17,66),1)
close(ctx.rwWrapUV(-.2,1),.8);close(ctx.rwWrapUV(1.2,2),.8);close(ctx.rwWrapUV(1.2,0),1)
// Verify the actual rasterizer fogs a visible plane and respects its material opt-out.
const eng=new B.NullEngine(),sc=new B.Scene(eng)
sc.clearColor=new B.Color4(.1,.2,.3,1);sc.fogMode=B.Scene.FOGMODE_LINEAR;sc.fogStart=1;sc.fogEnd=5;sc.fogColor=new B.Color3(.8,.85,.9)
new B.HemisphericLight('sky',B.Vector3.Up(),sc)
new B.DirectionalLight('sun',new B.Vector3(0,-1,0),sc)
const cam=new B.FreeCamera('test',B.Vector3.Zero(),sc);cam.fov=1
const plane=B.MeshBuilder.CreatePlane('panel',{size:3},sc);plane.position.z=4
const mat=new B.StandardMaterial('panel',sc);mat.disableLighting=true;mat.emissiveColor=new B.Color3(.2,.3,.4);plane.material=mat
let image
const canvas={clientWidth:100,clientHeight:100,width:100,height:100,getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:i=>{image=i}})}
const draw=ctx.window.RitsaSoftware(canvas,B,sc,cam)
draw(0,false,null,0);const center=4*(50*100+50),fog=Array.from(image.data.slice(center,center+3))
mat.fogEnabled=false;draw(0,false,null,1);const clear=Array.from(image.data.slice(center,center+3))
assert(fog[0]>clear[0]+70&&fog[1]>clear[1]+60,'Fog must be visibly applied to geometry')
assert(Math.abs(clear[0]-51)<=1,'Fog-exempt material must retain color')
console.log('PASS: 192 scaled/mirrored normal transforms, UV wrapping, real CPU fog rasterization and material opt-out')
eng.dispose()
