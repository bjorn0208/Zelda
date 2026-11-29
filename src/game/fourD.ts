// ============================================================
// 4D skeleton: projeção 4D->2D. Não é renderer 4D nativo.
// ============================================================

export const FOUR_D = true;

export interface FourDPoint { x: number; y: number; z: number; w: number; }
export interface FourDVec { dx: number; dy: number; dz: number; dw: number; }

// rotation in 4D: simple XW plane rotation + optional YZ. 
export function rotate4DXW(p: FourDPoint, angle: number): FourDPoint {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: p.x * c + p.w * s, y: p.y, z: p.z, w: -p.x * s + p.w * c };
}

export function rotate4DYZ(p: FourDPoint, angle: number): FourDPoint {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c, w: p.w };
}

/** project 4D -> 2D canvas. Simple perspective on z and w. */
export function project4Dto2D(p: FourDPoint, opts: { scale?: number; fovZ?: number; fovW?: number; cx?: number; cy?: number } = {}): { x: number; y: number } {
  const scale = opts.scale ?? 1;
  const fovZ = opts.fovZ ?? 3;
  const fovW = opts.fovW ?? 3;
  const cx = opts.cx ?? 0;
  const cy = opts.cy ?? 0;
  // two-point perspective: z and w both shrink
  const kz = 1 / (1 + p.z / fovZ);
  const kw = 1 / (1 + p.w / fovW);
  const k = kz * kw * scale;
  return { x: cx + p.x * k, y: cy + p.y * k };
}

// tesseract vertices: all combinations of +-s for x,y,z,w
export function tesseractVertices(size = 1): FourDPoint[] {
  const s = size / 2;
  const v: FourDPoint[] = [];
  for (const x of [-s, s]) for (const y of [-s, s]) for (const z of [-s, s]) for (const w of [-s, s]) v.push({ x, y, z, w });
  return v;
}

// tesseract edges: vertices differing in exactly one coordinate
export function tesseractEdges(): Array<[number, number]> {
  const v = tesseractVertices(1);
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < v.length; i++) {
    for (let j = i + 1; j < v.length; j++) {
      let diffs = 0;
      if (v[i].x !== v[j].x) diffs++;
      if (v[i].y !== v[j].y) diffs++;
      if (v[i].z !== v[j].z) diffs++;
      if (v[i].w !== v[j].w) diffs++;
      if (diffs === 1) edges.push([i, j]);
    }
  }
  return edges;
}
