import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-outer-pair-inner-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const G = C.primary; // outer pair
const P = C.violet; // inner pair
const NEVER = 1e9;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tG = (s: string) => `{\\color{#0cc281}${s}}`;
const tP = (s: string) => `{\\color{#7b61ff}${s}}`;
const tR = (s: string) => `{\\color{#ef4343}${s}}`;
const cancel = (s: string) => `{\\color{#ef4343}\\cancel{${s}}}`;

// ------------------------------------------------------------------ number strip: tile n centred at X(n), y = 560
const X = (n: number) => 960 + (n - 10.5) * 84;
const SY = 560;
const TS = 76;

const T: React.FC<{ x: number; y?: number; label?: string | number; fill?: string; op?: number; dy?: number; lop?: number }> = ({ x, y = SY, label, fill, op = 1, dy = 0, lop = 1 }) => (
  <g opacity={op} transform={`translate(0 ${dy})`}>
    <rect x={x - TS / 2} y={y - TS / 2} width={TS} height={TS} rx={14} fill={fill ?? '#fff'} stroke={fill ?? C.line} strokeWidth={3} />
    {label !== undefined && <text x={x} y={y + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={fill ? '#fff' : C.ink} opacity={lop} fontFamily={NUNITO}>{label}</text>}
  </g>
);
/** Tiles from..to; `marks` colours some of them. `only` draws just the marked ones (for crossfades over a base strip). */
const Tiles: React.FC<{ y?: number; from?: number; to?: number; marks?: Record<number, string>; only?: boolean; op?: number; xf?: (n: number) => number }> = ({ y = SY, from = 1, to = 20, marks = {}, only, op = 1, xf = X }) => (
  <g opacity={op}>
    {range(to - from + 1).map((i) => {
      const n = from + i;
      if (only && !marks[n]) return null;
      return <T key={n} x={xf(n)} y={y} label={n} fill={marks[n]} />;
    })}
  </g>
);

/** Arc joining tiles a and b (above the strip; `down` = below). Apex at height h, optional sum pill at the apex. */
const Arc: React.FC<{ a: number; b: number; start: number; end?: number; color: string; h?: number; pill?: string; y?: number; down?: boolean; dashed?: boolean; w?: number; dur?: number; xf?: (n: number) => number; pillColor?: string }> = ({
  a, b, start, end, color, h, pill, y = SY, down, dashed, w = 8, dur = 16, xf = X, pillColor,
}) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  const p = ease(f, start, dur);
  if (p <= 0 || o <= 0) return null;
  const x1 = xf(a), x2 = xf(b), mx = (x1 + x2) / 2;
  const hh = h ?? Math.min(40 + Math.abs(x2 - x1) * 0.4, 330);
  const dir = down ? 1 : -1;
  const y0 = y + dir * (TS / 2 + 4);
  const apex = y0 + dir * hh;
  const pc = pillColor ?? color;
  return (
    <g opacity={o}>
      <path d={`M${x1} ${y0} Q${mx} ${y0 + dir * 2 * hh} ${x2} ${y0}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={dashed ? '0.02 0.02' : 1} strokeDashoffset={dashed ? 0 : 1 - p} opacity={dashed ? p : 1} />
      {pill !== undefined && p > 0.7 && (
        <g opacity={(p - 0.7) / 0.3}>
          <rect x={mx - Math.max(48, 15 * pill.length + 24)} y={apex - 32} width={2 * Math.max(48, 15 * pill.length + 24)} height={64} rx={32} fill="#fff" stroke={pc} strokeWidth={5} />
          <text x={mx} y={apex + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={pc} fontFamily={NUNITO}>{pill}</text>
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ small pieces
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;
const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Chip: React.FC<{ cx: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ cx, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: cx, top: y, opacity: o, transform: `translateX(-50%) translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dashed?: boolean; label?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color = C.line, dashed, label, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: dashed ? 'transparent' : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, boxShadow: dashed ? undefined : '0 4px 14px rgba(30,40,80,0.07)' }}>
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 48, fontWeight: 800, color: dashed ? color : C.muted }}>{label}</div>}
      {children}
    </div>
  );
};

type Choice = { start: number; lit?: [number, number]; good?: number; bad?: number };
const CHOICES = ['285', '525', '570', '1050', '1140'];
const ChoiceRow: React.FC<{ x: number; y: number; items: Choice[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {items.map((c, i) => {
        const lit = c.lit ? win(f, c.lit[0], c.lit[1]) : 0;
        const good = c.good === undefined ? 0 : ease(f, c.good, 10);
        const bad = c.bad === undefined ? 0 : ease(f, c.bad, 10);
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), background: good > 0 ? C.green : '#fff', color: good > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, border: `5px solid ${good > 0 ? C.green : bad > 0 ? C.red : lit > 0.5 ? C.amber : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: good > 0 ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {CHOICES[i]}
          </div>
        );
      })}
    </div>
  );
};

/** The question card. `marks` = frames where each part gets highlighted. */
const QCard: React.FC<{ x: number; y: number; w: number; n: number; marks?: { range?: number; order?: number; cond?: number; ask?: number }; size?: number }> = ({ x, y, w, n, marks = {}, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: '#fff', borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }}>
      <Mark on={marks.ask ?? NEVER}>How many sets</Mark> <Tex tex="\{a,b,c,d\}" size={size + 4} /> of <Mark on={marks.range ?? NEVER}>four different integers from 1 to {n}</Mark>, with <Mark on={marks.order ?? NEVER}><Tex tex="a<b<c<d" size={size + 4} /></Mark>, satisfy <Mark on={marks.cond ?? NEVER}><Tex tex="a+d=b+c" size={size + 4} /></Mark>?
    </div>
  );
};
const allChoices = (s: number): Choice[] => CHOICES.map(() => ({ start: s }));

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(((f - L(scene, 1, 0.3)) / 7))) * (f > L(scene, 1, 0.3) ? 1 : 0);
  return (
    <>
      <Svg><Tiles /></Svg>
      {[560, 1360].map((cx, i) => (
        <div key={i}>
          <Chip cx={cx} y={170} start={0} color={P} solid size={84}>{i ? 'sum 21' : 'sum 20'}</Chip>
          <div style={{ position: 'absolute', left: cx - 100, top: 300, width: 200, textAlign: 'center', fontSize: 170, fontWeight: 900, color: C.muted, opacity: ease(f, 8, 12), transform: `scale(${pulse})` }}>?</div>
        </div>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={140} w={1600} n={20} marks={{ range: L(scene, 0, 0.45), order: L(scene, 0, 0.8), ask: L(scene, 1, 0.1), cond: L(scene, 1, 0.55) }} />
    <ChoiceRow x={300} y={470} items={CHOICES.map((_, i) => ({ start: L(scene, 2, 0.04 + i * 0.17), lit: [L(scene, 2, 0.04 + i * 0.17), L(scene, 2, 0.04 + i * 0.17 + 0.15)] }))} />
    <Svg><Tiles y={730} /></Svg>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const words = ['smallest', 'middle', 'middle', 'largest'];
  const sx = (i: number) => 540 + i * 280;
  const slotsOp = 1 - ease(f, L(scene, 2, 0), 10);
  const fx = (n: number) => X(n);
  const sets = [[1, 4, 6, 9], [1, 2, 3, 5]];
  const m1 = { 1: G, 4: P, 6: P, 9: G } as Record<number, string>;
  const m2 = { 1: G, 2: P, 3: P, 5: G } as Record<number, string>;
  const s2 = ease(f, L(scene, 3, 0), 12);
  void sets;
  return (
    <>
      <div style={{ opacity: slotsOp }}>
        <Svg>
          <Arc a={0} b={3} start={L(scene, 1, 0.1)} color={G} h={150} pill="outer pair" xf={(n) => sx(n) + 55} y={380} />
        </Svg>
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ opacity: slotsOp }}>
          <div style={{ position: 'absolute', left: sx(i) - 20, top: 340, width: 150, height: 150, borderRadius: 24, background: '#fff', border: `5px solid ${i === 0 || i === 3 ? G : P}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: i === 0 || i === 3 ? G : P, ...fadeUp(f, L(scene, 0, 0.45 + i * 0.12), 10) }}>{'abcd'[i]}</div>
          <Note x={sx(i) + 55} y={500} start={L(scene, 0, 0.5 + i * 0.12)} size={40} color={C.muted} center>{words[i]}</Note>
        </div>
      ))}
      <div style={{ opacity: slotsOp }}>
        <Svg>
          <Arc a={1} b={2} start={L(scene, 1, 0.35)} color={P} h={70} pill="inner pair" xf={(n) => sx(n) + 55} y={380} />
        </Svg>
        <TexRow x={960} y={580} tex={`${tG('a')}+${tG('d')}=${tP('b')}+${tP('c')}`} start={L(scene, 1, 0.6)} size={72} center />
      </div>
      <Svg>
        <g opacity={ease(f, L(scene, 2, 0), 10)}><Tiles /></g>
        <Tiles marks={m1} only op={ease(f, L(scene, 2, 0), 10) * (1 - s2)} />
        <Tiles marks={m2} only op={s2} />
        <Arc a={1} b={9} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} color={G} pill="10" h={250} />
        <Arc a={4} b={6} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} color={P} pill="10" h={110} />
        <Arc a={1} b={5} start={L(scene, 3, 0.2)} color={G} pill="6" h={200} />
        <Arc a={2} b={3} start={L(scene, 3, 0.35)} color={P} pill="5" h={70} />
      </Svg>
      <TexRow x={240} y={650} tex={`${tG('1+9')}=10`} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} size={60} />
      <TexRow x={820} y={650} tex={`${tP('4+6')}=10`} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={60} />
      <Badge x={1400} y={680} ok start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} />
      <TexRow x={240} y={650} tex={`${tG('1+5')}=6`} start={L(scene, 3, 0.3)} size={60} />
      <TexRow x={820} y={650} tex={`${tP('2+3')}=${tR('5')}`} start={L(scene, 3, 0.5)} size={60} />
      <Badge x={1400} y={680} ok={false} start={L(scene, 3, 0.75)} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1330} n={20} size={46} />
    <ChoiceRow x={150} y={560} items={allChoices(0)} />
    <Countdown scene={scene} seconds={5} x={1665} y={470} tick={TICK} />
  </>
);

// --- sol1-flip
const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = range(18);
  const c1 = ease(f, L(scene, 0, 0.55), 14);
  const ghost = (cx: number, i: number) => (
    <>
      <Chip cx={cx} y={125} start={L(scene, 2, 0.05 + i * 0.12)} end={L(scene, 3, 0)} color={C.ink} size={56}>
        2 + <span style={{ color: f >= L(scene, 2, 0.45) ? G : C.red }}>{f >= L(scene, 2, 0.45) ? 8 : '?'}</span> = 10
      </Chip>
    </>
  );
  return (
    <>
      <Fade b={L(scene, 1, 0)}>
        <Svg>
          {cards.map((i) => {
            const cx = 330 + (i % 6) * 220, cy = 180 + Math.floor(i / 6) * 150;
            const o = ease(f, 4 + i * 2, 8);
            return (
              <g key={i} opacity={o}>
                <rect x={cx} y={cy} width={190} height={110} rx={18} fill="#fff" stroke={C.line} strokeWidth={4} />
                {range(4).map((k) => <rect key={k} x={cx + 18 + k * 40} y={cy + 36} width={30} height={38} rx={7} fill={C.line} opacity={1 - c1} />)}
                {range(2).map((k) => <rect key={k} x={cx + 40 + k * 72} y={cy + 36} width={38} height={38} rx={7} fill={C.blue} opacity={c1} />)}
                <text x={cx + 95} y={cy + 72} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.blue} opacity={c1} fontFamily={NUNITO}>+</text>
              </g>
            );
          })}
        </Svg>
      </Fade>
      <Svg>
        <Tiles op={ease(f, L(scene, 1, 0), 10)} />
        <Tiles marks={{ 2: C.blue, 8: C.blue, 3: C.blue, 7: C.blue }} only op={ease(f, L(scene, 1, 0.1), 10) * (1 - ease(f, L(scene, 4, 0.05), 10))} />
        <Tiles marks={{ 2: G, 8: G, 3: P, 7: P }} only op={ease(f, L(scene, 4, 0.05), 10)} />
        <Arc a={2} b={8} start={L(scene, 3, 0.55)} end={L(scene, 4, 0.05)} color={C.amber} h={240} w={14} dur={20} />
        <Arc a={2} b={8} start={L(scene, 1, 0.25)} color={C.blue} pill="10" h={240} end={L(scene, 4, 0.05)} />
        <Arc a={3} b={7} start={L(scene, 1, 0.5)} color={C.blue} pill="10" h={130} end={L(scene, 4, 0.05)} />
        <Arc a={2} b={8} start={L(scene, 4, 0.05)} color={G} pill="10" h={240} dur={1} />
        <Arc a={3} b={7} start={L(scene, 4, 0.05)} color={P} pill="10" h={130} dur={1} />
      </Svg>
      {ghost(560, 0)}
      {ghost(1360, 1)}
      <Chip cx={960} y={250} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} color={C.red} solid size={48}>same pair!</Chip>
      <TexRow x={460} y={615} tex="2+8=10" start={L(scene, 1, 0.4)} size={60} />
      <TexRow x={1060} y={615} tex="3+7=10" start={L(scene, 1, 0.65)} size={60} />
      <Note x={520} y={702} start={L(scene, 4, 0.1)} color={G} size={44} center>outer pair</Note>
      <Note x={1400} y={702} start={L(scene, 4, 0.15)} color={P} size={44} center>inner pair</Note>
      <Chip cx={960} y={765} start={L(scene, 4, 0.5)} color={C.ink} size={40}>1. count the pairs for each sum  2. choose two</Chip>
    </>
  );
};

// --- sol1-count
const COUNT = (s: number) => Math.floor((s - 1) / 2);
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sums = range(18).map((k) => k + 3);
  const rowT = (k: number) => (k === 0 ? L(scene, 0, 0.2) : k === 1 ? L(scene, 0, 0.6) : k === 2 ? L(scene, 1, 0.15) : k === 3 ? L(scene, 1, 0.5) : L(scene, 2, 0.08 + (k - 4) * 0.055));
  const r = sums.reduce((a, _, k) => a + ease(f, rowT(k), 8), 0);
  const scroll = Math.max(0, r - 9) * 66;
  const endL3 = L(scene, 3, 0);
  const nested = range(10).map((i) => i + 1);
  const arcAt = (n: number) => L(scene, 3, 0.1 + (n - 1) * 0.07);
  const drawn = nested.filter((n) => f >= arcAt(n) + 8).length;
  const marks: Record<number, string> = {};
  nested.forEach((n) => { if (f >= arcAt(n)) { marks[n] = P; marks[21 - n] = P; } });
  return (
    <>
      <Fade b={endL3}>
        <div style={{ position: 'absolute', left: 1180, top: 120, fontSize: 44, fontWeight: 800, color: C.muted }}>sum → pairs</div>
        <div style={{ position: 'absolute', left: 1180, top: 190, width: 640, height: 594, overflow: 'hidden' }}>
          {sums.map((s, k) => {
            const o = ease(f, rowT(k), 8);
            const grp = Math.floor(k / 2);
            const second = k % 2 === 1;
            const brT = Math.max(rowT(k), k < 4 ? L(scene, 1, 0.75) : 0);
            return (
              <div key={s}>
                <div style={{ position: 'absolute', left: 0, top: k * 66 - scroll, opacity: o, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: C.ink }}>
                  sum {s} <span style={{ color: C.muted }}>→</span> <span style={{ color: grp % 2 ? P : G, fontWeight: 900 }}>{COUNT(s)}</span>
                </div>
                {second && <div style={{ position: 'absolute', left: 430, top: (k - 1) * 66 - scroll + 8, width: 22, height: 66 + 40, borderRight: `6px solid ${C.amber}`, borderTop: `6px solid ${C.amber}`, borderBottom: `6px solid ${C.amber}`, borderRadius: '0 10px 10px 0', opacity: ease(f, brT, 8) }} />}
              </div>
            );
          })}
        </div>
      </Fade>
      <TexRow x={110} y={200} tex={`\\text{sum }3:\\ 1+2`} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <TexRow x={110} y={290} tex={`\\text{sum }4:\\ 1+3`} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} />
      <TexRow x={110} y={380} tex={cancel('2+2')} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)} />
      <Note x={420} y={385} start={L(scene, 0, 0.75)} end={L(scene, 1, 0)} color={C.red} size={48}>repeats 2</Note>
      <TexRow x={110} y={200} tex={`\\text{sum }5:\\ 1+4,\\ 2+3`} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <TexRow x={110} y={290} tex={`\\text{sum }6:\\ 1+5,\\ 2+4`} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} />
      <TexRow x={110} y={200} tex={`\\text{sum }19:\\ 1+18,\\ 2+17,\\ \\dots,\\ 9+10`} start={L(scene, 2, 0.05)} end={endL3} size={50} />
      <TexRow x={110} y={290} tex={`\\text{sum }20:\\ 1+19,\\ 2+18,\\ \\dots,\\ 9+11`} start={L(scene, 2, 0.2)} end={endL3} size={50} />
      <TexRow x={110} y={380} tex={cancel('10+10')} start={L(scene, 2, 0.75)} end={endL3} />
      <Note x={420} y={385} start={L(scene, 2, 0.8)} end={endL3} color={C.red} size={48}>repeats 10</Note>
      <Svg>
        <Tiles op={ease(f, endL3, 10)} marks={marks} />
        {nested.map((n) => <Arc key={n} a={n} b={21 - n} start={arcAt(n)} color={P} w={6} h={30 + (10 - n) * 33} dur={10} />)}
      </Svg>
      <Chip cx={1500} y={120} start={endL3} color={P} solid size={64}>sum 21</Chip>
      <Fade a={L(scene, 3, 0.9)}>
        <svg style={{ position: 'absolute', left: 1500 - 44, top: 60 }} width={88} height={60} viewBox="0 0 88 60"><path d="M6 52 L0 12 L24 30 L44 4 L64 30 L88 12 L82 52 Z" fill={C.amber} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></svg>
      </Fade>
      <Note x={110} y={125} start={endL3} color={P} size={60}>pairs: {drawn}</Note>
      <TexRow x={960} y={700} tex={`\\text{sum }21\\to ${tG('10')}`} start={L(scene, 3, 0.8)} size={68} center />
    </>
  );
};

// --- sol1-mirror
const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = 230, sB = 470;
  const strips = 1 - ease(f, L(scene, 2, 0), 10);
  const mir = (n: number) => 21 - n;
  return (
    <>
      <div style={{ opacity: strips }}>
        <Svg>
          <Tiles y={sA} marks={{ 1: G, 2: G }} />
          <g>
            {range(20).map((i) => <T key={i} x={X(i + 1)} y={sB} label={mir(i + 1)} fill={i < 2 ? P : undefined} op={ease(f, L(scene, 0, 0.5) + i, 8)} />)}
          </g>
          {[1, 2].map((n) => <line key={n} x1={X(n)} x2={X(n)} y1={sA + 44} y2={sB - 44} stroke={n === 1 ? G : P} strokeWidth={6} strokeDasharray="10 8" opacity={ease(f, L(scene, 1, 0.05 + n * 0.1), 10)} />)}
        </Svg>
        <TexRow x={960} y={330} tex="n\to 21-n" start={L(scene, 0, 0.35)} size={60} center />
        <TexRow x={960} y={620} tex={`${tG('1+2')}=3\\ \\to\\ ${tP('20+19')}=39`} start={L(scene, 1, 0.55)} size={62} center />
      </div>
      <TexRow x={500} y={170} tex={`\\text{sum }20\\ \\leftrightarrow\\ \\text{sum }22`} start={L(scene, 2, 0.1)} size={64} />
      <TexRow x={500} y={250} tex={`9\\text{ pairs each}`} start={L(scene, 2, 0.2)} size={56} color={C.muted} />
      <TexRow x={500} y={380} tex={`\\text{sum }3\\ \\leftrightarrow\\ \\text{sum }39`} start={L(scene, 2, 0.45)} size={64} />
      <TexRow x={500} y={460} tex={`1\\text{ pair each}`} start={L(scene, 2, 0.55)} size={56} color={C.muted} />
      <TexRow x={500} y={580} tex={`\\text{sum }21\\text{ stays alone}`} start={L(scene, 2, 0.75)} size={64} color={P} />
      <TexRow x={1450} y={170} tex="s\to 42-s" start={L(scene, 2, 0.35)} size={60} color={C.muted} />
    </>
  );
};

// --- sol1-choose
const CH_PAIRS = range(9).map((i) => `${i + 1}+${19 - i}`);
const Choose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colT = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (i < 4 ? L(scene, 2, 0.1 + i * 0.2) : L(scene, 3, 0.05 + (i - 4) * 0.1)));
  const vals = [0, 1, 3, 6, 10, 15, 21, 28, 36];
  const e2 = L(scene, 2, 0);
  const swap = ease(f, L(scene, 1, 0.1), 12);
  return (
    <>
      <Fade b={e2}>
        <Note x={150} y={120} start={0} size={48} color={C.muted}>the nine pairs for sum 20</Note>
        {CH_PAIRS.map((s, i) => {
          const pick1 = i === 1, pick2 = i === 4;
          const t1 = pick1 ? ease(f, L(scene, 0, 0.35), 8) : 0;
          const t2 = pick2 ? ease(f, L(scene, 0, 0.6), 8) : 0;
          const col = pick1 ? (swap > 0.5 ? P : G) : pick2 ? (swap > 0.5 ? G : P) : C.line;
          const lit = pick1 ? t1 : t2;
          return (
            <div key={s} style={{ position: 'absolute', left: 150 + i * 186, top: 200, width: 170, textAlign: 'center', padding: '14px 0', background: lit > 0 ? col : '#fff', color: lit > 0 ? '#fff' : C.ink, border: `4px solid ${lit > 0 ? col : C.line}`, borderRadius: 18, fontSize: 48, fontWeight: 900, ...fadeUp(f, 3 + i * 3, 8) }}>{s}</div>
          );
        })}
        <TexRow x={960} y={350} tex="9\times 8=72" start={L(scene, 0, 0.7)} end={L(scene, 1, 0.1)} size={70} center />
        <Note x={560} y={330} start={L(scene, 1, 0.1)} end={e2} color={C.amber} size={52} center>same set!</Note>
        <TexRow x={960} y={460} tex="72\div 2=36" start={L(scene, 1, 0.55)} size={70} center />
      </Fade>
      <Note x={200} y={130} start={e2} size={48} color={C.muted}>pairs → sets</Note>
      {vals.map((v, i) => (
        <TexRow key={i} x={200} y={200 + i * 68} tex={`${i + 1}\\ \\to\\ ${tG(String(v))}`} start={colT[i]} size={54} />
      ))}
      <TexRow x={560} y={380} tex={`1+3+6+10+15+21+28+36=${tG('120')}`} start={L(scene, 3, 0.8)} size={52} />
    </>
  );
};

// --- sol1-answer
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={130} y={140} w={520} h={230} start={0} label="sums 3–20" />
      <Box x={700} y={140} w={520} h={230} start={0} label="sum 21" />
      <Box x={1270} y={140} w={520} h={230} start={0} label="sums 22–39" />
      <TexRow x={390} y={230} tex="2\times 120=240" start={L(scene, 0, 0.15)} size={62} center />
      <TexRow x={1530} y={230} tex="240" start={L(scene, 0, 0.7)} size={70} center />
      <TexRow x={960} y={235} center tex={`10\\times 9\\div 2=${tG('45')}`} start={L(scene, 1, 0.5)} size={52} />
      <TexRow x={150} y={430} tex="240+240+45=" start={L(scene, 2, 0.1)} size={70} />
      <div style={{ position: 'absolute', left: 800, top: 430, width: 170, height: 90, borderRadius: 16, border: `5px dashed ${C.muted}`, opacity: ease(f, L(scene, 2, 0.1), 10) * (1 - ease(f, L(scene, 3, 0.1), 6)) }} />
      <TexRow x={810} y={425} tex={tG('525')} start={L(scene, 3, 0.1)} size={86} />
      <ChoiceRow x={300} y={680} items={CHOICES.map((_, i) => ({ start: 0, good: i === 1 ? L(scene, 3, 0.3) : undefined }))} />
      <Answer x={1660} y={560} value="525" start={L(scene, 3, 0.97)} chime={CHIME} />
    </>
  );
};

// --- sol2-gaps
const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = { 1: G, 4: P, 6: P, 9: G };
  return (
    <>
      <Svg>
        <Tiles />
        <Tiles marks={m} only op={ease(f, 4, 10)} />
        <Arc a={1} b={4} start={L(scene, 0, 0.1)} color={C.amber} down pill="gap 3" h={90} />
        <Arc a={6} b={9} start={L(scene, 0, 0.55)} color={C.amber} down pill="gap 3" h={90} />
        <Arc a={1} b={9} start={L(scene, 1, 0.05)} end={L(scene, 1, 0.5)} color={G} h={250} />
        <Arc a={4} b={6} start={L(scene, 1, 0.6)} color={P} h={110} />
        <Arc a={1} b={4} start={L(scene, 1, 0.3)} color={C.amber} h={120} pill="+3" />
        <Arc a={9} b={6} start={L(scene, 2, 0.1)} color={C.amber} h={120} pill="−3" />
      </Svg>
      <TexRow x={960} y={720} tex={`${tP('b')}-${tG('a')}=${tG('d')}-${tP('c')}`} start={L(scene, 2, 0.6)} size={70} center />
    </>
  );
};

// --- sol2-cut
const A_NUM = [1, 2, 3, 4, 8, 9, 10, 11, 12, 16, 17, 18, 19, 20];
const B_NUM = [1, 2, 6, 7, 8, 9, 13, 14, 15, 16, 17, 18, 19, 20];
const GONE = [5, 6, 7, 13, 14, 15];
const X14 = (p: number) => 960 + (p - 7.5) * 84;
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift1 = ease(f, L(scene, 1, 0.15), 18), lift2 = ease(f, L(scene, 1, 0.6), 18);
  const close = ease(f, L(scene, 2, 0.3), 28), expand = ease(f, L(scene, 3, 0.4), 30);
  const labA = 1 - ease(f, L(scene, 2, 0.3), 8);
  const labB = ease(f, L(scene, 3, 0.85), 10);
  const offA = ease(f, L(scene, 3, 0.2), 10);
  const markA: Record<number, string> = { 4: G, 7: P, 12: P, 15: G };
  const markB: Record<number, string> = { 2: G, 9: P };
  const newT = (n: number) => ease(f, n < 8 ? L(scene, 3, 0.5) : L(scene, 3, 0.65), 12);
  return (
    <>
      <Svg>
        {range(20).map((i) => {
          const n = i + 1;
          if (GONE.includes(n)) {
            const lift = n < 8 ? lift1 : lift2;
            const col = n === 7 ? P : n === 15 ? G : undefined;
            return <T key={n} x={X(n)} label={n} fill={col} op={1 - lift} dy={-110 * lift} />;
          }
          const p = A_NUM.indexOf(n) + 1;
          const x = X(n) + (X14(p) - X(n)) * close + (X(B_NUM[p - 1]) - X14(p)) * expand;
          const nb = B_NUM[p - 1];
          return (
            <g key={n}>
              <T x={x} label={n} lop={labA} />
              {markA[n] && <T x={x} label={n} fill={markA[n]} lop={labA} op={1 - offA} />}
              {markB[nb] && <g opacity={ease(f, L(scene, 3, 0.25), 10)}><T x={x} label={nb} fill={markB[nb]} lop={labB} /></g>}
              {labB > 0 && !markB[nb] && <text x={x} y={SY + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink} opacity={labB} fontFamily={NUNITO}>{nb}</text>}
            </g>
          );
        })}
        {[3, 4, 5, 10, 11, 12].map((n) => <T key={n} x={X(n)} label={n} fill={n === 5 ? P : n === 12 ? G : undefined} op={newT(n)} lop={labB} />)}
        <Arc a={4} b={7} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.1)} color={C.amber} down pill="3" h={80} />
        <Arc a={12} b={15} start={L(scene, 0, 0.6)} end={L(scene, 1, 0.1)} color={C.amber} down pill="3" h={80} />
      </Svg>
      <TexRow x={960} y={200} tex="20-3-3=14" start={L(scene, 2, 0.1)} end={L(scene, 3, 0.2)} size={70} center />
      <Note x={960} y={400} start={L(scene, 2, 0.7)} end={L(scene, 3, 0.2)} color={C.muted} size={48} center>14 tiles, 2 marked</Note>
      <TexRow x={960} y={700} tex={`${tG('2+12')}=${tP('5+9')}=14`} start={L(scene, 3, 0.8)} end={L(scene, 4, 0)} size={64} center />
      <TexRow x={960} y={700} tex="14\times 13\div 2=91" start={L(scene, 4, 0.3)} size={70} center />
    </>
  );
};

// --- sol2-add
const GAP_SETS = [153, 120, 91, 66, 45, 28, 15, 6, 1];
const Add: SceneComponent = ({ scene }) => {
  const cx = (i: number) => 470 + i * 160;
  const lit = (i: number) => (i === 0 ? L(scene, 0, 0.3) : i === 1 ? L(scene, 0, 0.5) : i === 8 ? L(scene, 0, 0.85) : L(scene, 1, 0.9));
  return (
    <>
      <Note x={80} y={150} start={0} size={44} color={C.muted}>gap</Note>
      <Note x={80} y={250} start={0} size={44} color={C.muted}>tiles left</Note>
      <Note x={80} y={350} start={0} size={44} color={C.muted}>sets</Note>
      {range(9).map((i) => (
        <div key={i}>
          <Note x={cx(i)} y={142} start={0} size={52} color={P} center>{i + 1}</Note>
          <Note x={cx(i)} y={242} start={lit(i) * 0 + (i < 2 || i === 8 ? lit(i) : L(scene, 1, 0.05 + i * 0.03))} size={52} center>{18 - 2 * i}</Note>
          <Note x={cx(i)} y={342} start={L(scene, 1, 0.1 + i * 0.09)} size={52} color={G} center>{GAP_SETS[i]}</Note>
        </div>
      ))}
      <TexRow x={960} y={500} tex={`153+120+91+66+45+28+15+6+1=${tG('525')}`} start={L(scene, 2, 0.15)} size={56} center />
      <Badge x={1810} y={525} ok start={L(scene, 2, 0.6)} />
      <Box x={330} y={640} w={1260} h={110} start={L(scene, 3, 0.4)} color={G}>
        <div style={{ textAlign: 'center', fontSize: 46, fontWeight: 800, lineHeight: '100px', whiteSpace: 'nowrap' }}>Pick this when equal sums turn into equal gaps.</div>
      </Box>
    </>
  );
};

// --- traps
const Trap: React.FC<{ a: number; b?: number; letter: string; value: string; children: React.ReactNode }> = ({ a, b, letter, value, children }) => (
  <Fade a={a} b={b}>
    <div style={{ position: 'absolute', left: 150, top: 140, width: 1620, height: 610, borderRadius: 32, border: `6px solid ${C.red}`, background: 'rgba(239,67,67,0.05)' }} />
    <div style={{ position: 'absolute', left: 190, top: 160, fontSize: 56, fontWeight: 900, color: C.red }}>{letter} {value}</div>
    {children}
  </Fade>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0), L(scene, 4, 0)];
  const t4 = L(scene, 4, 0);
  const yy = 520;
  return (
    <>
      <Trap a={0} b={e[0]} letter="A" value="285">
        <Box x={250} y={250} w={420} h={200} start={L(scene, 0, 0.3)} label="sums 3–20"><TexRow x={205} y={80} tex="240" start={0} size={64} center /></Box>
        <Box x={730} y={250} w={420} h={200} start={L(scene, 0, 0.4)} label="sum 21"><TexRow x={205} y={80} tex="45" start={0} size={64} center /></Box>
        <Box x={1210} y={250} w={420} h={200} start={L(scene, 0, 0.5)} color={C.red} dashed label="sums 22–39" />
        <TexRow x={250} y={500} tex="240+45=285" start={L(scene, 0, 0.7)} size={70} />
      </Trap>
      <Trap a={e[0]} b={e[1]} letter="C" value="570">
        <TexRow x={250} y={260} tex="2\times 285=570" start={e[0] + 8} size={70} />
        <Box x={250} y={380} w={300} h={110} start={e[0] + 20} color={P}><TexRow x={80} y={20} tex="285" start={0} size={56} /></Box>
        <Box x={620} y={380} w={300} h={110} start={e[0] + 28} color={P}><TexRow x={80} y={20} tex="285" start={0} size={56} /></Box>
        <Note x={1020} y={395} start={L(scene, 1, 0.35)} color={C.red} size={48}>the 45 is counted twice</Note>
        <TexRow x={250} y={560} tex={`570-45=${tG('525')}`} start={L(scene, 1, 0.6)} size={70} />
      </Trap>
      <Trap a={e[1]} b={e[2]} letter="D" value="1050">
        <TexRow x={250} y={260} tex="2\times 525=1050" start={e[1] + 8} size={70} />
        <Box x={250} y={380} w={520} h={110} start={e[1] + 20} color={C.muted}><TexRow x={60} y={20} tex={`${tG('2+8')}\\ ,\\ ${tP('3+7')}`} start={0} size={54} /></Box>
        <Box x={900} y={380} w={520} h={110} start={L(scene, 2, 0.35)} color={C.muted}><TexRow x={60} y={20} tex={`${tP('3+7')}\\ ,\\ ${tG('2+8')}`} start={0} size={54} /></Box>
        <Note x={1480} y={395} start={L(scene, 2, 0.5)} color={C.red} size={48}>same set</Note>
      </Trap>
      <Trap a={e[2]} b={t4} letter="E" value="1140">
        <TexRow x={250} y={260} tex="\binom{20}{3}=1140" start={e[2] + 8} size={70} />
        <Note x={250} y={380} start={e[2] + 20} size={48} color={C.muted}>pick any 3 numbers: 1140 ways</Note>
        <TexRow x={250} y={470} tex="d=b+c-a" start={L(scene, 3, 0.6)} size={70} />
      </Trap>
      <Fade a={t4}>
        <Svg>
          <Tiles marks={{ 1: G, 19: P, 20: P }} />
          <g opacity={ease(f, t4 + 45, 10)}><rect x={1804} y={SY - 38} width={76} height={76} rx={14} fill="#fff" stroke={C.red} strokeWidth={5} strokeDasharray="10 8" /><text x={1842} y={SY + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.red} fontFamily={NUNITO}>38</text></g>
        </Svg>
        <TexRow x={960} y={200} tex={`${tP('19+20')}-${tG('1')}=${tR('38')}`} start={t4 + 20} size={72} center />
        <Note x={1500} y={650} start={t4 + 50} color={C.red} size={48} center>38 is off the strip!</Note>
        <Badge x={1842} y={480} ok={false} start={t4 + 60} size={70} />
      </Fade>
    </>
  );
};

// --- variant
const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={150} w={1600} n={11} marks={{ range: L(scene, 0, 0.55), order: NEVER, cond: L(scene, 1, 0.45), ask: L(scene, 1, 0.1) }} />
    <Svg><Tiles y={600} from={1} to={11} xf={(n) => X(n + 4.5)} /></Svg>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1330} n={11} size={46} />
    <Countdown scene={scene} seconds={5} x={1665} y={470} tick={TICK} />
  </>
);

const VPAIRS = (s: number) => range(11).filter((i) => i + 1 < s - (i + 1) && s - (i + 1) <= 11).length;
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sums = range(19).map((i) => i + 3);
  const cx = (s: number) => 330 + (s - 3) * 78;
  const colT = (s: number) => (s <= 10 ? L(scene, 0, 0.1 + (s - 3) * 0.1) : s <= 13 ? L(scene, 1, 0.1) : L(scene, 2, 0.1 + (s - 14) * 0.02));
  const band = ease(f, L(scene, 1, 0.1), 14);
  return (
    <>
      <Note x={50} y={170} start={0} size={44} color={C.muted}>sum</Note>
      <Note x={50} y={250} start={0} size={44} color={C.muted}>pairs</Note>
      {band > 0 && <div style={{ position: 'absolute', left: cx(11) - 42, top: 150, width: cx(13) - cx(11) + 84, height: 170, borderRadius: 20, background: 'rgba(245,159,10,0.22)', border: `4px solid ${C.amber}`, opacity: band }} />}
      {sums.map((s) => (
        <div key={s}>
          <Note x={cx(s)} y={160} start={0} size={48} center>{s}</Note>
          <Note x={cx(s)} y={240} start={colT(s)} size={48} color={s >= 11 && s <= 13 ? C.amber : s < 11 ? G : P} center>{VPAIRS(s)}</Note>
        </div>
      ))}
      <TexRow x={110} y={370} tex={`\\text{sum }11:\\ 1+10,\\ \\dots,\\ 5+6`} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} size={52} />
      <TexRow x={110} y={450} tex={`\\text{sum }12:\\ 1+11,\\ \\dots,\\ 5+7`} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} size={52} />
      <TexRow x={110} y={530} tex={`\\text{sum }13:\\ 2+11,\\ \\dots,\\ 6+7`} start={L(scene, 1, 0.7)} end={L(scene, 2, 0)} size={52} />
      <Box x={110} y={400} w={820} h={110} start={L(scene, 2, 0.35)} color={G}><TexRow x={40} y={6} tex="2\times(1+3+6)=20" start={0} size={58} /></Box>
      <Note x={110} y={345} start={L(scene, 2, 0.3)} size={40} color={C.muted}>sums 3–10</Note>
      <Box x={1050} y={400} w={720} h={110} start={L(scene, 2, 0.7)} color={P}><Note x={40} y={26} start={0} size={48}>sums 14–21: <span style={{ color: P }}>20</span></Note></Box>
      <TexRow x={110} y={560} tex="5\times 4\div 2=10,\ \ 3\times 10=30" start={L(scene, 3, 0.2)} size={58} />
      <TexRow x={110} y={680} tex="20+20+30=" start={L(scene, 4, 0.1)} size={70} />
      <div style={{ position: 'absolute', left: 745, top: 675, width: 150, height: 90, borderRadius: 16, border: `5px dashed ${C.muted}`, opacity: ease(f, L(scene, 4, 0.1), 10) * (1 - ease(f, L(scene, 5, 0.1), 6)) }} />
      <TexRow x={760} y={668} tex={tG('70')} start={L(scene, 5, 0.1)} size={86} />
      <Answer x={1450} y={690} value="70" start={L(scene, 5, 1)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  return (
    <>
      <Svg>
        <Tiles marks={{ 1: G, 4: P, 6: P, 9: G }} />
        <Arc a={1} b={9} start={L(scene, 0, 0.1)} color={G} h={250} pill="same sum" pillColor={C.ink} />
        <Arc a={4} b={6} start={L(scene, 0, 0.3)} color={P} h={110} />
        <Arc a={1} b={4} start={t1 + 10} color={C.amber} down pill="3" h={80} />
        <Arc a={6} b={9} start={t1 + 25} color={C.amber} down pill="3" h={80} />
      </Svg>
      <Note x={960} y={740} start={L(scene, 0, 0.5)} end={t1} size={54} center>group by sum <span style={{ color: C.muted }}>→</span> choose 2</Note>
      <Note x={960} y={740} start={t1 + 40} size={54} center>equal sums <span style={{ color: C.muted }}>→</span> equal gaps</Note>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-flip': Flip,
  'sol1-count': Count,
  'sol1-mirror': Mirror,
  'sol1-choose': Choose,
  'sol1-answer': Answer1,
  'sol2-gaps': Gaps,
  'sol2-cut': Cut,
  'sol2-add': Add,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: tiles 1, 4, 6, 9, a high green arc over the outer two, a low purple arc over the inner two, "=" between. */
export const Thumb: React.FC = () => {
  const cxs = [75, 225, 375, 525];
  const labels = [1, 4, 6, 9];
  const col = [G, P, P, G];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Many</span>, <span key="b" style={{ whiteSpace: 'nowrap', color: C.red }}>Sets?</span>]}>
      <svg viewBox="0 0 600 520" width={640} height={555}>
        {cxs.map((x, i) => (
          <g key={i}>
            <rect x={x - 66} y={360} width={132} height={132} rx={24} fill={col[i]} />
            <text x={x} y={455} textAnchor="middle" fontSize={96} fontWeight={900} fill="#fff" fontFamily={NUNITO}>{labels[i]}</text>
          </g>
        ))}
        <path d={`M${cxs[0]} 350 Q${(cxs[0] + cxs[3]) / 2} -170 ${cxs[3]} 350`} fill="none" stroke={G} strokeWidth={16} strokeLinecap="round" />
        <path d={`M${cxs[1]} 350 Q${(cxs[1] + cxs[2]) / 2} 130 ${cxs[2]} 350`} fill="none" stroke={P} strokeWidth={16} strokeLinecap="round" />
        <text x={300} y={195} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.ink} fontFamily={NUNITO}>=</text>
      </svg>
    </ThumbFrame>
  );
};
