RMA.DNA3D = class {
  constructor(canvas){
    this.canvas=canvas; this.ctx=canvas.getContext("2d");
    this.sequence=RMA.CONFIG.demoDNA; this.yaw=0.5; this.pitch=-0.2; this.zoom=1;
    this.running=true; this.showBonds=true; this.showLabels=true; this.showBackbone=true;
    this.temperature=37; this.hover=null; this.dragging=false; this.last={x:0,y:0}; this.autoRotate=true;
    this.resize(); this.bind(); this.animate();
  }
  setSequence(seq){this.sequence=RMA.utils.cleanDNA(seq)||RMA.CONFIG.demoDNA}
  setTemperature(t){this.temperature=Number(t)}
  resize(){const r=this.canvas.getBoundingClientRect(), d=window.devicePixelRatio||1; this.canvas.width=r.width*d; this.canvas.height=r.height*d; this.ctx.setTransform(d,0,0,d,0,0); this.w=r.width;this.h=r.height}
  bind(){
    window.addEventListener("resize",()=>this.resize());
    this.canvas.addEventListener("pointerdown",e=>{this.dragging=true;this.canvas.parentElement.classList.add("dragging");this.last={x:e.clientX,y:e.clientY};this.canvas.setPointerCapture(e.pointerId)});
    const stopDrag=()=>{this.dragging=false;this.canvas.parentElement.classList.remove("dragging");};
    this.canvas.addEventListener("pointerup",stopDrag);
    this.canvas.addEventListener("pointercancel",stopDrag);
    this.canvas.addEventListener("pointerleave",()=>{if(!this.dragging){this.hover=null;document.getElementById("baseTooltip")?.classList.add("hidden");}});
    this.canvas.addEventListener("pointermove",e=>{
      if(this.dragging){this.yaw+=(e.clientX-this.last.x)*.008;this.pitch+=(e.clientY-this.last.y)*.008;this.pitch=RMA.utils.clamp(this.pitch,-1.3,1.3);this.last={x:e.clientX,y:e.clientY}}
      else this.findHover(e.offsetX,e.offsetY);
    });
    this.canvas.addEventListener("wheel",e=>{e.preventDefault();this.zoom=RMA.utils.clamp(this.zoom*(e.deltaY<0?1.08:.93),.55,2.5)});
  }
  project(x,y,z){
    const cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
    let x1=x*cy-z*sy, z1=x*sy+z*cy;
    let y1=y*cp-z1*sp, z2=y*sp+z1*cp;
    const f=520, depth=f/(f+z2*35);
    return {x:this.w/2+x1*35*this.zoom*depth,y:this.h/2-y1*35*this.zoom*depth,s:depth};
  }
  points(){
    const sep=1+Math.max(0,this.temperature-55)/45*1.5;
    const out=[];
    for(let i=0;i<this.sequence.length;i++){
      const a=i*RMA.CONFIG.angleStep, y=(i-this.sequence.length/2)*RMA.CONFIG.helixStep;
      const b=this.sequence[i], partner=RMA.CONFIG.complementary[b];
      const x=Math.cos(a)*RMA.CONFIG.baseRadius, z=Math.sin(a)*RMA.CONFIG.baseRadius;
      out.push({i,base:b,pair:partner,a:this.project(x*sep,y,z),b:this.project(-x*sep,y,-z)});
    }
    return out;
  }
  draw(){
    const c=this.ctx; c.clearRect(0,0,this.w,this.h);
    const grad=c.createRadialGradient(this.w/2,this.h/2,20,this.w/2,this.h/2,Math.max(this.w,this.h)*.6);grad.addColorStop(0,"#0c2235");grad.addColorStop(1,"#02060d");c.fillStyle=grad;c.fillRect(0,0,this.w,this.h);
    const pts=this.points();
    const drawLine=(p,q,color,width=1,alpha=1)=>{c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke();c.globalAlpha=1};
    for(let i=1;i<pts.length;i++){
      if(this.showBackbone){drawLine(pts[i-1].a,pts[i].a,"#4b7794",1.5,.8);drawLine(pts[i-1].b,pts[i].b,"#4b7794",1.5,.8)}
    }
    if(this.showBonds) for(const p of pts){drawLine(p.a,p.b,"#6b94ad",2,.7);drawLine(p.a,p.b,"#d9f6ff",.6,.55)}
    const bases=[];
    for(const p of pts){bases.push({...p,side:"A",pos:p.a});bases.push({...p,side:"B",pos:p.b})}
    bases.sort((u,v)=>u.pos.s-v.pos.s);
    for(const item of bases){
      const r=7*item.pos.s;
      c.beginPath();c.arc(item.pos.x,item.pos.y,r+4,0,Math.PI*2);c.fillStyle=RMA.CONFIG.baseColors[item.base]+"18";c.fill();
      c.beginPath();c.arc(item.pos.x,item.pos.y,r,0,Math.PI*2);c.fillStyle=RMA.CONFIG.baseColors[item.base];c.fill();
      if(this.showLabels){c.fillStyle="#06101a";c.font=`bold ${Math.max(7,r*1.15)}px Arial`;c.textAlign="center";c.textBaseline="middle";c.fillText(item.base,item.pos.x,item.pos.y)}
      if(this.hover && this.hover.i===item.i && this.hover.side===item.side){c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.arc(item.pos.x,item.pos.y,r+4,0,Math.PI*2);c.stroke()}
    }
    c.fillStyle="#7991a8";c.font="11px Arial";c.textAlign="left";c.fillText(`DNA: ${this.sequence.length} bp · ${this.temperature}°C`,14,22);
  }
  findHover(mx,my){
    const pts=this.points();let best=null,dist=Infinity;
    for(const p of pts) for(const [side,pos] of [["A",p.a],["B",p.b]]){const d=Math.hypot(mx-pos.x,my-pos.y);if(d<dist&&d<18){dist=d;best={i:p.i,base:side==="A"?p.base:p.pair,side,pos}}}
    this.hover=best;
    const tip=document.getElementById("baseTooltip");
    if(best){tip.classList.remove("hidden");tip.style.left=Math.min(mx+14,this.w-170)+"px";tip.style.top=Math.min(my+14,this.h-75)+"px";tip.innerHTML=`<b>Base ${best.base}</b><br>Vị trí: ${best.i+1}<br>Mạch: ${best.side==="A"?"1":"2"}<br>Liên kết: ${best.base==="A"||best.base==="T"?"2 H":"3 H"}`}
    else tip.classList.add("hidden");
  }
  animate(){
    if(this.autoRotate&&!this.dragging&&this.running)this.yaw+=.004;
    this.draw();requestAnimationFrame(()=>this.animate());
  }
};