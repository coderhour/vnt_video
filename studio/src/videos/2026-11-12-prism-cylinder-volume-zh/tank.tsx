import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { PF, PW } from './common';
import { type Proj, pts } from './iso';
import { Line3, BoxSolid } from './solids';

export const WATER = 'rgba(56, 189, 248, 0.22)';
export const WLINE = '#38bdf8';
export const GLASS: [string, string, string] = ['rgba(255,255,255,0.35)', 'rgba(255,255,255,0.55)', 'rgba(190,200,220,0.25)'];
export const BRICK: [string, string, string] = ['#e7b9a0', '#f0cdb9', '#d2a085'];
export const BRICK_LINE = '#b86b4b';

/** Water body x0..x1, y0..y1, z0..z1: parts = which faces to draw. */
export const WaterBox: React.FC<{ p: Proj; x1: number; z1: number; y: number; part?: 'top' | 'sides' | 'all'; o?: number; dash?: boolean; fill?: string }> = ({ p, x1, z1, y, part = 'all', o = 1, dash, fill = WATER }) => {
  if (o <= 0 || y <= 0) return null;
  const top = [p(0, y, 0), p(x1, y, 0), p(x1, y, z1), p(0, y, z1)];
  const front = [p(0, 0, 0), p(x1, 0, 0), p(x1, y, 0), p(0, y, 0)];
  const side = [p(x1, 0, 0), p(x1, 0, z1), p(x1, y, z1), p(x1, y, 0)];
  const showTop = part !== 'sides';
  const showSides = part !== 'top';
  return (
    <g opacity={o}>
      {showTop && <polygon points={pts(top)} fill={fill} stroke={WLINE} strokeWidth={dash ? 0 : 3} strokeLinejoin="round" />}
      {showSides && <polygon points={pts(side)} fill={fill} />}
      {showSides && <polygon points={pts(front)} fill={fill} />}
      {showSides && (
        <g>
          <Line3 a={p(0, y, 0)} b={p(x1, y, 0)} color={WLINE} w={3} dash={dash ? '12 9' : undefined} />
          <Line3 a={p(x1, y, 0)} b={p(x1, y, z1)} color={WLINE} w={3} dash={dash ? '12 9' : undefined} />
        </g>
      )}
    </g>
  );
};

export const Glass: React.FC<{ p: Proj; x1: number; y1: number; z1: number; o?: number }> = ({ p, x1, y1, z1, o = 1 }) => <BoxSolid p={p} x1={x1} y1={y1} z1={z1} fill={GLASS} o={o} />;

/** Fish tank 50 × 40 × 30 with water to `w` cm. */
export const TankF: React.FC<{ p?: Proj; w: number; o?: number }> = ({ p = PF, w, o = 1 }) => (
  <g opacity={o}>
    <Glass p={p} x1={50} y1={40} z1={30} />
    <WaterBox p={p} x1={50} z1={30} y={w} />
  </g>
);

export const Brick: React.FC<{ p: Proj; y1?: number; o?: number; tint?: { y0: number; y1: number; color: string; o: number } }> = ({ p, y1 = 40, o = 1, tint }) => (
  <g opacity={o}>
    <BoxSolid p={p} x0={5} x1={15} z0={5} z1={15} y1={y1} fill={BRICK} stroke={BRICK_LINE} sw={3} hidden={false} />
    {tint && tint.o > 0 && (
      <g opacity={tint.o}>
        <BoxSolid p={p} x0={5} x1={15} z0={5} z1={15} y0={tint.y0} y1={tint.y1} fill={[tint.color, tint.color, tint.color]} fo={0.55} stroke={tint.color} sw={4} hidden={false} />
      </g>
    )}
  </g>
);

/** Tank 20 × 20 × 50 (not labelled tall) with water `w` and a brick dropped by `lower` (0 = hovering above, 1 = landed). */
export const TankW: React.FC<{ p?: Proj; w: number; brick?: number; brickO?: number; waterDash?: boolean; ghost?: { y: number; o: number }; tint?: { y0: number; y1: number; color: string; o: number }; brickTop?: number; waterO?: number }> = ({ p = PW, w, brick = 1, brickO = 1, waterDash, ghost, tint, brickTop = 40, waterO = 1 }) => {
  const drop = (1 - ease(brick, 0, 1)) * 14;
  const pb: Proj = (x, y, z) => p(x, y + drop, z);
  return (
    <g>
      <Glass p={p} x1={20} y1={50} z1={20} />
      <WaterBox p={p} x1={20} z1={20} y={w} part="top" o={waterO} dash={waterDash} />
      {brick > 0 && <Brick p={pb} y1={brickTop} o={brickO} tint={tint} />}
      <WaterBox p={p} x1={20} z1={20} y={w} part="sides" dash={waterDash} o={waterO} />
      {ghost && <WaterBox p={p} x1={20} z1={20} y={ghost.y} part="sides" o={ghost.o} dash fill="rgba(56,189,248,0.10)" />}
    </g>
  );
};
void C;
