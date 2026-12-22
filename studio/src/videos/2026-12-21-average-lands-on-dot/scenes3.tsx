import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { BLUE, Board, Card, CHIME, type CellFx, FOLDED, GridTags, L, Lbl, Mini, Mk, NAVY, NEVER, PINK, RC, RED, type Ring, Sticky, TC, TEAL, TICK, TX, TY, TableFrame, TexRow, tc, tG, tR, win, type CellText } from './parts';
import { SLANT_A, SLANT_B } from './scenes2';

const tB = (s: string) => `{\\color{#3c83f6}${s}}`;
const tK = (s: string) => `{\\color{#e0529c}${s}}`;

// ============================================================ sol2-lists
const Slots: React.FC<{ x: number; y: number; vals: number[]; start: number; end?: number }> = ({ x, y, vals, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {vals.map((v, i) => (
        <div key={i} style={{ width: 84, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${RC[v % 3]}`, background: `${RC[v % 3]}26`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{v}</div>
      ))}
    </div>
  );
};

export const Lists: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = ease(f, L(scene, 0, 0.2), 20);
  return (
    <>
      <div style={{ position: 'absolute', left: 955, top: 250 * (1 - d) + 140, width: 6, height: 590 * d, background: C.line, borderRadius: 3 }} />
      <Lbl x={130} y={130} start={L(scene, 0, 0.2)} size={56} color={NAVY}>x lists</Lbl>
      <Lbl x={1000} y={130} start={L(scene, 0, 0.4)} size={56} color={NAVY}>y lists</Lbl>
      <Slots x={130} y={210} vals={[3, 0, 0]} start={L(scene, 1, 0.35)} />
      <TexRow x={460} y={216} tex={'3+0+0=3'} size={52} start={L(scene, 1, 0.5)} />
      <Slots x={130} y={300} vals={[1, 2, 0]} start={L(scene, 1, 0.6)} />
      <TexRow x={460} y={306} tex={'1+2+0=3'} size={52} start={L(scene, 1, 0.72)} />
      {[['0, 3', '2', 0], ['1, 4', '2', 1], ['2', '1', 2]].map(([set, n, r]) => (
        <TexRow key={set} x={130 + (r as number) * 300} y={395} tex={`${tc(r as number, `\\{${set}\\}`)}\\ \\to ${n}`} size={46} start={L(scene, 2, 0.05 + (r as number) * 0.1)} end={NEVER} />
      ))}
      <TexRow x={130} y={480} tex={'\\text{same: } 2^3+2^3+1^3=17'} size={54} start={L(scene, 2, 0.6)} />
      <TexRow x={130} y={555} tex={'\\text{different: } 6\\times2\\times2\\times1=24'} size={54} start={L(scene, 3, 0.2)} />
      <TexRow x={130} y={635} tex={`17+24=${tG('41')}`} size={62} start={L(scene, 3, 0.65)} />
      <TexRow x={1000} y={635} tex={`${tG('41')}\\ \\text{y lists too}`} size={62} start={L(scene, 4, 0.1)} />
      <TexRow x={960} y={730} w={1500} tex={'41 \\times 41 = 41^2 = 1681\\ \\text{point lists}'} size={66} color={BLUE} start={L(scene, 4, 0.55)} />
      <Sticky start={-999} />
    </>
  );
};

// ============================================================ sol2-fix
export const Fix: SceneComponent = ({ scene }) => {
  const e6 = L(scene, 6, 0);
  const cells: CellFx[] = [{ rx: 0, ry: 0, color: BLUE, t: L(scene, 1, 0.3), end: L(scene, 2, 0) }];
  const rings: Ring[] = [
    { pts: [[0, 0]], color: BLUE, t: L(scene, 1, 0.3), end: L(scene, 2, 0) },
    { pts: [[3, 3]], color: PINK, t: L(scene, 1, 0.55), end: L(scene, 2, 0) },
  ];
  const big: [number, number][] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const sm: [number, number][] = [[2, 0], [2, 1], [0, 2], [1, 2]];
  const ct: CellText[] = [
    ...big.map(([rx, ry]) => ({ rx, ry, text: '3', color: BLUE, t: L(scene, 2, 0.08), end: L(scene, 3, 0) })),
    ...sm.map(([rx, ry]) => ({ rx, ry, text: '1', color: PINK, t: L(scene, 2, 0.3), end: L(scene, 3, 0) })),
    { rx: 2, ry: 2, text: '0', color: C.muted, t: L(scene, 2, 0.5), end: L(scene, 3, 0) },
  ];
  return (
    <>
      <Board fold={FOLDED} tags={[-999, -999, -999, -999, -999]} badgeT={NEVER} cells={cells} rings={rings} cellText={ct} />
      <TexRow x={950} y={250} tex={'1681\\ \\text{lists}'} size={58} start={L(scene, 0, 0.0)} end={e6} />
      <TexRow x={950} y={330} tex={`-\\ 25\\ \\ (${tB('P')}, ${tB('P')}, ${tB('P')})`} size={58} color={RED} start={L(scene, 0, 0.35)} end={e6} />
      <TexRow x={950} y={410} tex={`(${tB('P')}, ${tB('P')}, ${tK('Q')})\\ \\text{with } ${tK('Q')} \\text{ in } ${tB('P')}\\text{'s box}`} size={50} start={L(scene, 1, 0.2)} end={e6} />
      <TexRow x={950} y={495} tex={'16 \\times 3 + 8 \\times 1 = 56'} size={58} start={L(scene, 2, 0.7)} end={e6} />
      <TexRow x={950} y={580} tex={'3 \\times 56 = 168'} size={58} start={L(scene, 3, 0.3)} end={e6} />
      <TexRow x={950} y={665} tex={'1681 - 25 - 168 = 1488'} size={58} start={L(scene, 4, 0.4)} end={e6} />
      <TexRow x={950} y={750} tex={`1488 \\div 6 = ${tG('248')}`} size={64} start={L(scene, 5, 0.45)} />
      <Card x={950} y={330} w={900} size={52} start={L(scene, 6, 0.1)} color={C.green}>
        x rule and y rule don't affect each other → split them
      </Card>
      <Sticky start={-999} glow={L(scene, 1, 0.3)} />
    </>
  );
};

// ============================================================ traps
const Trap: React.FC<{ y: number; letter: string; tex: string; note: string; start: number }> = ({ y, letter, tex, note, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1060, height: 120, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)', border: `5px solid ${RED}`, borderRadius: 24, opacity: o, transform: `translateY(${(1 - o) * 18}px)`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 26px' }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div>
        <Tex tex={tex} size={54} />
        <div style={{ fontSize: 36, fontWeight: 800, color: RED, marginTop: -4 }}>{note}</div>
      </div>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => (
  <>
    <Trap y={140} letter="B" tex={'232 = 68+68+96'} note="no same-box 16" start={L(scene, 0, 0.1)} />
    <Trap y={280} letter="D" tex={'264 = 248+16'} note="same-box 16 counted twice" start={L(scene, 1, 0.1)} />
    <Trap y={420} letter="A" tex={'200 = 16+68+68+3\\times16'} note="only 3 of the 6 patterns" start={L(scene, 2, 0.1)} />
    <Trap y={560} letter="E" tex={'296 = 16+68+68+9\\times16'} note="nine patterns? there are only 6" start={L(scene, 4, 0.1)} />
    <Lbl x={1230} y={380} start={L(scene, 2, 0.35)} size={42} color={TEAL}>slants one way</Lbl>
    {SLANT_A.map((cl, i) => <Mini key={i} x={1230 + i * 190} y={430} cell={56} cells={cl} color={TEAL} start={L(scene, 2, 0.45 + i * 0.1)} />)}
    <Lbl x={1230} y={600} start={L(scene, 3, 0.2)} size={42} color={RED}>missed: the other slant!</Lbl>
    {SLANT_B.map((cl, i) => <Mini key={i} x={1230 + i * 190} y={650} cell={56} cells={cl} color={RED} start={L(scene, 3, 0.3 + i * 0.1)} />)}
  </>
);

// ============================================================ variant (6 x 6)
const G6 = (ox: number, oy: number, sp: number) => ({ ox, oy, sp });
const Grid6: React.FC<{ ox: number; oy: number; sp: number; start?: number; nums?: boolean }> = ({ ox, oy, sp, start = -999, nums }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(36).map((i) => {
        const x = Math.floor(i / 6), y = i % 6;
        return <circle key={i} cx={ox + sp * x} cy={oy - sp * y} r={13 * pop(f, start + i, 30)} fill={C.ink} />;
      })}
      {nums && range(6).map((i) => (
        <g key={i}>
          <text x={ox + sp * i} y={oy + 62} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{i}</text>
          <text x={ox - 58} y={oy - sp * i + 17} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{i}</text>
        </g>
      ))}
    </svg>
  );
};
const VQ: React.FC<{ x: number; y: number; w: number; start: number; size?: number }> = ({ x, y, w, start, size = 48 }) => (
  <Card x={x} y={y} w={w} size={size} start={start}>
    Now <Tex tex="x" size={size} /> and <Tex tex="y" size={size} /> each go from 0 to 5: 36 points. How many groups of 3 different points have whole-number averages?
  </Card>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Grid6 {...G6(260, 760, 90)} start={L(scene, 0, 0.3)} nums />
    <VQ x={850} y={200} w={960} start={L(scene, 0, 0.05)} />
    <Lbl x={850} y={520} start={L(scene, 0, 0.7)} size={64} color={BLUE}>6 × 6 = 36 points</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VQ x={110} y={110} w={1180} start={-999} size={44} />
    <Grid6 {...G6(260, 800, 80)} nums />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

const VOX = 210, VOY = 730, VSP = 85;
const T6 = { x0: 860, y0: 250, cell: 130 };
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tags = range(6).map((i) => L(scene, 0, 0.12 + i * 0.12));
  const to = ease(f, L(scene, 1, 0.08), 16);
  const rowsT = L(scene, 2, 0.15), colsT = L(scene, 2, 0.4), patT = L(scene, 2, 0.65);
  const hi = (a: number, b?: number) => win(f, a, b);
  const rects: { x: number; y: number; w: number; h: number; c: string; o: number }[] = [];
  range(3).forEach((i) => {
    rects.push({ x: T6.x0, y: T6.y0 + T6.cell * (2 - i), w: T6.cell * 3, h: T6.cell, c: PINK, o: hi(rowsT, colsT) });
    rects.push({ x: T6.x0 + T6.cell * i, y: T6.y0, w: T6.cell, h: T6.cell * 3, c: BLUE, o: hi(colsT, patT) });
  });
  return (
    <>
      <Grid6 {...G6(VOX, VOY, VSP)} />
      <GridTags n={6} ox={VOX} oy={VOY} sp={VSP} tags={tags} />
      <TableFrame x0={T6.x0} y0={T6.y0} cell={T6.cell} o={to} titles={false} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(9).map((i) => (
          <text key={i} x={T6.x0 + T6.cell * (i % 3 + 0.5)} y={T6.y0 + T6.cell * (Math.floor(i / 3) + 0.5) + 26} textAnchor="middle" fontSize={76} fontWeight={900} fill={NAVY} opacity={to}>4</text>
        ))}
        {rects.map((r, i) => r.o > 0 && <rect key={i} x={r.x + 3} y={r.y + 3} width={r.w - 6} height={r.h - 6} rx={22} fill={`${r.c}1f`} stroke={r.c} strokeWidth={8} opacity={r.o} />)}
        {(SLANT_A[0]).map(([rx, ry], i) => {
          const o = hi(patT, L(scene, 3, 0));
          return o > 0 && <rect key={i} x={T6.x0 + T6.cell * rx + 5} y={T6.y0 + T6.cell * (2 - ry) + 5} width={T6.cell - 10} height={T6.cell - 10} rx={18} fill={`${TEAL}33`} stroke={TEAL} strokeWidth={8} opacity={o} />;
        })}
      </svg>
      <TexRow x={1300} y={250} tex={'9 \\times 4 = 36'} size={56} start={L(scene, 1, 0.6)} />
      <TexRow x={1300} y={340} tex={'3 + 3 + 6 = 12'} size={56} start={L(scene, 2, 0.75)} />
      <TexRow x={1300} y={430} tex={'4^3 = 64'} size={56} start={L(scene, 3, 0.2)} />
      <TexRow x={1300} y={520} tex={'12 \\times 64 = 768'} size={56} start={L(scene, 3, 0.65)} />
      <TexRow x={1300} y={620} tex={`36 + 768 = ${tG('804')}`} size={64} start={L(scene, 4, 0.5)} />
      <Answer x={1770} y={360} value="804" start={L(scene, 4, 0.92)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const sw = ease(f, L(scene, 0, 0.5), 20);
  const nums = [5, 8, 11];
  return (
    <>
      <Card x={210} y={150} w={1500} size={54} start={L(scene, 0, 0.05)} end={l1}>
        sum divisible by <Tex tex="n" size={54} /> → swap each item for its <b style={{ color: C.violet }}>remainder</b>
      </Card>
      {nums.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 330 + i * 450, top: 420, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, L(scene, 0, 0.35 + i * 0.1), 10) * (1 - ease(f, l1, 8)) }}>
          <div style={{ width: 130, height: 110, borderRadius: 18, border: `5px solid ${NAVY}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: 1 - 0.5 * sw }}>{n}</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>→</div>
          <div style={{ width: 110, height: 110, borderRadius: 18, border: `5px solid ${RC[n % 3]}`, background: `${RC[n % 3]}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: sw, transform: `scale(${0.7 + 0.3 * sw})` }}>{n % 3}</div>
        </div>
      ))}
      <Lbl x={960} y={600} w={1200} align="center" start={L(scene, 0, 0.75)} end={l1} size={52} color={C.muted}>for n = 3: 5, 8, 11 → 2, 2, 2</Lbl>
      <Lbl x={960} y={120} w={1500} align="center" start={l1 + 6} size={54}>count only the remainder patterns that work</Lbl>
      <TableFrame x0={780} y0={300} cell={150} o={ease(f, l1 + 4, 14)} titles={false} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[0, 1, 2].map((i) => {
          const o = win(f, l1 + 24 + i * 30, l1 + 54 + i * 30);
          return o > 0 && <rect key={`r${i}`} x={785} y={305 + 150 * (2 - i)} width={440} height={140} rx={20} fill={`${PINK}22`} stroke={PINK} strokeWidth={8} opacity={o} />;
        })}
        {SLANT_B[0].map(([rx, ry], i) => {
          const o = win(f, l1 + 120);
          return o > 0 && <rect key={i} x={785 + 150 * rx} y={305 + 150 * (2 - ry)} width={140} height={140} rx={20} fill={`${TEAL}33`} stroke={TEAL} strokeWidth={8} opacity={o} />;
        })}
      </svg>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void [Mini, Mk, BLUE, TC, TX, TY, tR, FOLDED];
