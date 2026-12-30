/* Earth-fixed east/north/up vectors; W3C intrinsic Z-X-Y device rotation. */
(function(root){
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI,norm=x=>(x%360+360)%360,delta=(a,b)=>norm(a-b+180)-180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),R=6371000;
function geo(a,b){const p=rad(a.lat),q=rad(b.lat),dl=rad(delta(b.lon,a.lon)),dp=q-p;const h=clamp(Math.sin(dp/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(dl/2)**2,0,1);return {distance:2*R*Math.asin(Math.sqrt(h)),bearing:norm(deg(Math.atan2(Math.sin(dl)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(dl))))};}
function destination(p,b,d){const t=rad(b),a=rad(p.lat),l=rad(p.lon),k=d/R;const lat=Math.asin(clamp(Math.sin(a)*Math.cos(k)+Math.cos(a)*Math.sin(k)*Math.cos(t),-1,1));return {lat:deg(lat),lon:delta(deg(l+Math.atan2(Math.sin(t)*Math.sin(k)*Math.cos(a),Math.cos(k)-Math.sin(a)*Math.sin(lat))),0)};}
function rotateScreen(r,u,f,angle=0){const c=Math.cos(rad(angle)),s=Math.sin(rad(angle));return {r:r.map((v,i)=>v*c-u[i]*s),u:u.map((v,i)=>r[i]*s+v*c),f};}
function device(alpha,beta,gamma,screenAngle=0,headingCorrection=0){const a=rad(alpha-headingCorrection),b=rad(beta),g=rad(gamma),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
return rotateScreen([ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg],[-sa*cb,ca*cb,sb],[-ca*sg-sa*sb*cg,-sa*sg+ca*sb*cg,-cb*cg],screenAngle);}
function simulated(heading,pitch,roll=0){const h=rad(heading),p=rad(pitch);return rotateScreen([Math.cos(h),-Math.sin(h),0],[-Math.sin(h)*Math.sin(p),-Math.cos(h)*Math.sin(p),Math.cos(p)],[Math.sin(h)*Math.cos(p),Math.cos(h)*Math.cos(p),Math.sin(p)],roll);}
function angles(b){const f=b.f;const h=norm(deg(Math.atan2(f[0],f[1]))),p=deg(Math.asin(clamp(f[2],-1,1)));const base=simulated(h,p);return {heading:Math.hypot(f[0],f[1])<.005?null:h,pitch:p,roll:deg(Math.atan2(-dot(b.r,base.u),dot(b.r,base.r)))};}
function project(g,height,b,rect,fov){const a=rad(g.bearing),v=[g.distance*Math.sin(a),g.distance*Math.cos(a),height],x=dot(v,b.r),y=dot(v,b.u),z=dot(v,b.f),f=rect.h/2/Math.tan(rad(fov)/2);if(z<=.01)return {visible:false,depth:z,f};const px=rect.x+rect.w/2+f*x/z,py=rect.y+rect.h/2-f*y/z;return {visible:px>=rect.x&&px<=rect.x+rect.w&&py>=rect.y&&py<=rect.y+rect.h,x:px,y:py,depth:z,f};}
root.ARMath={rad,deg,norm,delta,clamp,dot,geo,destination,device,simulated,angles,project};
})(typeof window==='undefined'?globalThis:window);
