// Scroll selects the route. A short chase smooths wheel input without intercepting it.
export function fly(guide: HTMLElement) {
  const trail=guide.querySelector("path");
  const ids=["cara-kerja","negosiasi","keputusan","manfaat","faq"];
  const sections=ids.map(id=>document.getElementById(id)!);
  const ticket=document.querySelector<HTMLElement>("[data-ticket]")!;
  const width=()=>document.documentElement.clientWidth;
  const clip=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max));
  let x=guide.dataset.entered ? width()-70 : width()+90, y=guide.dataset.entered ? innerHeight-88 : innerHeight*.48, size=1;
  guide.dataset.entered="yes";
  let frame=0, last=0;
  let points:number[][]=[];
  const history:number[][]=[];
  function layout(){
    const w=width(), h=innerHeight, mobile=w<901 || h<620;
    const [first,second,third,benefits,faq]=sections.map(el=>el.getBoundingClientRect().top+scrollY);
    const card=ticket.getBoundingClientRect();
    const start=card.top+scrollY;
    const edge=Math.max(58,(w-1230)/2+40);
    const end=Math.max(1,document.documentElement.scrollHeight-h);
    // Each stop is [scroll offset, viewport X, viewport Y, scale].
    points=mobile ? [
      [0,w-52,clip(start-10,100,h-65),1.08],
      [first*.33,55,h*.65,.84],[first*.68,w-54,h*.44,1],
      ...[first,second,third].flatMap(a=>[
        [a-h*.23,w-51,h*.23,.95],[a+h*.13,w-44,h*.73,.8]]),
      [benefits-h*.5,55,h*.65,.84]
    ] : [
      [0,card.left+card.width*.04,Math.max(126,start-12),1.1],
      [first*.21,w*.68,h*.61,.84],
      [first*.44,w*.37,h*.49,1.14],
      [first*.65,edge+60,h*.29,.85],
      [first-h*.18,w*.505,h*.46,.92],
      [second-h*.57,w*.52,h*.32,.83],
      [second-h*.26,w*.74,h*.12,.9],
      [second+h*.01,w-edge,h*.27,.82],
      [third-h*.52,w-edge,h*.63,.9],
      [third-h*.21,w*.65,h*.83,.76],
      [third+h*.04,w*.50,h*.61,1],
      [benefits-h*.54,w*.5,h*.32,.96],
      [faq-h*.53,edge+150,h*.48,.88]
    ];
    points=points.filter((p,i)=>i===0 || (p[0]>0 && p[0]<end)).sort((a,b)=>a[0]-b[0]);
    points.push([end,mobile?w-48:w*.33,mobile?h-66:h*.51,mobile ? .85 : 1]);
    dirty=true;
    wake();
  }
  // Re-evaluate resting space on scroll, never during the WebGL render loop.
  const content=document.querySelectorAll<HTMLElement>(
    "main h1,main h2,main h3,main p,main a,main summary,main small,[data-scene],footer"
  );
  let restingY=0;
  let dirty=true;
  function safeHeight(x:number,y:number,r:number){
    const blocks=Array.from(content,el=>el.getBoundingClientRect())
      .filter(b=>b.height && b.bottom>0 && b.top<innerHeight && b.left<x+r && b.right>x-r);
    const fits=(at:number)=>!blocks.some(b=>b.bottom>at-r && b.top<at+r);
    if(fits(y)) return y;
    const options=blocks.flatMap(b=>[b.top-r,b.bottom+r])
      .filter(at=>at>r && at<innerHeight-r && fits(at));
    return options.sort((a,b)=>Math.abs(a-y)-Math.abs(b-y))[0] ?? y;
  }
  function move(now:number){
    frame=0;
    const offset=Math.max(0,scrollY);
    const i=points.findIndex(p=>p[0]>offset);
    const b=i<0?points.length-1:i;
    const a=points[b-1], next=points[b];
    const t=clip((offset-a[0])/Math.max(1,next[0]-a[0]),0,1);
    const mix=(j:number)=>a[j]+(next[j]-a[j])*t*t*(3-2*t);
    const k=1-Math.exp(-Math.min(now-last,50)/ 105);
    last=now;
    const small=width()<901 || innerHeight<620;
    if(dirty){
      restingY=small && offset>0 ? safeHeight(mix(1),mix(2),38*mix(3)) : mix(2);
      dirty=false;
    }
    // A curved path between anchors, reversible in both scroll directions.
    const arc=Math.sin(t*Math.PI)**2;
    const curve=small?0:arc*Math.min(62,Math.abs(next[1]-a[1])*.23);
    const dx=mix(1)-x,dy=restingY-curve-y;
    x+=dx*k; y+=dy*k; size+=(mix(3)-size)*k;
    guide.dataset.turn=String(clip(dx/160,-1,1));
    guide.dataset.dive=String(clip(dy/140,-1,1));
    const lean=clip(dx*.085,-13,13);
    guide.style.setProperty("--flight","translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%) rotate("+lean+"deg) scale("+size+")");
    if(Math.hypot(dx,dy)>3) history.unshift([x,y,now]);
    while(history.length && now-history[history.length-1][2]>390) history.pop();
    trail?.setAttribute("d",history.length>1?"M"+history.map(p=>p[0]+","+p[1]).join(" L"):"");
    if(history.length || Math.hypot(dx,dy)>.3 || Math.abs(mix(3)-size)>.005) wake();
  }
  function wake(){if(!frame) frame=requestAnimationFrame(move);}
  function scroll(){dirty=true;wake();}
  const observer=new ResizeObserver(layout);
  observer.observe(document.body);
  layout();
  window.addEventListener("resize",layout);
  window.addEventListener("scroll",scroll,{passive:true});
  return ()=>{
    window.removeEventListener("scroll",scroll);
    window.removeEventListener("resize",layout);
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
