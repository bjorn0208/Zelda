// 3D skeleton: projeção 3D->2D. Não é renderer WebGL nativo.
export const THREE_D = true;

export interface ThreeDPoint { x: number; y: number; z: number; }

export function rotate3DX(p: ThreeDPoint, a: number): ThreeDPoint {
  const c=Math.cos(a), s=Math.sin(a); return { x:p.x, y:p.y*c-p.z*s, z:p.y*s+p.z*c };
}
export function rotate3DY(p: ThreeDPoint, a: number): ThreeDPoint {
  const c=Math.cos(a), s=Math.sin(a); return { x:p.x*c+p.z*s, y:p.y, z:-p.x*s+p.z*c };
}
export function rotate3DZ(p: ThreeDPoint, a: number): ThreeDPoint {
  const c=Math.cos(a), s=Math.sin(a); return { x:p.x*c-p.y*s, y:p.x*s+p.y*c, z:p.z };
}

export function project3Dto2D(p: ThreeDPoint, opts: { scale?: number; fov?: number; cx?: number; cy?: number } = {}): { x:number; y:number } {
  const scale=opts.scale ?? 1; const fov=opts.fov ?? 3; const cx=opts.cx ?? 0; const cy=opts.cy ?? 0;
  const k = 1/(1 + p.z/fov) * scale;
  return { x: cx + p.x*k, y: cy + p.y*k };
}

// cube vertices + edges
export function cubeVertices(size=1): ThreeDPoint[] {
  const s=size/2; const v:ThreeDPoint[]=[];
  for(const x of [-s,s]) for(const y of [-s,s]) for(const z of [-s,s]) v.push({x,y,z});
  return v;
}
export function cubeEdges(): Array<[number,number]> {
  const v=cubeVertices(1); const e:Array<[number,number]>=[];
  for(let i=0;i<v.length;i++) for(let j=i+1;j<v.length;j++){
    let d=0; if(v[i].x!==v[j].x)d++; if(v[i].y!==v[j].y)d++; if(v[i].z!==v[j].z)d++;
    if(d===1)e.push([i,j]);
  }
  return e;
}
