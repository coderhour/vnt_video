import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-24-two-shaded-4x4';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PURPLE = '#7b61ff';
const DARK = '#1f2433';
const RED = C.red;
const GRN = C.green;
const TINT = { C: '#f8c76a', E: '#a9c9fb', M: '#8fdcbc' } as const;
const PC = ['#ef4343', '#f59f0a', '#21c45d', '#3c83f6', '#7b61ff', '#e84fa3', '#14b8a6', '#9a6b3b']; // pair colours
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b - d, d));

// ---------- grid ----------

type Kind = 'C' | 'E' | 'M';
const kindOf = (s: string, n: number): Kind => {
  const r = +s[0], c = +s[1];
  const e = (r === 0 || r === n - 1 ? 1 : 0) + (c === 0 || c === n - 1 ? 1 : 0);
  return e === 2 ? 'C' : e === 1 ? 'E' : 'M';
};
type Ln = { a: string; b: string; c?: string; p?: number; tick?: number; dash?: boolean; arrow?: boolean; w?: number; o?: number };
type GP = {
  x: number; y: number; cell?: number; n?: number; sh?: string[]; tint?: true | Partial<Record<Kind, number>>;
  hl?: Record<string, string>; hlO?: number; park?: string[]; ring?: string[]; lines?: Ln[]; tf?: string; o?: number; axis?: 'v' | 'h' | 'd' | 'a';
};
const cellC = (x: number, y: number, cell: number, s: string): [number, number] => [x + +s[1] * cell + cell / 2, y + +s[0] * cell + cell / 2];

const G: React.FC<GP> = ({ x, y, cell = 140, n = 4, sh = [], tint, hl = {}, hlO = 1, park = [], ring = [], lines = [], tf = '', o = 1, axis }) => {
  if (o <= 0.01) return null;
  const W = cell * n, cx = x + W / 2, cy = y + W / 2;
  const tp: Partial<Record<Kind, number>> = tint === true ? { C: 1, E: 1, M: 1 } : tint || {};
  const sw = Math.max(2, cell / 36);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) ${tf} translate(${-cx} ${-cy})`}>
      {range(n * n).map((i) => {
        const r = Math.floor(i / n), c = i % n, s = `${r}${c}`, k = kindOf(s, n);
        return (
          <g key={s}>
            <rect x={x + c * cell} y={y + r * cell} width={cell} height={cell} fill="#fff" stroke="#c3c9d8" strokeWidth={sw} />
            {(tp[k] ?? 0) > 0 && <rect x={x + c * cell} y={y + r * cell} width={cell} height={cell} fill={TINT[k]} opacity={tp[k]} stroke="#c3c9d8" strokeWidth={sw} />}
            {hl[s] && <rect x={x + c * cell + sw} y={y + r * cell + sw} width={cell - 2 * sw} height={cell - 2 * sw} fill={hl[s]} opacity={hlO * 0.85} />}
          </g>
        );
      })}
      {axis && (
        <line stroke={DARK} strokeWidth={sw * 1.6} strokeDasharray={`${cell * 0.18} ${cell * 0.12}`} strokeLinecap="round"
          x1={axis === 'v' ? cx : axis === 'h' ? x - cell * 0.15 : axis === 'd' ? x - cell * 0.1 : x + W + cell * 0.1}
          y1={axis === 'v' ? y - cell * 0.15 : axis === 'h' ? cy : y - cell * 0.1}
          x2={axis === 'v' ? cx : axis === 'h' ? x + W + cell * 0.15 : axis === 'd' ? x + W + cell * 0.1 : x - cell * 0.1}
          y2={axis === 'v' ? y + W + cell * 0.15 : axis === 'h' ? cy : y + W + cell * 0.1} />
      )}
      {ring.map((s) => (
        <rect key={s} x={x + +s[1] * cell + sw * 2} y={y + +s[0] * cell + sw * 2} width={cell - sw * 4} height={cell - sw * 4} rx={cell * 0.1} fill="none" stroke="#e08a00" strokeWidth={sw * 2} />
      ))}
      {sh.map((s) => (
        <rect key={s} x={x + +s[1] * cell + cell * 0.1} y={y + +s[0] * cell + cell * 0.1} width={cell * 0.8} height={cell * 0.8} rx={cell * 0.14} fill={PURPLE} />
      ))}
      {park.map((s) => (
        <rect key={s} x={x + +s[1] * cell + sw} y={y + +s[0] * cell + sw} width={cell - sw * 2} height={cell - sw * 2} rx={cell * 0.08} fill="none" stroke={DARK} strokeWidth={sw * 2.4} />
      ))}
      {lines.map((l, i) => {
        const [ax, ay] = cellC(x, y, cell, l.a), [bx, by] = cellC(x, y, cell, l.b);
        const p = l.p ?? 1;
        if (p <= 0) return null;
        const ex = ax + (bx - ax) * p, ey = ay + (by - ay) * p;
        const d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d;
        const col = l.c ?? DARK, w = (l.w ?? 1) * cell * 0.055;
        return (
          <g key={i} opacity={l.o ?? 1}>
            <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={l.dash ? `${cell * 0.16} ${cell * 0.12}` : undefined} />
            {l.arrow && p > 0.9 && <polygon points={`${bx},${by} ${bx - ux * w * 3 - uy * w * 1.8},${by - uy * w * 3 + ux * w * 1.8} ${bx - ux * w * 3 + uy * w * 1.8},${by - uy * w * 3 - ux * w * 1.8}`} fill={col} />}
            {l.tick && p >= 1 &&
              range(l.tick).map((t) => {
                const off = (t - (l.tick! - 1) / 2) * cell * 0.09, mx = (ax + bx) / 2 + ux * off, my = (ay + by) / 2 + uy * off;
                return <line key={t} x1={mx - uy * cell * 0.1} y1={my + ux * cell * 0.1} x2={mx + uy * cell * 0.1} y2={my - ux * cell * 0.1} stroke={col} strokeWidth={w * 0.8} strokeLinecap="round" />;
              })}
          </g>
        );
      })}
    </g>
  );
};

/** Whole-grid moves as a transform string; p = 0 at rest, 1 = the move done. */
type Mv = 'r0' | 'r90' | 'r180' | 'r270' | 'lr' | 'tb' | 'dg' | 'ad';
const mv = (k: Mv, p: number) =>
  ({
    r0: '', r90: `rotate(${90 * p})`, r180: `rotate(${180 * p})`, r270: `rotate(${270 * p})`,
    lr: `scale(${1 - 2 * p},1)`, tb: `scale(1,${1 - 2 * p})`,
    dg: `rotate(45) scale(1,${1 - 2 * p}) rotate(-45)`, ad: `rotate(-45) scale(1,${1 - 2 * p}) rotate(45)`,
  })[k];

// ---------- small UI ----------

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Answer: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Chime start={start} />
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

/** KaTeX row that fades up at `start`; centred on x when `center`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: o }}>
      <div style={fadeUp(f, start)}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** A row that grows: each step replaces the previous one. */
const Build: React.FC<{ x: number; y: number; size?: number; color?: string; center?: boolean; end?: number; steps: { tex: string; at: number }[] }> = ({ x, y, size = 64, color = C.ink, center, end, steps }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find((s) => f >= s.at);
  if (!cur) return null;
  const idx = steps.indexOf(cur);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: end === undefined ? 1 : 1 - ease(f, end, 10) }}>
      <div style={idx === 0 ? fadeUp(f, cur.at, 10) : undefined}>
        <Tex tex={cur.tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** Label that fades up at `start` and out at `end`. */
const Lab: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 560, size = 44, color = C.ink, start, end, weight = 800, align = 'center', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o <= 0.01 || f < start) return null;
  return (
    <Text x={x} y={y} w={w} size={size} color={color} weight={weight} align={align} style={{ ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x, y, w, h, start, end, border = C.line, children, size = 48 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o <= 0.01 || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `6px solid ${border}`, borderRadius: 26, padding: '14px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * o }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

const Q_TEXT = (mark?: number) => (
  <>
    Two of the sixteen squares in a 4×4 grid are shaded. Two shadings count as the same if one can be turned or flipped over to match the other.
    <div style={{ marginTop: 14, color: C.violet, fontWeight: 900 }}>{mark === undefined ? 'How many different shadings are there?' : <Mark on={mark}>How many different shadings are there?</Mark>}</div>
  </>
);
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; mark?: number; o?: number; children?: React.ReactNode }> = ({ x = 880, y = 170, w = 980, size = 46, mark, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    {children ?? Q_TEXT(mark)}
  </div>
);

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {['21', '30', '32', '60', '120'].map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- sol 1 tally ----------

const TROWS: [string, string][] = [['cc', 'corner + corner'], ['mm', 'middle + middle'], ['ee', 'edge + edge'], ['ce', 'corner + edge'], ['cm', 'corner + middle'], ['em', 'edge + middle']];
const TV: Record<string, number> = { cc: 2, mm: 2, ee: 6, ce: 4, cm: 3, em: 4 };
/** `done` = keys already counted; `now` = key -> frame it lands; `hot` = row to light. */
const Tally: React.FC<{ done?: string[]; now?: Record<string, number>; hot?: string; hotAt?: Record<string, number>; o?: number }> = ({ done = [], now = {}, hot, hotAt = {}, o = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 1370, top: 170, width: 500, height: 660, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {TROWS.map(([k, label], i) => {
        const at0 = now[k];
        const shown = done.includes(k) || (at0 !== undefined && f >= at0);
        const s = at0 !== undefined && !done.includes(k) ? pop(f, at0, fps) : 1;
        const lit = (hot === k) || (hotAt[k] !== undefined && f >= hotAt[k]);
        return (
          <div key={k} style={{ position: 'absolute', left: 1390, top: 200 + i * 100, width: 460, height: 84, borderRadius: 18, background: lit ? C.violetSoft : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px' }}>
            <div style={{ fontSize: 36, fontWeight: 800 }}>{label}</div>
            <div style={{ fontSize: 60, fontWeight: 900, color: shown ? C.violet : C.muted, transform: `scale(${shown ? s : 1})` }}>{shown ? TV[k] : '?'}</div>
          </div>
        );
      })}
    </div>
  );
};
const T_ALL = ['cc', 'mm', 'ee', 'ce', 'cm', 'em'];

// ---------- scenes ----------

const INTRO: { sh: string[]; k: Mv }[] = [
  { sh: ['00', '01'], k: 'r0' }, { sh: ['00', '01'], k: 'r90' }, { sh: ['00', '01'], k: 'r180' }, { sh: ['00', '01'], k: 'r270' },
  { sh: ['00', '01'], k: 'lr' }, { sh: ['00', '01'], k: 'ad' }, { sh: ['00', '01'], k: 'tb' }, { sh: ['00', '01'], k: 'dg' },
];
// the eight looks listed in the brief, in order: turns then flips
const INTRO_ORDER: Mv[] = ['r0', 'r90', 'r180', 'r270', 'lr', 'ad', 'tb', 'dg'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, at(scene, 1, 0.05), 50);
  return (
    <>
      <Svg>
        {INTRO.map((_, i) => {
          const sx = 264 + (i % 4) * 368, sy = i < 4 ? 190 : 540;
          const x = lerp(sx, 816, q), y = lerp(sy, 365, q);
          return <G key={i} x={x} y={y} cell={72} sh={['00', '01']} tf={mv(INTRO_ORDER[i], 1 - q)} />;
        })}
      </Svg>
      <Lab x={960} y={725} w={1200} size={64} color={C.violet} weight={900} start={at(scene, 1, 0.45)}>just 1 shading</Lab>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pt = ease(f, L(1, 0.12), 26), pf = ease(f, L(1, 0.45), 26);
  const done = f >= L(1, 0.8);
  return (
    <>
      <QCard mark={L(2, 0)} />
      <Svg>
        <G x={60} y={260} cell={90} sh={['01', '13']} tf={`scale(${1 - 2 * pf},1) rotate(${90 * pt})`} />
        <g opacity={ease(f, L(1, 0.05), 12)}>
          <G x={470} y={260} cell={90} sh={['10', '31']} />
        </g>
      </Svg>
      <Lab x={240} y={650} w={400} size={46} color={C.muted} start={L(1, 0.1)} end={L(1, 0.4)}>quarter turn</Lab>
      <Lab x={240} y={650} w={400} size={46} color={C.muted} start={L(1, 0.45)} end={L(1, 0.78)}>then a flip</Lab>
      <Lab x={650} y={650} w={400} size={46} color={C.muted} start={L(1, 0.1)}>a copy</Lab>
      {done && <Lab x={450} y={720} w={400} size={64} color={GRN} weight={900} start={L(1, 0.8)}>same!</Lab>}
      <ChoiceRow x={880} y={750} start={(i) => L(3, 0.05 + i * 0.16)} />
    </>
  );
};

const MOVES: { k: Mv; label: string; axis?: 'v' | 'h' | 'd' | 'a' }[] = [
  { k: 'r0', label: '0°' }, { k: 'r90', label: '90°' }, { k: 'r180', label: '180°' }, { k: 'r270', label: '270°' },
  { k: 'lr', label: 'left–right', axis: 'v' }, { k: 'tb', label: 'top–bottom', axis: 'h' }, { k: 'dg', label: 'diagonal', axis: 'd' }, { k: 'ad', label: 'other diagonal', axis: 'a' },
];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = ease(f, L(2, 0.0), 10);
  const m = ease(f, L(2, 0.15), 40);
  return (
    <>
      <Svg>
        <G x={200} y={190} sh={['01', '13']} />
        {MOVES.map((mo, i) => {
          const sx = 890 + (i % 4) * 240, sy = i < 4 ? 250 : 530;
          const st = L(1, 0.05 + 0.1 * i);
          return (
            <g key={i} opacity={ease(f, st, 8) * (1 - out)}>
              <G x={sx} y={sy} cell={36} sh={['00', '01']} tf={mo.k === 'r0' ? '' : mv(mo.k, ease(f, st + 6, 14))} axis={mo.axis} />
            </g>
          );
        })}
        <g opacity={out}>
          <G x={900} y={300} cell={90} sh={['01', '13']} />
          <G x={lerp(1360, 900, m)} y={300} cell={90} sh={['13', '32']} tf={`rotate(${-90 * m})`} o={1 - ease(f, L(2, 0.7), 8)} />
        </g>
      </Svg>
      {MOVES.map((mo, i) => (
        <Lab key={i} x={890 + (i % 4) * 240 + 72} y={(i < 4 ? 250 : 530) + 158} w={240} size={34} color={C.muted} start={L(1, 0.05 + 0.1 * i)} end={L(2, 0)}>{mo.label}</Lab>
      ))}
      <Lab x={890} y={175} w={500} size={44} start={L(1, 0.05)} end={L(2, 0)} align="left" color={C.violet}>4 turns</Lab>
      <Lab x={890} y={455} w={500} size={44} start={L(1, 0.5)} end={L(2, 0)} align="left" color={C.violet}>4 flips</Lab>
      <Lab x={1080} y={690} w={620} size={64} color={GRN} weight={900} start={L(2, 0.78)}>count once</Lab>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) =>
  variant ? (
    <>
      <Svg>
        <G x={60} y={210} cell={130} n={3} sh={['00', '12']} />
      </Svg>
      <QCard x={520} y={170} w={800} size={40}>
        Now a 3×3 grid: two of the nine squares are shaded. Turns and flips still count as the same.
        <div style={{ marginTop: 12, color: C.violet, fontWeight: 900 }}>How many different shadings are there?</div>
      </QCard>
      <Countdown scene={scene} seconds={5} x={1570} y={620} tick={TICK} />
    </>
  ) : (
    <>
      <QCard />
      <ChoiceRow x={880} y={750} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={460} y={600} tick={TICK} />
    </>
  );

const Legend: React.FC<{ start: (k: Kind) => number; y?: number }> = ({ start, y = 190 }) => (
  <>
    {([['C', 'corners', 4], ['E', 'edge squares', 8], ['M', 'middle squares', 4]] as [Kind, string, number][]).map(([k, label, n], i) => (
      <Lab key={k} x={1000} y={y + i * 80} w={700} size={46} align="left" start={start(k)}>
        <span style={{ display: 'inline-block', width: 44, height: 44, borderRadius: 10, background: TINT[k], verticalAlign: 'middle', marginRight: 22, marginTop: -6 }} />
        {label} <span style={{ color: C.muted }}>· {n}</span>
      </Lab>
    ))}
  </>
);

const S1Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tint = { C: ease(f, L(1, 0.0), 12), E: ease(f, L(1, 0.3), 12), M: ease(f, L(1, 0.62), 12) };
  const rot = ease(f, L(2, 0.5), 30) * 90;
  return (
    <>
      <Svg>
        <G x={200} y={190} tint={tint} sh={f >= L(2, 0.1) ? ['01', '13'] : []} lines={[{ a: '01', b: '13', p: ease(f, L(2, 0.25), 14) }]} tf={`rotate(${rot})`} />
      </Svg>
      <Lab x={1000} y={160} w={800} size={40} color={C.muted} start={L(0, 0.2)} align="left" end={L(1, 0)}>three kinds of square</Lab>
      <Legend start={(k) => L(1, k === 'C' ? 0.0 : k === 'E' ? 0.3 : 0.62)} y={175} />
      <Lab x={1000} y={450} w={860} size={44} color={C.muted} align="left" start={L(2, 0.5)} end={L(3, 0)}>turn the grid: kinds and the line stay</Lab>
      <Card x={860} y={470} w={430} h={110} start={L(3, 0.1)} border={PURPLE}>different kinds</Card>
      <Lab x={1330} y={495} w={80} size={48} color={C.muted} start={L(3, 0.25)}>or</Lab>
      <Card x={1370} y={470} w={500} h={110} start={L(3, 0.3)} border={PURPLE}>different distance</Card>
      <Lab x={1365} y={625} w={890} size={52} color={RED} weight={900} start={L(3, 0.65)}>→ different shadings</Lab>
    </>
  );
};

const S1Same: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const q = ease(f, L(0, 0.12), 30);
  const o0 = 1 - ease(f, L(1, 0), 10);
  return (
    <>
      <Svg>
        <g opacity={o0}>
          <G x={120} y={230} cell={90} tint sh={['00', '03']} tf={`rotate(${90 * (1 - q)})`} />
          <G x={560} y={230} cell={90} tint sh={['00', '33']} o={ease(f, L(0, 0.5), 10)} />
        </g>
        <g opacity={ease(f, L(1, 0.02), 10)}>
          <G x={120} y={230} cell={90} tint sh={['11', '12']} />
          <G x={560} y={230} cell={90} tint sh={['11', '22']} />
        </g>
      </Svg>
      <Lab x={300} y={610} w={360} size={42} color={C.muted} start={L(0, 0.45)} end={L(1, 0)}>same side</Lab>
      <Lab x={740} y={610} w={360} size={42} color={C.muted} start={L(0, 0.6)} end={L(1, 0)}>opposite</Lab>
      <Lab x={300} y={610} w={360} size={42} color={C.muted} start={L(1, 0.15)}>side by side</Lab>
      <Lab x={740} y={610} w={360} size={42} color={C.muted} start={L(1, 0.3)}>diagonal</Lab>
      <Tally done={f >= L(1, 0) ? ['cc'] : []} now={{ cc: L(0, 0.88), mm: L(1, 0.88) }} hot={f >= L(1, 0) ? 'mm' : 'cc'} />
    </>
  );
};

const S1Edges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const q0 = ease(f, L(0, 0.1), 40);
  const partners = ['02', '10', '13', '20', '23', '31', '32'];
  const l1 = ease(f, L(1, 0.05), 10);
  const l3 = ease(f, L(3, 0.3), 30);
  const inL4 = f >= L(4, 0);
  const inL3 = f >= L(3, 0) && !inL4;
  // L0: grid starts turned clockwise (shows 13,32) and turns back counterclockwise: the pair lands on 01,13
  const gtf = f < L(1, 0) ? `rotate(${90 * (1 - q0)})` : inL3 ? `rotate(${-90 * l3})` : inL4 ? `rotate(${-90 * (1 - ease(f, L(4, 0), 16))})` : '';
  const sorted: [string, number][] = [['02', 1], ['10', Math.SQRT2], ['13', Math.sqrt(5)], ['20', Math.sqrt(5)], ['23', Math.sqrt(8)], ['31', 3], ['32', Math.sqrt(10)]];
  const hlNow: Record<string, string> = inL3 || inL4 || f < L(1, 0) ? {} : Object.fromEntries((f >= L(2, 0.05) ? ['13', '20'] : partners).map((p) => [p, '#ffd27a']));
  return (
    <>
      <Svg>
        <G x={200} y={190} tint={{ E: 0.55 }} sh={inL4 ? ['01'] : ['01', '13']} park={inL3 ? [] : f >= L(0, 0.55) ? ['01'] : []}
          hl={hlNow} hlO={f < L(2, 0) ? l1 : 1}
          lines={
            inL4
              ? partners.map((p) => ({ a: '01', b: p, c: p === '13' || p === '20' ? '#e08a00' : PURPLE, w: 0.9, p: ease(f, L(4, 0.12), 14) }))
              : inL3
                ? [{ a: '01', b: '13', tick: 1 }]
                : f >= L(2, 0.0)
                  ? [{ a: '01', b: '13', tick: 2, p: ease(f, L(2, 0.25), 12) }, { a: '01', b: '20', tick: 2, p: ease(f, L(2, 0.4), 12) }]
                  : []
          }
          tf={gtf} />
        {inL3 && (
          <g opacity={ease(f, L(3, 0.15), 10)}>
            <G x={960} y={300} cell={70} sh={['01', '20']} />
          </g>
        )}
        {inL4 && (
          <g>
            {sorted.map(([cellName, d], i) => {
              const st = L(4, 0.04 + i * 0.075);
              const w = d * 120 * ease(f, st, 14);
              const y = 215 + i * 74;
              return (
                <g key={cellName} opacity={ease(f, st, 6)}>
                  <rect x={900} y={y} width={w} height={44} rx={10} fill={cellName === '13' || cellName === '20' ? '#e08a00' : PURPLE} />
                </g>
              );
            })}
            <g opacity={ease(f, L(4, 0.04 + 3 * 0.075 + 0.1), 10)}>
              <path d="M1195 368 L1215 368 L1215 478 L1195 478" fill="none" stroke="#e08a00" strokeWidth={6} strokeLinecap="round" />
              <text x={1230} y={435} fontFamily={NUNITO} fontWeight={900} fontSize={42} fill="#e08a00">equal</text>
            </g>
          </g>
        )}
      </Svg>
      {f < L(1, 0) && <Lab x={880} y={260} w={480} size={46} color={C.muted} align="left" start={L(0, 0.5)}>park one square here</Lab>}
      {f >= L(1, 0) && f < L(2, 0) && <Lab x={880} y={260} w={480} size={64} color={C.violet} weight={900} align="left" start={L(1, 0.4)}>7 partners</Lab>}
      {f >= L(2, 0) && f < L(3, 0) && <Lab x={880} y={260} w={480} size={52} color="#e08a00" weight={900} align="left" start={L(2, 0.3)}>same distance</Lab>}
      {inL3 && <Lab x={880} y={180} w={500} size={46} color={C.muted} align="left" start={L(3, 0.1)}>quarter turn</Lab>}
      {inL3 && <Lab x={880} y={610} w={500} size={52} color={GRN} weight={900} align="left" start={L(3, 0.8)}>they match!</Lab>}
      {inL3 && <Lab x={930} y={235} w={400} size={36} color={C.muted} align="left" start={L(3, 0.2)}>a copy</Lab>}
      <Tally done={['cc', 'mm']} now={{ ee: L(4, 0.88) }} hot="ee" />
    </>
  );
};

const S1Mixed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pairs: [string, string][] = [['01', '10'], ['02', '20'], ['13', '31'], ['23', '32']];
  const pairHl = (n: number) => Object.fromEntries(pairs.slice(0, n).flatMap(([a, b], i) => [[a, PC[i]], [b, PC[i]]]));
  const stage = f < L(1, 0) ? 0 : f < L(2, 0) ? 1 : f < L(3, 0) ? 2 : f < L(4, 0) ? 3 : 4;
  const flip = ease(f, L(1, 0.55), 26);
  const base = { tint: { E: 0.55, C: 0.55, M: 0.55 } as const };
  let hl: Record<string, string> = {};
  let sh = ['00'], park = ['00'];
  let lines: Ln[] = [];
  let tf = '';
  let axis: 'd' | undefined;
  if (stage === 1) {
    hl = pairHl(Math.min(4, Math.floor(ease(f, L(1, 0.08), 40) * 4 + 0.99)));
    tf = mv('dg', flip);
    axis = 'd';
  } else if (stage === 2) {
    hl = pairHl(4);
    axis = 'd';
    lines = pairs.map(([a, b], i) => ({ a: '00', b: i ? a : b, p: ease(f, L(2, 0.3 + i * 0.1), 12), c: DARK, arrow: true }));
  } else if (stage === 3) {
    axis = 'd';
    hl = { '11': '#ffd27a', '22': '#ffd27a', ...(f >= L(3, 0.45) ? { '12': PC[3], '21': PC[3] } : {}) };
    if (f < L(3, 0.25)) hl = {};
    lines = [{ a: '00', b: '11', c: DARK, p: ease(f, L(3, 0.25), 10) }, { a: '00', b: '22', p: ease(f, L(3, 0.32), 10) }];
    if (f >= L(3, 0.5)) lines.push({ a: '00', b: '12', p: ease(f, L(3, 0.55), 10) });
  } else if (stage === 4) {
    sh = ['01'];
    park = ['01'];
    hl = Object.fromEntries(['11', '12', '21', '22'].map((c, i) => [c, f >= L(4, 0.2 + i * 0.12) ? PC[i] : '']).filter(([, v]) => v));
    lines = ['11', '12', '21', '22'].map((c, i) => ({ a: '01', b: c, p: ease(f, L(4, 0.2 + i * 0.12), 10), c: DARK, arrow: true }));
  }
  const mini = (i: number) => ease(f, L(3, 0.6 + i * 0.1), 10);
  return (
    <>
      <Svg>
        <G x={200} y={190} {...base} sh={sh} park={park} hl={hl} lines={lines} tf={tf} axis={axis} />
        {stage === 3 && (
          <>
            <g opacity={mini(0)}><G x={820} y={200} cell={64} tint sh={['00', '11']} /></g>
            <g opacity={mini(1)}><G x={1090} y={200} cell={64} tint sh={['00', '22']} /></g>
            <g opacity={mini(2)}><G x={955} y={500} cell={64} tint sh={['00', '12']} /></g>
          </>
        )}
      </Svg>
      {stage === 0 && <Lab x={1070} y={300} w={540} size={46} color={C.muted} start={L(0, 0.4)}>park a corner here</Lab>}
      {stage === 1 && <Lab x={1070} y={300} w={540} size={46} color={C.muted} start={L(1, 0.3)}>flip over the diagonal: pairs swap</Lab>}
      {stage === 2 && <Eq x={1070} y={300} center tex="8 \div 2 = 4" start={L(2, 0.15)} size={72} />}
      {stage === 2 && <Lab x={1070} y={440} w={540} size={42} color={C.muted} start={L(2, 0.5)}>one distance for each pair</Lab>}
      {stage === 4 && <Lab x={1070} y={300} w={540} size={46} color={C.muted} start={L(4, 0.1)}>four middles, four distances</Lab>}
      <Tally done={['cc', 'mm', 'ee', ...(stage > 2 ? ['ce'] : []), ...(stage > 3 ? ['cm'] : [])]} now={{ ce: L(2, 0.88), cm: L(3, 0.92), em: L(4, 0.9) }} hot={['', 'ce', 'ce', 'cm', 'em'][stage] || undefined} />
    </>
  );
};

const S1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const terms = ['2', '2', '6', '4', '3', '4'];
  const t = [0.04, 0.14, 0.24, 0.38, 0.5, 0.62];
  const steps = terms.map((_, i) => ({ tex: terms.slice(0, i + 1).join(' + '), at: L(0, t[i]) }));
  steps.push({ tex: terms.join(' + ') + ' = 21', at: L(0, 0.7) });
  const hotAt = Object.fromEntries(T_ALL.map((k, i) => [k, L(0, t[i])]));
  return (
    <>
      <Build x={90} y={350} size={78} steps={steps} />
      <Answer x={680} y={640} value="A" start={L(0, 0.97)} />
      <Tally done={T_ALL} hotAt={hotAt} />
    </>
  );
};

const S2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o3 = ease(f, L(3, 0), 10);
  const fo = 1 - o3;
  return (
    <>
      <Lab x={960} y={190} w={1500} size={64} color={C.violet} weight={900} start={L(0, 0.1)}>count all, then fix the copies</Lab>
      <div style={{ opacity: fo }}>
        <Build x={960} y={330} center size={90} steps={[{ tex: '\\dfrac{16 \\times 15}{2}', at: L(1, 0.1) }, { tex: '\\dfrac{16 \\times 15}{2} = 120', at: L(1, 0.82) }]} />
        <Build x={960} y={590} center size={84} steps={[{ tex: '120 \\div 8 = 15', at: L(2, 0.12) }]} />
        {f >= L(2, 0.6) && (
          <div style={{ position: 'absolute', left: 1330, top: 595, display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 900, color: RED, ...fadeUp(f, L(2, 0.6), 10) }}>
            <Mk ok={false} size={64} /> too small
          </div>
        )}
      </div>
      <Svg>
        <g opacity={o3}>
          <G x={380} y={290} cell={100} sh={['00', '33']} />
          <G x={1140} y={290} cell={100} sh={['03', '30']} />
        </g>
      </Svg>
      <Lab x={960} y={740} w={1200} size={64} color={C.violet} weight={900} start={L(3, 0.35)}>only 2 looks</Lab>
    </>
  );
};

const S2Score: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lo = 1 - ease(f, L(1, 0), 10);
  const o1 = ease(f, L(1, 0.02), 10) * (1 - ease(f, L(2, 0), 10));
  const keep = ease(f, L(1, 0.78), 12);
  return (
    <>
      <div style={{ opacity: lo }}>
        <Card x={260} y={300} w={1400} h={300} start={L(0, 0.15)} border={PURPLE} size={70}>
          <span>score = moves that leave the picture the <span style={{ color: PURPLE }}>same</span></span>
        </Card>
      </div>
      <Svg>
        <g opacity={o1}>
          {range(8).map((i) => (
            <g key={i} opacity={ease(f, L(1, 0.03 + i * 0.035), 8)}>
              <G x={260 + i * 172} y={190} cell={36} sh={['00', '01']} tf={mv(INTRO_ORDER[i], 1)} />
            </g>
          ))}
          <g opacity={ease(f, L(1, 0.5), 10)}>
            <G x={544} y={520} cell={58} sh={['00', '33']} />
            <G x={1024} y={520} cell={58} sh={['03', '30']} />
          </g>
        </g>
      </Svg>
      <div style={{ opacity: o1 }}>
        {range(8).map((i) => (
          <Lab key={i} x={260 + i * 172 + 72} y={340} w={156} size={52} color={PURPLE} weight={900} start={L(1, 0.1 + i * 0.03)}>1</Lab>
        ))}
        <Eq x={960} y={400} center tex="8 \times 1 = 8" start={L(1, 0.38)} size={62} />
        <Lab x={660} y={765} w={280} size={52} color={PURPLE} weight={900} start={L(1, 0.62)}>4</Lab>
        <Lab x={1140} y={765} w={280} size={52} color={PURPLE} weight={900} start={L(1, 0.66)}>4</Lab>
        <Eq x={1480} y={540} center tex="2 \times 4 = 8" start={L(1, 0.7)} size={62} />
        {f >= L(1, 0.78) && (
          <div style={{ position: 'absolute', left: 1330, top: 640, width: 540, fontSize: 36, fontWeight: 800, color: C.muted, opacity: keep, lineHeight: 1.35 }}>
            4 moves keep it: no turn, half turn, both diagonal flips
          </div>
        )}
      </div>
      <Eq x={960} y={330} center tex="\text{different shadings} = \text{total score} \div 8" start={L(2, 0.2)} size={70} />
      <Lab x={960} y={520} w={1400} size={50} color={C.muted} start={L(2, 0.5)}>every shading totals 8</Lab>
    </>
  );
};

const HALF: [string, string][] = [['00', '33'], ['01', '32'], ['02', '31'], ['03', '30'], ['10', '23'], ['11', '22'], ['12', '21'], ['13', '20']];
const LRP: [string, string][] = range(4).flatMap((r) => [[`${r}0`, `${r}3`], [`${r}1`, `${r}2`]] as [string, string][]);
const TBP: [string, string][] = range(4).flatMap((c) => [[`0${c}`, `3${c}`], [`1${c}`, `2${c}`]] as [string, string][]);
const DGP: [string, string][] = [['01', '10'], ['02', '20'], ['03', '30'], ['12', '21'], ['13', '31'], ['23', '32']];
const pairFill = (ps: [string, string][], n = ps.length) => Object.fromEntries(ps.slice(0, n).flatMap(([a, b], i) => [[a, PC[i % 8]], [b, PC[i % 8]]]));

const S2Moves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const stage = f < L(1, 0) ? 0 : f < L(2, 0) ? 1 : f < L(3, 0) ? 2 : f < L(4, 0) ? 3 : f < L(5, 0) ? 4 : 5;
  const grow = (i: number, a = 0.08, span = 0.6, n = 8) => Math.min(n, Math.floor(ease(f, L(i, a), Math.round(scene.lines[i].frames * span)) * n + 0.99));
  let hl: Record<string, string> = {};
  let lines: Ln[] = [];
  let ring: string[] = [];
  let axis: 'v' | 'h' | 'd' | undefined;
  let label = 'no turn';
  if (stage === 1) {
    const loop = ['00', '03', '33', '30'];
    hl = Object.fromEntries(loop.map((c) => [c, '#ffd27a']));
    lines = loop.map((c, i) => ({ a: c, b: loop[(i + 1) % 4], c: '#e08a00', arrow: true, p: ease(f, L(1, 0.1 + i * 0.12), 12), w: 1.2 }));
    label = 'quarter turn: loops of four';
  } else if (stage === 2) {
    hl = pairFill(HALF, grow(2));
    label = 'half turn: 8 swapping pairs';
  } else if (stage === 3) {
    const second = f >= L(3, 0.55);
    hl = pairFill(second ? TBP : LRP, grow(3, second ? 0.58 : 0.08, 0.25));
    axis = second ? 'h' : 'v';
    label = second ? 'top–bottom flip: 8 pairs' : 'left–right flip: 8 pairs';
  } else if (stage === 4) {
    ring = ['00', '11', '22', '33'];
    axis = 'd';
    label = 'diagonal flip: 4 squares stay put';
  } else if (stage === 5) {
    ring = ['00', '11', '22', '33'];
    hl = pairFill(DGP, grow(5, 0.05, 0.45, 6));
    axis = 'd';
    label = 'diagonal flip: 6 swapping pairs';
  }
  const rows: { label: string; val: string; at: number }[] = [
    { label: 'no turn', val: '120', at: L(0, 0.8) },
    { label: 'quarter turns', val: '0, 0', at: L(1, 0.85) },
    { label: 'half turn', val: '8', at: L(2, 0.85) },
    { label: 'side flips', val: '8, 8', at: L(3, 0.88) },
    { label: 'diagonal flips', val: '12, 12', at: L(5, 0.88) },
  ];
  return (
    <>
      <Svg>
        <G x={200} y={190} hl={hl} ring={ring} lines={lines} axis={axis} />
      </Svg>
      <Lab x={480} y={775} w={760} size={38} color={C.muted} start={L(0, 0.05)} key={label}>{label}</Lab>
      <div style={{ position: 'absolute', left: 900, top: 160, fontSize: 38, fontWeight: 800, color: C.muted }}>move</div>
      <div style={{ position: 'absolute', left: 1500, top: 160, fontSize: 38, fontWeight: 800, color: C.muted }}>pictures kept</div>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 890, top: 215 + i * 96, width: 970, height: 80, borderRadius: 18, background: C.card, display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, Math.max(0, r.at - 30), 10) }}>
          <div style={{ width: 590, paddingLeft: 26, fontSize: 44, fontWeight: 800 }}>{r.label}</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: PURPLE, opacity: ease(f, r.at, 8), transform: `scale(${0.8 + 0.2 * ease(f, r.at, 8)})` }}>{r.val}</div>
        </div>
      ))}
      <Eq x={900} y={720} tex="4 \times 3 \div 2 = 6" start={L(4, 0.55)} end={L(5, 0)} size={64} />
      <Eq x={900} y={720} tex="6 + 6 = 12" start={L(5, 0.55)} size={64} />
    </>
  );
};

const S2Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Build x={960} y={230} center size={72} steps={[{ tex: '120 + 0 + 0 + 8 + 8 + 8 + 12 + 12', at: L(0, 0.03) }, { tex: '120 + 0 + 0 + 8 + 8 + 8 + 12 + 12 = 168', at: L(0, 0.22) }]} />
      <Build x={960} y={400} center size={78} steps={[{ tex: '168 \\div 8', at: L(0, 0.6) }, { tex: '168 \\div 8 = 21', at: L(0, 0.78) }]} />
      <Chime start={L(0, 1)} />
      <Card x={290} y={580} w={640} h={110} start={L(1, 0.15)} border={PURPLE}>small grid → sort</Card>
      <Card x={990} y={580} w={640} h={110} start={L(1, 0.55)} border={PURPLE}>long list → score</Card>
      <Lab x={960} y={725} w={1200} size={38} color={C.muted} start={L(1, 0.6)}>scoring each move is called Burnside’s lemma</Lab>
    </>
  );
};

const TrapCard: React.FC<{ y: number; letter: string; tex: string; sub: string; start: number }> = ({ y, letter, tex, sub, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 50, top: y, width: 930, height: 118, background: '#fff1f1', border: `6px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxSizing: 'border-box', ...fadeUp(f, start, 10) }}>
      <div style={{ width: 66, height: 66, borderRadius: '50%', background: RED, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={48} /></div>
      <div style={{ fontSize: 32, fontWeight: 800, color: RED, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{sub}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const strike = ease(f, L(3, 0.45), 14);
  return (
    <>
      <TrapCard y={170} letter="E" tex="16 \times 15 \div 2 = 120" sub="never grouped" start={L(0, 0.1)} />
      <TrapCard y={310} letter="D" tex="120 \div 2 = 60" sub="if 2 looks each" start={L(1, 0.1)} />
      <TrapCard y={450} letter="B" tex="120 \div 4 = 30" sub="if 4 looks each" start={L(2, 0.1)} />
      <TrapCard y={590} letter="C" tex="21 + 11 = 32" sub="turns only" start={L(3, 0.1)} />
      <Svg>
        <g opacity={ease(f, L(3, 0.3), 10) * (1 - ease(f, L(4, 0), 10))}>
          {MOVES.map((mo, i) => {
            const flip = i >= 4;
            const sx = 1060 + (i % 4) * 200, sy = flip ? 520 : 250;
            return (
              <g key={i}>
                <G x={sx} y={sy} cell={36} sh={['00', '01']} tf={mv(mo.k, 1)} axis={mo.axis} />
                {flip && <path d={`M${sx - 10} ${sy - 10} L${sx + 154} ${sy + 154} M${sx + 154} ${sy - 10} L${sx - 10} ${sy + 154}`} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={strike} />}
              </g>
            );
          })}
        </g>
        <g opacity={ease(f, L(4, 0.05), 10)}>
          <G x={1040} y={250} cell={70} sh={['00', '01']} />
          <G x={1440} y={250} cell={70} sh={['03', '02']} />
          <line x1={1380} y1={220} x2={1380} y2={560} stroke={DARK} strokeWidth={8} strokeDasharray="22 14" strokeLinecap="round" />
        </g>
      </Svg>
      <Lab x={1060} y={170} w={800} size={44} color={C.violet} align="left" weight={900} start={L(3, 0.3)} end={L(4, 0)}>4 turns ✓</Lab>
      <Lab x={1060} y={450} w={800} size={44} color={RED} align="left" weight={900} start={L(3, 0.45)} end={L(4, 0)}>4 flips ✗</Lab>
      <Lab x={1440} y={600} w={800} size={44} color={C.muted} start={L(4, 0.2)}>mirror twins: no turn matches them</Lab>
      <Eq x={1400} y={690} center tex="21 + 11 = 32" start={L(4, 0.6)} size={62} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <G x={220} y={200} cell={170} n={3} sh={['00', '12']} />
      </Svg>
      <QCard x={880} y={190} w={980} size={46}>
        Your turn! A 3×3 grid, and two of its nine squares are shaded. Turns and flips still count as the same.
        <div style={{ marginTop: 14, color: C.violet, fontWeight: 900 }}><Mark on={L(1, 0.05)}>How many different shadings are there?</Mark></div>
      </QCard>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tint = { C: ease(f, L(0, 0.15), 12), E: ease(f, L(0, 0.45), 12), M: ease(f, L(0, 0.75), 12) };
  const mx = (k: number) => 880 + k * 245;
  const Mini: React.FC<{ k: number; y: number; sh: string[]; st: number }> = ({ k, y, sh, st }) => (
    <g opacity={ease(f, st, 10)}>
      <G x={mx(k)} y={y} cell={56} n={3} tint sh={sh} />
    </g>
  );
  const terms = ['2', '2', '2', '1', '1'];
  const tt = [0.02, 0.08, 0.14, 0.2, 0.26];
  const steps = terms.map((_, i) => ({ tex: terms.slice(0, i + 1).join(' + '), at: L(4, tt[i]) }));
  steps.push({ tex: '2 + 2 + 2 + 1 + 1 = 8', at: L(4, 0.38) });
  return (
    <>
      <Svg>
        <G x={220} y={200} cell={170} n={3} tint={tint} />
        <Mini k={0} y={190} sh={['00', '02']} st={L(1, 0.25)} />
        <Mini k={1} y={190} sh={['00', '22']} st={L(1, 0.35)} />
        <Mini k={2} y={190} sh={['01', '12']} st={L(1, 0.6)} />
        <Mini k={3} y={190} sh={['01', '21']} st={L(1, 0.7)} />
        <Mini k={0} y={430} sh={['00', '01']} st={L(2, 0.35)} />
        <Mini k={1} y={430} sh={['00', '12']} st={L(2, 0.6)} />
        <Mini k={2} y={430} sh={['00', '11']} st={L(3, 0.35)} />
        <Mini k={3} y={430} sh={['01', '11']} st={L(3, 0.65)} />
      </Svg>
      {f < L(1, 0) && (
        <>
          <Lab x={900} y={220} w={900} size={46} align="left" start={L(0, 0.15)}><span style={{ display: 'inline-block', width: 40, height: 40, borderRadius: 9, background: TINT.C, verticalAlign: 'middle', marginRight: 18, marginTop: -6 }} />4 corners</Lab>
          <Lab x={900} y={300} w={900} size={46} align="left" start={L(0, 0.45)}><span style={{ display: 'inline-block', width: 40, height: 40, borderRadius: 9, background: TINT.E, verticalAlign: 'middle', marginRight: 18, marginTop: -6 }} />4 edge squares</Lab>
          <Lab x={900} y={380} w={900} size={46} align="left" start={L(0, 0.75)}><span style={{ display: 'inline-block', width: 40, height: 40, borderRadius: 9, background: TINT.M, verticalAlign: 'middle', marginRight: 18, marginTop: -6 }} />1 center</Lab>
        </>
      )}
      <Lab x={880} y={365} w={480} size={36} color={C.muted} align="left" start={L(1, 0.25)}>corner + corner</Lab>
      <Lab x={1370} y={365} w={480} size={36} color={C.muted} align="left" start={L(1, 0.6)}>edge + edge</Lab>
      <Lab x={880} y={605} w={480} size={36} color={C.muted} align="left" start={L(2, 0.35)}>corner + edge</Lab>
      <Lab x={1370} y={605} w={480} size={36} color={C.muted} align="left" start={L(3, 0.35)}>with the center</Lab>
      {f >= L(4, 0) && <div style={{ opacity: 1 }}><Build x={880} y={700} size={72} steps={steps} /></div>}
      <Chime start={L(4, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={210} y={230} w={1500} h={190} start={L(0, 0.15)} border={PURPLE} size={62}>Sort by kind → park one → match partners</Card>
      <Card x={210} y={490} w={1500} h={190} start={L(1, 0.12)} border={GRN} size={62}>Total what each move keeps ÷ number of moves</Card>
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-plan': S1Plan,
  'sol1-same': S1Same,
  'sol1-edges': S1Edges,
  'sol1-mixed': S1Mixed,
  'sol1-total': S1Total,
  'sol2-count': S2Count,
  'sol2-score': S2Score,
  'sol2-moves': S2Moves,
  'sol2-total': S2Total,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two grids, {01,13} and {01,20}, with a turn arrow and "?". No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Same or</span>, <span key="b" style={{ color: RED }}>Different?</span>]}>
    <svg viewBox="0 0 660 680" style={{ width: '100%', height: '100%' }}>
      <G x={40} y={20} cell={76} sh={['01', '13']} />
      <G x={40} y={356} cell={76} sh={['01', '20']} />
      <path d="M365 170 C 620 200 620 480 365 510" fill="none" stroke={DARK} strokeWidth={16} strokeLinecap="round" />
      <polygon points="345,515 392,486 396,540" fill={DARK} />
      <text x={455} y={340} fontFamily={NUNITO} fontWeight={900} fontSize={130} fill={RED} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
