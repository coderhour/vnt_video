import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-self-powers-end-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (words.json, from the WAV). */
const wd = (s: Scene, i: number, w: string, nth = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) if (t === w && seen++ === nth) return s.lines[i].from + fr;
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transformOrigin: '50% 50%' }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const NN = <Tex tex={T`n^{n}`} size={52} />;

// ---------- the number board (columns = last digit 1..9,0; rows = tens) ----------
type Kind = 'ok' | 'dim' | 'hot' | 'amber' | 'xr' | 'xq';
type Ent = [number, Kind, number, number?];
const colOf = (n: number) => (n % 10 === 0 ? 9 : (n % 10) - 1);
const colN = (d: number, max = 50) => range(max / 10).map((k) => (d === 0 ? 10 * (k + 1) : d + 10 * k));
const ents = (ns: number[], kind: Kind, start: number | number[], end?: number): Ent[] => ns.map((n, i) => [n, kind, Array.isArray(start) ? start[i] : start, end]);

const Board: React.FC<{ x: number; y: number; cw: number; ch: number; fs: number; rows?: number; ents?: Ent[]; t0?: number; heads?: Record<number, number>; end?: number }> = ({
  x, y, cw, ch, fs, rows = 5, ents: es = [], t0 = -100, heads = {}, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Object.entries(heads).map(([d, s]) => {
        const c = colOf(Number(d) || 10);
        return (
          <div key={d} style={{ position: 'absolute', left: x + c * cw, top: y - fs * 1.25, width: cw, textAlign: 'center', fontSize: fs, fontWeight: 900, color: VIO, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 10}px)` }}>{d}</div>
        );
      })}
      {range(rows * 10).map((k) => {
        const n = k + 1;
        const c = colOf(n);
        const r = Math.floor((n - 1) / 10);
        let st: Ent | undefined;
        for (const e of es) if (e[0] === n && f >= e[2] && (e[3] === undefined || f < e[3])) st = e;
        const kind = st?.[1];
        const sp = st ? pop(f, st[2]) : 1;
        const base = { bg: '#fff', bd: '#dfe3ee', col: C.ink, op: 1, line: false, sc: 1 };
        if (kind === 'ok') Object.assign(base, { bg: OK, bd: OK, col: '#fff', sc: 0.9 + 0.1 * Math.min(1.12, sp) });
        if (kind === 'dim') Object.assign(base, { bg: '#eceef4', op: 0.3 });
        if (kind === 'hot') Object.assign(base, { bg: VT, bd: VIO });
        if (kind === 'amber') Object.assign(base, { bg: 'rgba(245,159,10,0.18)', bd: AMB });
        if (kind === 'xr') Object.assign(base, { bd: RED, col: RED, line: true });
        if (kind === 'xq') Object.assign(base, { bg: '#f1f2f6', col: C.muted, line: true });
        return (
          <div key={n} style={{ position: 'absolute', left: x + c * cw + 3, top: y + r * ch + 3, width: cw - 6, height: ch - 6, boxSizing: 'border-box', borderRadius: 14, border: `3px solid ${base.bd}`, background: base.bg, color: base.col,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, opacity: base.op * ease(f, t0 + (r + c) * 1.5, 8), transform: `scale(${base.sc})`, textDecoration: base.line ? 'line-through' : 'none', textDecorationThickness: 5 }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};
/** Small board geometry used beside a right-hand panel. */
const SB = { x: 40, y: 215, cw: 84, ch: 70, fs: 48 };
const SBb = (rows = 5) => SB.y + rows * SB.ch;
const tallyPos = (d: number) => SB.x + colOf(d) * SB.cw + SB.cw / 2;
const Tally: React.FC<{ d: number; v: number; start: number; end?: number }> = ({ d, v, start, end }) => (
  <Chip x={tallyPos(d)} y={SBb() + 12} center start={start} end={end} color={OK} size={52}>{v}</Chip>
);

// ---------- the cycle wheel ----------
const Wheel: React.FC<{ cx: number; cy: number; digits: number[]; appear: number[]; R?: number; r?: number; exps?: string[]; hi?: [number, number]; end?: number }> = ({
  cx, cy, digits, appear, R = 130, r = 46, exps, hi, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const n = digits.length;
  const step = 360 / n;
  const a0 = n === 4 ? -90 : n === 2 ? 180 : 90;
  const rad = (d: number) => (d * Math.PI) / 180;
  const P = (th: number, rr = R) => [cx + rr * Math.cos(rad(th)), cy + rr * Math.sin(rad(th))];
  const gap = 24 + (r - 46) * 0.3;
  const sw = 6;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {digits.map((_, i) => {
          const t1 = i + 1 < n ? appear[i + 1] : appear[n - 1] + 10;
          if (f < t1) return null;
          const th0 = a0 + i * step + gap, th1 = a0 + (i + 1) * step - gap;
          const [x0, y0] = P(th0), [x1, y1] = P(th1);
          const p = ease(f, t1 - 8, 10);
          const tx = -Math.sin(rad(th1)), ty = Math.cos(rad(th1));
          const nx = -ty, ny = tx;
          const head = `${x1 + tx * 18},${y1 + ty * 18} ${x1 - tx * 6 + nx * 16},${y1 - ty * 6 + ny * 16} ${x1 - tx * 6 - nx * 16},${y1 - ty * 6 - ny * 16}`;
          return (
            <g key={i} opacity={p}>
              <path d={`M ${x0} ${y0} A ${R} ${R} 0 ${th1 - th0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={MET} strokeWidth={sw} strokeLinecap="round" />
              <polygon points={head} fill={MET} />
            </g>
          );
        })}
      </svg>
      {digits.map((d, i) => {
        const th = a0 + i * step;
        const [px, py] = P(th);
        const on = hi && hi[0] === i && f >= hi[1];
        const s = pop(f, appear[i]);
        const lab = exps?.[i];
        const [lx, ly] = n === 4 ? P(th, R + r + 44) : [px, py + r + 40];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: px - r, top: py - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: on ? OK : '#fff', border: `5px solid ${on ? OK : VIO}`, color: on ? '#fff' : C.ink,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r >= 46 ? 58 : 50, fontWeight: 900, transform: `scale(${Math.min(1.1, s) * (on ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - hi![1]) / 20)) : 1)})`, opacity: ease(f, appear[i], 6), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{d}</div>
            {lab && (
              <div style={{ position: 'absolute', left: lx - 90, top: ly - 30, width: 180, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, appear[i] + 4, 8) }}>{lab}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['10', '12', '13', '15', '20'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; short?: boolean }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      For how many positive integers <V>n</V> from 1 to 50 does {mk(m1, <Tex tex={T`n^{n}`} size={sz} />)} have {mk(m2, 'units digit 6')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- slot + answer drop ----------
const Slot: React.FC<{ x: number; y: number; start: number; value?: string; at?: number; d?: number }> = ({ x, y, start, value, at: dropAt = INF, d = 130 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 8);
  const dp = pop(f, dropAt);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: d, height: d, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${MET}`, opacity: p * (f >= dropAt ? 0.4 : 1) }} />
      {value && f >= dropAt && (
        <div style={{ position: 'absolute', left: x - 8, top: y - 8 - (1 - Math.min(1, dp)) * 90, width: d + 16, height: d + 16, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, transform: `scale(${Math.min(1.1, dp)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>{value}</div>
      )}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wd(scene, 0, 'six');
  const pulse = 1 + 0.08 * Math.sin(Math.max(0, f - six) / 4);
  return (
    <>
      <Board x={410} y={235} cw={110} ch={86} fs={56} t0={0} />
      <Chip x={960} y={140} center start={wd(scene, 0, "hazel's")} color={VIO} size={56}>Hazel's challenge</Chip>
      <Label x={960} y={700} start={wd(scene, 0, 'giant')} size={56} weight={800}><Tex tex={T`\text{each cell } n \text{ stands for } n^{n}`} size={56} /></Label>
      <div style={{ position: 'absolute', left: 1600, top: 330, width: 220, height: 220, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, opacity: ease(f, six, 8), transform: `scale(${ease(f, six, 10) * pulse})`, boxShadow: '0 10px 30px rgba(123,97,255,0.35)' }}>6?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 2, 'ten'), wd(scene, 2, 'twelve'), wd(scene, 2, 'thirteen'), wd(scene, 3, 'fifteen'), wd(scene, 3, 'twenty')];
  return (
    <>
      <Board x={410 - 370 * k} y={235 - 20 * k} cw={110 - 26 * k} ch={86 - 16 * k} fs={56 - 8 * k} />
      <div style={{ opacity: k }}>
        <QCard x={940} y={150} w={940} sz={52} m1={wd(scene, 1, 'power')} m2={wd(scene, 1, 'units')} />
      </div>
      <ChoiceRow x={120} y={620} size={64} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const DIG = '8881784197001252323389053344726562500000000000000000000000000000000000000000000000000';
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const rs = wd(scene, 0, 'fifty');
  const re = L2 - 10;
  const BW = 64;
  const total = DIG.length;
  const shift = ease(f, rs, re - rs) * (total * BW - 1760);
  const boxS = (hot: boolean): React.CSSProperties => ({ width: BW - 6, height: 84, boxSizing: 'border-box', borderRadius: 12, background: hot ? VT : '#e8eaf1', border: `4px solid ${hot ? VIO : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: hot ? VIO : C.muted, flex: 'none' });
  return (
    <>
      <QCard x={60} y={140} w={1800} sz={50} />
      <ChoiceRow x={60} y={355} size={50} />
      <Chip x={960} y={500} center start={wd(scene, 0, 'units')} color={VIO} soft size={52}>units digit = last digit</Chip>
      {f >= rs && f < L2 && (
        <div style={{ position: 'absolute', left: 80, top: 610, width: 1760, overflow: 'hidden', opacity: ease(f, rs, 8) * (1 - ease(f, L2 - 8, 8)) }}>
          <div style={{ display: 'flex', transform: `translateX(${-shift}px)` }}>
            {DIG.split('').map((d, i) => <div key={i} style={boxS(i === total - 1)}>{d}</div>)}
          </div>
        </div>
      )}
      <Label x={960} y={720} start={wd(scene, 0, 'eighty-five') - 10} end={L2} size={60}><Tex tex={T`50^{50} = 85 \text{ digits}`} size={60} /></Label>
      <Label x={960} y={540} start={wd(scene, 1, 'we')} end={wd(scene, 1, 'count')} size={52} color={C.muted}>only the last digit matters</Label>
      <div style={{ position: 'absolute', left: 960 - 49, top: 590, opacity: ease(f, L2 + 8, 10), transform: `scale(${pop(f, L2 + 8)})` }}>
        <div style={boxS(true)}>?</div>
      </div>
      <Chip x={960} y={715} center start={wd(scene, 1, 'count')} color={GRN} size={52}>
        <span>count the n with</span><Tex tex={T`n^{n}`} size={52} color="#fff" /><span>ending in</span>
        <span style={{ display: 'inline-block', width: 56, textAlign: 'center', opacity: ease(f, wd(scene, 1, 'six'), 8), background: '#fff', color: GRN, borderRadius: 12 }}>6</span>
      </Chip>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; board?: boolean }> = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} sz={50} />
    <ChoiceRow x={60} y={350} size={52} />
    <Board x={60} y={470} cw={SB.cw} ch={64} fs={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;

// ---------- solution 1: the rule ----------
const BIGB = { x: 410, y: 215, cw: 110, ch: 86, fs: 56 };
const ODDS = [1, 3, 5, 7, 9];
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const mul = wd(scene, 0, 'multiply');
  const last = wd(scene, 0, 'last', 1);
  const odd2 = wd(scene, 2, 'odd', 1);
  const oddCols: Ent[] = ODDS.flatMap((d, i) => ents(colN(d), 'dim', odd2 + i * 5));
  const zero = wd(scene, 3, 'zero');
  const heads: Record<number, number> = { 2: wd(scene, 3, 'two'), 4: wd(scene, 3, 'four'), 6: wd(scene, 3, 'six'), 8: wd(scene, 3, 'eight') };
  const hotCols: Ent[] = [2, 4, 6, 8].flatMap((d) => ents(colN(d), 'hot', heads[d]));
  const bx = (g: boolean, s: number) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ fontSize: 64, fontWeight: 900 }}>…</span>
      <span style={{ display: 'inline-block', width: 76, height: 88, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${g ? VIO : '#cfd4e2'}`, background: g ? VT : '#fff', boxShadow: g ? `0 0 ${10 + 8 * Math.sin(Math.max(0, f - s) / 5)}px ${VIO}` : 'none' }} />
    </span>
  );
  return (
    <>
      <Board x={BIGB.x} y={BIGB.y} cw={BIGB.cw} ch={BIGB.ch} fs={BIGB.fs} heads={heads} ents={[...oddCols, ...ents(colN(0), 'dim', zero), ...hotCols]} />
      {f >= mul && f < L2 && (
        <div style={{ position: 'absolute', left: 960, top: 700, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontSize: 64, fontWeight: 900, opacity: ease(f, mul, 10) * (1 - ease(f, L2 - 7, 7)) }}>
          {bx(f >= last, last)}<span>×</span>{bx(f >= last, last)}<span>→</span>{bx(f >= last, last)}
        </div>
      )}
      <EqSplit x={960} y={700} center end={L3} parts={[[T`16^{\textcolor{#7b61ff}{k}}`, wd(scene, 1, 'sixteen')], [W('ends like'), wd(scene, 1, 'ends')], [T`6^{\textcolor{#7b61ff}{k}}`, wd(scene, 1, 'six')]]} />
      <Label x={960} y={700} start={wd(scene, 2, 'odd')} end={L4} size={64} weight={900} color={MET}>odd ⇒ odd</Label>
      <Label x={960} y={700} start={zero} end={wd(scene, 3, 'that')} size={64} weight={900} color={MET}>ends in 0</Label>
    </>
  );
};
const W = (t: string) => <span>{t}</span>;

// ---------- solution 1: counting columns ----------
const BASE_RULE: Ent[] = [...ODDS.flatMap((d) => ents(colN(d), 'dim', 0)), ...ents(colN(0), 'dim', 0), ...[2, 4, 6, 8].flatMap((d) => ents(colN(d), 'hot', 0))];
const HEADS: Record<number, number> = { 2: 0, 4: 0, 6: 0, 8: 0 };

const Six: SceneComponent = ({ scene }) => {
  const g = sixGreens(scene);
  return (
    <>
      <Board x={SB.x} y={SB.y} cw={SB.cw} ch={SB.ch} fs={SB.fs} heads={HEADS} ents={[...BASE_RULE, ...g]} />
      <Tally d={6} v={5} start={wd(scene, 1, 'five')} />
      <EqSplit x={100} y={640} parts={[[T`6 \times 6 =`, wd(scene, 0, 'six')], [T`36`, wd(scene, 0, 'thirty-six')]]} />
      <Wheel cx={1400} cy={400} digits={[6]} appear={[wd(scene, 0, 'again')]} hi={[0, wd(scene, 0, 'again') + 6]} R={80} />
      <Label x={1400} y={620} start={wd(scene, 0, 'ends')} size={56} color={GRN}>6 → 6 → 6 …</Label>
    </>
  );
};
const sixGreens = (scene: Scene): Ent[] => ents([6, 16, 26, 36, 46], 'ok', [wd(scene, 1, 'six'), wd(scene, 1, 'sixteen'), wd(scene, 1, 'twenty-six'), wd(scene, 1, 'thirty-six'), wd(scene, 1, 'forty-six')]);

const SIX_OK: Ent[] = ents([6, 16, 26, 36, 46], 'ok', 0);
const FOUR_OK = (s: Scene): Ent[] => ents([4, 14, 24, 34, 44], 'ok', [wd(s, 2, 'four'), wd(s, 2, 'fourteen'), wd(s, 2, 'twenty-four'), wd(s, 2, 'thirty-four'), wd(s, 2, 'forty-four')]);

const Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const fo = wd(scene, 1, 'four', 1);
  return (
    <>
      <Board x={SB.x} y={SB.y} cw={SB.cw} ch={SB.ch} fs={SB.fs} heads={HEADS} ents={[...BASE_RULE, ...SIX_OK, ...ents(colN(4), 'amber', wd(scene, 1, 'every')), ...FOUR_OK(scene)]} />
      <Tally d={6} v={5} start={0} />
      <Chip x={tallyPos(4)} y={SBb() + 12} center start={wd(scene, 1, 'is')} end={wd(scene, 2, 'five', 0) - 2} color={AMB} size={52}>even!</Chip>
      <Tally d={4} v={5} start={wd(scene, 2, 'five')} />
      <Wheel cx={1400} cy={370} digits={[4, 6]} appear={[wd(scene, 0, 'four', 1), wd(scene, 0, 'six')]} R={150} />
      <Label x={1250} y={540} start={wd(scene, 1, 'odd')} size={52} color={C.muted}>odd</Label>
      <Label x={1550} y={540} start={wd(scene, 1, 'even')} size={52} color={C.muted}>even</Label>
      <Label x={1400} y={640} start={wd(scene, 1, 'odd')} size={60} weight={900}>odd power → 4</Label>
      <Label x={1400} y={720} start={wd(scene, 1, 'even')} size={60} weight={900} color={GRN}>even power → 6</Label>
      <div style={{ display: 'none' }}>{fo}</div>
    </>
  );
};

const Two8: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const twoOk = ents([12, 32], 'ok', [wd(scene, 2, 'twelve'), wd(scene, 2, 'thirty-two')]);
  const twoNo = ents([2, 22, 42], 'xr', [wd(scene, 2, 'two'), wd(scene, 2, 'twenty-two'), wd(scene, 2, 'forty-two')]);
  const eiOk = ents([8, 28, 48], 'ok', [wd(scene, 4, 'eight'), wd(scene, 4, 'twenty-eight'), wd(scene, 4, 'forty-eight')]);
  const eiNo = ents([18, 38], 'xq', wd(scene, 4, 'multiples'));
  const pw = wd(scene, 1, 'power');
  const w2 = [wd(scene, 0, 'two'), wd(scene, 0, 'four'), wd(scene, 0, 'eight'), wd(scene, 0, 'six')];
  const w8 = [wd(scene, 3, 'eight'), wd(scene, 3, 'four'), wd(scene, 3, 'two'), wd(scene, 3, 'six')];
  return (
    <>
      <Board x={SB.x} y={SB.y} cw={SB.cw} ch={SB.ch} fs={SB.fs} heads={HEADS} ents={[...BASE_RULE, ...SIX_OK, ...ents([4, 14, 24, 34, 44], 'ok', 0), ...twoOk, ...twoNo, ...eiOk, ...eiNo]} />
      <Tally d={6} v={5} start={0} />
      <Tally d={4} v={5} start={0} />
      <Tally d={2} v={2} start={wd(scene, 2, 'two', 1)} />
      <Tally d={8} v={3} start={wd(scene, 4, 'three')} />
      <Wheel cx={1400} cy={370} digits={[2, 4, 8, 6]} appear={w2} exps={['1', '2', '3', '4']} hi={[3, w2[3]]} end={L4} />
      <Wheel cx={1400} cy={370} digits={[8, 4, 2, 6]} appear={w8} exps={['1', '2', '3', '4']} hi={[3, w8[3]]} />
      <Label x={1400} y={640} start={wd(scene, 0, 'every')} end={L4} size={56} weight={900} color={OK}>6 every 4th step</Label>
      <Label x={1400} y={640} start={wd(scene, 3, 'every')} size={56} weight={900} color={OK}>6 every 4th step</Label>
      <EqSplit x={60} y={720} end={L3} parts={[[T`\text{power} = n`, pw], [T`\Rightarrow\; n \text{ is a multiple of}`, wd(scene, 1, 'must')], [T`4`, wd(scene, 1, 'four')]]} size={56} />
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fif = wd(scene, 1, 'fifteen');
  const end = lineEnd(scene, 1);
  const w = [wd(scene, 0, 'five'), wd(scene, 0, 'five', 1), wd(scene, 0, 'two'), wd(scene, 0, 'three')];
  return (
    <>
      <Board x={SB.x} y={SB.y} cw={SB.cw} ch={SB.ch} fs={SB.fs} heads={HEADS} ents={[...BASE_RULE, ...SIX_OK, ...ents([4, 14, 24, 34, 44], 'ok', 0), ...ents([12, 32], 'ok', 0), ...ents([2, 22, 42], 'xr', 0), ...ents([8, 28, 48], 'ok', 0), ...ents([18, 38], 'xq', 0)]} />
      <Tally d={6} v={5} start={0} end={w[0] + 14} />
      <Tally d={4} v={5} start={0} end={w[1] + 14} />
      <Tally d={2} v={2} start={0} end={w[2] + 14} />
      <Tally d={8} v={3} start={0} end={w[3] + 14} />
      <EqSplit x={960} y={290} size={80} parts={[[T`5`, w[0]], [T`+ 5`, w[1] - 4], [T`+ 2`, w[2] - 4], [T`+ 3 =`, w[3] - 4]]} />
      <Slot x={1530} y={275} start={w[3]} value="15" at={fif} d={130} />
      <ChoiceRow x={960} y={520} size={50} greenAt={wd(scene, 1, 'choice')} />
      {f >= fif && <Confetti x={1600} y={340} start={end + 8} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const BIN = { y: 585, h: 228 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L6 = at(scene, 6), L8 = at(scene, 8), L9 = at(scene, 9);
  const l1 = [wd(scene, 0, 'two'), wd(scene, 0, 'four'), wd(scene, 0, 'six'), wd(scene, 0, 'eight')];
  const m4 = [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48];
  const cs = (i: number) => wd(scene, 3, 'multiples') + i * 5;
  const l4Count = wd(scene, 3, 'twelve');
  const ten = wd(scene, 3, 'ten');
  const bin2 = wd(scene, 4, 'two');
  const tz = [wd(scene, 5, 'ten'), wd(scene, 5, 'thirty'), wd(scene, 5, 'fifty')];
  const zr = wd(scene, 5, 'zero');
  const b2 = [6, 14, 26, 34, 46];
  const b2t = [wd(scene, 8, 'six'), wd(scene, 8, 'fourteen'), wd(scene, 8, 'twenty-six'), wd(scene, 8, 'thirty-four'), wd(scene, 8, 'forty-six')];
  const bin2On = f >= bin2;
  return (
    <>
      {/* L1 headline */}
      <EqSplit x={100} y={150} end={L6} size={64} parts={[[W('ends in'), wd(scene, 0, 'ending')], [T`2,`, l1[0]], [T`4,`, l1[1]], [T`6,`, l1[2]], [T`8`, l1[3]], [T`\to\; 4\text{th power ends in}`, wd(scene, 0, 'fourth')], [T`6`, wd(scene, 0, 'six', 1)]]} />
      {/* L2 */}
      <EqSplit x={100} y={250} end={L4} size={64} parts={[[T`2^{4} = 16`, wd(scene, 1, 'sixteen')]]} />
      <EqSplit x={700} y={250} end={L4} size={64} parts={[[T`8^{4} = 4096`, wd(scene, 1, 'ninety-six')]]} />
      {/* L3 */}
      <EqSplit x={100} y={340} end={L4} size={60} parts={[[T`n = 4k`, wd(scene, 2, 'multiple')], [T`\Rightarrow\; n^{n}`, wd(scene, 2, 'n', 1)], [T`= (n^{4})^{k}`, wd(scene, 2, 'stack')], [T`\to \ldots 6`, wd(scene, 2, 'six')]]} />
      {range(3).map((i) => (
        <Chip key={i} x={1560} y={290 + i * 92} start={wd(scene, 2, 'stack') + i * 14} end={L4} color={VIO} soft size={52}>…6</Chip>
      ))}
      {/* bins */}
      <div style={{ position: 'absolute', left: 60, top: BIN.y, width: 860, height: BIN.h, boxSizing: 'border-box', borderRadius: 28, border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.06)', opacity: ease(f, l4Count - 20, 10) }} />
      <Label x={90} y={BIN.y + 10} center={false} start={l4Count - 20} size={52} color={VIO} weight={900}>multiple of 4</Label>
      <div style={{ position: 'absolute', left: 960, top: BIN.y, width: 900, height: BIN.h, boxSizing: 'border-box', borderRadius: 28, border: `${bin2On ? 7 : 5}px solid ${bin2On ? GRN : '#cfd4e2'}`, background: bin2On ? 'rgba(12,194,129,0.07)' : '#fff', opacity: ease(f, l4Count - 20, 10), boxShadow: bin2On ? '0 0 24px rgba(12,194,129,0.35)' : 'none' }} />
      <Label x={990} y={BIN.y + 10} center={false} start={l4Count - 20} size={52} color={bin2On ? GRN : C.muted} weight={900}>2 more than a multiple of 4</Label>
      {m4.map((n, i) => {
        const bad = n === 20 || n === 40;
        const badAt = n === 20 ? wd(scene, 3, 'twenty') : wd(scene, 3, 'forty');
        if (f < cs(i)) return null;
        const gone = bad && f >= badAt + 24;
        if (gone) return null;
        const gb = m4.slice(0, i).filter((q) => (q === 20 && f >= wd(scene, 3, 'twenty') + 24) || (q === 40 && f >= wd(scene, 3, 'forty') + 24)).length;
        const pos = i - gb;
        const red = bad && f >= badAt;
        const sc = Math.min(1.1, pop(f, cs(i)));
        return (
          <div key={n} style={{ position: 'absolute', left: 90 + (pos % 6) * 135, top: BIN.y + 82 + Math.floor(pos / 6) * 74 - (red ? ease(f, badAt + 8, 16) * 30 : 0), width: 112, height: 62, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, boxSizing: 'border-box',
            background: red ? '#fff' : VIO, color: red ? RED : '#fff', border: red ? `4px solid ${RED}` : 'none', transform: `scale(${sc})`, opacity: red ? 1 - ease(f, badAt + 8, 16) : 1 }}>{n}</div>
        );
      })}
      <Chip x={790} y={BIN.y + 6} center start={l4Count} end={ten} color={VIO} size={52}>12</Chip>
      <Chip x={790} y={BIN.y + 6} center start={ten} color={OK} size={52}>10</Chip>
      {/* L5/L6/L7 */}
      <EqSplit x={100} y={170} end={L8} size={64} parts={[[T`n^{n} =`, wd(scene, 6, 'its')], [T`n^{2}`, wd(scene, 6, 'squared')], [T`\times\; (\ldots 6)`, wd(scene, 6, 'stack')]]} />
      <Label x={100} y={270} center={false} start={wd(scene, 6, 'six', 1)} end={L8} size={56} weight={800}>…6 × an even digit → keeps that digit</Label>
      <EqSplit x={100} y={380} end={L8} size={64} parts={[[T`n^{2}`, wd(scene, 7, 'n')], [T`\text{ends in } 6`, wd(scene, 7, 'six')], [T`\text{only if } n \text{ ends in}`, wd(scene, 7, 'only')], [T`4`, wd(scene, 7, 'four')], [T`\text{or } 6`, wd(scene, 7, 'six', 1)]]} />
      {/* L5b: 10, 30, 50 drop in, end in zero, leave */}
      {[10, 30, 50].map((n, i) => {
        if (f < tz[i]) return null;
        const red = f >= zr + i * 4;
        const gone = zr + i * 4 + 24;
        if (f >= gone) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: 990 + i * 135, top: BIN.y + 82 - (red ? ease(f, zr + i * 4 + 8, 16) * 30 : 0), width: 112, height: 62, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, boxSizing: 'border-box',
            background: red ? '#fff' : VIO, color: red ? RED : '#fff', border: red ? `4px solid ${RED}` : 'none', transform: `scale(${Math.min(1.1, pop(f, tz[i]))})`, opacity: red ? 1 - ease(f, zr + i * 4 + 8, 16) : 1 }}>{n}</div>
        );
      })}
      {/* L8 */}
      {b2.map((n, i) => (
        f >= b2t[i] ? (
          <div key={n} style={{ position: 'absolute', left: 990 + i * 135, top: BIN.y + 82, width: 112, height: 62, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, background: GRN, color: '#fff', transform: `scale(${Math.min(1.1, pop(f, b2t[i]))})` }}>{n}</div>
        ) : null
      ))}
      <EqSplit x={960} y={290} center end={L9} size={80} parts={[[T`10`, wd(scene, 8, 'ten')], [T`+ 5 =`, wd(scene, 8, 'plus')], [T`15`, wd(scene, 8, 'fifteen')]]} lastColor={OK} />
      {/* L9 */}
      <EqSplit x={960} y={290} center size={72} parts={[[W('huge lists:'), wd(scene, 9, 'huge')], [T`1 \text{ to } 1000`, wd(scene, 9, 'one')]]} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; label: string; chipAt: number; strikeAt: number }> = ({ start, end, label, chipAt, strikeAt }) => (
  <>
    <Card x={940} y={150} w={940} h={440} start={start} end={end} />
    <Chip x={980} y={180} start={chipAt} end={end} color={RED} soft size={56}>{label}</Chip>
    <Strike x={975} y={228} w={250} start={chipAt + 20 > strikeAt ? chipAt + 20 : strikeAt} end={end} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, E] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const all: Ent[] = [...ents([6, 16, 26, 36, 46, 4, 14, 24, 34, 44, 12, 32, 8, 28, 48], 'ok', 0), ...ents(colN(0), 'dim', 0), ...ODDS.flatMap((d) => ents(colN(d), 'dim', 0))];
  const tw = wd(scene, 1, 'two');
  const cols = [2, 4, 6, 8].flatMap((d, i) => ents(colN(d), 'amber', wd(scene, 1, 'every') + 40 + i * 12, L3));
  const blinkA = ents(colN(6), 'dim', wd(scene, 0, 'forgetting'), L2);
  const blinkC = ents([12, 32], 'dim', [wd(scene, 3, 'twelve'), wd(scene, 3, 'thirty-two')], L5);
  const sk = wd(scene, 4, 'skipped');
  const blinkB = ents([8, 28, 48], 'dim', [sk, sk + 6, sk + 12]);
  return (
    <>
      <Board x={SB.x} y={SB.y} cw={SB.cw} ch={SB.ch} fs={SB.fs} heads={HEADS} ents={[...all, ...blinkA, ...cols, ...blinkC, ...blinkB]} />
      {/* A */}
      <TrapCard start={0} end={L2} label="A · 10" chipAt={wd(scene, 0, 'ten')} strikeAt={wd(scene, 0, 'forgetting') + 20} />
      <Label x={980} y={300} center={false} start={wd(scene, 0, 'forgetting')} end={L2} size={52} weight={800}>left out the 6 column</Label>
      <Label x={980} y={400} center={false} start={wd(scene, 0, 'six', 1)} end={L2} size={56} weight={900} color={RED}><Tex tex={T`\ldots 6 \to \ldots 6`} size={56} color={RED} /></Label>
      {/* E */}
      <TrapCard start={L2} end={L4} label="E · 20" chipAt={wd(scene, 1, 'twenty')} strikeAt={tw + 30} />
      <Label x={980} y={300} center={false} start={wd(scene, 1, 'counted')} end={L3} size={52} weight={800}>counted every n ending in</Label>
      <EqSplit x={980} y={390} end={L3} size={64} parts={[[T`2,`, wd(scene, 1, 'two')], [T`4,`, wd(scene, 1, 'four')], [T`6,`, wd(scene, 1, 'six')], [T`8`, wd(scene, 1, 'eight')]]} />
      <Label x={980} y={300} center={false} start={wd(scene, 2, 'multiple')} end={L4} size={52} weight={800}>2s and 8s need a multiple of 4</Label>
      <EqSplit x={980} y={390} end={L4} size={64} parts={[[T`22^{22}`, wd(scene, 2, 'twenty-two')], [T`\text{ends in}`, wd(scene, 2, 'ends')], [rc4(), wd(scene, 2, 'four', 1)]]} />
      {/* C */}
      <TrapCard start={L4} end={L5} label="C · 13" chipAt={wd(scene, 3, 'thirteen')} strikeAt={wd(scene, 3, 'skipped')} />
      <Label x={980} y={300} center={false} start={wd(scene, 3, 'skipped')} end={L5} size={52} weight={800}>skipped the 2s that work</Label>
      <EqSplit x={980} y={390} end={L5} size={64} parts={[[T`12,`, wd(scene, 3, 'twelve')], [T`32`, wd(scene, 3, 'thirty-two')]]} />
      {/* B */}
      <TrapCard start={L5} end={E + 40} label="B · 12" chipAt={wd(scene, 4, 'twelve')} strikeAt={wd(scene, 4, 'skipped')} />
      <Label x={980} y={300} center={false} start={wd(scene, 4, 'skipped')} end={E + 40} size={52} weight={800}>skipped all 3 eights</Label>
    </>
  );
};
const rc4 = () => <Tex tex={T`\textcolor{#ef4343}{4}`} size={64} />;

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number; at?: number[] }> = ({ x, y, w, sz, at: t }) => {
  const f = useCurrentFrame();
  const segs: [React.ReactNode, number][] = [
    ['For how many ', t?.[0] ?? 0], [<V key="n">n</V>, t?.[1] ?? 0], [' from ', t?.[2] ?? 0], ['1', t?.[3] ?? 0], [' to ', t?.[3] ?? 0], ['60', t?.[4] ?? 0], [' does ', t?.[5] ?? 0],
    [<Tex key="nn" tex={T`n^{n}`} size={sz} />, t?.[6] ?? 0], [' end in ', t?.[7] ?? 0], [<span key="f" style={{ color: VIO, fontWeight: 900 }}>FOUR</span>, t?.[8] ?? 0], ['?', t?.[8] ?? 0],
  ];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 800, lineHeight: 1.35, textAlign: 'center', ...fadeUp(f, Math.min(...(t ?? [0])), 8) }}>
      {segs.map(([c, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), whiteSpace: 'pre-wrap' }}>{c}</span>)}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <VarCard x={160} y={300} w={1600} sz={68}
    at={[wd(scene, 0, 'for'), wd(scene, 0, 'n'), wd(scene, 0, 'from'), wd(scene, 0, 'one'), wd(scene, 0, 'sixty'), wd(scene, 0, 'does'), wd(scene, 0, 'n', 1), wd(scene, 0, 'end'), wd(scene, 0, 'four')]} />
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={60} y={300} w={1240} sz={64} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const o = wd(scene, 0, 'odd', 1);
  const oddCols: Ent[] = ODDS.flatMap((d, i) => ents(colN(d, 60), 'dim', o + i * 4));
  const z = wd(scene, 0, 'zero'), s6 = wd(scene, 0, 'six', 0);
  const f4 = wd(scene, 1, 'four');
  const s4 = wd(scene, 1, 'six');
  const w2 = [wd(scene, 2, 'twos') + 4, wd(scene, 2, 'four'), wd(scene, 2, 'two', 0) + 20, wd(scene, 2, 'more') + 6];
  const w8 = [wd(scene, 3, 'eights'), wd(scene, 3, 'same'), wd(scene, 3, 'same') + 10, wd(scene, 3, 'same') + 20];
  const g2 = ents([2, 22, 42], 'ok', [wd(scene, 2, 'two', 1), wd(scene, 2, 'twenty-two'), wd(scene, 2, 'forty-two')]);
  const g8 = ents([18, 38, 58], 'ok', [wd(scene, 3, 'eighteen'), wd(scene, 3, 'thirty-eight'), wd(scene, 3, 'fifty-eight')]);
  const pre: Ent[] = [...oddCols, ...ents(colN(0, 60), 'dim', z), ...ents(colN(6, 60), 'dim', s6)];
  const end = lineEnd(scene, 4);
  const BY = 215;
  return (
    <>
      <Board x={SB.x} y={BY} cw={SB.cw} ch={64} fs={48} rows={6} heads={{ 2: 0, 4: 0, 8: 0 }} ents={[...pre, ...ents(colN(4, 60), 'amber', f4, s4), ...ents(colN(4, 60), 'dim', s4), ...g2, ...g8]} />
      <Chip x={SB.x + colOf(4) * SB.cw + SB.cw / 2} y={BY + 6 * 64 + 12} center start={s4} color={AMB} size={52}>→ 6</Chip>
      <Wheel cx={1400} cy={360} digits={[2, 4, 8, 6]} appear={w2} exps={['1', '2', '3', '4']} hi={[1, f4]} end={L4} />
      <Wheel cx={1400} cy={360} digits={[8, 4, 2, 6]} appear={w8.map((x, i) => x + (i > 0 ? 0 : 0))} exps={['1', '2', '3', '4']} hi={[1, wd(scene, 3, 'same')]} />
      <EqSplit x={960} y={680} size={76} parts={[[T`3`, wd(scene, 3, 'three')], [T`+ 3 =`, wd(scene, 3, 'plus')]]} />
      <Slot x={1290} y={668} start={wd(scene, 3, 'plus')} value="6" at={wd(scene, 4, 'six')} d={110} />
      {L2 + L3 + L5 < 0 && null}
      <Chime start={end} />
      <Confetti x={1360} y={730} start={end + 8} seed={9} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const ws = [wd(scene, 0, 'big'), wd(scene, 0, 'idea') + 6, wd(scene, 0, 'short'), wd(scene, 0, 'loop')];
  const defs: { d: number[]; cx: number; t: number; name: string }[] = [
    { d: [2, 4, 8, 6], cx: 270, t: ws[0], name: '2' }, { d: [4, 6], cx: 700, t: ws[1], name: '4' }, { d: [6], cx: 1130, t: ws[2], name: '6' }, { d: [8, 4, 2, 6], cx: 1570, t: ws[3], name: '8' },
  ];
  return (
    <>
      {defs.map((w) => (
        <div key={w.name}>
          <Label x={w.cx} y={170} start={w.t} end={L2} size={56} weight={900} color={VIO}>ends in {w.name}</Label>
          <Wheel cx={w.cx} cy={w.d.length === 1 ? 330 : 400} digits={w.d} appear={w.d.map((_, i) => w.t + i * 6)} R={w.d.length === 4 ? 100 : w.d.length === 2 ? 120 : 70} r={42} end={L2} hi={[w.d.length - 1, w.t + 30]} />
        </div>
      ))}
      <Label x={960} y={640} start={wd(scene, 0, 'ride')} end={L2} size={64} weight={900}>ride the loop</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Catch you at the next power!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Rule,
  'sol1-six': Six,
  'sol1-four': Four,
  'sol1-two-eight': Two8,
  'sol1-add': Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): big n^n tiles, each with a "?" last-digit box. No answer, no choices.
const TILES = ['12^{12}', '26^{26}', '47^{47}', '38^{38}', '50^{50}', '33^{33}'];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Too Big', 'to', <span key="c" style={{ color: RED }}>Compute?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 580, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {TILES.map((t) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: '#fff', border: '5px solid #cfd4e2', borderRadius: 22, padding: '10px 16px', width: 300, boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <Tex tex={t} size={56} />
            <span style={{ width: 62, height: 76, boxSizing: 'border-box', borderRadius: 14, background: VT, border: `5px solid ${VIO}`, color: VIO, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
          </div>
        ))}
      </div>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '0 56px', fontSize: 150, fontWeight: 900, lineHeight: 1.15, boxShadow: '0 8px 22px rgba(123,97,255,0.4)', transform: 'rotate(-3deg)' }}>…6</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void NN;
