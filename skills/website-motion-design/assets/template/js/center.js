// One lit, depth-tested mesh. All presets share the same pointer and spring inputs.
function createCenter(ctx, surface, clamp, shape) {
  const sin=Math.sin,cos=Math.cos,vertices=[],triangles=[]
  const pi=Math.PI
  function orient(rx,rz){
    const c=cos(rx),s=sin(rx),p=cos(rz),q=sin(rz)
    return (x,y,z,nx,ny,nz,material,tone=0,wash=0)=>{
      const v=c*y-s*z,w=c*ny-s*nz
      vertices.push([p*x-q*v,q*x+p*v,c*z+s*y,p*nx-q*w,q*nx+p*w,c*nz+s*ny,
        0,0,0,0,0,0,material,tone,wash])
      return vertices.length-1
    }
  }
  function mesh(cols,rows,visit){
    let prior
    for(let j=0;j<=rows;j++){
      const row=[]
      for(let i=0;i<=cols;i++){
        const k=visit(i/cols,j/rows,i,j)
        row.push(k)
        if(j&&i)triangles.push([prior[i-1],prior[i],row[i-1]],[prior[i],row[i-1],k])
      }
      prior=row
    }
  }
  function book(){
    const add=orient(.72,-.12)
    for(const hand of [-1,1]){
      const leaf=(s,j,k)=>{
        const cover=k===0
        const x=s*(cover?.69:.664-.007*k),v=j*2-1
        const fold=.22*(1-Math.exp(-5.8*s))-.125*s*s
        const lift=cover?.48:.53+.1*k
        const wave=cover?0:.007*sin(k*1.8+hand)
        const bend=fold*lift+s*wave
        const slope=(1.276*Math.exp(-5.8*s)-.25*s)*lift+wave
        const z=(cover?-.118:-.102+.027*k)+bend
        const corner=clamp((s-.919)/.081)
        const y=v*((cover?.463:.434)-.055*(1-Math.sqrt(1-corner*corner)))
        return [hand*x,y,z,-slope*hand/.635]
      }
      for(let k=0;k<=5;k++){
        const thickness=k?.021:.032
        for(const dir of [1,-1])mesh(40,3,(s,j)=>{
          const [x,y,z,n]=leaf(s,j,k),l=dir/Math.hypot(1,n)
          return add(x,y,z-(dir<0?thickness:0),l*n,0,l,k?4:3,k===5?0:k?-25:-5,s)
        })
        for(let side=0;side<3;side++)mesh(side===2?2:40,2,(u,d)=>{
          const [x,y,z]=leaf(side===2?1:u,side===2?u:side,k)
          const n=(d-.5)*.94,f=Math.sqrt(1-n*n)
          return add(x,y,z-d*thickness,side===2?hand*f:0,side===2?0:(side?f:-f),-n,5,k===0?-42:0,d)
        })
      }
      // A few printed rules wrap across the curvature of the open pages.
      for(let j=0;j<6;j++){
        const line=j===0?.025:.012
        mesh(24,1,(u,v)=>{
          const a=.192+u*(j===5?.41:j===0?.485:.612)
          const [x,y,z,n]=leaf(a,.228+.103*j+v*line,5)
          const l=1/Math.hypot(1,n)
          return add(x,y,z+.003,n*l,0,l,4,j===0?-65:-34,a)
        })
      }
      mesh(4,3,(u,v)=>{
        const [x,y,z]=leaf(u*.105,v,0)
        return add(x,y,z+.055,0,0,1,5,-16,u)
      })
    }
    mesh(12,26,(u,v)=>{
      const y=.265+v*(.342-.066*(1-Math.abs(2*u-1)))
      const x=.12*(u-.5)+.016+.047*v*v
      const z=.157+.021*sin(u*pi)-.093*clamp((y-.405)/.183)
      return add(x,y,z,.35*(u-.5),.34*v,.93,2,(u<.11||u>.89)?22:0)
    })
  }
  // Sweep a circular section around a closed curve. The normal in the XY
  // plane and its cross product with the unit tangent give a periodic frame.
  function sweep(add,curve,radius,material){
    mesh(144,24,(u,v)=>{
      const t=u*2*pi,a=v*2*pi
      const [x,y,z,dx,dy,dz]=curve(t)
      const l=Math.hypot(dx,dy),m=Math.hypot(dx,dy,dz)
      const nx=-dy/l*cos(a)-dz/m*dx/l*sin(a)
      const ny= dx/l*cos(a)-dz/m*dy/l*sin(a)
      const nz=l/m*sin(a)
      return add(x+radius*nx,y+radius*ny,z+radius*nz,nx,ny,nz,material,0,v)
    })
  }
  function loop(){
    const add=orient(.26,-.21)
    sweep(add,t=>[
      .197*(sin(t)+2*sin(2*t)),.197*(cos(t)-2*cos(2*t)),.234*sin(3*t),
      .197*(cos(t)+4*cos(2*t)),.197*(-sin(t)+4*sin(2*t)),.702*cos(3*t)
    ],.126,6)
  }
  function planet(){
    const add=orient(.44,-.38)
    mesh(72,40,(u,v)=>{
      const a=u*2*pi,b=(v-.5)*pi
      const nx=cos(a)*cos(b),ny=sin(b),nz=sin(a)*cos(b)
      return add(.45*nx,.45*ny,.45*nz,nx,ny,nz,7,0,v)
    })
    for(const [r,tube,mat] of [[.61,.036,6],[.7,.011,3]]){
      sweep(add,t=>[r*cos(t),0,r*sin(t),-r*sin(t),0,r*cos(t)],tube,mat)
    }
  }
  const build={loop,planet,book}
  build[shape]()
  const N=612,side=surface(N,N),where=side.getContext('2d')
  const frame=where.createImageData(N,N),rgba=frame.data,depth=new Float32Array(N*N)
  function triangle(i,j,k){
    const a=vertices[i],b=vertices[j],c=vertices[k]
    const x=a[6],y=a[7],u=b[6]-x,v=b[7]-y,r=c[6]-x,s=c[7]-y
    const det=u*s-v*r
    if(Math.abs(det)<.0001)return
    const x0=Math.max(0,Math.ceil(Math.min(x,b[6],c[6]))),x1=Math.min(N-1,Math.floor(Math.max(x,b[6],c[6])))
    const y0=Math.max(0,Math.ceil(Math.min(y,b[7],c[7]))),y1=Math.min(N-1,Math.floor(Math.max(y,b[7],c[7])))
    const ds=s/det,dv=-v/det
    for(let yy=y0;yy<=y1;yy++){
      let m=((x0-x)*s-r*(yy-y))/det,n=(u*(yy-y)-v*(x0-x))/det
      for(let xx=x0;xx<=x1;xx++,m+=ds,n+=dv){
        let o=1-m-n
        if(m<-.00001||n<-.00001||o<-.00001)continue
        let h=yy*N+xx,z=o*a[8]+m*b[8]+n*c[8]
        if(depth[h]>z)continue
        depth[h]=z
        h*=4
        rgba[h]=o*a[9]+m*b[9]+n*c[9]
        rgba[h+1]=o*a[10]+m*b[10]+n*c[10]
        rgba[h+2]=o*a[11]+m*b[11]+n*c[11]
        rgba[h+3]=251
      }
    }
  }
  function light(px,py,pz){
    const A=cos(px),B=sin(px),C=cos(py),D=sin(py),E=cos(pz),F=sin(pz)
    const m=C*E,n=-C*F,p=D,r=A*F+B*D*E,s=A*E-B*D*F,q=-B*C
    const l=B*F-A*D*E,h=B*E+A*D*F,g=A*C
    for(const a of vertices){
      const x=a[0],y=a[1],z=a[2],X=a[3],Y=a[4],Z=a[5]
      const u=m*x+n*y+p*z,v=r*x+s*y+q*z,w=l*x+h*y+g*z
      const nx=m*X+n*Y+p*Z,ny=r*X+s*Y+q*Z,nz=l*X+h*Y+g*Z
      const sc=N*1.97/(5.4-w)
      a[6]=N*.5+sc*u;a[7]=N*.5+sc*v;a[8]=w
      const view=nz-.185*(u*nx+v*ny),facing=clamp(view)
      const material=a[12],bias=a[13],detail=a[14]
      const sky=-.43*nx-.78*ny+.36*nz
      const key=clamp(.5+.59*sky)
      const rim=1-facing
      const reflected=2*ny*facing+.18*v
      const shine=clamp(1-Math.abs(reflected+.76+.34*nx-.13*u)/.235)
      const stripLight=clamp(1-Math.abs(reflected-.52+.76*nx+.4*v)/.103)
      let val=0,blue=0,plum=0
      if(material===6){
        const spec=clamp((sky-.74)*5)
        val=65+105*key+51*shine+86*stripLight+69*spec+64*rim
        blue=64+75*(1-key)
        plum=28-19*key
      }else if(material===7){
        const bands=sin(38*detail+1.5*sin(13*detail))
        val=65+163*key+8*bands+26*rim+21*shine
        blue=32+44*rim
        plum=-20+18*key
      }else if(material===2){
        const sparkle=clamp((sky-.79)*6)
        val=64+30*key+110*sparkle+27*shine+17*stripLight+bias
        blue=151;plum=94
      }else if(material===3){
        const h=reflected+.24*nx-.26*u
        const dark=clamp(1-Math.abs(h-.16)/.32)
        const edge=clamp(1-Math.abs(facing-.29)/.15)
        const soft=clamp(1-Math.abs(h+.42)/.51)
        val=162+34*sky+57*soft-51*dark+55*shine+54*stripLight+53*edge+26*rim-13*v
        blue=18+20*dark+14*rim
        plum=clamp(.35+u+.4*ny)*(26*dark+15*rim)+5
      }else if(material===4){
        val=208+26*sky-24*nx+14*shine+bias-63*Math.pow(1-detail,5)-14*v
        blue=14;plum=5
      }else{
        val=154+51*sky+59*shine+39*stripLight+bias+28*(1-detail)
        blue=20;plum=7
      }
      a[9]=val-.37*blue+plum
      a[10]=val-.27*plum
      a[11]=val+blue*.82+plum*.36
    }
  }
  let stamp=''
  return function(x,y,height,rx,ry,rz){
    const view=[rx,ry,rz].map(x=>Math.round(x*650)).join('/')
    if(view!==stamp){
      light(rx,ry,rz)
      depth.fill(-100);rgba.fill(0)
      for(let k=0;k<triangles.length;k++){
        const f=triangles[k]
        triangle(f[0],f[1],f[2])
      }
      where.putImageData(frame,0,0)
      stamp=view
    }
    ctx.globalAlpha=1
    const span=height*2.64
    ctx.save()
    ctx.imageSmoothingEnabled=true
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(side,x-span/2,y-span/2,span,span)
    ctx.restore()
  }
}
