import { rigFace } from "./mascotFace";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export async function mount(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const { scene: model } = await new GLTFLoader().loadAsync("/maskot.glb");
  const disposeModel = () => model.traverse(node => {
    if (node instanceof T.Mesh) {
      node.geometry.dispose();
      [node.material].flat().forEach(m => m.dispose());
    }
  });
  if (signal.aborted) return disposeModel();

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.55, 2.55, 2.55, -2.55, .1, 30);
  camera.position.z = 8;
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setSize(320,320,false);
  const key = new T.DirectionalLight(0xfff7ee, 2.2);
  key.position.set(-3,5,5);
  const rim = new T.DirectionalLight(0xc7eeff, 2);
  rim.position.set(3,2,-3);
  scene.add(new T.HemisphereLight(0xffffff,0xffedd8,1.65), key, rim, model);
  model.position.set(.14,-.16,0);

  // The exported meshes share a world origin. Rotate each around its own joint.
  function joint(name:string, x:number, y:number, z:number) {
    const pivot = new T.Group();
    pivot.position.set(x,y,z);
    model.add(pivot);
    // GLTFLoader strips punctuation from names used as animation tracks.
    const part = model.getObjectByName(T.PropertyBinding.sanitizeNodeName(name));
    if(!part) throw new Error("Missing mascot joint: "+name);
    pivot.attach(part);
    return pivot;
  }
  const left=joint("Wing.L",-.26,.35,-.23);
  const right=joint("Wing.R",.34,.38,-.23);
  const arm=joint("Arm.R",.37,.36,.04);
  const head=joint("Head",.05,.53,0);
  const otherArm=joint("Arm.L",-.27,.36,.04);
  const legL=joint("Leg.L",-.17,-.48,.03);
  const legR=joint("Leg.R",.25,-.48,.03);
  const tail=joint("Tail",0,-.42,-.19);
  const thought=joint("Thought",-1,1.55,0);
  const express=rigFace(head,thought);
  // Flex the tips and their decorative ridges together. The root stays fixed.
  const tips: number[][]=[];
  for(const wing of [left,right]){
    wing.traverse(part=>{
      if(!(part instanceof T.Mesh)) return;
      const geometry=part.geometry;
      const pos=geometry.getAttribute("position");
      const bend=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3);
      for(let i=0;i<pos.count;i++){
        const span=T.MathUtils.clamp(Math.abs(pos.getX(i)-wing.position.x)/1.18,0,1);
        bend.setXYZ(i,0,.115*span*span,-.16*span*span);
      }
      geometry.morphTargetsRelative=true;
      geometry.morphAttributes.position=[bend];
      part.updateMorphTargets();
      if(part.morphTargetInfluences) tips.push(part.morphTargetInfluences);
    });
  }
  const guide=canvas.closest("aside");
  const button=canvas.parentElement;
  const {sin,cos,PI}=Math;
  const {clamp,damp}=T.MathUtils;
  let frame=0, last=0, active=0, time=0, wingPhase=0;
  let tempo=2.35, orbit=0;
  let yaw=0, dive=0, drag=0, gazeX=0, gazeY=0;
  let pointer: {x:number;y:number}|null=null;
  let waveStart=0, previousStep=guide?.dataset.step;
  function greet(){waveStart=time;}
  function forget(){pointer=null;}
  window.addEventListener("pointermove",e=>{
    if(e.pointerType==="mouse") pointer={x:e.clientX,y:e.clientY};
  },{signal,passive:true});
  window.addEventListener("blur",forget,{signal});
  document.documentElement.addEventListener("pointerleave",forget,{signal});
  button?.addEventListener("pointerenter",greet,{signal});
  button?.addEventListener("click",greet,{signal});

  function draw(now:number) {
    if(signal.aborted || document.hidden) return;
    frame=requestAnimationFrame(draw);
    const dt=last ? Math.min(.05,(now-last)/1000) : 1/60;
    last=now;
    time+=dt;
    const t=time;
    const flying=guide?.dataset.flying==="true";
    const step=guide?.dataset.step;
    const engaged=button?.matches(":hover, :focus-visible, [aria-expanded=true]");
    active=damp(active,engaged?1:0,10,dt);
    const pointing=flying && ["1","2","3"].includes(step ?? "");
    if(step!==previousStep){
      if(step==="3") greet();
      previousStep=step;
    }

    // Let the head lead, then let the feet and abdomen catch up on landing.
    yaw=damp(yaw,flying?Number(guide.dataset.turn || 0):0,11,dt);
    dive=damp(dive,flying?Number(guide.dataset.dive || 0):0,10,dt);
    drag=damp(drag,yaw,5,dt);
    const speed=Math.min(1,Math.hypot(yaw,dive));
    let lookX=0,lookY=0;
    if(pointer){
      const rect=canvas.getBoundingClientRect();
      const dx=pointer.x-rect.left-rect.width/2;
      const dy=pointer.y-rect.top-rect.height/2;
      const weight=clamp(1-Math.hypot(dx,dy)/520,0,1)*(1-speed);
      lookX=clamp(dx/135,-1,1)*weight;
      lookY=clamp(dy/135,-1,1)*weight;
    }
    gazeX=damp(gazeX,lookX,9,dt);
    gazeY=damp(gazeY,lookY,9,dt);

    const phase=t-waveStart;
    const wave=phase<1.65 ? sin(PI*phase/1.65)**.6 : 0;
    // Integrating the rate preserves the phase when the mascot accelerates.
    tempo=damp(tempo,2.35+1.05*speed+.22*wave+.1*sin(t*1.6),6,dt);
    wingPhase=(wingPhase+dt*2*PI*tempo)%(2*PI);
    const stroke=wingPhase+.12*sin(wingPhase);
    const lift=sin(stroke);
    const sweep=.34+.12*speed;
    const twist=.22+.38*cos(stroke-.25);
    left.rotation.set(.09*cos(stroke),twist,-sweep*lift,"ZXY");
    right.rotation.set(.09*cos(stroke),-twist,sweep*lift,"ZXY");
    for(const weight of tips) weight[0]=-cos(stroke-.18);
    const bob=sin(t*2.55);
    model.position.set(.14+.095*sin(t*1.4),-.17+.119*bob-.023*sin(stroke-.7),0);
    orbit=damp(orbit,flying && step==="0" && innerWidth>900 && innerHeight>=620 ? 1:0,6,dt);
    canvas.style.translate=(orbit*(5-14*cos(t*.9)))+"% "+(orbit*(-12-4*sin(t*1.8)))+"%";
    model.rotation.set(.16*dive+.044*cos(t*2.55),
      -.1+.13*sin(t*1.5)+yaw*.76+gazeX*.16,
      .065*sin(t*2.1)-.11*yaw+.06*wave);
    const tilt=express(step ?? "0",t,dt,active,gazeX);
    head.rotation.set(gazeY*.31+.06*sin(t*3.2)+wave*.08*sin(phase*8),
      gazeX*.4+yaw*.15,.075*cos(t*2.7)+active*.13+tilt);
    thought.position.y=1.55+.075*sin(t*2.55-1);
    thought.rotation.z=.09*sin(t*1.9);
    thought.scale.setScalar(.94+.06*cos(t*3)+active*.08);

    arm.rotation.z=damp(arm.rotation.z,
      (pointing ? .4 : .1*sin(t*2))*(1-wave)+wave*(1.12+.4*sin(phase*13))+.18*active,17,dt);
    otherArm.rotation.z=.14*sin(t*2.55-.6)-.22*wave-.24*drag;
    legL.rotation.set(.16*sin(t*3.6),0,.14*sin(t*2.55-.9)-.38*drag);
    legR.rotation.set(-.16*sin(t*3.6),0,-.14*sin(t*2.55-.9)-.38*drag);
    tail.rotation.set(.14*sin(t*2.55-1.35),-.34*drag,.12*cos(t*2.55)-.27*drag+.15*dive);
    renderer.render(scene,camera);
    if(canvas.style.backgroundImage!=="none") canvas.style.backgroundImage="none";
  }
  function resume() {
    cancelAnimationFrame(frame);
    last=0;
    if(!document.hidden) frame=requestAnimationFrame(draw);
  }
  document.addEventListener("visibilitychange",resume,{signal});
  canvas.addEventListener("webglcontextlost",()=>{canvas.style.backgroundImage="";cancelAnimationFrame(frame);},{signal});
  canvas.addEventListener("webglcontextrestored",resume,{signal});
  signal.addEventListener("abort",()=>{
    cancelAnimationFrame(frame);
    canvas.style.translate="";
    canvas.style.backgroundImage=""; disposeModel();
    renderer.dispose();
  },{once:true});
  resume();
}
