import * as T from "three";

// The GLB batches the eyes, glasses and mouth by material. Build expression
// targets once in model space so the GPU can blend them during flight.
export function rigFace(head: T.Group, thought: T.Group) {
  const weights: number[][] = [];
  head.traverse(part => {
    if (!(part instanceof T.Mesh)) return;
    const color = part.material.name;
    if (color === "ffce39") return;
    const geometry = part.geometry;
    const pos = geometry.getAttribute("position");
    const [smile, focus, blink, glance] = Array.from({length:4}, () =>
      new T.Float32BufferAttribute(new Float32Array(pos.count * 3), 3));
    let used = false;
    for (let i=0; i<pos.count; i++) {
      const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
      if (color==="f76758" || (color==="1b1732" && y<.76)) {
        const u=(x-.01)/.19;
        // Raise the corners along the cheek and curve the tongue with them.
        const rise=.105*u*u-.022;
        smile.setXYZ(i,.025*u,rise-.24*(y-.66),.038+.045*u*u);
        focus.setXYZ(i,-.07*u-.032,.014-.71*(y-.66),.046);
      } else {
        const white=color==="fffdf2";
        const pupil=(color==="25203e" && z>.47) || (color==="1b1732" && z>.50);
        if (!white && !pupil) continue;
        const eye=Math.sign(x)*.2;
        const shine=white && z>.525 || white && Math.abs(x-eye)<.046 && y>1.015 && y<1.069 && z>.518;
        const u=(x-eye)/.19;
        blink.setXYZ(i, pupil ? (x-eye-.03)*.95-.03 : 0,
          .99-y+(pupil ? .23*(y-1)+.039-.083*((x-eye-.03)/.073)**2 : .045*(y-.99)),
          pupil ? .536-z+.3*(z-.51) : -.17);
        if (pupil || shine) {
          glance.setXYZ(i,.038,0,0);
          focus.setXYZ(i,0,-.025-.22*(y-1),0);
        } else {
          focus.setXYZ(i,0,-.23*(y-.99)+.028*Math.abs(u),0);
        }
      }
      used=true;
    }
    if (!used) return;
    geometry.morphTargetsRelative=true;
    geometry.morphAttributes.position=[smile,focus,blink,glance];
    part.updateMorphTargets();
    weights.push(part.morphTargetInfluences!);
  });

  const {damp,clamp}=T.MathUtils;
  let lastStep="", entered=0, joy=.85, focus=0, bubble=0, glance=0;
  let nextBlink=2.2;
  return (step:string, t:number, dt:number, active:number, gazeX:number) => {
    if (step!==lastStep) { lastStep=step; entered=t; }
    const age=t-entered;
    const asking=step==="5" && age<1.65 && active<.1;
    const celebrating=step==="3";
    const thinking=step==="2";
    const restingSmile=asking ? 0 : thinking ? 0 : step==="1" ? .48 : step==="4" ? .65 : 1;
    joy=damp(joy,Math.max(active,restingSmile),9,dt);
    focus=damp(focus,thinking ? 1-active : 0,10,dt);
    glance=damp(glance,clamp(gazeX+(thinking ? .66 : asking ? -1 : 0),-1,1),10,dt);
    if (t>nextBlink+.18) nextBlink=t+3.3+.75*Math.sin(t*2);
    const blink=Math.sin(Math.PI*clamp((t-nextBlink)/.18,0,1))**2;
    const happy=celebrating ? Math.sin(Math.PI*clamp(age/1.25,0,1))**.65 : 0;
    for (const w of weights) {
      w[0]=joy;
      w[1]=focus*(1-blink);
      w[2]=Math.max(blink,happy);
      w[3]=glance*(1-w[2]);
    }
    bubble=damp(bubble,asking ? 1 : 0,12,dt);
    thought.visible=bubble>.015;
    thought.scale.setScalar(bubble*(.94+.06*Math.cos(t*3)));
    return .13*focus-.15*bubble+.065*happy;
  };
}
