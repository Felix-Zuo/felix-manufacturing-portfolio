import {leadFrame} from "./LeadFrame";

// A single camera cursor owns each junction. No imperative animations on a
// timeout, no copies of the project UI. Reversing a gesture runs the very
// same positions backwards. Geometry is read only when two prints meet.
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;
function band(t:number,a:number,b:number){
  const k=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return k*k*(3-2*k);
}
type Point={x:number;y:number};
const translate=(x:number,y:number)=>"translate3d("+x+"px,"+y+"px,0)";
type Move={draw(t:number):void;dispose():void};

export function printMatch(a:HTMLElement,b:HTMLElement,top:number,w:number,h:number,light:boolean):Move|null {
  const tag=b.dataset.plane;
  if(!tag || !b.hasAttribute("data-exhibit"))return null;
  const incoming=b.querySelector<HTMLElement>("[data-artwork]")!;
  const outgoing=a.querySelector<HTMLElement>("[data-artwork]");
  const get=(el:Element)=>{
    const r=el.getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2-top,w:r.width,h:r.height};
  };
  const centre=(el:Element)=>get(el.querySelector("[data-joint]")??el);
  const windowIn=get(incoming);
  const windowOut=outgoing?get(outgoing):get(a.querySelector("[data-chart-camera]")??a);
  // Registration points on the actual drawings. The carrier may be anywhere
  // on its route, including halfway through an interrupted departure.
  const pin=outgoing?centre(outgoing):get(a.querySelector("[data-ship] image")??a);
  const landing=centre(incoming);
  const short=w<850||h<480;
  const trim=short ? .55 : light ? .76 : 1;
  const size=Math.min(w,h);
  const restore:(()=>void)[]=[];
  const moving=(el:HTMLElement)=>{
    const {transform,translate,opacity,willChange,transformOrigin,clipPath}=el.style;
    restore.push(()=>Object.assign(el.style,{transform,translate,opacity,willChange,transformOrigin,clipPath}));
    el.style.willChange="transform, opacity";
    return el.style;
  };
  const words=(page:HTMLElement)=>{
    const elements=Array.from(page.querySelectorAll<HTMLElement>("[data-copy],[data-extras],[data-artwork] figcaption"));
    const layers=elements.map(moving);
    return (p:number,x:number,y:number)=>{
      layers.forEach((style,i)=>{
        const amount=band(p,.08*i,1);
        style.opacity="calc("+String(1-amount)+" * var(--ink-opacity, 1))";
        style.translate=(x*amount)+"px "+(y*amount)+"px";
      });
    };
  };
  const leave=words(a),enter=words(b);
  const front=moving(incoming);
  const back=outgoing?moving(outgoing):a.style;
  const hold=(el:HTMLElement,p:Point)=>{
    const bounds=el.getBoundingClientRect();
    el.style.transformOrigin=(p.x-bounds.x)+"px "+(p.y+top-bounds.top)+"px";
  };
  const mat=document.createElement("div");
  mat.style.cssText="position:absolute;inset:0;z-index:-1;will-change:opacity;pointer-events:none";
  mat.setAttribute("aria-hidden","true");
  const paint=getComputedStyle(b);
  mat.style.background=paint.background;
  const background=b.style.background;
  b.style.background="none";
  b.append(mat);
  restore.push(()=>{mat.remove();b.style.background=background;});
  const cut=(draw:(t:number)=>void)=>({draw,dispose:()=>restore.forEach(fn=>fn())});
  // Fade the words on each side at different times. Titles never cross, and
  // the incoming diagram has a substantial lead over its own small details.
  const copy=(t:number,side=1)=>{
    leave(band(t,0,.36),-side*.055*w,-.03*h);
    enter(1-band(t,.59,1),side*.048*w,.045*h);
  };
  const vx=windowIn.x-windowOut.x;
  const vy=windowIn.y-windowOut.y;

  if(tag==="simulation"){
    // The vessel's bridge and the white carriage have the same silhouette.
    // Meet at the waterline, then pull back far enough to count the mills.
    // On a reversal the crane may be parked anywhere between A and B.
    const bay=incoming.querySelector<HTMLElement>("[data-gantry]");
    const descent=outgoing?.querySelector<HTMLVideoElement>("[data-reel-state] video");
    const alongside=outgoing?.dataset.landing==="hold" || (descent && descent.currentTime>1.78);
    if(!short && w>h && alongside && outgoing && bay?.parentElement){
      const cell=get(bay);
      const clip=bay.querySelector<HTMLVideoElement>("video[data-visible=true]");
      const u=clip && clip.duration ? clip.currentTime/clip.duration : 0;
      // Camera projection of the rail stroke from balance.py.
      const stroke=band(u,.144,.426)-band(u,.619,.901);
      const loader={x:cell.x+cell.w*(-.261+.268*stroke),y:cell.y-.144*cell.h};
      const imageWidth=Math.max(windowOut.w,windowOut.h*16/9);
      const bridge={
        x:windowOut.x+.09*windowOut.w+(.452-.59)*imageWidth,
        y:windowOut.y-.03*windowOut.h+(.374-.47)*imageWidth*9/16
      };
      const sweep=moving(bay);
      const figures=Array.from(bay.parentElement.children)
        .filter((n):n is HTMLElement=>n instanceof HTMLElement && n!==bay).map(moving);
      hold(outgoing,bridge);
      hold(bay,loader);
      // On a busy compositor follow the bridge without rescaling the
      // full ocean. Both plates meet at the same projected width.
      const lead=light ? 1 : Math.min(1.34,1+.33*trim);
      const magnify=Math.min(4.15,lead*1.49*imageWidth/cell.w);
      return cut(t=>{
        const lift=band(t,0,.49);
        const pull=band(t,.4,.98);
        const follow=band(t,.074,.937);
        const x=lerp(bridge.x,loader.x,follow);
        const y=lerp(bridge.y,loader.y,follow)-Math.sin(follow*Math.PI)*.025*h;
        if(t<.51)back.transform=translate(x-bridge.x,y-bridge.y)+(light?"":" scale("+lerp(1,lead,lift)+")");
        sweep.transform=translate(x-loader.x,y-loader.y)+" scale("+Math.pow(magnify,1-pull)+")";
        sweep.opacity=String(band(t,.274,.49));
        mat.style.opacity=String(band(t,.277,.505));
        figures.forEach((el,i)=>{
          const p=band(t,.626+i*.078,.934+i*.055);
          el.opacity=String(p);
          el.translate="0 "+((1-p)*(i?22:-22))+"px";
        });
        copy(t,-1);
      });
    }
    const focus=pin.y>0&&pin.y<h?pin:windowOut;
    hold(outgoing??a,focus);
    hold(incoming,landing);
    return cut(t=>{
      const snap=band(t,.08,1);
      const dx=(landing.x-focus.x)*.58,dy=(landing.y-focus.y)*.58;
      back.transform=translate(dx*t,dy*t)+" scale("+(1+.52*trim*t)+")";
      front.transform=translate((focus.x-landing.x)*(1-snap),(focus.y-landing.y)*(1-snap))+" scale("+(.68+.32*snap)+")";
      front.opacity=String(band(t,.23,.61));
      mat.style.opacity=String(band(t,.08,.61));
      copy(t,-1);
    });
  }
  if(tag==="notice-desk"){
    // The ticket comes out of the machining cell, bottom edge first.
    const tilt=trim*29;
    front.transformOrigin="48% 92%";
    return cut(t=>{
      const feed=band(t,.085,.94),rail=band(t,0,.78),out=1-feed;
      back.transform=translate(-vx*.14*rail,-rail*h*.10)+" scale("+(1-.21*rail)+")";
      const bend=light?"":" perspective(1700px) rotateX("+(-tilt*out)+"deg)";
      front.transform=translate(-vx*out,(-vy+h*.33)*out)+bend+" rotate("+((light?-7:-12)*out)+"deg) scale("+(1-.39*out)+")";
      front.opacity=String(band(t,.11,.32));
      mat.style.opacity=String(band(t,.32,.74));
      copy(t,1);
    });
  }
  if(tag==="reports"){
    // The approval mark leaves a second impression on the ledger. Its
    // border grows into the outer ring, centred on the actual SVG dial.
    const r=get(incoming.querySelector("svg")??incoming);
    const aim={x:r.x+r.w*127/700,y:r.y-r.h*2/482};
    const stamp=get(a.querySelector("[data-joint]")??a);
    const diameter=384*r.w/700;
    const seal=document.createElement("div");
    seal.setAttribute("aria-hidden","true");
    seal.style.cssText="position:fixed;pointer-events:none;z-index:4;left:0;top:0;box-sizing:border-box;border:3px double #b74623;will-change:transform,opacity";
    seal.style.width=seal.style.height=diameter+"px";
    document.body.append(seal);
    restore.push(()=>seal.remove());
    if(outgoing)hold(outgoing,pin);
    hold(incoming,aim);
    return cut(t=>{
      const pass=band(t,.04,.85),press=band(t,.12,.8),round=band(t,.12,.5);
      const x=lerp(pin.x,aim.x,pass),y=lerp(pin.y,aim.y,pass)-Math.sin(pass*Math.PI)*.125*size;
      back.transform=translate((x-pin.x)*.42,(y-pin.y)*.55)+" rotate("+pass*8+"deg) scale("+(1+trim*.18*pass)+")";
      const ratio=.72+.28*press;
      front.transform=translate(x-aim.x,y-aim.y)+" scale("+ratio+")";
      front.opacity=String(band(t,.31,.68));
      seal.style.transform=translate(x-diameter/2,y+top-diameter/2)+" rotate("+(-14*(1-pass))+"deg) scale("+
        lerp(stamp.w/diameter,1,press)+","+lerp(stamp.h/diameter,1,press)+")";
      seal.style.borderRadius=(round*50)+"%";
      seal.style.opacity=String(band(t,.05,.29)*(1-band(t,.76,.99))*.78);
      mat.style.opacity=String(band(t,.26,.58));
      copy(t,-1);
    });
  }
  if(tag==="release"){
    // Rotate the last mark of the dial into the sign-off column.
    const r=get(outgoing?.querySelector("svg")??a);
    const pivot={x:r.x+r.w*.182,y:r.y};
    if(outgoing)hold(outgoing,pivot);
    hold(incoming,landing);
    return cut(t=>{
      const k=band(t,0,.9),f=1-band(t,.26,1);
      back.transform=translate((landing.x-pivot.x)*k,(landing.y-pivot.y)*k)+" rotate("+(trim*k*65)+"deg) scale("+(1-k*.74)+")";
      front.transform=translate((pivot.x-landing.x)*f*.47,(pivot.y-landing.y)*f*.47)+" scale("+(1-.38*f)+")";
      front.opacity=String(band(t,.29,.59));
      mat.style.opacity=String(band(t,.33,.7));
      copy(t,1);
    });
  }
  if(tag==="assembly"){
    // Tilt the release sheet down onto a table. The exploded view is lifted
    // from the plane of the sheet, then the local assembly motion takes over.
    return cut(t=>{
      const leave=band(t,0,.72),arrive=1-band(t,.27,1);
      const tilt=52*trim;
      back.transform=translate(vx*leave*.64,(.16*h+vy*.5)*leave)+" perspective(1350px) rotateX("+tilt*leave+"deg) scale("+(1-.2*leave)+")";
      front.transform=translate(-vx*arrive*.6,(.14*h-vy*.5)*arrive)+" perspective(1350px) rotateX("+tilt*.48*arrive+"deg) rotateZ("+(-17*arrive)+"deg) scale("+(1-.28*arrive)+")";
      front.opacity=String(band(t,.24,.53));
      mat.style.opacity=String(band(t,.22,.58));
      copy(t,-1);
    });
  }
  if(tag==="verification"){
    // Match the IC leads to the twenty divisions on the middle score.
    // The PCB and its labels stay near native scale, leaving only the small
    // package to move into a new camera angle.
    const stop=get(incoming.querySelector("[data-pin-row]")??incoming);
    const die=outgoing && leadFrame(outgoing,top,pin,stop,w,h,light);
    if(die)restore.push(die.dispose);
    return cut(t=>{
      const pull=band(t,.01,.43);
      back.opacity=String(1-pull);
      back.transform=translate(.043*w*pull,.138*h*pull)+" scale("+(1-pull*.095)+")";
      mat.style.opacity=String(band(t,.077,.47));
      front.opacity=String(band(t,.615,.867));
      die?.draw(t);
      leave(band(t,0,.36),-.055*w,-.03*h);
      enter(1-band(t,.688,1),.037*w,.028*h);
    });
  }
  // A final quarter-turn from the log to the open reader. Leave a generous
  // overlap so neither artwork can ever be edge-on at the same time.
  front.transformOrigin="0% 50%";back.transformOrigin="100% 50%";
  const spineIn=windowIn.x-windowIn.w/2,spineOut=windowOut.x+windowOut.w/2;
  return cut(t=>{
    const page=trim*66;
    const spine=lerp(spineOut,spineIn,band(t,0,.93));
    back.transform=translate(spine-spineOut,vy*t)+" perspective(1550px) rotateY("+(-page*t)+"deg) scale("+(1-.18*t)+")";
    front.transform=translate(spine-spineIn,-vy*(1-t))+" perspective(1550px) rotateY("+(page*(1-t))+"deg) scale("+(.84+.16*t)+")";
    front.opacity=String(band(t,.11,.48));
    mat.style.opacity=String(band(t,.28,.8));
    copy(t,1);
  });
}
