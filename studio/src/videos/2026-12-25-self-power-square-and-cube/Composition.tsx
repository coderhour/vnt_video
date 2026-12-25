import { Fragment } from 'react';
import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-self-power-square-and-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const AMB = '#f59e0b';
const PUR = '#7b61ff'; // cube test / factor 3
const GRN = '#0cc281'; // square test / factor 2
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#8a91a0';
const INK2 = '#4b5563';
const NEVER = 999999;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const tc = (col: string, s: string) => `{\\color{${col}}${s}}`;

// ------------------------------------------------------------------ small pieces
const At: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, end, center, children, style }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const T: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 72, color = C.ink, center }) => (
  <At x={x} y={y} start={start} end={end} center={center}><Tex tex={tex} size={size} color={color} /></At>
);
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, center, children }) => (
  <At x={x} y={y} start={start} end={end} center={center} style={{ fontSize: size, fontWeight: 800, color }}>{children}</At>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; dashed?: boolean; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, dashed, strike, children }) => (
  <At x={x} y={y} start={start} end={end}>
    <div style={{ position: 'relative', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: '2px 20px', fontSize: size, fontWeight: 900 }}>
      {children}
      {strike && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, background: RED, borderRadius: 3, transform: 'rotate(-12deg)' }} />}
    </div>
  </At>
);
const Badge: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end, color = GREY, children }) => (
  <At x={x} y={y} start={start} end={end} style={{ width: w, height: h, background: '#fff', borderRadius: 30, border: `6px solid ${color}`, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', textAlign: 'center', padding: '14px 24px', boxSizing: 'border-box' }}>{children}</At>
);

/** The question; marks sweep the limit, the power and "perfect sixth power". */
const QText: React.FC<{ x: number; y: number; w: number; size: number; hi: string; word: string; m1: number; m2: number; m3: number }> = ({ x, y, w, size, hi, word, m1, m2, m3 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 600, lineHeight: 1.4, color: C.ink }}>
    For how many positive integers <Mark on={m1}><Tex tex={`n\\le ${hi}`} size={size} /></Mark> is <Mark on={m2}><Tex tex="n^n" size={size + 10} /></Mark> a <Mark on={m3}>perfect {word} power</Mark>?
  </div>
);
const CHOICES = ['166', '171', '175', '176', '180'];
const choiceItems = CHOICES.map((s) => <Tex key={s} tex={s} size={52} />);

// ------------------------------------------------------------------ tiles, tokens, piles
const Tile: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; dy?: number; dashed?: boolean; size?: number; children?: React.ReactNode }> = ({ x, y, start, end, color = INK2, dy = 0, dashed, size = 84, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 + dy + (1 - o) * 12, width: size, height: size, borderRadius: 18, boxSizing: 'border-box', background: dashed ? '#fff' : color, border: dashed ? `5px dashed ${color}` : 'none', color: '#fff', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: dashed ? 'none' : '0 3px 8px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};
/** Rounded bracket under (or around) a group. */
const Group: React.FC<{ x: number; y: number; w: number; h?: number; color: string; start: number; end?: number }> = ({ x, y, w, h = 110, color, start, end }) => (
  <At x={x - w / 2} y={y} start={start} end={end} style={{ width: w, height: h, borderRadius: 24, border: `5px solid ${color}`, background: color + '14' }} />
);
const Tok: React.FC<{ label: string; color: string; from: [number, number]; to?: [number, number]; appear: number; deal?: number; end?: number; after?: string; size?: number; faint?: boolean }> = ({ label, color, from, to, appear, deal, end, after, size = 64, faint }) => {
  const f = useCurrentFrame();
  const o = ease(f, appear, 8) * (end === undefined ? 1 : 1 - ease(f, end, 8)) * (faint ? 0.3 : 1);
  if (o <= 0) return null;
  const p = to && deal !== undefined ? ease(f, deal, 16) : 0;
  const x = to ? from[0] + (to[0] - from[0]) * p : from[0];
  const y = to ? from[1] + (to[1] - from[1]) * p : from[1];
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: after && p > 0.5 ? after : color, color: '#fff', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, fontStyle: label === 'p' ? 'italic' : 'normal', boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }}>{label}</div>
  );
};
/** A row of dashed pile boxes with `per` tokens each (cols per row), tokens appear one by one. */
const Piles: React.FC<{ cx: number[]; top: number; per: number; cols: number; color: string; label: string; start: number; end?: number; step?: number }> = ({ cx, top, per, cols, color, label, start, end, step = 2 }) => {
  const rows = Math.ceil(per / cols);
  const w = cols * 80 + 30;
  const h = rows * 80 + 30;
  return (
    <>
      {cx.map((c, b) => (
        <Fragment key={b}>
          <At x={c - w / 2} y={top} start={start + b * 3} end={end} style={{ width: w, height: h, borderRadius: 24, border: `5px dashed ${color}`, background: '#fff' }} />
          {Array.from({ length: per }, (_, j) => (
            <Tok key={j} label={label} color={color} from={[c - w / 2 + 55 + (j % cols) * 80, top + 55 + Math.floor(j / cols) * 80]} appear={start + 8 + (b * per + j) * step} end={end} />
          ))}
        </Fragment>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ slots: 6 = 2 x 3
const sxs = (ox: number) => [820 + ox, 1120 + ox];
const SlotRow: React.FC<{ ox?: number; y0: number; start: number; end?: number; prod?: string }> = ({ ox = 0, y0, start, end, prod = '6' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 520 + ox, top: y0 + 12, width: 220, textAlign: 'right' }}><Tex tex={`${prod}=`} size={110} /></div>
      <div style={{ position: 'absolute', left: 970 + ox, top: y0 + 40, transform: 'translateX(-50%)' }}><Tex tex="\times" size={64} /></div>
      {sxs(ox).map((cx, i) => (
        <div key={cx} style={{ position: 'absolute', left: cx - 75, top: y0, width: 150, height: 150, borderRadius: 28, border: `6px dashed ${GREY}`, background: '#fff' }} />
      ))}
    </div>
  );
};
/** Fills slot k (0 = the 2, 1 = the 3) in its factor colour; `by` says who brought it. */
const SlotFill: React.FC<{ k: 0 | 1; by: 'n' | 'c'; y0: number; start: number; end?: number; digit: string; ox?: number }> = ({ k, by, y0, start, end, digit, ox = 0 }) => {
  const SX = sxs(ox);
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = k === 0 ? GRN : PUR;
  return (
    <>
      <div style={{ position: 'absolute', left: SX[k] - 75, top: y0, width: 150, height: 150, borderRadius: 28, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${s})` }}>{digit}</div>
      <div style={{ position: 'absolute', left: SX[k], top: y0 + 160, transform: `translateX(-50%) scale(${s})`, whiteSpace: 'nowrap', background: by === 'n' ? INK2 : AMB, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 44, fontWeight: 900 }}>{by === 'n' ? 'from n' : 'from copies'}</div>
    </>
  );
};
const Hands: React.FC<{ lx: number; rx: number; y0: number; start: number; end?: number }> = ({ lx, rx, y0, start, end }) => (
  <>
    <At x={lx} y={y0} start={start} end={end} style={{ background: INK2, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 52, fontWeight: 900 }}><Tex tex="n" size={56} color="#fff" /> brings</At>
    <At x={rx} y={y0} start={start} end={end} style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 52, fontWeight: 900 }}>copies bring</At>
  </>
);

// ------------------------------------------------------------------ figure T: the 2 x 2 table
const BXS = [400, 1040];
const BYS = [160, 435];
const bpos = (i: number): [number, number] => [BXS[i >> 1], BYS[i & 1]];
type Hdr = { c1: string; c2: string };
const H6: Hdr = { c1: 'multiple of 3', c2: 'not a multiple of 3' };
const H10: Hdr = { c1: 'multiple of 5', c2: 'not a multiple of 5' };
const TFrame: React.FC<{ hdr: Hdr; start: number; end?: number }> = ({ hdr, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const lab: React.CSSProperties = { position: 'absolute', transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' };
  return (
    <div style={{ opacity: o }}>
      <div style={{ ...lab, left: 700, top: 90, color: PUR }}>{hdr.c1}</div>
      <div style={{ ...lab, left: 1340, top: 90, color: PUR }}>{hdr.c2}</div>
      <div style={{ ...lab, left: 200, top: 255, color: GRN }}>even</div>
      <div style={{ ...lab, left: 200, top: 530, color: GRN }}>odd</div>
      {[0, 1, 2, 3].map((i) => {
        const [x, y] = bpos(i);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 600, height: 250, borderRadius: 28, background: '#fff', border: `5px dashed ${GREY}` }} />;
      })}
    </div>
  );
};
const BoxLit: React.FC<{ i: number; start: number; end?: number }> = ({ i, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = bpos(i);
  return <div style={{ position: 'absolute', left: x, top: y, width: 600, height: 250, borderRadius: 28, background: '#eef1f8', border: `6px solid ${C.ink}`, opacity: o, boxShadow: '0 6px 18px rgba(30,40,80,0.14)' }} />;
};
const P2: Record<number, string> = { 2: '2', 3: '3', 5: '5' };
/** tag k (0 = square, 1 = second test) of box i: "free" or "n = ▢^p". */
const TTag: React.FC<{ i: number; k: 0 | 1; need: boolean; start: number; end?: number; word?: string; p?: number }> = ({ i, k, need, start, end, word, p }) => {
  const [x, y] = bpos(i);
  const col = k === 0 ? GRN : PUR;
  const w = word ?? (k === 0 ? 'square' : 'cube');
  const pw = p ?? (k === 0 ? 2 : 3);
  return (
    <At x={x + 14} y={y + 8 + k * 84} start={start} end={end} style={{ border: `4px solid ${col}`, background: need ? col : '#fff', color: need ? '#fff' : col, borderRadius: 18, padding: '0 14px', fontSize: 38, fontWeight: 900, height: 76, display: 'flex', alignItems: 'center', gap: 8 }}>
      {w}:{' '}
      {need ? <span style={{ position: 'relative', top: 6 }}><Tex tex={`n=\\square^${P2[pw]}`} size={52} color="#fff" /></span> : 'free'}
    </At>
  );
};
type CItem = { t: string; start: number; end?: number; color?: string; faded?: boolean; strike?: boolean };
const TChips: React.FC<{ i: number; items: CItem[]; y?: number; tex?: boolean; size?: number }> = ({ i, items, y = 176, tex, size = 40 }) => {
  const f = useCurrentFrame();
  const [x, by] = bpos(i);
  return (
    <div style={{ position: 'absolute', left: x + 18, top: by + y, display: 'flex', gap: 10, alignItems: 'center' }}>
      {items.map((it, k) => {
        const o = win(f, it.start, it.end) * (it.faded ? 0.5 : 1);
        const col = it.color ?? C.ink;
        return (
          <div key={k} style={{ opacity: o, position: 'relative', background: '#fff', color: col, border: `4px ${it.faded ? 'dashed' : 'solid'} ${it.faded ? GREY : col}`, borderRadius: 999, padding: '0 14px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
            {tex ? <Tex tex={it.t} size={size + 10} color={it.faded ? GREY : col} /> : it.t}
            {it.strike && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 5, background: RED, borderRadius: 3, transform: 'rotate(-10deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const CountBadge: React.FC<{ i: number; n: string; start: number; end?: number }> = ({ i, n, start, end }) => {
  const f = useCurrentFrame();
  const [x, y] = bpos(i);
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x + 584, top: y + 100, transform: `translate(-100%, 0) scale(${s})`, transformOrigin: '100% 50%', background: OK, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 12px rgba(33,196,93,0.35)' }}>{n}</div>;
};
const Tally: React.FC<{ tex: string; start: number; end?: number; color?: string }> = ({ tex, start, end, color = GRN }) => <T x={400} y={745} tex={tex} size={60} start={start} end={end} color={color} />;
const Eq: React.FC<{ tex: string; start: number; end?: number; color?: string }> = ({ tex, start, end, color = C.ink }) => <T x={1180} y={745} tex={tex} size={60} start={start} end={end} color={color} />;

type Cfg = { chips: string[]; badge: string; tags: [boolean, boolean] };
const CFG6: Cfg[] = [
  { chips: ['6', '12', '18', '…', '996'], badge: '166', tags: [false, false] },
  { chips: ['9', '81', '225', '441', '729'], badge: '5', tags: [true, false] },
  { chips: ['8', '64', '512', '1000'], badge: '4', tags: [false, true] },
  { chips: ['1'], badge: '1', tags: [true, true] },
];
/** A box that is already finished when the scene starts. */
const BoxDone: React.FC<{ i: number; cfg: Cfg; end?: number; word?: string; p?: number }> = ({ i, cfg, end, word, p }) => (
  <>
    <BoxLit i={i} start={-10} end={end} />
    <TTag i={i} k={0} need={cfg.tags[0]} start={-10} end={end} />
    <TTag i={i} k={1} need={cfg.tags[1]} start={-10} end={end} word={word} p={p} />
    <TChips i={i} items={cfg.chips.map((t) => ({ t, start: -10, end }))} />
    <CountBadge i={i} n={cfg.badge} start={-10} end={end} />
  </>
);

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, L(scene, 0, 0.78), 10);
  return (
    <>
      <At x={120} y={110} start={-10} style={{ fontSize: 60, fontWeight: 700, color: C.ink }}>
        <Tex tex="n\le1000" size={64} />: when is <Tex tex="n^n" size={76} /> a perfect sixth power?
      </At>
      <At x={120} y={330} start={-10}><Tex tex="166" size={320} color={RED} /></At>
      {strike > 0 && <div style={{ position: 'absolute', left: 100, top: 520, width: 560 * strike, height: 22, borderRadius: 11, background: RED, transform: 'rotate(-12deg)', transformOrigin: '0 50%' }} />}
      <At x={780} y={300} start={L(scene, 1, 0.1)} style={{ width: 640, height: 400, background: '#fff', borderRadius: 36, border: `6px solid ${GREY}55`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', textAlign: 'center' }}>
        <div style={{ marginTop: 60 }}><Tex tex="8^8" size={190} /></div>
      </At>
      <At x={1480} y={380} start={L(scene, 1, 0.45)} style={{ width: 240, height: 240, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 190, fontWeight: 900, textAlign: 'center', lineHeight: '230px' }}>?</At>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={140} w={1680} size={68} hi="1000" word="sixth" m1={L(scene, 0, 0.6)} m2={L(scene, 1, 0.3)} m3={L(scene, 1, 0.65)} />
    <Choices x={120} y={620} start={(i) => (i < 3 ? L(scene, 3, 0.2 + i * 0.25) : L(scene, 4, 0.15 + (i - 3) * 0.35))} items={choiceItems} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <T x={120} y={150} tex="2^6=2\cdot2\cdot2\cdot2\cdot2\cdot2=64" size={96} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Tile key={i} x={200 + i * 120} y={470} size={100} start={L(scene, 0, 0.25 + i * 0.07)} end={L(scene, 1, 0)} color={GRN}>2</Tile>
    ))}
    <T x={200} y={300} tex="n^n" size={170} start={L(scene, 1, 0.05)} />
    <Note x={120} y={190} start={L(scene, 1, 0.2)} color={PUR} size={48}>exponent ↓</Note>
    <Note x={120} y={560} start={L(scene, 1, 0.3)} color={GRN} size={48}>↑ base</Note>
    <T x={900} y={300} tex="6^6" size={170} start={L(scene, 1, 0.6)} />
    <Badge x={1250} y={330} ok start={L(scene, 1, 0.8)} size={110} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={140} w={1250} size={56} hi="1000" word="sixth" m1={NEVER} m2={NEVER} m3={NEVER} />
    <Choices x={120} y={620} start={() => 0} items={choiceItems} />
    <Countdown scene={scene} seconds={5} x={1665} y={520} tick={TICK} />
  </>
);

const Tests: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, L(scene, 0, 0.38), 14);
  const b = ease(f, L(scene, 0, 0.72), 14);
  const tileX = (i: number) => {
    const base = 960 + (i - 2.5) * 120;
    const o1 = i < 3 ? -35 : 35;
    const o2 = (Math.floor(i / 2) - 1) * 60;
    return base + a * o1 + b * (o2 - o1);
  };
  const six = [0, 1, 2, 3, 4, 5];
  const PX = [300, 640];
  const QX = [1050, 1280, 1510];
  const sixX = six.map((i) => 960 + (i - 2.5) * 230);
  return (
    <>
      {six.map((i) => (
        <Tile key={i} x={tileX(i)} y={300} size={100} start={L(scene, 0, 0.05 + i * 0.05)} end={L(scene, 2, 0)}><Tex tex="x" size={64} color="#fff" /></Tile>
      ))}
      <Group x={745} y={230} w={352} h={140} color={GRN} start={L(scene, 0, 0.5)} end={L(scene, 0, 0.72)} />
      <Group x={1175} y={230} w={352} h={140} color={GRN} start={L(scene, 0, 0.5)} end={L(scene, 0, 0.72)} />
      {[660, 960, 1260].map((x) => <Group key={x} x={x} y={230} w={232} h={140} color={PUR} start={L(scene, 0, 0.82)} end={L(scene, 2, 0)} />)}
      <T x={120} y={470} tex="x^6=(x^3)^2" size={84} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <Chip x={800} y={480} start={L(scene, 1, 0.25)} end={L(scene, 2, 0)} color={GRN} solid size={56}>square</Chip>
      <T x={120} y={620} tex="x^6=(x^2)^3" size={84} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} />
      <Chip x={800} y={630} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} color={PUR} solid size={56}>cube</Chip>

      <Note x={300} y={150} start={L(scene, 2, 0.08)} end={L(scene, 3, 0)} color={GRN} size={52}>two equal piles</Note>
      <Note x={1000} y={150} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} color={PUR} size={52}>three equal piles</Note>
      <Piles cx={PX} top={260} per={6} cols={3} color={GRN} label="p" start={L(scene, 2, 0.12)} end={L(scene, 3, 0)} step={2} />
      <Piles cx={QX} top={260} per={4} cols={2} color={PUR} label="p" start={L(scene, 2, 0.3)} end={L(scene, 3, 0)} step={2} />
      <T x={470} y={520} tex="6+6" size={84} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} center color={GRN} />
      <T x={1280} y={520} tex="4+4+4" size={84} start={L(scene, 2, 0.65)} end={L(scene, 3, 0)} center color={PUR} />

      <Note x={960} y={130} start={L(scene, 3, 0.05)} color={C.ink} size={54} center>a multiple of <span style={{ color: GRN }}>2</span> AND of <span style={{ color: PUR }}>3</span> → a multiple of 6</Note>
      <Piles cx={sixX} top={300} per={2} cols={2} color={INK2} label="p" start={L(scene, 3, 0.3)} step={2} />
      <T x={960} y={560} tex="12=6\times2" size={84} start={L(scene, 3, 0.7)} center />
    </>
  );
};

const Swap: React.FC<{ at: number; a: React.ReactNode; b: React.ReactNode }> = ({ at: t, a, b }) => (useCurrentFrame() >= t ? <>{b}</> : <>{a}</>);
const SqTiles: React.FC<{ n: number; label: React.ReactNode; start: number; end?: number; pairs: number; extraAmber?: boolean; amberLabel?: React.ReactNode }> = ({ n, label, start, end, pairs, extraAmber, amberLabel }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const x = 960 + (i - (n - 1) / 2) * 104;
      const amber = extraAmber && i === n - 1;
      return <Tile key={i} x={x} y={400} start={start + i} end={end} color={amber ? AMB : INK2} dy={amber ? 60 : 0}>{amber && amberLabel ? amberLabel : label}</Tile>;
    })}
    {Array.from({ length: pairs }, (_, g) => (
      <Group key={g} x={960 + (g * 2 + 0.5 - (n - 1) / 2) * 104} y={460} w={190} h={34} color={GRN} start={start + 10 + g * 3} end={end} />
    ))}
  </>
);

const SquareT: SceneComponent = ({ scene }) => (
  <>
    <SqTiles n={10} label="10" start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} pairs={5} />
    <T x={500} y={560} tex="10^{10}=(10^5)^2" size={100} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} />
    <Badge x={1400} y={580} ok start={L(scene, 0, 0.8)} end={L(scene, 1, 0)} size={90} />

    <SqTiles n={9} label="9" start={L(scene, 1, 0.1)} end={L(scene, 3, 0)} pairs={4} extraAmber amberLabel={<Swap at={L(scene, 2, 0.3)} a="9" b={<Tex tex="3^2" size={70} color="#fff" />} />} />
    <T x={380} y={600} tex="9^9=(9^4)^2\times9" size={100} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} />
    <Note x={1450} y={440} start={L(scene, 1, 0.7)} end={L(scene, 2, 0)} color={AMB} size={48}>one extra</Note>
    <T x={200} y={600} tex="(9^4)^2\times3^2=(9^4\times3)^2" size={90} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} />
    <Badge x={1720} y={610} ok start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={90} />
    <Note x={960} y={730} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} color={GREY} size={46} center>square × n is a square only when n is a square</Note>

    <Card x={160} y={260} w={1600} start={L(scene, 3, 0.35)} color={GRN}>
      <div style={{ fontSize: 56, fontWeight: 900, color: GRN }}>Square test</div>
      <Tex tex="n\ \text{is even, or}\ n=\square^2" size={110} />
    </Card>
  </>
);

const CubeT: SceneComponent = ({ scene }) => {
  const xs7 = [480, 584, 688, 800, 904, 1008, 1140];
  const xs8 = [480, 584, 688, 800, 904, 1008, 1140, 1244];
  const nTile = (x: number, i: number, s: number, e: number, amber: boolean, key: string) => (
    <Tile key={key} x={x} y={400} start={s + i} end={e} color={amber ? AMB : INK2} dy={amber ? 60 : 0}><Tex tex="n" size={64} color="#fff" /></Tile>
  );
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => <Tile key={`z${i}`} x={[620, 960, 1300][Math.floor(i / 3)] + ((i % 3) - 1) * 104} y={400} start={L(scene, 0, 0.05) + i} end={L(scene, 1, 0)}><Tex tex="n" size={64} color="#fff" /></Tile>)}
      {[620, 960, 1300].map((x) => <Group key={x} x={x} y={350} w={330} h={110} color={PUR} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Tile key={`a${i}`} x={[656, 760, 864, 1056, 1160, 1264][i]} y={400} start={L(scene, 1, 0.1) + i} end={L(scene, 2, 0)}>6</Tile>
      ))}
      {[760, 1160].map((x) => <Group key={x} x={x} y={350} w={330} h={110} color={PUR} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />)}
      <T x={380} y={560} tex="6^6=(6^2)^3" size={100} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} />
      <Badge x={1250} y={580} ok start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} size={90} />

      {[584, 904].map((x, g) => <Group key={`b${g}`} x={x} y={350} w={330} h={110} color={PUR} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />)}
      {xs7.map((x, i) => nTile(x, i, L(scene, 2, 0.05), L(scene, 3, 0), i === 6, `c${i}`))}
      <T x={300} y={560} tex="n^n=(\text{cube})\times n" size={90} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} />
      <T x={300} y={680} tex="n=\square^3" size={96} start={L(scene, 2, 0.75)} end={L(scene, 3, 0)} color={PUR} />

      {[584, 904].map((x, g) => <Group key={`d${g}`} x={x} y={350} w={330} h={110} color={PUR} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} />)}
      {xs8.map((x, i) => nTile(x, i, L(scene, 3, 0.05), L(scene, 4, 0), i >= 6, `e${i}`))}
      <Tile x={1348} y={400} dy={60} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)} color={AMB} dashed />
      <T x={200} y={560} tex="n^n=(\text{cube})\times n^2" size={90} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} />
      <T x={200} y={690} tex="n=n^3\div n^2" size={90} start={L(scene, 3, 0.65)} end={L(scene, 4, 0)} />
      <Note x={1000} y={705} start={L(scene, 3, 0.8)} end={L(scene, 4, 0)} color={PUR} size={54}>cube ÷ cube = cube</Note>

      <Card x={160} y={200} w={1600} start={L(scene, 4, 0.1)} color={GRN}>
        <div style={{ fontSize: 50, fontWeight: 900, color: GRN }}>Square test</div>
        <Tex tex="n\ \text{is even, or}\ n=\square^2" size={96} />
      </Card>
      <Card x={160} y={470} w={1600} start={L(scene, 4, 0.35)} color={PUR}>
        <div style={{ fontSize: 50, fontWeight: 900, color: PUR }}>Cube test</div>
        <Tex tex="n\ \text{is a multiple of 3, or}\ n=\square^3" size={96} />
      </Card>
    </>
  );
};

const TableA: SceneComponent = ({ scene }) => (
  <>
    <TFrame hdr={H6} start={L(scene, 0, 0.1)} />
    <BoxLit i={0} start={L(scene, 1, 0.1)} />
    <TTag i={0} k={0} need={false} start={L(scene, 1, 0.45)} />
    <TTag i={0} k={1} need={false} start={L(scene, 1, 0.6)} />
    <TChips i={0} items={CFG6[0].chips.map((t, k) => ({ t, start: L(scene, 2, 0.1 + k * 0.1) }))} />
    <T x={400} y={745} tex="1000=6\times166+4" size={60} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} />
    <CountBadge i={0} n="166" start={L(scene, 2, 0.8)} />
    <Tally tex="166" start={L(scene, 3, 0.05)} />

    <BoxLit i={1} start={L(scene, 3, 0.15)} />
    <TTag i={1} k={0} need start={L(scene, 3, 0.45)} />
    <TTag i={1} k={1} need={false} start={L(scene, 3, 0.65)} />
    {[['3^2=9', 0], ['9^2=81', 1], ['15^2=225', 2], ['21^2=441', 3], ['27^2=729', 4]].map(([t, k]) => (
      <Eq key={t as string} tex={t as string} start={L(scene, 4, 0.05 + (k as number) * 0.13)} end={L(scene, 4, 0.05 + ((k as number) + 1) * 0.13)} />
    ))}
    <Eq tex="33^2=1089>1000" start={L(scene, 4, 0.7)} end={L(scene, 4, 0.86)} color={GREY} />
    <TChips i={1} items={CFG6[1].chips.map((t, k) => ({ t, start: L(scene, 4, 0.1 + k * 0.13) }))} />
    <Note x={960} y={690} start={L(scene, 4, 0.5)} color={GREY} size={40} center>n is an odd multiple of 3, so its root is too</Note>
    <CountBadge i={1} n="5" start={L(scene, 4, 0.86)} />
    <Tally tex="166+5" start={L(scene, 4, 0.9)} />
  </>
);

const TableB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fly = ease(f, L(scene, 1, 0.72), 18);
  const [x3, y3] = bpos(2);
  const [x1, y1] = bpos(0);
  return (
    <>
      <TFrame hdr={H6} start={-10} />
      <BoxDone i={0} cfg={CFG6[0]} />
      <BoxDone i={1} cfg={CFG6[1]} />
      <Tally tex="166+5" start={-10} end={L(scene, 1, 0.9)} />

      <BoxLit i={2} start={L(scene, 0, 0.1)} />
      <TTag i={2} k={0} need={false} start={L(scene, 0, 0.45)} />
      <TTag i={2} k={1} need start={L(scene, 0, 0.65)} />
      {[['2^3=8', 0], ['4^3=64', 1], ['8^3=512', 2], ['10^3=1000', 3]].map(([t, k]) => (
        <Eq key={t as string} tex={t as string} start={L(scene, 1, 0.08 + (k as number) * 0.12)} end={L(scene, 1, 0.08 + ((k as number) + 1) * 0.12)} />
      ))}
      <TChips i={2} items={CFG6[2].chips.map((t, k) => ({ t, start: L(scene, 1, 0.12 + k * 0.12) }))} />
      <Eq tex="6^3=216" start={L(scene, 1, 0.6)} end={L(scene, 1, 0.9)} color={GREY} />
      {fly > 0 && fly < 1 && (
        <div style={{ position: 'absolute', left: x3 + 330 + (x1 + 300 - x3 - 330) * fly, top: y3 + 120 + (y1 + 120 - y3 - 120) * fly, opacity: 1 - 0.4 * fly, background: '#fff', border: `4px dashed ${GREY}`, color: GREY, borderRadius: 999, padding: '0 14px', fontSize: 44, fontWeight: 900 }}>216</div>
      )}
      {fly <= 0 && (
        <At x={x3 + 330} y={y3 + 120} start={L(scene, 1, 0.6)} style={{ background: '#fff', border: `4px dashed ${GREY}`, color: GREY, borderRadius: 999, padding: '0 14px', fontSize: 44, fontWeight: 900 }}>216</At>
      )}
      <Note x={1050} y={690} start={L(scene, 1, 0.72)} end={L(scene, 2, 0)} color={GREY} size={40}>6 is a multiple of 3: already in box 1</Note>
      <CountBadge i={2} n="4" start={L(scene, 1, 0.9)} />
      <Tally tex="166+5+4" start={L(scene, 1, 0.92)} end={L(scene, 3, 0.85)} />

      <BoxLit i={3} start={L(scene, 2, 0.15)} />
      <TTag i={3} k={0} need start={L(scene, 2, 0.45)} />
      <TTag i={3} k={1} need start={L(scene, 2, 0.65)} />
      <TChips i={3} items={[{ t: '1', start: L(scene, 3, 0.15) }]} />
      <At x={bpos(3)[0] + 110} y={bpos(3)[1] + 120} start={L(scene, 3, 0.05)} end={L(scene, 3, 0.5)} style={{ background: '#fff', border: `4px solid ${GRN}`, borderRadius: 999, padding: '0 16px' }}>
        <Tex tex="64=2^6" size={56} />
      </At>
      <At x={bpos(3)[0] + 110} y={bpos(3)[1] + 120} start={L(scene, 3, 0.55)} end={L(scene, 3, 0.85)} style={{ background: '#fff', border: `4px solid ${PUR}`, borderRadius: 999, padding: '0 16px' }}>
        <Tex tex="729=3^6" size={56} />
      </At>
      <Note x={960} y={690} start={L(scene, 3, 0.25)} end={L(scene, 3, 0.55)} color={GRN} size={40} center>64 is even: it belongs in box 3</Note>
      <Note x={960} y={690} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} color={PUR} size={40} center>729 is a multiple of 3: it belongs in box 2</Note>
      <CountBadge i={3} n="1" start={L(scene, 3, 0.85)} />
      <Tally tex="166+5+4+1" start={L(scene, 3, 0.88)} end={L(scene, 4, 0.62)} />
      <Tally tex="166+5+4+1=176" start={L(scene, 4, 0.65)} />
      <Answer x={1785} y={430} value="D" start={L(scene, 4, 1.0)} chime={CHIME} />
    </>
  );
};

const Copies: SceneComponent = ({ scene }) => {
  const tokens: React.ReactNode[] = [];
  const bxy = (b: number): [number, number] => [760 + (b % 3) * 340, 130 + Math.floor(b / 3) * 280];
  const slot = (b: number, j: number): [number, number] => [bxy(b)[0] + 150 + ((j % 2) - 0.5) * 96, bxy(b)[1] + 60 + Math.floor(j / 2) * 80];
  for (let k = 0; k < 24; k++) {
    tokens.push(
      <Tok key={`a${k}`} label="2" color={GRN} from={[160 + (k % 3) * 76, 270 + Math.floor(k / 3) * 72]} to={slot(k % 6, Math.floor(k / 6))} appear={L(scene, 0, 0.3 + Math.floor(k / 3) * 0.05)} deal={L(scene, 1, 0.12 + Math.floor(k / 6) * 0.15) + (k % 6) * 2} end={L(scene, 2, 0)} size={56} />,
    );
  }
  const tray = L(scene, 2, 0.55);
  for (let k = 0; k < 10; k++) {
    const to: [number, number] = k < 6 ? slot(k, 0) : [836 + (k - 6) * 76, 755];
    tokens.push(<Tok key={`b${k}`} label="2" color={GRN} after={k >= 6 ? RED : undefined} from={[140 + (k % 5) * 66, 250 + Math.floor(k / 5) * 70]} to={to} appear={L(scene, 2, 0.15 + k * 0.01)} deal={k < 6 ? L(scene, 2, 0.35) + k * 2 : tray + (k - 6) * 3} end={L(scene, 3, 0)} size={56} />);
    tokens.push(<Tok key={`c${k}`} label="5" color={PUR} from={[140 + (k % 5) * 66, 410 + Math.floor(k / 5) * 70]} appear={L(scene, 2, 0.2 + k * 0.01)} end={L(scene, 3, 0)} size={56} faint />);
  }
  const trayO = win(useCurrentFrame(), tray, L(scene, 3, 0));
  return (
    <>
      <T x={120} y={110} tex="8=2\times2\times2" size={76} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <T x={900} y={220} tex="8^8" size={150} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} />
      <T x={900} y={460} tex="3\times8=24" size={110} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)} color={GRN} />

      {[0, 1, 2, 3, 4, 5].map((b) => (
        <Fragment key={b}>
          <At x={bxy(b)[0]} y={bxy(b)[1]} start={L(scene, 1, 0.02) + b * 2} end={L(scene, 3, 0)} style={{ width: 300, height: 280, borderRadius: 26, border: `5px dashed ${GREY}`, background: '#fff', opacity: 1 }} />
          <T x={bxy(b)[0] + 150} y={bxy(b)[1] + 178} tex="16" size={64} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)} center color={GRN} />
        </Fragment>
      ))}
      <T x={120} y={715} tex="8^8=2^{24}=16^6" size={84} start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} />
      <T x={120} y={110} tex={`10=${tc(GRN, '2')}\\times${tc(PUR, '5')}`} size={80} start={L(scene, 2, 0.05)} end={L(scene, 3, 0)} />
      {tokens}
      {trayO > 0 && <div style={{ position: 'absolute', left: 780, top: 705, width: 340, height: 100, borderRadius: 24, border: `5px dashed ${RED}`, opacity: trayO }} />}
      <Note x={1150} y={725} start={L(scene, 2, 0.65)} end={L(scene, 3, 0)} color={RED} size={48}>left over</Note>
      <Badge x={1430} y={725} ok={false} start={L(scene, 2, 0.85)} end={L(scene, 3, 0)} size={64} />

      <Card x={160} y={230} w={1600} start={L(scene, 3, 0.35)} color={C.ink}>
        <Tex tex="(\text{copies in }n)\times n=\text{a multiple of }6" size={80} />
        <div style={{ fontSize: 56, fontWeight: 900, color: PUR, marginTop: 14 }}>for every prime</div>
      </Card>
    </>
  );
};

const MiniT: React.FC<{ lit: number; counts: string[]; starts: number[]; end?: number; hdr: Hdr; start: number }> = ({ lit, counts, starts, end, hdr, start }) => {
  const pos = (i: number): [number, number] => [1140 + (i >> 1) * 350, 260 + (i & 1) * 170];
  return (
    <>
      <Note x={1315} y={190} start={start} end={end} color={PUR} size={34} center>{hdr.c1}</Note>
      <Note x={1665} y={190} start={start} end={end} color={PUR} size={34} center>{hdr.c2}</Note>
      <Note x={1050} y={310} start={start} end={end} color={GRN} size={36} center>even</Note>
      <Note x={1050} y={480} start={start} end={end} color={GRN} size={36} center>odd</Note>
      {[0, 1, 2, 3].map((i) => (
        <Fragment key={i}>
          <At x={pos(i)[0]} y={pos(i)[1]} start={start} end={end} style={{ width: 320, height: 150, borderRadius: 20, border: `4px dashed ${GREY}`, background: '#fff' }} />
          <BoxHi pos={pos(i)} on={lit === i} start={starts[i]} end={end} n={counts[i]} />
        </Fragment>
      ))}
    </>
  );
};
const BoxHi: React.FC<{ pos: [number, number]; on: boolean; start: number; end?: number; n: string }> = ({ pos, start, end, n }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const keep = start <= f ? 1 : 0;
  if (keep === 0) return null;
  return (
    <div style={{ position: 'absolute', left: pos[0], top: pos[1], width: 320, height: 150, borderRadius: 20, background: '#eef1f8', border: `5px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: GRN, opacity: Math.max(o, 0.0001) }}>{n}</div>
  );
};

const Missing: SceneComponent = ({ scene }) => {
  const y0 = 170;
  const counts = ['166', '5', '4', '1'];
  const starts = [L(scene, 1, 0.4), L(scene, 2, 0.5), L(scene, 3, 0.5), L(scene, 4, 0.4)];
  const e5 = L(scene, 5, 0);
  return (
    <>
      <SlotRow ox={-420} y0={y0} start={L(scene, 0, 0.1)} end={e5} />
      <Hands lx={100} rx={440} y0={y0 + 235} start={L(scene, 0, 0.5)} end={e5} />
      <MiniT lit={0} counts={counts} starts={starts} hdr={H6} start={L(scene, 0, 0.3)} end={e5} />

      <SlotFill ox={-420} k={0} by="n" y0={y0} digit="2" start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <SlotFill ox={-420} k={1} by="n" y0={y0} digit="3" start={L(scene, 1, 0.25)} end={L(scene, 2, 0)} />
      <SlotFill ox={-420} k={1} by="n" y0={y0} digit="3" start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />
      <SlotFill ox={-420} k={0} by="c" y0={y0} digit="2" start={L(scene, 2, 0.25)} end={L(scene, 3, 0)} />
      <SlotFill ox={-420} k={0} by="n" y0={y0} digit="2" start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} />
      <SlotFill ox={-420} k={1} by="c" y0={y0} digit="3" start={L(scene, 3, 0.25)} end={L(scene, 4, 0)} />
      <SlotFill ox={-420} k={0} by="c" y0={y0} digit="2" start={L(scene, 4, 0.1)} end={e5} />
      <SlotFill ox={-420} k={1} by="c" y0={y0} digit="3" start={L(scene, 4, 0.2)} end={e5} />

      <T x={120} y={600} tex="166" size={110} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} color={GRN} />
      <T x={120} y={600} tex="\text{copies in pairs}\Rightarrow n=\square^2" size={80} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} color={GRN} />
      <T x={120} y={600} tex="\text{copies in threes}\Rightarrow n=\square^3" size={80} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)} color={PUR} />
      <T x={120} y={540} tex="n=1" size={90} start={L(scene, 4, 0.3)} end={e5} />
      <T x={120} y={680} tex="166+5+4+1=176" size={84} start={L(scene, 4, 0.6)} end={e5} color={GRN} />

      <Card x={100} y={260} w={800} h={300} start={L(scene, 5, 0.1)} color={GRN}>
        <div style={{ fontSize: 60, fontWeight: 900, color: GRN, marginTop: 40 }}>Two tests</div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 14 }}>neat for sixth powers</div>
      </Card>
      <Card x={1020} y={260} w={800} h={300} start={L(scene, 5, 0.4)} color={AMB}>
        <div style={{ fontSize: 60, fontWeight: 900, color: AMB, marginTop: 40 }}>Count copies</div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 14 }}>works for any power</div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const head = (letter: string, val: string, i: number, end?: number) => (
    <>
      <At x={120} y={130} start={L(scene, i, 0.05)} end={end}><div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 28px', fontSize: 84, fontWeight: 900 }}>{letter}</div></At>
      <T x={280} y={130} tex={val} size={96} start={L(scene, i, 0.1)} end={end} color={RED} />
    </>
  );
  const cubes = ['1', '8', '27', '64', '125', '343', '512', '729', '1000'];
  return (
    <>
      {head('A', '166', 0, L(scene, 1, 0))}
      <T x={120} y={280} tex="6,\ 12,\ 18,\ \ldots" size={90} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
      <Note x={800} y={300} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} color={RED} size={52}>only multiples of 6</Note>
      <T x={120} y={470} tex="8^8=16^6" size={110} start={L(scene, 0, 0.65)} end={L(scene, 1, 0)} />
      <Badge x={720} y={485} ok start={L(scene, 0, 0.8)} end={L(scene, 1, 0)} size={90} />
      <Note x={850} y={500} start={L(scene, 0, 0.85)} end={L(scene, 1, 0)} color={RED} size={48}>left out!</Note>

      {head('B', '171', 1, L(scene, 2, 0))}
      <T x={120} y={260} tex={`166+4+1=171`} size={90} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} />
      {['9', '81', '225', '441', '729'].map((v, i) => <Chip key={v} x={120 + i * 200} y={420} start={L(scene, 1, 0.4 + i * 0.07)} end={L(scene, 2, 0)} color={RED} dashed size={56}>{v}</Chip>)}
      <Note x={120} y={520} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} color={RED} size={46}>the five odd squares: missing</Note>
      <T x={120} y={620} tex="9^9=27^6" size={110} start={L(scene, 1, 0.7)} end={L(scene, 2, 0)} />
      <Badge x={720} y={635} ok start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} size={90} />

      {head('C', '175', 2, L(scene, 3, 0))}
      <T x={120} y={260} tex="166+5+4=175" size={90} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} />
      <Chip x={120} y={410} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)} color={RED} dashed size={56}>n = 1: missing</Chip>
      <T x={120} y={540} tex="1^1=1=1^6" size={110} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} />
      <Badge x={800} y={555} ok start={L(scene, 2, 0.85)} end={L(scene, 3, 0)} size={90} />

      {head('E', '180', 3)}
      <T x={120} y={250} tex="166+5+9=180" size={90} start={L(scene, 3, 0.15)} end={L(scene, 4, 0)} />
      <Note x={120} y={370} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)} color={GREY} size={44}>the nine cubes that are not multiples of 6</Note>
      {cubes.map((v, i) => {
        const bad = v === '27' || v === '125' || v === '343';
        const dbl = v === '729';
        const x = 120 + [0, 90, 180, 330, 450, 610, 770, 930, 1090][i];
        return <Chip key={v} x={x} y={440} start={L(scene, 3, 0.35 + i * 0.03)} end={L(scene, 4, 0)} color={bad ? RED : dbl ? AMB : GRN} dashed={bad} solid={dbl} size={52}>{v}</Chip>;
      })}
      <Note x={120} y={560} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} color={RED} size={46}>27, 125, 343: odd, not squares</Note>
      <Note x={900} y={560} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)} color={AMB} size={46}>729: counted twice</Note>
      <T x={120} y={650} tex="3+1=4\ \text{too many}" size={84} start={L(scene, 3, 0.8)} end={L(scene, 4, 0)} color={RED} />
      <T x={120} y={300} tex="27^{27}=(3^3)^{27}=3^{81}" size={96} start={L(scene, 4, 0.1)} />
      <Note x={120} y={470} start={L(scene, 4, 0.4)} color={RED} size={60}>81 is odd</Note>
      <Badge x={520} y={480} ok={false} start={L(scene, 4, 0.55)} size={90} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <QText x={120} y={200} w={1680} size={72} hi="100" word="tenth" m1={L(scene, 0, 0.55)} m2={NEVER} m3={L(scene, 1, 0.7)} />
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QText x={100} y={95} w={1740} size={50} hi="100" word="tenth" m1={NEVER} m2={NEVER} m3={NEVER} />
    <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: 'translate(20px, 175px) scale(0.7)' }}>
      <TFrame hdr={H10} start={L(scene, 0, 0.1)} />
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const C10: Cfg[] = [
    { chips: ['10', '20', '30', '…', '100'], badge: '10', tags: [false, false] },
    { chips: ['25'], badge: '1', tags: [true, false] },
    { chips: ['32'], badge: '1', tags: [false, true] },
    { chips: ['1'], badge: '1', tags: [true, true] },
  ];
  const W = { word: 'fifth', p: 5 };
  return (
    <>
      <TFrame hdr={H10} start={-10} />
      <T x={400} y={745} tex={`10=${tc(GRN, '2')}\\times${tc(PUR, '5')}`} size={60} start={L(scene, 0, 0.2)} end={L(scene, 1, 0)} />
      <At x={900} y={738} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} style={{ border: `4px solid ${GRN}`, color: GRN, borderRadius: 18, padding: '0 14px', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8, background: '#fff' }}>square: <Tex tex="n=\square^2" size={64} /></At>
      <At x={1330} y={738} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} style={{ border: `4px solid ${PUR}`, color: PUR, borderRadius: 18, padding: '0 14px', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 8, background: '#fff' }}>fifth: <Tex tex="n=\square^5" size={64} /></At>

      <BoxLit i={0} start={L(scene, 1, 0.1)} />
      <TTag i={0} k={0} need={false} start={L(scene, 1, 0.2)} />
      <TTag i={0} k={1} need={false} start={L(scene, 1, 0.3)} word="fifth" p={5} />
      <TChips i={0} items={C10[0].chips.map((t, k) => ({ t, start: L(scene, 1, 0.35 + k * 0.1) }))} />
      <CountBadge i={0} n="10" start={L(scene, 1, 0.85)} />
      <Tally tex="10" start={L(scene, 1, 0.88)} end={L(scene, 2, 0.85)} />

      <BoxLit i={1} start={L(scene, 2, 0.1)} />
      <TTag i={1} k={0} need start={L(scene, 2, 0.2)} />
      <TTag i={1} k={1} need={false} start={L(scene, 2, 0.3)} {...W} />
      <Eq tex="5^2=25" start={L(scene, 2, 0.35)} end={L(scene, 2, 0.6)} />
      <Eq tex="15^2=225>100" start={L(scene, 2, 0.6)} end={L(scene, 2, 0.85)} color={GREY} />
      <TChips i={1} items={[{ t: '25', start: L(scene, 2, 0.45) }]} />
      <CountBadge i={1} n="1" start={L(scene, 2, 0.85)} />
      <Tally tex="10+1" start={L(scene, 2, 0.88)} end={L(scene, 3, 0.85)} />

      <BoxLit i={2} start={L(scene, 3, 0.1)} />
      <TTag i={2} k={0} need={false} start={L(scene, 3, 0.2)} />
      <TTag i={2} k={1} need start={L(scene, 3, 0.3)} {...W} />
      <Eq tex="2^5=32" start={L(scene, 3, 0.35)} end={L(scene, 3, 0.6)} />
      <Eq tex="4^5=1024>100" start={L(scene, 3, 0.6)} end={L(scene, 3, 0.85)} color={GREY} />
      <TChips i={2} items={[{ t: '32', start: L(scene, 3, 0.45) }]} />
      <CountBadge i={2} n="1" start={L(scene, 3, 0.85)} />
      <Tally tex="10+1+1" start={L(scene, 3, 0.88)} end={L(scene, 4, 0.5)} />

      <BoxLit i={3} start={L(scene, 4, 0.05)} />
      <TTag i={3} k={0} need start={L(scene, 4, 0.1)} />
      <TTag i={3} k={1} need start={L(scene, 4, 0.15)} {...W} />
      <TChips i={3} items={[{ t: '1', start: L(scene, 4, 0.25) }]} />
      <Eq tex="3^{10}>100" start={L(scene, 4, 0.3)} end={L(scene, 4, 0.5)} color={GREY} />
      <CountBadge i={3} n="1" start={L(scene, 4, 0.4)} />
      <Tally tex="10+1+1+1" start={L(scene, 4, 0.55)} end={L(scene, 4, 0.87)} />
      <Tally tex="10+1+1+1=13" start={L(scene, 4, 0.87)} />
      <Answer x={1765} y={430} value="13" start={L(scene, 4, 1.0)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const y0 = 330;
  return (
    <>
      <T x={820} y={260} tex="n^n" size={300} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <Note x={1200} y={200} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} color={PUR} size={56}>← the exponent</Note>
      <Note x={800} y={620} start={L(scene, 0, 0.65)} end={L(scene, 1, 0)} color={AMB} size={56}>↑ the prime copies live in the base</Note>
      <SlotRow y0={y0} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <Hands lx={60} rx={1250} y0={y0 + 30} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} />
      <SlotFill k={0} by="n" y0={y0} digit="2" start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} />
      <SlotFill k={1} by="c" y0={y0} digit="3" start={L(scene, 1, 0.7)} end={L(scene, 2, 0)} />
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tests': Tests,
  'sol1-square': SquareT,
  'sol1-cube': CubeT,
  'sol1-table': TableA,
  'sol1-table2': TableB,
  'sol2-copies': Copies,
  'sol2-missing': Missing,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: four big cards, 6^6 (green check) and 8^8, 9^9, 10^10 each with a purple "?". No verdict, no answer. */
export const Thumb: React.FC = () => {
  const card = (tex: string, size: number, ok: boolean) => (
    <div style={{ position: 'relative', width: 270, height: 255, background: '#fff', borderRadius: 30, boxShadow: '0 8px 24px rgba(30,40,80,0.14)', border: `5px solid ${GREY}55`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around', paddingTop: 10 }}>
      <div style={{ height: 110, display: 'flex', alignItems: 'center' }}><Tex tex={tex} size={size} /></div>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: ok ? GRN : PUR, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: ok ? 46 : 52, fontWeight: 900, fontFamily: NUNITO }}>{ok ? '✓' : '?'}</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Who</span>, <span key="b" style={{ color: RED }}>Sneaks</span>, <span key="c">In?</span>]}>
      <div style={{ display: 'grid', gridTemplateColumns: '270px 270px', gap: 30 }}>
        {card('6^6', 100, true)}
        {card('8^8', 100, false)}
        {card('9^9', 100, false)}
        {card('10^{10}', 80, false)}
      </div>
    </ThumbFrame>
  );
};
