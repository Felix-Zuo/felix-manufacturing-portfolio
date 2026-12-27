"""Frame pacing for real, unscripted-time wheel inputs. No screen capture.
Requires Python Playwright. For A/B comparisons run both sites with the same
browser, viewport, GPU option and network. A headless rAF interval is not a
measurement of the physical display or of all frames of a 75 fps movie.
"""
import argparse
import json
import os
import statistics
from collections import defaultdict
from pathlib import Path
from playwright.sync_api import sync_playwright


MEASURE = """
() => {
  const root=document.querySelector('[data-chapters-ready]');
  const log=window.measureTour={shots:[],frames:[],cost:[],videos:[],controls:[]};
  let index=-1, prev=0, before='rest', baseline=scrollY;
  const prevByVideo=new WeakMap();
  const edge=(y,dir)=>dir>0 ? y+innerHeight>=document.documentElement.scrollHeight-2 : y<=baseline+2;
  const now=()=>Math.round(performance.now()*10)/10;
  function video(e) {
    const v=e.target;
    if(v.tagName!=='VIDEO')return;
    const file=v.currentSrc?new URL(v.currentSrc).pathname.split('/').slice(-3).join('/'):'';
    if(e.type==='playing') {
      const row={i:index,file,start:now(),frames:0,skipped:0,duration:0};
      log.videos.push(row);
      prevByVideo.set(v,row);
      const rvfc=(ts,meta)=>{
        if(prevByVideo.get(v)!==row)return;
        row.frames++;
        if(row.last && meta.presentedFrames>row.last+1)row.skipped+=meta.presentedFrames-row.last-1;
        row.last=meta.presentedFrames;
        row.duration=now()-row.start;
        if(!v.paused&&v.isConnected)v.requestVideoFrameCallback(rvfc);
      };
      v.requestVideoFrameCallback?.(rvfc);
    }
    if(index>=0)log.controls.push([index,e.type,file,now(),Math.round(v.currentTime*1000)]);
  }
  for(const type of ['waiting','playing','seeking','ended','stalled','error','abort','pause'])
    document.addEventListener(type,video,true);
  if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
    const po=new PerformanceObserver(records=>{
      for(const x of records.getEntries()) log.cost.push({
        t: Math.round(x.startTime),ms:Math.round(x.duration),layout:Math.round(x.styleAndLayoutStart?x.startTime+x.duration-x.styleAndLayoutStart:0),
        scripts:x.scripts.map(s=>[s.sourceFunctionName,s.invoker,Math.round(s.duration),Math.round(s.forcedStyleAndLayoutDuration)])
      });
    });po.observe({type:'long-animation-frame'});
  }
  const round=x=>Math.round(100*x)/100;
  addEventListener('wheel',e=>{
    const d=Math.sign(e.deltaY);
    index=log.shots.push({dir:d,start:now(),from:scrollY,latency:round(performance.now()-e.timeStamp)})-1;
  },{capture:true});
  function sample(ts){
    const shot=log.shots[index],phase=root.dataset.chapterPhase;
    if(prev && shot && ((phase&&phase!=='rest')||before!=='rest')) {
      log.frames.push([index,round(ts-prev),phase==='travel'||before==='travel'?1:0,Math.round(ts)]);
      if(!shot.seen)shot.seen=now()-shot.start;
      shot.elapsed=now()-shot.start;
    }
    if(shot) {
      if(scrollY!==shot.from && shot.to!==scrollY){shot.to=scrollY;shot.dock=edge(scrollY,shot.dir);}
      shot.phase=phase;
    }
    prev=ts;before=phase;
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
  const header=document.querySelector('header');
  const h=innerHeight-header.offsetHeight;
  log.stops=[...document.querySelectorAll('[data-chapter-stop]')].map(n=>{
    const el=n.closest('[data-plane],section[id],footer[id]')||n;
    return [n.dataset.motionStage,Math.round(el.getBoundingClientRect().top+scrollY-header.offsetHeight),el.id,el.offsetHeight-h];
  });
  return log.stops;
}
"""


def describe(log):
    def dist(frames):
        if not frames:
            return {}
        frames = sorted(frames)
        return {"n":len(frames), "median":round(statistics.median(frames),1),
                "p95":frames[int(.95*(len(frames)-1))], "p99":frames[int(.99*(len(frames)-1))],
                "max":max(frames), "over23":sum(x>23 for x in frames), "over50":sum(x>50 for x in frames)}
    result={"all":dist([row[1] for row in log["frames"]]),
            "travel":dist([row[1] for row in log["frames"] if row[2]]),
            "play":dist([row[1] for row in log["frames"] if not row[2]])}
    grouped=defaultdict(list)
    for i,dt,travel,ts in log["frames"]:
        shot=log["shots"][i]
        y=shot.get("to",shot["from"])
        stop=min(log["stops"],key=lambda key:abs(key[1]-y))
        stage=stop[0] if travel else "play "+stop[0]
        grouped[stage].append(dt)
    print("Pacing",result)
    print("Most late intervals",sorted([(dist(dt)["over23"],len(dt),name)for name,dt in grouped.items()],reverse=True)[:8])
    print("Long animation frames",len(log["cost"]),"Media errors",log["errors"][:3])
    result['chapters']={name:dist(dt) for name,dt in grouped.items()}
    return result


def measure(args):
    with sync_playwright() as pw:
        options=['--no-first-run','--mute-audio','--disable-background-networking','--renderer-process-limit=2']
        if args.software:
            options.append('--disable-gpu')
        with pw.chromium.launch(headless=True,channel=args.browser,args=options) as browser:
            page=browser.new_page(viewport={"width":args.width,"height":args.height},reduced_motion="no-preference")
            errors=[]
            page.on("pageerror", lambda e:errors.append(str(e)))
            page.on("response",lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
            start_path='/' if args.entrance else '/?lang='+args.lang+'#'+args.start
            page.goto(args.origin.rstrip('/')+start_path,wait_until='domcontentloaded',timeout=90000)
            if args.entrance:
                page.get_by_role('button',name='中文' if args.lang=='zh' else 'English',exact=True).click(timeout=30000)
                page.wait_for_selector('#factory[data-welcome="false"]')
                page.wait_for_function('!document.querySelector("[data-arrival]")', timeout=38000)
                page.locator('header nav a[href="#'+args.start+'"]').first.click()
                page.wait_for_function("scrollY > 60 && document.querySelector('[data-chapters-ready]')?.dataset.chapterPhase==='rest'", timeout=15000)
            page.wait_for_selector('[data-chapters-guided]',timeout=45000)
            page.evaluate('document.fonts.ready.then(()=>true)')
            page.wait_for_timeout(1100)
            page.mouse.move(args.width*.51,args.height*.61)
            stops=page.evaluate(MEASURE)
            print('Viewport',args.width,args.height,'stops',len(stops),'oversize',[s for s in stops if s[3]>6])
            idx=0
            try:
                for way in ([1] if args.forward else [1,-1]):
                    for _ in range(44):
                        page.mouse.wheel(0,way*116)
                        page.wait_for_function("""([i,fast])=>{
                          const shot=measureTour.shots[i];
                          return !!(shot?.to && shot.seen && (shot.phase==='rest'||(fast&&shot.phase==='play')));
                        }""",arg=[idx,args.brisk or way<0],polling=78,timeout=9500)
                        page.wait_for_timeout(135)
                        row=page.evaluate('measureTour.shots.at(-1)')
                        idx+=1
                        if row.get("dock"):break
                    else:raise RuntimeError("Did not reach endpoint")
            finally:
                data=page.evaluate('measureTour')
                data["errors"]=errors
                data["summary"]=describe(data)
                if args.output:
                    args.output.write_text(json.dumps(data,ensure_ascii=False),encoding="utf-8")
            if errors:raise RuntimeError("Some media or scripts failed")


if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--origin",default=os.environ.get("ORIGIN","http://localhost:3000"))
    p.add_argument("--browser",default=os.environ.get("BROWSER_CHANNEL"))
    p.add_argument("--lang",default="zh",choices=["zh","en"])
    p.add_argument("--width",default=1440,type=int)
    p.add_argument("--height",default=900,type=int)
    p.add_argument("--software",action="store_true")
    p.add_argument("--brisk",action="store_true")
    p.add_argument("--forward",action="store_true")
    p.add_argument("--entrance",action="store_true",help="Choose the language and enter through the main navigation.")
    p.add_argument("--start",default="programs")
    p.add_argument("--output",type=Path)
    measure(p.parse_args())
