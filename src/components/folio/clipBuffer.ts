import {MediaHttpError} from "./renderAvailability";
export type Bytes = { loaded: number; total: number };
type Listener = (bytes: Bytes) => void;
type Transfer = { xhr: XMLHttpRequest; listeners: Set<Listener>; promise: Promise<Blob>; bytes: Bytes };
const active = new Map<string, Transfer>();
const saved = new Map<string, Blob>();
const limit = 68 * 1024 * 1024;

function remember(url: string, blob: Blob) {
  saved.delete(url);
  saved.set(url, blob);
  let sum = [...saved.values()].reduce((total, item) => total + item.size, 0);
  for (const [key, item] of saved) {
    if (sum <= limit) break;
    saved.delete(key);
    sum -= item.size;
  }
}

function transfer(url: string): Transfer {
  const xhr = new XMLHttpRequest();
  const listeners = new Set<Listener>();
  let resolve!: (blob: Blob) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<Blob>((yes,no) => { resolve = yes; reject = no; });
  const job = { xhr, listeners, promise, bytes: {loaded:0,total:0} };
  xhr.open("GET",url);
  xhr.responseType = "blob";
  let stall:ReturnType<typeof setTimeout>;
  const resetStall = () => {
    clearTimeout(stall);
    stall=setTimeout(()=>xhr.abort(),90000);
  };
  xhr.onprogress = e => {
    resetStall();
    job.bytes = {loaded:e.loaded,total:e.lengthComputable ? e.total : 0};
    listeners.forEach(notify => notify(job.bytes));
  };
  xhr.onload = () => {
    const blob = xhr.response;
    if (xhr.status >= 200 && xhr.status < 300 && blob instanceof Blob && blob.size > 1024 && !blob.type.includes("text/")) {
      remember(url,blob); resolve(blob);
    } else reject(new MediaHttpError(xhr.status));
  };
  xhr.onerror = xhr.ontimeout = () => reject(new Error("The film download was interrupted"));
  xhr.onabort = () => reject(new DOMException("Cancelled","AbortError"));
  xhr.onloadend = () => { clearTimeout(stall); if (active.get(url) === job) active.delete(url); };
  active.set(url,job);
  resetStall();
  xhr.send();
  return job;
}

export function readClip(url: string, signal: AbortSignal, notify: Listener = () => {}) {
  if (signal.aborted) return Promise.reject<Blob>(new DOMException("Cancelled","AbortError"));
  const previous = saved.get(url);
  if (previous) {
    remember(url,previous);
    notify({loaded:previous.size,total:previous.size});
    return Promise.resolve(previous);
  }
  const job = active.get(url) ?? transfer(url);
  job.listeners.add(notify);
  notify(job.bytes);
  return new Promise<Blob>((resolve, reject) => {
    const remove = () => { job.listeners.delete(notify); signal.removeEventListener("abort",abort); };
    const abort = () => {
      remove();
      if (!job.listeners.size && job.xhr.readyState !== XMLHttpRequest.DONE) {
        // A prefetch and the visible player can hand ownership over in one commit.
        queueMicrotask(() => {
          if (!job.listeners.size && active.get(url) === job && job.xhr.readyState !== XMLHttpRequest.DONE) {
            active.delete(url); job.xhr.abort();
          }
        });
      }
      reject(new DOMException("Cancelled","AbortError"));
    };
    signal.addEventListener("abort",abort,{once:true});
    job.promise.then(blob => { remove(); if (!signal.aborted) resolve(blob); },
      reason => { remove(); reject(reason); });
  });
}
let preferSmall = false;
let probe: Promise<void> | undefined;
export function checkDecoder() {
  if (probe || !navigator.mediaCapabilities?.decodingInfo) return;
  probe = navigator.mediaCapabilities.decodingInfo({
    type:"file",
    video:{contentType:'video/mp4; codecs="avc1.640033"',width:1920,height:1080,framerate:75,bitrate:16000000},
  }).then(result => {if (!result.smooth || !result.supported) preferSmall=true;}).catch(()=>{});
}
// Chromium's downlink estimate can remain at 1–2 Mbps even on a fast
// desktop connection. Prefer transfers the visitor has actually made to
// this origin. Avoid speed tests, cached files and MP4 ranges held open
// while somebody is reading. Choose once per reel, never during playback.
export function limitedDelivery() {
  const net=(navigator as Navigator & {connection?:{effectiveType?:string;downlink?:number;rtt?:number}}).connection;
  if(conserveData() || /(^|-)2g|3g/.test(net?.effectiveType??""))return true;
  const samples=(performance.getEntriesByType("resource") as PerformanceResourceTiming[])
    .filter(r=>r.name.startsWith(location.origin+"/") && r.transferSize>=65000 &&
        r.responseEnd>r.responseStart && !r.name.includes(".mp4"))
    .slice(-8).map(r=>r.transferSize*.008/Math.max(1,r.responseEnd-r.responseStart)).sort((a,b)=>a-b);
  if(samples.length>=2) {
    const typical=samples[Math.floor((samples.length-1)/2)];
    if(typical>=34)return false;
    if(typical<25)return true;
  }
  return (net?.downlink??100)<7 || (net?.rtt??0)>460;
}
export async function playbackSource(src:string) {
  if (src.includes("/mobile/")) return src;
  checkDecoder();
  if (probe) {
    let timer:ReturnType<typeof setTimeout> | undefined;
    await Promise.race([probe,new Promise<void>(done=>{timer=setTimeout(done,200);})]);
    clearTimeout(timer);
  }
  if (!preferSmall && !limitedDelivery()) return src;
  return src.replace(/\/(entry-75|chapters-75|factory-film-75|opening-en-75|at-rest-75)\//,"/$1/mobile/");
}
export function conserveData() {
  return Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData);
}
export function lighterNextTime() { preferSmall = true; }
export function movieURL(base: string, file: string) {
  const small = preferSmall || conserveData() || matchMedia("(max-width:780px) and (orientation:portrait)").matches;
  return base + (small ? "mobile/" : "") + file + ".mp4";
}
