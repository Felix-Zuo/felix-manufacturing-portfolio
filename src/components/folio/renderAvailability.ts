export type RenderProgress={frames:number;total:number};
export class MediaHttpError extends Error {
  constructor(readonly code:number) {super("Film download returned HTTP "+code);}
}
// The release contains complete clips and has no local render worker.
export async function waitForLocalRender(...[,error]:[string, unknown, AbortSignal, (p:RenderProgress)=>void]) {
  throw error;
}
