// The ONE oblique "cabinet" projection for every 3D figure. x right, y UP, z depth.
export type P3 = readonly [number, number, number];
export type Px = readonly [number, number];
export type Proj = (x: number, y: number, z: number) => Px;
export const proj = (X0: number, Y0: number, u: number): Proj => (x, y, z) => [X0 + u * (x + 0.5 * z), Y0 - u * (y + 0.35 * z)] as const;
export const pts = (ps: readonly Px[]) => ps.map((p) => p.join(',')).join(' ');
