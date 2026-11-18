import { useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, Cubes, F, GREEN, K, P_AMBER, P_GREEN, Tiles, VIOLET, digits, grid, tAm, tG, tVi, type Cube, type TileSpec } from './blocks';
import { Chime, Eq, Mk, Tag } from './parts';
import { RulesCard, useShow } from './rules';
import { interpolate } from 'remotion';

const lerp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

/** Tiles whose positions are permuted: tile i starts where tile src[i] of the row above was (dx/dy back to the source), landing at p=1. */
const flyTiles = (chars: string, src: number[], from: [number, number], p: (i: number) => number, pitch = 100): TileSpec[] =>
  chars.split('').map((ch, i) => ({ ch, dx: (src[i] - i) * pitch * (1 - p(i)) + from[0] * (1 - p(i)), dy: from[1] * (1 - p(i)), o: p(i) > 0 ? 1 : 0 }));

// ======================================================================== intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc = scene;
  const X = 496;
  const t0 = at(sc, 0, 0.16);
  const pf = (i: number) => (f < t0 + i * 6 ? 0 : ease(f, t0 + i * 6, 30));
  const sub = F(f, at(sc, 0, 0.6), 10);
  const land = F(f, at(sc, 0, 0.8), 16);
  const ghostO = F(f, at(sc, 1, 0.3), 10);
  const swap = (a: number, b: number) => lerp(f, a, b);
  const gs = [swap(at(sc, 1, 0.35), at(sc, 1, 0.42)), swap(at(sc, 1, 0.5), at(sc, 1, 0.57)), swap(at(sc, 1, 0.65), at(sc, 1, 0.72))];
  const ghost: TileSpec[] = [
    { ch: '?', kind: 'box', dx: 100 * (gs[0] + gs[1] + gs[2]), o: ghostO },
    { ch: '?', kind: 'box', dx: -100 * gs[0], o: ghostO },
    { ch: '?', kind: 'box', dx: -100 * gs[1], o: ghostO },
    { ch: '?', kind: 'box', dx: -100 * gs[2], o: ghostO },
  ];
  const title = pop(f, at(sc, 1, 0.84));
  return (
    <>
      <Tiles x={X} y={140} tiles={digits('742')} />
      <Tiles x={X} y={270} tiles={flyTiles('427', [1, 2, 0], [0, -130], pf)} />
      <div style={{ position: 'absolute', left: X - 100, top: 262, fontSize: 96, fontWeight: 900, color: C.ink, opacity: sub }}>−</div>
      <div style={{ position: 'absolute', left: X - 12, top: 400, width: 312, height: 7, borderRadius: 4, background: C.ink, opacity: sub, transformOrigin: '0 0', transform: `scaleX(${sub})` }} />
      <div style={{ opacity: land, transform: `translateY(${(1 - land) * -40}px)` }}>
        <Tiles x={X} y={425} tiles={digits('315', { glow: 0 })} />
      </div>
      <Tag x={X + 330} y={455} start={at(sc, 1, 0.06)} color={VIOLET} size={52}>÷ 9 ✓</Tag>
      <Tiles x={1240} y={270} tiles={ghost} />
      {title > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 640, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.ink, transform: `scale(${title})`, opacity: Math.min(1, title * 2) }}>
          <span style={{ color: VIOLET }}>Divisibility</span> Rules
        </div>
      )}
    </>
  );
};

// ======================================================================== says
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const show = useShow(f, [at(sc, 2, 0.05), at(sc, 3, 0.1), at(sc, 3, 0.5), at(sc, 4, 0.12), at(sc, 5, 0.1)]);
  const glowAt = [at(sc, 2, 0.05), at(sc, 3, 0.1), at(sc, 3, 0.5), at(sc, 4, 0.12), at(sc, 5, 0.1)];
  const glow = glowAt.map((g) => ((F(f, g, 6) * (1 - F(f, g + 40, 14))) as number));
  const ex = [F(f, at(sc, 2, 0.45), 10), F(f, at(sc, 2, 0.62), 10), F(f, at(sc, 2, 0.84), 10)];
  const shrink = F(f, at(sc, 7, 0.0), 20);
  const scale = 1 - 0.28 * shrink;
  const cx = 250 - 150 * shrink;
  const cy = 120 + 20 * shrink;
  const pillO = F(f, at(sc, 1, 0.1), 10) * (1 - F(f, at(sc, 2, 0.0), 8));
  const titleO = (1 - F(f, at(sc, 1, 0.0), 8)) * F(f, 6, 10);
  const hdr = F(f, at(sc, 2, 0.0), 10);
  const tg = F(f, at(sc, 6, 0.08), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, textAlign: 'center', fontSize: 130, fontWeight: 900, opacity: titleO }}>
        <span style={{ color: VIOLET }}>Divisibility</span> Rules
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 330, display: 'flex', justifyContent: 'center', opacity: pillO }}>
        <div style={{ background: C.card, border: `5px solid ${VIOLET}`, borderRadius: 999, padding: '18px 48px', fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          divisible by <span style={{ color: VIOLET }}>9</span> = no remainder
        </div>
      </div>
      <div style={{ opacity: hdr }}>
      <RulesCard x={cx} y={cy} scale={scale} show={hdr > 0 ? show : [0, 0, 0, 0, 0]} glow={glow} hdr={hdr} ex={ex} testGlow={tg * (1 - shrink)} sub={F(f, at(sc, 5, 0.45), 10)} />
      </div>
      <div style={{ position: 'absolute', left: 250, top: 776, width: 1420, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.ink, opacity: F(f, at(sc, 6, 0.3), 10) * (1 - F(f, at(sc, 7, 0.0), 8)), whiteSpace: 'nowrap' }}>
        divisible exactly when its <span style={{ color: AMBER }}>small piece</span> is <span style={{ color: C.muted }}>(whole numbers)</span>
      </div>
      {/* example 315 */}
      <Tiles x={1250} y={140} start={at(sc, 7, 0.1)} tiles={digits('315', { glow: F(f, at(sc, 7, 0.3), 8) })} />
      <Eq x={1190} y={300} start={at(sc, 7, 0.3)} tex={`${tAm('3 + 1 + 5')} = 9`} size={64} />
      <Mk x={1650} y={312} ok start={at(sc, 7, 0.45)} />
      <Eq x={1190} y={410} start={at(sc, 7, 0.78)} tex={`315 = ${tVi('9')} \\times 35`} size={64} color={C.ink} />
      <Mk x={1650} y={422} ok start={at(sc, 7, 0.92)} />
    </>
  );
};

// ======================================================================== trick
export const Trick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const LX = 336;
  const RX2 = 1296;
  const t0 = at(sc, 0, 0.2);
  const pf = (i: number) => (f < t0 + i * 6 ? 0 : ease(f, t0 + i * 6, 32));
  const rightTiles = flyTiles('427', [1, 2, 0], [-(RX2 - LX), 0], pf);
  // trays of 13 amber cubes (row of 10 + 3), left and right
  const mkTray = (idp: string, ox: number): Cube[] =>
    Array.from({ length: 13 }, (_, n) => ({ id: `${idp}${n}`, x: ox + (n % 10) * 32, y: 548 + Math.floor(n / 10) * 38, ev: [] as Cube['ev'] }));
  const cancel = at(sc, 2, 0.55);
  const L = mkTray('L', 260);
  const R = mkTray('R', 1220);
  [...L, ...R].forEach((c, n) => {
    c.ev.push({ t: 0, paint: P_AMBER, d: 1 });
    c.ev.push({ t: cancel + (n % 13) * 4, paint: P_AMBER, scale: 0, d: 8 });
  });
  const picO = F(f, at(sc, 2, 0.08), 10);
  const picOut = 1 - F(f, at(sc, 3, 0.0), 10);
  const lastO = F(f, at(sc, 3, 0.0), 10);
  const traysO = 1 - lastO;
  return (
    <>
      <Tiles x={LX} y={110} tiles={digits('742')} />
      <Tiles x={RX2} y={110} tiles={rightTiles} />
      <Tag x={700} y={145} start={at(sc, 0, 0.62)} color={VIOLET} size={44}>digit sum stays the same</Tag>
      <Eq x={LX - 30} y={245} start={at(sc, 1, 0.12)} tex={`7 + 4 + 2 = ${tAm('13')}`} size={64} />
      <Eq x={RX2 - 30} y={245} start={at(sc, 1, 0.5)} tex={`4 + 2 + 7 = ${tAm('13')}`} size={64} />
      <Stage>
        <g opacity={picO * picOut}>
          {[250, 1210].map((x, i) => (
            <g key={i}>
              <rect x={x} y={355} width={340} height={110} rx={20} fill="rgba(12,194,129,0.35)" stroke={GREEN} strokeWidth={4} />
              <text x={x + 170} y={412} fontSize={52} fontWeight={900} fill="#0a8f60" textAnchor="middle" dominantBaseline="central">nines</text>
              <rect x={x} y={500} width={340} height={118} rx={18} fill="none" stroke={AMBER} strokeWidth={3} strokeDasharray="12 8" opacity={traysO} />
            </g>
          ))}
          <g opacity={traysO}>
            <Cubes cubes={[...L, ...R]} size={K} appear={(c) => at(sc, 2, c.id[0] === 'L' ? 0.2 : 0.35) + (Number(c.id.slice(1)) * 2)} />
          </g>
          <text x={960} y={470} fontSize={120} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" opacity={F(f, at(sc, 2, 0.45), 10) * traysO}>−</text>
        </g>
        <g opacity={lastO * picO}>
          {[250, 1210].map((x, i) => (
            <g key={i}>
              <rect x={x} y={355} width={340} height={110} rx={20} fill="rgba(12,194,129,0.35)" stroke={GREEN} strokeWidth={4} />
              <text x={x + 170} y={412} fontSize={52} fontWeight={900} fill="#0a8f60" textAnchor="middle" dominantBaseline="central">nines</text>
            </g>
          ))}
        </g>
      </Stage>
      <div style={{ opacity: picOut }}>
        <Eq x={100} y={690} start={at(sc, 2, 0.15)} tex={`742 = 7 \\times ${tG('99')} + 4 \\times ${tG('9')} + ${tAm('13')}`} size={52} />
        <Eq x={1000} y={690} start={at(sc, 2, 0.3)} tex={`427 = 4 \\times ${tG('99')} + 2 \\times ${tG('9')} + ${tAm('13')}`} size={52} />
      </div>
      <Eq x={330} y={545} start={at(sc, 3, 0.04)} tex={`742 - 427 = ${tG('(7 - 4) \\times 99 + (4 - 2) \\times 9')}`} size={56} />
      <Eq x={330} y={612} start={at(sc, 3, 0.3)} tex={`= ${tG('3 \\times 99 + 2 \\times 9')} = 315`} size={64} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 735, display: 'flex', justifyContent: 'center', opacity: F(f, at(sc, 3, 0.6), 10), transform: `translateY(${(1 - F(f, at(sc, 3, 0.6), 10)) * 20}px)` }}>
        <div style={{ background: VIOLET, color: '#fff', borderRadius: 40, padding: '8px 50px', fontSize: 76, fontWeight: 900 }}>Not magic: place value!</div>
      </div>
      <Chime at={at(sc, 3, 0.55)} />
    </>
  );
};
void P_GREEN;
void Tex;
void tG;
