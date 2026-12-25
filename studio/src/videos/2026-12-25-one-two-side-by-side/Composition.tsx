import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-one-two-side-by-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const LINE = '#cfd4e2';
const DASH = '#b5bbca';
const GT = 'rgba(12, 194, 129, 0.18)';
const VT = 'rgba(123, 97, 255, 0.16)';
const RT = 'rgba(239, 67, 67, 0.12)';

// ---------- geometry ----------
type G = { x0: number; step: number; tw: number; th: number; fs: number; y: number };
const G0: G = { x0: 640, step: 160, tw: 140, th: 160, fs: 80, y: 380 }; // standard row: 5 tiles
const mini = (y: number): G => ({ x0: 565, step: 100, tw: 90, th: 100, fs: 56, y });
const px = (g: G, p: number) => g.x0 + g.step * (p - 1);
const bl = (g: G, k: number) => g.x0 - g.tw / 2 + g.step * (k - 1); // left edge of a block starting at k

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 64, color = C.ink, center = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${soft ? color : 'transparent'}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Mark2: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = false, size = 110 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, fontSize: size, fontWeight: 900, color: ok ? OK : RED, opacity: 1 - ease(f, end - 7, 7) }}>
      {ok ? '✓' : '✗'}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 76 : 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 8, 8), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A strike line across a box. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- digit tiles and blocks ----------
type Tl = { p: number; t?: string; kind?: 'solid' | 'dash'; color?: string; s?: number; shake?: number };
/** A row of tiles; `color` tints a tile (border, digit). */
const Row: React.FC<{ tiles: Tl[]; g?: G; end?: number }> = ({ tiles, g = G0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {tiles.map((t) => {
        const s = t.s ?? 0;
        if (f < s - 1) return null;
        const col = t.color;
        const sh = t.shake !== undefined && f >= t.shake && f < t.shake + 18 ? Math.sin((f - t.shake) * 2.4) * 10 * (1 - (f - t.shake) / 18) : 0;
        return (
          <div key={t.p} style={{ position: 'absolute', left: px(g, t.p) - g.tw / 2 + sh, top: g.y - g.th / 2, width: g.tw, height: g.th, boxSizing: 'border-box', borderRadius: Math.round(g.tw / 7), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.fs, fontWeight: 900,
            background: col ? (col === RED ? RT : col === VIO ? VT : GT) : '#fff', color: col ?? C.ink, border: `${g.tw > 100 ? 6 : 5}px ${t.kind === 'dash' ? 'dashed' : 'solid'} ${col ?? (t.kind === 'dash' ? DASH : LINE)}`,
            transform: `scale(${Math.min(1, pop(f, s))})`, opacity: ease(f, s, 6) * (1 - ease(f, end - 7, 7)) }}>
            {t.t}
          </div>
        );
      })}
    </>
  );
};
const five = (digits: string, cols: (string | undefined)[] = [], s = 0): Tl[] => digits.split('').map((t, i) => ({ p: i + 1, t, color: cols[i], s }));
const free5 = (s = 0): Tl[] => [1, 2, 3, 4, 5].map((p) => ({ p, kind: 'dash', s }));

const Places: React.FC<{ y?: number; start?: number; end?: number }> = ({ y = 510, start = 0, end = INF }) => (
  <>
    {[1, 2, 3, 4, 5].map((p) => (
      <Label key={p} x={px(G0, p)} y={y - 30} start={start} end={end} size={48} color={MET} weight={800}>{p}</Label>
    ))}
  </>
);

/** "×10" / "×9" under a free tile. */
const Mult: React.FC<{ p: number; text: string; start: number; end?: number; g?: G }> = ({ p, text, start, end = INF, g = G0 }) => (
  <Label x={px(g, p)} y={g.y - 144} start={start} end={end} size={52} color={VIO} weight={900}>{text}</Label>
);

type Keys = [number, number][];
const cum = (f: number, ks: Keys, dur = 9) => ks.reduce((v, [s, x], i) => (i === 0 ? x : v + (x - ks[i - 1][1]) * ease(f, s, dur)), 0);

/** A block (two digits fused) that starts at place k; `ks` = [frame, k] keyframes (jumps slide in 9 frames). */
const Blk: React.FC<{ ks: Keys; ys?: Keys; g?: G; color?: string; text?: [string, string]; start?: number; end?: number; bad?: [number, number]; dim?: boolean; dur?: number }> = ({
  ks, ys, g = G0, color = GRN, text = ['1', '2'], start = 0, end = INF, bad, dim = false, dur = 9,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const k = cum(f, ks, dur);
  const y = ys ? cum(f, ys, 14) : g.y;
  const isBad = bad && f >= bad[0] && f < bad[1];
  const c = isBad ? RED : color;
  return (
    <div style={{ position: 'absolute', left: bl(g, k), top: y - g.th / 2, width: g.step + g.tw, height: g.th, boxSizing: 'border-box', borderRadius: Math.round(g.tw / 6), background: c, color: '#fff', border: `${g.tw > 100 ? 6 : 5}px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'space-around', fontSize: g.fs, fontWeight: 900,
      boxShadow: '0 8px 22px rgba(30,40,80,0.18)', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: (dim ? 0.55 : 1) * ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ width: g.tw, textAlign: 'center' }}>{text[0]}</span>
      <span style={{ width: g.tw, textAlign: 'center' }}>{text[1]}</span>
    </div>
  );
};

/** A bracket under tiles a..b with a label. */
const Br: React.FC<{ g?: G; a: number; b: number; y: number; label: string; start: number; end?: number; color?: string; size?: number }> = ({ g = G0, a, b, y, label, start, end = INF, color = VIO, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = px(g, a) - g.tw / 2, x2 = px(g, b) + g.tw / 2;
  const w = (x2 - x1) * ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x1, top: y, width: w, height: 0, borderTop: `7px solid ${color}`, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: x1, top: y - 14, width: 7, height: 20, background: color }} />
      <div style={{ position: 'absolute', left: x1 + w - 7, top: y - 14, width: 7, height: 20, background: color }} />
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 500, width: 1000, textAlign: 'center', top: y + 14, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, start + 6, 8) }}>{label}</div>
    </div>
  );
};

// ---------- tally slots / bins ----------
const SXS = [420, 780, 1140, 1500];
const Slots: React.FC<{ y: number; h?: number; head: (i: number) => React.ReactNode; vals: (number | undefined)[]; texts: string[]; start?: number; end?: number }> = ({ y, h = 150, head, vals, texts, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {SXS.map((cx, i) => {
        const v = vals[i];
        const on = v !== undefined && f >= v;
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 160, top: y, width: 320, height: h, boxSizing: 'border-box', borderRadius: 24, background: on ? '#fff' : 'rgba(255,255,255,0.5)', border: `5px ${on ? 'solid' : 'dashed'} ${on ? GRN : DASH}`, textAlign: 'center', boxShadow: on ? '0 6px 20px rgba(30,40,80,0.10)' : 'none' }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: MET, lineHeight: 1.1, paddingTop: 6 }}>{head(i)}</div>
            {on && <div style={{ fontSize: 72, fontWeight: 900, lineHeight: 1.0, transform: `scale(${Math.min(1.05, pop(f, v!))})` }}>{texts[i]}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** Text that flies from one point to another. */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ from, to, start, end = INF, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, transform: 'translate(-50%, -50%)', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>{children}</div>
  );
};

// ---------- question card and choices ----------
const CH = ['3600', '3671', '3700', '3729', '4000'];
const QCard: React.FC<{ y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ y = 130, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, <>5-digit numbers</>)} contain {mk(m2, <>the two digits 1 and 2 next to each other in that order</>)}, like 34127?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; green?: [number, number] }> = ({ x, y, size, pulses = [], green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = green && green[0] === i && f >= green[1];
        return (
          <div key={i} style={{ background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p + (g ? 0.1 * Math.min(1, pop(f, green![1])) : 0)})` }}>
            <span style={{ color: g ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- race bib ----------
const Bib: React.FC<{ x: number; y: number; digits: string; hi?: number[]; hiS?: number; start?: number; bounce?: number; w?: number; h?: number; fs?: number; tilt?: number; cols?: [string, string] }> = ({
  x, y, digits, hi = [], hiS = INF, start = 0, bounce = INF, w = 440, h = 300, fs = 120, tilt = 0, cols = [GRN, GRN],
}) => {
  const f = useCurrentFrame();
  const b = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - bounce) / 18)));
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 - b * 36, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `5px solid ${LINE}`, boxShadow: '0 10px 28px rgba(30,40,80,0.14)', transform: `rotate(${tilt}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) }}>
      {[40, w - 40].map((cx) => <div key={cx} style={{ position: 'absolute', left: cx - 12, top: 16, width: 24, height: 24, borderRadius: 12, background: '#cfd4e2' }} />)}
      <div style={{ display: 'flex', gap: 6, marginTop: 14 }}>
        {digits.split('').map((d, i) => {
          const on = hi.includes(i) && f >= hiS;
          const c = i < 2 ? cols[0] : cols[1];
          return <span key={i} style={{ fontSize: fs, fontWeight: 900, color: on ? c : C.ink, lineHeight: 1 }}>{d}</span>;
        })}
      </div>
    </div>
  );
};

// =============== SCENES ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1, 0.3);
  const med = ease(f, L2 + 6, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 700, width: 1920, height: 60, backgroundImage: 'repeating-conic-gradient(#333 0 25%, #fff 0 50%)', backgroundSize: '60px 60px', opacity: 0.85 }} />
      <Label x={960} y={190} size={64} color={MET} weight={900}>race day</Label>
      {[420, 960, 1500].map((x, i) => (
        <Bib key={i} x={x} y={430} digits={['34127', '58306', '70214'][i]} hi={i === 0 ? [2, 3] : []} hiS={L2} bounce={8 + i * 14} />
      ))}
      <div style={{ position: 'absolute', left: 420 + 70, top: 530 - 640 * (1 - med), opacity: f >= L2 + 6 ? 1 : 0, transform: `scale(${1})` }}>
        <div style={{ width: 116, height: 116, borderRadius: 58, background: '#f5b301', border: '8px solid #d99a00', color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(30,40,80,0.25)' }}>1</div>
        <div style={{ position: 'absolute', left: 14, top: -34, width: 30, height: 40, background: RED, transform: 'rotate(-14deg)', zIndex: -1 }} />
        <div style={{ position: 'absolute', left: 70, top: -34, width: 30, height: 40, background: VIO, transform: 'rotate(14deg)', zIndex: -1 }} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = [at(scene, 3, 0.4), at(scene, 3, 0.62), at(scene, 3, 0.85), at(scene, 4, 0.2), at(scene, 4, 0.6)];
  const g = { x0: 740, step: 110, tw: 100, th: 110, fs: 64, y: 650 };
  return (
    <>
      <QCard w={1800} sz={56} m1={at(scene, 1, 0.55)} m2={at(scene, 2, 0.3)} />
      <ChoiceRow x={150} y={400} size={64} pulses={pulses} />
      <Row g={g} tiles={five('34127', [undefined, undefined, GRN, GRN, undefined], at(scene, 2, 0.6))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), mid = at(scene, 0, 0.5);
  return (
    <>
      <Chip x={960} y={150} start={0} color={GRN} soft size={60}>a 1 right before a 2</Chip>
      <Places />
      <Win from={0} to={mid}>
        <Row tiles={five('34127', [undefined, undefined, GRN, GRN])} />
        <Mark2 x={1520} y={380} start={at(scene, 0, 0.25)} ok />
      </Win>
      <Win from={mid} to={L2}>
        <Row tiles={five('34217', [undefined, undefined, RED, RED])} />
        <Label x={1040} y={560} start={mid + 8} color={RED} size={52} weight={900}>wrong order</Label>
        <Mark2 x={1520} y={380} start={mid + 6} />
      </Win>
      <Win from={L2} to={L3}>
        <Row tiles={five('13245', [undefined, RED])} />
        <Label x={800} y={560} start={at(scene, 1, 0.45)} color={RED} size={52} weight={900}>gap</Label>
        <Mark2 x={1520} y={380} start={at(scene, 1, 0.35)} />
      </Win>
      <Win from={L3}>
        <Row tiles={[...free5(L3), ...(at(scene, 2, 0.45) < INF ? [{ p: 1, t: '0', color: RED, s: at(scene, 2, 0.45), shake: at(scene, 2, 0.5) }] : [])]} />
        <Mark2 x={520} y={380} start={at(scene, 2, 0.55)} />
        <Label x={960} y={640} start={at(scene, 2, 0.15)} size={64} weight={800}>10000, 10001, … , 99999</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={440} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Block: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 0, 0.3), 24);
  const fuse = at(scene, 0, 0.72);
  const t5 = at(scene, 2, 0.7), back = at(scene, 2, 0.9);
  const stepK = [at(scene, 2, 0.12), at(scene, 2, 0.28), at(scene, 2, 0.44), at(scene, 2, 0.58)];
  const loose = (t: string, x0: number, x1: number) => (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * slide - 70, top: 220 - 80, width: 140, height: 160, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `6px solid ${GRN}`, color: GRN, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f < fuse ? ease(f, 0, 6) : 0 }}>{t}</div>
  );
  return (
    <>
      {loose('1', 500, 880)}
      {loose('2', 1420, 1040)}
      <Row tiles={free5(L1).map((t) => ({ ...t, kind: 'solid' as const }))} />
      <Blk start={fuse} ks={[[0, 2.5], [at(scene, 1, 0.1), 1], [stepK[1], 2], [stepK[2], 3], [stepK[3], 4], [t5, 5], [back, 4]]} ys={[[0, 220], [L2, 380]]} bad={[t5 + 6, back]} />
      <Places start={L1} />
      <Label x={920} y={160} center={false} start={at(scene, 1, 0.45)} end={L2} size={56} color={GRN} weight={900}>covers 2 of 5 places</Label>
      <Label x={430} y={587} start={stepK[0]} size={48} color={MET} weight={800}>start at:</Label>
      {[1, 2, 3, 4].map((k, i) => (
        <Chip key={k} x={px(G0, k)} y={585} start={stepK[i]} color={GRN} soft size={52}>{k}</Chip>
      ))}
      <Mark2 x={1580} y={380} start={t5 + 6} end={back + 4} />
      <Label x={1430} y={470} start={t5 + 10} end={back} size={52} color={RED} weight={900}>falls off!</Label>
    </>
  );
};

const Sol1Starts: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G0;
  return (
    <>
      <Row tiles={free5()} />
      <Places y={548} />
      <Blk start={3} ks={[[0, 1], [a(2, 0.05), 2], [a(4, 0.05), 3], [a(4, 0.5), 4]]} />
      {/* ×N labels per start */}
      {[[3, 4, 5]].map(() => [3, 4, 5].map((p) => <Mult key={`a${p}`} p={p} text="×10" start={a(0, 0.5)} end={a(2, 0.05)} />))}
      <Mult p={1} text="×9" start={a(2, 0.4)} end={a(4, 0.05)} />
      <Mult p={4} text="×10" start={a(2, 0.4)} end={a(4, 0.05)} />
      <Mult p={5} text="×10" start={a(2, 0.4)} end={a(4, 0.05)} />
      <Label x={px(g, 1)} y={170} start={a(2, 0.55)} end={a(4, 0.05)} size={48} color={RED} weight={900}>no 0</Label>
      {[1, 2, 5].map((p) => <Mult key={`c${p}`} p={p} text={p === 1 ? '×9' : '×10'} start={a(4, 0.18)} end={a(4, 0.5)} />)}
      {[1, 2, 3].map((p) => <Mult key={`d${p}`} p={p} text={p === 1 ? '×9' : '×10'} start={a(4, 0.58)} />)}
      <Slots y={585} head={(i) => `start ${i + 1}`} vals={[a(1, 0.72), a(3, 0.72), a(4, 0.5), a(4, 0.92)]} texts={['1000', '900', '900', '900']} />
      <Eq x={960} y={780} start={a(1, 0.15)} end={a(1, 0.72)} tex={T`10 \times 10 \times 10 = 1000`} />
      <Eq x={960} y={780} start={a(3, 0.1)} end={a(3, 0.72)} tex={T`9 \times 10 \times 10 = 900`} />
      <Eq x={960} y={780} start={a(5, 0.25)} tex={T`1000 + 900 + 900 + 900 = 3700`} />
    </>
  );
};

const Sol1Twice: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const SY = 690;
  const digit = (s: number, lo: number, stop: number) => {
    if (f < s) return '';
    if (f >= stop) return '7';
    return String(lo + (Math.floor((f - s) / 3) % (10 - lo)));
  };
  const m = mini(0);
  const rows = [300, 480, 660];
  const gm = (y: number) => ({ ...m, y: y + 50 });
  const s5 = a(5, 0.05), e5 = a(5, 0.6), s6 = a(6, 0.05), e6 = a(6, 0.6);
  return (
    <>
      {/* L0: 12127 with two blocks */}
      <Win from={0} to={a(2)}>
        <Row tiles={[{ p: 5, t: '7' }]} />
        <Blk start={3} ks={[[0, 1]]} />
        <Blk start={a(0, 0.3)} ks={[[0, 3]]} color={VIO} />
        <Label x={960} y={190} start={a(0, 0.25)} size={56} color={MET} weight={900}>two blocks in one number</Label>
        <Eq x={1640} y={150} start={a(0, 0.55)} tex={T`3700\ ?`} size={80} color={MET} />
        {/* L1: copies fly into slots 1 and 3 */}
        <Slots y={SY - 70} h={150} head={(i) => `start ${i + 1}`} vals={[a(1, 0.45), undefined, a(1, 0.55), undefined]} texts={['12127', '', '12127', '']} start={a(1, 0.1)} />
        <Fly from={[720, 380]} to={[420, SY + 20]} start={a(1, 0.3)} end={a(1, 0.45)} size={64}>12127</Fly>
        <Fly from={[1100, 380]} to={[1140, SY + 20]} start={a(1, 0.4)} end={a(1, 0.55)} size={64}>12127</Fly>
        <Label x={960} y={525} start={a(1, 0.6)} size={60} color={RED} weight={900}>counted twice</Label>
      </Win>
      {/* L2: empty row + start dots */}
      <Win from={a(2)} to={a(3)}>
        <Row tiles={free5().map((t) => ({ ...t, kind: 'solid' as const }))} />
        <Label x={960} y={170} size={64} color={MET} weight={900}>two blocks: which starts?</Label>
        {[1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: px(G0, k) - 22, top: 540 - 22, width: 44, height: 44, borderRadius: 22, background: GRN, transform: `scale(${pop(f, a(2, 0.4 + 0.1 * k))})` }} />
        ))}
        <Label x={960} y={620} start={a(2, 0.55)} size={52} color={GRN} weight={900}>a block can start at 1, 2, 3 or 4</Label>
      </Win>
      {/* L3: neighbour starts clash */}
      <Win from={a(3)} to={a(4)}>
        <Row tiles={free5().map((t) => ({ ...t, kind: 'solid' as const }))} />
        <Blk start={a(3) + 3} ks={[[0, 1]]} />
        <Blk start={a(3, 0.15)} ks={[[0, 2]]} ys={[[0, 520]]} color={VIO} />
        <div style={{ position: 'absolute', left: px(G0, 2) - 80, top: 290, width: 160, height: 320, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 24, opacity: ease(f, a(3, 0.3), 8) * (0.55 + 0.45 * Math.sin((f - a(3, 0.3)) / 3)) }} />
        <Label x={px(G0, 2)} y={650} start={a(3, 0.3)} size={60} color={RED} weight={900}>2 or 1?</Label>
        {['1 & 2', '2 & 3', '3 & 4'].map((t, i) => (
          <div key={t}>
            <Label x={500 + 460 * i} y={760} start={a(3, 0.5 + 0.12 * i)} size={60} color={MET} weight={900}>{t}</Label>
            <Strike x={500 + 460 * i - 80} y={796} w={160} start={a(3, 0.56 + 0.12 * i)} />
          </div>
        ))}
      </Win>
      {/* L4-L6: the three rows */}
      <Win from={a(4)} to={a(7)}>
        {rows.map((y, r) => {
          const gg = gm(y);
          const tl: Tl[] = [];
          const labels = ['1 & 3', '1 & 4', '2 & 4'];
          return (
            <div key={r}>
              <Label x={300} y={y + 20} start={a(4, 0.1 + 0.2 * r)} size={56} color={MET} weight={900}>{labels[r]}</Label>
              {r === 0 && <><Blk g={gg} start={a(4, 0.1)} ks={[[0, 1]]} /><Blk g={gg} start={a(4, 0.1)} ks={[[0, 3]]} color={VIO} /></>}
              {r === 1 && <><Blk g={gg} start={a(4, 0.3)} ks={[[0, 1]]} /><Blk g={gg} start={a(4, 0.3)} ks={[[0, 4]]} color={VIO} /></>}
              {r === 2 && <><Blk g={gg} start={a(4, 0.5)} ks={[[0, 2]]} /><Blk g={gg} start={a(4, 0.5)} ks={[[0, 4]]} color={VIO} /></>}
              <Row g={gg} tiles={tl} />
            </div>
          );
        })}
        {/* the free tiles */}
        <Row g={gm(300)} tiles={[{ p: 5, t: digit(s5, 0, e5), kind: f < e5 ? 'dash' : 'solid', s: a(4, 0.1) }]} />
        <Row g={gm(480)} tiles={[{ p: 3, t: digit(s5, 0, e5), kind: f < e5 ? 'dash' : 'solid', s: a(4, 0.3) }]} />
        <Row g={gm(660)} tiles={[{ p: 1, t: digit(s6, 1, e6), kind: f < e6 ? 'dash' : 'solid', s: a(4, 0.5) }]} />
        <Mark2 x={565} y={710} start={s6 + 2} end={s6 + 14} size={64} />
        <Label x={1120} y={320} center={false} start={e5} size={64} color={VIO} weight={900}>10</Label>
        <Label x={1120} y={500} center={false} start={e5} size={64} color={VIO} weight={900}>10</Label>
        <Label x={1120} y={680} center={false} start={e6} size={64} color={VIO} weight={900}>9</Label>
        <Label x={1330} y={320} center={false} start={e5} size={52} color={MET} weight={800}>12127</Label>
        <Label x={1330} y={500} center={false} start={e5} size={52} color={MET} weight={800}>12712</Label>
        <Label x={1330} y={680} center={false} start={e6} size={52} color={MET} weight={800}>71212</Label>
        <Label x={1120} y={430} center={false} start={a(5, 0.3)} size={48} color={MET} weight={800}>any digit</Label>
        <Label x={1120} y={610} center={false} start={a(6, 0.3)} size={48} color={MET} weight={800}>not 0</Label>
      </Win>
      {/* L7: three blocks do not fit */}
      <Win from={a(7)}>
        <Row tiles={free5().map((t) => ({ ...t, kind: 'solid' as const }))} />
        <Blk start={a(7, 0.15)} ks={[[0, 1]]} />
        <Blk start={a(7, 0.3)} ks={[[0, 3]]} color={VIO} />
        <Blk start={a(7, 0.45)} ks={[[0, 5]]} color={C.blue} bad={[a(7, 0.62), INF]} />
        <Mark2 x={1600} y={380} start={a(7, 0.62)} />
        <Label x={960} y={620} start={a(7, 0.5)} size={60} color={RED} weight={900}>6 tiles, only 5 places</Label>
      </Win>
    </>
  );
};

const Sol1Fix: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = a(2, 0.95);
  return (
    <>
      <Win from={0} to={a(1)}>
        <Eq x={960} y={290} start={a(0, 0.35)} tex={T`10 + 10 + 9 = 29`} size={96} />
        <Label x={960} y={470} start={a(0, 0.65)} size={60} color={RED} weight={900}>each counted 2 times</Label>
      </Win>
      <Win from={a(1)} to={a(2)}>
        <Row g={mini(260)} tiles={five('12127', [GRN, GRN, VIO, VIO, undefined])} />
        <div style={{ position: 'absolute', left: 0, top: 360, width: 1920 }}>
          <div style={{ position: 'absolute', left: 565 + 50 - 60, top: 0, fontSize: 110, fontWeight: 900, color: OK, transform: `scale(${Math.min(1, pop(f, a(1, 0.1)))})`, width: 120, textAlign: 'center' }}>✓</div>
          <div style={{ position: 'absolute', left: 765 + 50 - 60, top: 0, fontSize: 110, fontWeight: 900, color: f >= a(1, 0.45) ? MET : OK, transform: `scale(${Math.min(1, pop(f, a(1, 0.2)))})`, width: 120, textAlign: 'center', opacity: f >= a(1, 0.45) ? 0.35 : 1 }}>✓</div>
          <Strike x={765 - 8} y={62} w={140} start={a(1, 0.45)} />
        </div>
        <Label x={1130} y={375} center={false} start={a(1, 0.2)} size={52} color={MET} weight={800}>counted twice</Label>
        <Label x={1130} y={455} center={false} start={a(1, 0.5)} size={52} color={GRN} weight={900}>keep one tick</Label>
        <Eq x={960} y={560} start={a(1, 0.65)} tex={T`- 29`} size={110} color={RED} />
      </Win>
      <Win from={a(2)}>
        <Eq x={470} y={170} center={false} start={a(2, 0.2)} tex={T`3700 - 29`} size={100} />
        <Eq x={470} y={170} center={false} start={a(2, 0.55)} tex={T`\phantom{3700 - 29} = 3671`} size={100} />
        <ChoiceRow x={150} y={420} size={64} green={[1, end]} />
      </Win>
      <Badge x={1640} y={290} value="3671" start={end} />
      <Confetti x={1640} y={290} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2Idea: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ptr = 570 + (ease(f, a(1, 0.2), 30)) * (720 - 570 + 0);
  return (
    <>
      <Row tiles={free5().map((t) => ({ ...t, kind: 'solid' as const }))} end={a(1)} />
      <Places end={a(2)} />
      <Label x={960} y={170} size={64} color={MET} weight={900}>first block only</Label>
      <Win from={a(1)} to={a(2)}>
        <Row tiles={five('12127', [undefined, undefined, undefined, undefined, undefined], a(1))} />
        <Blk start={a(1, 0.15)} ks={[[0, 1]]} ys={[[0, 380]]} />
        <Blk start={a(1, 0.15)} ks={[[0, 3]]} color={MET} />
        <div style={{ position: 'absolute', left: ptr - 40, top: 235, fontSize: 70, color: VIO, fontWeight: 900, opacity: ease(f, a(1, 0.1), 8) }}>▼</div>
        <Label x={960} y={610} start={a(1, 0.6)} size={52} color={GRN} weight={900}>stop at the first block</Label>
      </Win>
      <Win from={a(2)}>
        <Slots y={620} h={205} head={(i) => (<>first block<br />at {i + 1}</>)} vals={[a(2, 0.55), undefined, undefined, undefined]} texts={['12127', '', '', '']} start={a(2, 0.15)} />
        <Fly from={[960, 440]} to={[420, 750]} start={a(2, 0.4)} end={a(2, 0.55)} size={64}>12127</Fly>
      </Win>
    </>
  );
};

const Sol2Cases: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g = G0;
  const row = (tiles: Tl[]) => <Row tiles={tiles} />;
  return (
    <>
      <Win from={-100} to={a(7)}>
      {row(free5().map((t) => ({ ...t, kind: 'dash' as const })))}
      <Places y={548} />
      <Blk start={3} ks={[[0, 1], [a(1), 2], [a(2), 3], [a(5), 4]]} />
      {/* L0 */}
      {[3, 4, 5].map((p) => <Mult key={`a${p}`} p={p} text="×10" start={a(0, 0.5)} end={a(1)} />)}
      {/* L1 */}
      <Mult p={1} text="×9" start={a(1, 0.55)} end={a(2)} />
      {[4, 5].map((p) => <Mult key={`b${p}`} p={p} text="×10" start={a(1, 0.55)} end={a(2)} />)}
      <Label x={960} y={600} start={a(1, 0.1)} end={a(1, 0.5)} size={56} color={MET} weight={900}>1 digit in front: no room for a block</Label>
      {/* L2-L4: start 3 */}
      <Br a={1} b={2} y={600} label="10 … 99: 90 numbers" start={a(2, 0.4)} end={a(3, 0.05)} />
      <Row tiles={[{ p: 1, t: '1', color: RED, s: a(3, 0.15) }, { p: 2, t: '2', color: RED, s: a(3, 0.15) }]} end={a(4, 0.1)} />
      <Strike x={px(g, 1) - 70} y={g.y} w={300} start={a(3, 0.5)} end={a(4, 0.1)} />
      <Eq x={960} y={600} start={a(3, 0.55)} end={a(4)} tex={T`90 - 1 = 89`} />
      <Mult p={5} text="×10" start={a(4, 0.15)} end={a(5)} />
      <Eq x={960} y={600} start={a(4, 0.35)} end={a(4, 0.8)} tex={T`89 \times 10 = 890`} />
      {/* L5: start 4 */}
      <Br a={1} b={3} y={600} label="100 … 999: 900 numbers" start={a(5, 0.4)} end={a(6)} />
      {/* L6 */}
      <Label x={100} y={610} center={false} start={a(6, 0.08)} end={a(6, 0.6)} size={52} weight={800}>120, 121, … , 129 → 10</Label>
      <Label x={1020} y={610} center={false} start={a(6, 0.25)} end={a(6, 0.6)} size={52} weight={800}>112, 212, … , 912 → 9</Label>
      <Eq x={960} y={600} start={a(6, 0.62)} end={a(7)} tex={T`900 - 10 - 9 = 881`} />
      <Slots y={685} h={150} head={(i) => `first at ${i + 1}`} vals={[a(0, 0.72), a(1, 0.8), a(4, 0.75), a(6, 0.85)]} texts={['1000', '900', '890', '881']} />
      <Eq x={960} y={600} start={a(0, 0.15)} end={a(0, 0.72)} tex={T`10 \times 10 \times 10 = 1000`} />
      <Eq x={960} y={600} start={a(1, 0.6)} end={a(1, 0.98)} tex={T`9 \times 10 \times 10 = 900`} />
      </Win>
      {/* L7 */}
      <Win from={a(7)} to={a(8)}>
        <Slots y={685} h={150} head={(i) => `first at ${i + 1}`} vals={[0, 0, 0, 0]} texts={['1000', '900', '890', '881']} />
        <Eq x={960} y={300} start={a(7, 0.2)} tex={T`1000 + 900 + 890 + 881 = 3671`} size={84} />
        <ChoiceRow x={150} y={470} size={64} green={[1, a(7, 0.8)]} />
      </Win>
      <Chime start={a(7, 0.8)} />
      {/* L8: tip */}
      <Win from={a(8)}>
        <div style={{ position: 'absolute', left: 260, top: 300, width: 1400, height: 300, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: `7px solid ${GRN}`, boxShadow: '0 10px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `scale(${Math.min(1, pop(f, a(8)))})` }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: RED }}>many double counts?</div>
          <div style={{ fontSize: 76, fontWeight: 900, color: GRN }}>sort by the first block</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const pn = (x: number, y: number, w: number, h: number, s: number, e: number = INF) => <Panel x={x} y={y} w={w} h={h} start={s} end={e} />;
  const tag = (t: string, s: number, e: number, y = 150) => <Label x={330} y={y} start={s} end={e} size={72} color={RED} weight={900}>{t}</Label>;
  return (
    <>
      {/* L0: C */}
      {pn(190, 140, 1540, 280, a(0), a(1))}
      {tag('C', a(0, 0.05), a(1), 240)}
      <Eq x={1010} y={190} start={a(0, 0.3)} end={a(1)} tex={T`1000 + 900 + 900 + 900 = 3700`} size={72} color={RED} />
      <Label x={1010} y={310} start={a(0, 0.7)} end={a(1)} size={52} color={MET} weight={800}>12127 is counted 2 times</Label>
      {/* L1: D */}
      {pn(190, 140, 1540, 280, a(1), a(2))}
      {tag('D', a(1, 0.05), a(2), 240)}
      <Eq x={1010} y={185} start={a(1, 0.3)} end={a(2)} tex={T`3700 + 29 = 3729`} size={80} color={RED} />
      <Mark2 x={1560} y={250} start={a(1, 0.5)} end={a(2)} size={90} />
      <Eq x={1010} y={300} start={a(1, 0.7)} end={a(2)} tex={T`3700 - 29`} size={72} color={OK} />
      <Mark2 x={1330} y={330} start={a(1, 0.85)} end={a(2)} ok size={80} />
      {/* L2-L3: E */}
      {pn(190, 140, 1540, 190, a(2), a(4))}
      {tag('E', a(2, 0.05), a(4), 180)}
      <Eq x={1010} y={180} start={a(2, 0.3)} end={a(4)} tex={T`4 \times 1000 = 4000`} size={80} color={RED} />
      <Win from={a(3)} to={a(4)}>
        <Row tiles={five('01234', [RED, undefined, undefined, undefined, undefined], a(3, 0.1))} g={{ ...G0, y: 470 }} />
        <Mark2 x={640} y={340} start={a(3, 0.25)} size={96} />
        <Label x={960} y={610} start={a(3, 0.5)} size={60} color={RED} weight={900}>really just 1234</Label>
      </Win>
      {/* L4-L5: A */}
      {pn(190, 140, 1540, 190, a(4))}
      {tag('A', a(4, 0.05), INF, 180)}
      <Eq x={1010} y={180} start={a(4, 0.3)} tex={T`4 \times 900 = 3600`} size={80} color={RED} />
      <Win from={a(5)}>
        <Row g={{ ...G0, y: 470 }} tiles={free5()} />
        <Blk g={{ ...G0, y: 470 }} start={a(5, 0.05)} ks={[[0, 1]]} />
        <Label x={720} y={330} start={a(5, 0.2)} size={52} color={OK} weight={900}>first digit is 1: not 0 ✓</Label>
        {[3, 4, 5].map((p) => <Mult key={p} p={p} text="×10" start={a(5, 0.35)} g={{ ...G0, y: 470 }} />)}
        <Eq x={960} y={640} start={a(5, 0.55)} tex={T`10 \times 10 \times 10 = 1000, \text{ not } 900`} size={72} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ sz: number; w: number; y?: number }> = ({ sz, w, y = 140 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many 5-digit numbers contain the digits 0 and 1 next to each other, in that order?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = at(scene, 0, 0.55);
  const L2 = at(scene, 1);
  return (
    <>
      <Blk start={5} g={G0} ks={[[0, 0]]} ys={[[0, 470]]} text={['0', '1']} />
      <Bib x={1380} y={470} digits="30145" hi={[1, 2]} hiS={s} />
      <div style={{ opacity: f >= L2 ? 1 : 0 }}><VQ sz={52} w={1800} y={140} /></div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ sz={52} w={1240} y={150} />
    <Blk start={0} g={{ ...G0, x0: 400 }} ks={[[0, 1]]} ys={[[0, 520]]} text={['0', '1']} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const end = a(4, 0.94);
  const B0 = (k: number) => <Blk start={3} ks={[[0, 1], [a(1, 0.08), 2], [a(1, 0.4), 3], [a(1, 0.72), 4]]} text={['0', '1']} key={k} />;
  return (
    <>
      {/* L0-L2 */}
      <Win from={0} to={a(3)}>
        <Row tiles={free5()} />
        <Places y={548} />
        {B0(0)}
        <Win from={0} to={a(1)}>
          <Strike x={px(G0, 1) - 50} y={376} w={100} start={a(0, 0.45)} />
          <Label x={720} y={236} start={a(0, 0.4)} size={52} color={RED} weight={900}>number can&apos;t start with 0</Label>
        </Win>
        {[[a(1, 0.15), a(1, 0.4), [1, 4, 5]], [a(1, 0.46), a(1, 0.72), [1, 2, 5]], [a(1, 0.78), INF, [1, 2, 3]]].map(([s, e, ps], i) => (
          (ps as number[]).map((p) => <Mult key={`${i}-${p}`} p={p} text={p === 1 ? '×9' : '×10'} start={s as number} end={i === 2 ? a(2) : (e as number)} />)
        ))}
        <Eq x={960} y={600} start={a(1, 0.2)} end={a(2)} tex={T`9 \times 10 \times 10 = 900`} />
        <Eq x={960} y={640} start={a(2, 0.3)} tex={T`3 \times 900 = 2700`} size={84} />
      </Win>
      {/* L3: two blocks */}
      <Win from={a(3)} to={a(4)}>
        <Row tiles={[...free5().map((t) => (t.p === 1 ? t : { ...t, s: 0 }))]} />
        <Blk start={a(3, 0.05)} ks={[[0, 2]]} text={['0', '1']} />
        <Blk start={a(3, 0.15)} ks={[[0, 4]]} text={['0', '1']} color={VIO} />
        <Mult p={1} text="×9" start={a(3, 0.3)} />
        <Label x={960} y={600} start={a(3, 0.4)} size={60} color={MET} weight={900}>example: 70101</Label>
        <Label x={960} y={700} start={a(3, 0.55)} size={48} color={MET} weight={700}><span style={{ textDecoration: 'line-through' }}>1 &amp; 3, 1 &amp; 4</span>: start 1 is banned</Label>
      </Win>
      <Win from={a(4)}>
        <Eq x={500} y={170} center={false} start={a(4, 0.2)} tex={T`2700 - 9`} size={100} />
        <Eq x={500} y={170} center={false} start={a(4, 0.55)} tex={T`\phantom{2700 - 9} = 2691`} size={100} />
      </Win>
      <Badge x={1640} y={290} value="2691" start={end} />
      <Confetti x={1640} y={290} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const L2 = a(1, 0.0);
  const so = a(1, 0.1);
  const m = mini(560);
  return (
    <>
      <Win from={0} to={so}>
        <Blk start={a(0, 0.1)} g={{ ...G0, x0: 400, y: 440 }} ks={[[0, 1]]} end={L2 + 40} />
        <Label x={480} y={560} start={a(0, 0.15)} size={52} weight={900} color={GRN}>one block</Label>
        <Row g={{ ...m, x0: 825, y: 460 }} tiles={free5(a(0, 0.4))} />
        {[1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 825 + 100 * (k - 1) - 14, top: 530, width: 28, height: 28, borderRadius: 14, background: GRN, transform: `scale(${pop(f, a(0, 0.45 + 0.04 * k))})` }} />
        ))}
        <Label x={1020} y={590} start={a(0, 0.5)} size={52} weight={900} color={GRN}>4 starts</Label>
        <Eq x={1640} y={410} start={a(0, 0.7)} tex={T`-\ 29`} size={90} color={RED} />
        <Label x={1640} y={540} start={a(0, 0.75)} size={52} weight={900} color={RED}>double counts</Label>
      </Win>
      <SignOff start={so} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-block': Sol1Block,
  'sol1-starts': Sol1Starts,
  'sol1-twice': Sol1Twice,
  'sol1-fix': Sol1Fix,
  'sol2-idea': Sol2Idea,
  'sol2-cases': Sol2Cases,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one big race bib with 34127, only the 1 2 block green (the question's own example). No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Winners?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 400, background: '#fff', borderRadius: 34, border: `7px solid ${LINE}`, boxShadow: '0 16px 40px rgba(30,40,80,0.22)', transform: 'rotate(-6deg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {[50, 590].map((x) => <div key={x} style={{ position: 'absolute', left: x - 16, top: 24, width: 32, height: 32, borderRadius: 16, background: LINE }} />)}
      <div style={{ display: 'flex', gap: 4, marginTop: 20, fontSize: 176, fontWeight: 900, lineHeight: 1 }}>
        <span style={{ color: C.ink }}>3</span><span style={{ color: C.ink, marginRight: 14 }}>4</span>
        <span style={{ color: GRN }}>1</span><span style={{ color: GRN, marginRight: 14 }}>2</span>
        <span style={{ color: C.ink }}>7</span>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
