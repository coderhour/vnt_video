import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-list-feeds-itself';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const BORDER = '#cfd4e2';

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 66, color = C.ink, lastColor, start, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = start ?? parts[0][1];
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.82), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Arc hanging below from x1 to x2 (drawn in from `start`). */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color: string }> = ({ x1, x2, y, h, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 8, 8)}>
        <path d={`M ${x1} ${y} C ${x1} ${y + h * 1.33}, ${x2} ${y + h * 1.33}, ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <circle cx={x1} cy={y} r={11} fill={color} opacity={ease(f, start, 6)} />
        <circle cx={x2} cy={y} r={11} fill={color} opacity={ease(f, start + 10, 6)} />
      </g>
    </Svg>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <Svg>
      <path d={`M ${x1} ${y - 16} V ${y} H ${x2} V ${y - 16}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={1 - ease(f, end - 8, 8)} />
    </Svg>
  );
};

// ---------- number trail ----------
type TileSpec = {
  v?: string | number; // value inside
  p?: string | number; // grey place label above
  at: number; // frame the tile appears
  val?: number; // frame the value appears (default = at)
  ghost?: boolean;
  tone?: 'norm' | 'red' | 'green' | 'amber' | 'violet';
  dig?: number; // frame the units digit turns purple
  pulse?: number[];
};
const TONE = { norm: BORDER, red: RED, green: OK, amber: AMB, violet: VIO };

const Tile: React.FC<{ x: number; y: number; w: number; h?: number; fs?: number; t: TileSpec }> = ({ x, y, w, h = 110, fs = 64, t }) => {
  const f = useCurrentFrame();
  if (f < t.at) return null;
  const va = t.val ?? t.at;
  const hasV = t.v !== undefined && f >= va;
  const hot = (t.pulse ?? []).reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 24)))), 0);
  const tone = TONE[t.tone ?? 'norm'];
  const s = String(t.v ?? '');
  const lit = t.dig !== undefined && f >= t.dig;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: ease(f, t.at, 8) * (t.ghost ? 0.55 : 1) }}>
      <div style={{ height: 56, lineHeight: '56px', textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, whiteSpace: 'nowrap' }}>{t.p}</div>
      <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap',
        background: hasV ? NEU : '#fff', color: t.ghost ? MET : C.ink, border: `6px ${hasV ? 'solid' : 'dashed'} ${hot > 0.1 ? AMB : tone}`, transform: `scale(${(1 + 0.12 * hot) * (hasV ? Math.min(1.12, pop(f, va)) : 1)})` }}>
        {hasV ? (lit ? <span>{s.slice(0, -1)}<span style={{ color: VIO }}>{s.slice(-1)}</span></span> : s) : ''}
      </div>
    </div>
  );
};

/** A row of equal tiles starting at x. */
const Trail: React.FC<{ x: number; y: number; w: number; gap: number; fs?: number; tiles: TileSpec[]; dots?: [number, number] }> = ({ x, y, w, gap, fs, tiles, dots }) => (
  <>
    {tiles.map((t, i) => <Tile key={i} x={x + i * (w + gap)} y={y} w={w} fs={fs} t={t} />)}
    {dots && <Label x={x + dots[0] * (w + gap) - gap / 2} y={y + 56} start={dots[1]} size={64} color={MET}>…</Label>}
  </>
);

/** Arrow with a purple "+d" label above, from x1 to x2 at height y. */
const Hop: React.FC<{ x1: number; x2: number; y: number; text: string; start: number; end?: number; color?: string }> = ({ x1, x2, y, text, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return (
    <>
      <Svg>
        <g opacity={p * (1 - ease(f, end - 7, 7))}>
          <line x1={x1} y1={y} x2={x1 + (x2 - x1 - 14) * p} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${x2},${y} ${x2 - 22},${y - 14} ${x2 - 22},${y + 14}`} fill={color} />
        </g>
      </Svg>
      <Label x={(x1 + x2) / 2} y={y - 62} start={start} end={end} size={48} color={color} weight={900}>{text}</Label>
    </>
  );
};

/** Four units digits on a ring, arrows going round. */
const Wheel: React.FC<{ cx: number; cy: number; digits: number[]; starts: number[]; r?: number; end?: number }> = ({ cx, cy, digits, starts, r = 110, end = INF }) => {
  const f = useCurrentFrame();
  if (f < starts[0] || f >= end) return null;
  const pos = [[0, -r], [r, 0], [0, r], [-r, 0]];
  const n = digits.length;
  return (
    <>
      <Svg>
        <defs>
          <marker id="wa" viewBox="0 0 6 6" markerUnits="userSpaceOnUse" markerWidth="22" markerHeight="22" refX="4" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill={VIO} /></marker>
        </defs>
        <g opacity={1 - ease(f, end - 7, 7)}>
          {digits.map((_, i) => {
            const [ax, ay] = pos[i];
            const [bx, by] = pos[(i + 1) % n];
            const mx = (ax + bx) / 2, my = (ay + by) / 2;
            const k = 1.28;
            const op = ease(f, starts[(i + 1) % n] - 4, 8) * (i + 1 < n || f >= starts[n - 1] + 10 ? 1 : 0);
            return <path key={i} d={`M ${cx + ax * 0.68 + bx * 0.32} ${cy + ay * 0.68 + by * 0.32} Q ${cx + mx * k} ${cy + my * k} ${cx + ax * 0.32 + bx * 0.68} ${cy + ay * 0.32 + by * 0.68}`} fill="none" stroke={VIO} strokeWidth={7} markerEnd="url(#wa)" opacity={op} />;
          })}
        </g>
      </Svg>
      {digits.map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: cx + pos[i][0] - 44, top: cy + pos[i][1] - 44, width: 88, height: 88, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
          opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, starts[i])})` }}>{d}</div>
      ))}
    </>
  );
};


type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};


// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A list starts with 1. Each next number is the number before it plus its own ones digit, so the list goes 1, 2, 4, 8, 16, 22, … What is the 100th number in the list?
    </div>
  );
};
const CHOICES = ['480', '484', '488', '492', '500'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// the first twelve numbers of the list
const LIST = [1, 2, 4, 8, 16, 22, 24, 28, 36, 42, 44, 48];
const ord = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, 36, 24);
  return (
    <>
      <Tile x={420} y={300} w={200} h={170} fs={110} t={{ v: 16, p: '5th', at: 0, dig: 30 }} />
      <Hop x1={640} x2={900} y={385} text="+6" start={60} />
      <Tile x={930} y={300} w={200} h={170} fs={110} t={{ v: '?', p: '6th', at: 66, ghost: true }} />
      <div style={{ position: 'absolute', left: 540 + lift * 240, top: 520 - lift * 150 * Math.sin(Math.PI * lift) - lift * 150, opacity: f < 36 ? 0 : 1 - ease(f, 60, 6), fontSize: 90, fontWeight: 900, color: VIO }}>6</div>
      <Chip x={420} y={600} start={wf(scene, 0, 'hundredth')} color={C.ink} soft size={72}>100th = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [1, 2, 4, 8, 16, 22];
  const tm = sq(scene, 3, 'one two four eight sixteen twenty');
  const tiles: TileSpec[] = vals.map((v, k) => ({ v, p: ord(k + 1), at: k === 0 ? wf(scene, 1, 'one') : tm[k], val: k === 0 ? wf(scene, 1, 'one') : tm[k] }));
  const hv = ['+1', '+2', '+4', '+8', '+6'];
  const lw = sq(scene, 5, 'hundred hundred hundred hundred hundred');
  const pulses = lw.map((x) => x - 14);
  const PW = 190, TWd = 110;
  return (
    <>
      <Trail x={60} y={110} w={TWd} gap={PW - TWd} tiles={tiles} />
      {hv.map((d, k) => <Hop key={k} x1={60 + TWd + PW * k + 8} x2={60 + PW * (k + 1) - 6} y={186} text={d} start={tm[k + 1] + 4} />)}
      <Label x={1190} y={150} start={tm[5] + 10} size={64} color={MET}>…</Label>
      <Tile x={1260} y={110} w={260} t={{ v: '?', p: '100th', at: wf(scene, 4, 'hundredth'), ghost: true }} />
      <QCard y={310} w={1800} sz={48} />
      <Chip x={60} y={590} start={wf(scene, 2, 'plus')} color={VIO} soft size={52}>+ its own ones digit</Chip>
      <ChoiceRow x={60} y={700} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t22 = wf(scene, 0, 'twenty two');
  const t32 = wf(scene, 1, 'thirty two');
  const s6 = wf(scene, 0, 'six');
  const steps = wf(scene, 2, 'ninety nine');
  const base: TileSpec[] = [1, 2, 4, 8].map((v, k) => ({ v, p: ord(k + 1), at: 0 }));
  return (
    <>
      <Trail x={60} y={110} w={110} gap={80} tiles={[...base, { v: 16, p: '5th', at: 0, dig: s6 }, { v: 22, p: '6th', at: t22 }]} />
      <Tile x={60 + 190 * 6} y={110} w={110} t={{ v: 32, p: '×2', at: t32, tone: 'red', ghost: true }} />
      {f >= t32 && (
        <Svg>
          <line x1={60 + 190 * 6 - 4} y1={290} x2={60 + 190 * 6 + 114} y2={150} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, t32, 8)} />
        </Svg>
      )}
      <Label x={1560} y={170} start={t32} size={52} color={RED} weight={900}>not 32</Label>
      <QCard y={310} w={1800} sz={48} />
      <ChoiceRow x={60} y={560} size={52} />
      <EqSplit x={60} y={690} size={88} parts={[[T`16 + 6`, wf(scene, 0, 'add')], [T`= 22`, t22]]} />
      <Chip x={720} y={690} start={s6} color={VIO} soft size={52}>ones digit: 6</Chip>
      <Chip x={1180} y={690} start={steps} color={RED} size={72}>99 steps</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} sz={48} y={140} />
    <Trail x={60} y={450} w={110} gap={80} tiles={[1, 2, 4, 8, 16, 22].map((v, k) => ({ v, p: ord(k + 1), at: 0 }))} />
    <ChoiceRow x={60} y={730} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const X0 = 60, STEP = 148, TW = 116;
const cxOf = (i: number) => X0 + i * STEP + TW / 2;
const Loop: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const nw = sq(scene, 0, 'twenty twenty twenty thirty forty');
  const shown = [0, 0, 0, 0, 0, ...nw];
  const dAt = sq(scene, 1, 'two four eight six two four eight six', 'number on');
  const places = f >= L(5);
  const tiles: TileSpec[] = shown.map((s, k) => ({
    v: LIST[k], p: places ? ord(k + 1) : '', at: s, val: s,
    dig: k >= 1 && k <= 8 ? dAt[k - 1] : undefined,
    ghost: k === 0 && f >= wf(scene, 5, 'first'),
    tone: k === 1 && f >= wf(scene, 5, 'second') ? 'violet' : 'norm',
  }));
  const wst = sq(scene, 2, 'repeat each alone next');
  const eq0 = wf(scene, 3, 'two'), eq1 = wf(scene, 3, 'twenty');
  const arcs = [wf(scene, 4, 'twenty', 0, 0, 1), wf(scene, 4, 'forty')];
  const hops = [[1, 5], [5, 9]];
  return (
    <>
      <Trail x={X0} y={110} w={TW} gap={STEP - TW} tiles={tiles} />
      {dAt.map((d, k) => (
        <Label key={k} x={cxOf(k + 1)} y={300} start={d} end={L(4)} size={56} color={VIO} weight={900}>{[2, 4, 8, 6][k % 4]}</Label>
      ))}
      <Brace x1={cxOf(1) - 50} x2={cxOf(4) + 50} y={400} start={dAt[3] + 8} end={L(4)} color={GRN} />
      <Brace x1={cxOf(5) - 50} x2={cxOf(8) + 50} y={400} start={dAt[7] + 8} end={L(4)} color={GRN} />
      <Wheel cx={560} cy={660} digits={[2, 4, 8, 6]} starts={wst} />
      <EqSplit x={900} y={600} size={80} end={L(5)} parts={[[T`2 + 4 + 8 + 6`, eq0], [T`= 20`, eq1]]} />
      {hops.map(([a, b], k) => (
        <Arc key={k} x1={cxOf(a)} x2={cxOf(b)} y={300} h={70} start={arcs[k]} color={AMB} />
      ))}
      {hops.map(([a, b], k) => (
        <Label key={k} x={(cxOf(a) + cxOf(b)) / 2} y={390} start={arcs[k] + 4} size={56} color={AMB} weight={900}>+20</Label>
      ))}
    </>
  );
};

// ---------- jump ----------
const Jump: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e482 = wf(scene, 2, 'four hundred eighty', 0, 0, 1);
  const e484 = wf(scene, 3, 'four hundred eighty');
  const end = wf(scene, 4, 'eighty');
  const RX = [940, 1230, 1520];
  return (
    <>
      <Tile x={100} y={110} w={190} h={150} fs={96} t={{ v: 2, p: '2nd', at: 0 }} />
      <EqSplit x={100} y={330} parts={[[T`100 - 2`, wf(scene, 0, 'hundredth')], [T`= 98`, wf(scene, 0, 'ninety')]]} />
      <EqSplit x={100} y={440} parts={[[T`98 = 24 \times 4 + 2`, wf(scene, 1, 'make')]]} />
      <EqSplit x={100} y={550} parts={[[T`24 \times 20`, wf(scene, 2, 'twenty four')], [T`= 480`, wf(scene, 2, 'four hundred eighty')]]} />
      <EqSplit x={100} y={660} parts={[[T`2 + 480`, wf(scene, 2, 'two plus')], [T`= 482`, e482]]} />
      <Tile x={RX[0]} y={330} w={210} h={150} fs={80} t={{ v: 482, p: '98th', at: e482, dig: wf(scene, 3, 'add') }} />
      <Hop x1={RX[0] + 220} x2={RX[1] - 6} y={420} text="+2" start={wf(scene, 3, 'add')} />
      <Tile x={RX[1]} y={330} w={210} h={150} fs={80} t={{ v: 484, p: '99th', at: wf(scene, 3, 'add'), val: e484, dig: wf(scene, 3, 'then') }} />
      <Hop x1={RX[1] + 220} x2={RX[2] - 6} y={420} text="+4" start={wf(scene, 3, 'then')} />
      <Tile x={RX[2]} y={330} w={210} h={150} fs={80} t={{ v: end >= L(4) ? 488 : '?', p: '100th', at: wf(scene, 3, 'then'), val: end, ghost: end < L(4), tone: end >= L(4) ? 'green' : 'norm' }} />
      <EqSplit x={1080} y={560} size={80} end={end} parts={[[T`484 + 4 = ?`, wf(scene, 3, 'four', 0, 0, 2)]]} />
      <Chip x={1480} y={560} start={wf(scene, 4, 'choice')} color={OK} size={72}>C · 488</Chip>
      <Confetti x={1625} y={440} start={end} seed={3} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lit = [3, 7, 11];
  const e0 = wf(scene, 0, 'every');
  const litAt = [e0, e0 + 14, e0 + 28];
  const tiles: TileSpec[] = LIST.map((v, k) => ({ v, p: ord(k + 1), at: 0, pulse: lit.includes(k) ? [litAt[lit.indexOf(k)]] : [] }));
  const v = sq(scene, 1, 'eight twenty forty');
  const end = wf(scene, 4, 'four hundred eighty');
  const a1 = wf(scene, 2, 'full'), a2 = wf(scene, 2, 'twenty');
  return (
    <>
      <Trail x={X0} y={110} w={TW} gap={STEP - TW} tiles={tiles} />
      <LitFrames at={litAt} />
      <EqSplit x={X0} y={440} parts={[[T`8,`, v[0]], [T`28,`, v[1]], [T`48`, v[2]]]} />
      {[[3, 7], [7, 11]].map(([a, b], k) => (
        <Arc key={k} x1={cxOf(a)} x2={cxOf(b)} y={300} h={44} start={k ? a2 : a1} color={AMB} />
      ))}
      {[[3, 7], [7, 11]].map(([a, b], k) => (
        <Label key={k} x={(cxOf(a) + cxOf(b)) / 2} y={362} start={(k ? a2 : a1) + 4} size={56} color={AMB} weight={900}>+20</Label>
      ))}
      <EqSplit x={X0} y={535} parts={[[T`100 = 25 \times 4`, wf(scene, 3, 'hundred')], [T`\rightarrow\ 25 - 1 = 24\ \text{jumps}`, wf(scene, 3, 'twenty four')]]} />
      <EqSplit x={X0} y={625} lastColor={OK} parts={[[T`8 + 24 \times 20`, wf(scene, 4, 'eight')], [T`= 8 + 480`, wf(scene, 4, 'jumps')], [T`= 488`, end]]} />
      <Chip x={1500} y={625} start={end} color={OK} size={64}>C</Chip>
      <Chime start={lineEnd(scene, 4)} />
      <Chip x={X0} y={745} start={wf(scene, 5, 'multiple')} color={VIO} soft size={48}>place is a multiple of the loop length</Chip>
    </>
  );
};
const LitFrames: React.FC<{ at: number[] }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[3, 7, 11].map((k, j) => f >= a[j] && (
        <div key={k} style={{ position: 'absolute', left: X0 + k * STEP - 6, top: 166 - 3, width: TW + 12, height: 122, borderRadius: 26, border: `8px solid ${VIO}`, boxSizing: 'border-box', transform: `scale(${pop(f, a[j])})` }} />
      ))}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const TX = [260, 700, 1140];
  const t496 = wf(scene, 3, 'ninety six');
  const wst = sq(scene, 5, 'two four eight six', 'always');
  const dStrike = wf(scene, 3, 'jumps');
  return (
    <>
      <Tile x={TX[0]} y={110} w={240} h={140} fs={84} t={{ v: 484, p: '99th', at: 0, tone: f >= wf(scene, 0, 'ninth') ? 'red' : 'norm' }} />
      <Hop x1={TX[0] + 260} x2={TX[1] - 20} y={200} text="+4" start={0} />
      <Tile x={TX[1]} y={110} w={240} h={140} fs={84} t={{ v: 488, p: '100th', at: 0, tone: 'green' }} />
      <Hop x1={TX[1] + 260} x2={TX[2] - 20} y={200} text="+8" start={t496} />
      <Tile x={TX[2]} y={110} w={240} h={140} fs={84} t={{ v: 496, p: '101st', at: t496 }} />
      <Label x={TX[2] + 120} y={318} start={t496 + 6} size={48} color={RED} weight={900}>no 492 here</Label>
      <Chip x={60} y={330} start={wf(scene, 0, 'choice')} color={RED} size={56}>B · 484</Chip>
      <Label x={420} y={335} start={wf(scene, 0, 'ninth')} size={56} color={RED} weight={900} center={false}>the 99th number</Label>
      <Chip x={60} y={430} start={wf(scene, 1, 'choice')} color={RED} size={56}>A · 480</Chip>
      <EqSplit x={420} y={430} color={RED} parts={[[T`24 \times 20 = 480`, wf(scene, 1, 'eighty')]]} />
      <Label x={940} y={440} start={wf(scene, 1, 'forgets')} size={48} color={MET} weight={800} center={false}>forgets 2, +2, +4</Label>
      <Chip x={60} y={530} start={wf(scene, 2, 'choice')} color={RED} size={56}>D · 492</Chip>
      <EqSplit x={420} y={530} color={RED} parts={[[T`98 \times 5 + 2 = 492`, wf(scene, 2, 'five')]]} />
      {f >= dStrike && (
        <Svg>
          <line x1={50} y1={575} x2={330} y2={575} stroke={RED} strokeWidth={8} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - ease(f, dStrike, 14))} />
        </Svg>
      )}
      <Chip x={60} y={630} start={wf(scene, 4, 'five hundred')} color={RED} size={56}>E · 500</Chip>
      <EqSplit x={420} y={630} color={RED} parts={[[T`25 \times 20`, wf(scene, 4, 'twenty five')], [T`= 500`, wf(scene, 4, 'loops')]]} />
      <Chip x={1110} y={720} start={wf(scene, 5, 'zero')} color={RED} size={56}>never ends in 0</Chip>
      <Wheel cx={1650} cy={520} digits={[2, 4, 8, 6]} starts={wst} r={100} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Tile x={300} y={300} w={190} h={150} fs={96} t={{ v: 9, p: '1st', at: wf(scene, 0, 'nine') }} />
      <Chip x={300} y={690} start={wf(scene, 0, 'rule')} color={VIO} soft size={52}>+ its own ones digit</Chip>
      <Label x={640} y={350} start={wf(scene, 0, 'nine')} size={64} color={MET}>…</Label>
      <Tile x={780} y={300} w={380} h={150} fs={96} t={{ v: '?', p: '50th', at: wf(scene, 1, 'fiftieth'), ghost: true }} />
      <div style={{ position: 'absolute', left: 300, top: 560, opacity: ease(f, wf(scene, 1, 'fiftieth'), 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>50th number = ?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tile x={300} y={300} w={190} h={150} fs={96} t={{ v: 9, p: '1st', at: 0 }} />
    <Chip x={300} y={690} start={0} color={VIO} soft size={52}>+ its own ones digit</Chip>
    <Label x={640} y={350} start={0} size={64} color={MET}>…</Label>
    <Tile x={780} y={300} w={380} h={150} fs={96} t={{ v: '?', p: '50th', at: 0, ghost: true }} />
    <div style={{ position: 'absolute', left: 300, top: 560, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 48px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>50th number = ?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const V = [9, 18, 26, 32, 34, 38];
  const vAt = sq(scene, 0, 'nine eighteen twenty thirty thirty thirty');
  const dg = [8, 6, 2, 4];
  const dAt = sq(scene, 0, 'eight six two four', 'again');
  const end = wf(scene, 4, 'two hundred fifty');
  return (
    <>
      <Trail x={100} y={110} w={130} gap={50} tiles={V.map((v, k) => ({ v, p: ord(k + 1), at: vAt[k] }))} />
      {dg.map((d, k) => <Label key={k} x={100 + (k + 1) * 180 + 65} y={300} start={dAt[k]} size={56} color={VIO} weight={900}>{d}</Label>)}
      <Wheel cx={1560} cy={420} digits={dg} starts={dAt} r={100} end={L(2) + 1} />
      <Chip x={1300} y={140} start={wf(scene, 1, 'twenty')} end={L(2)} color={VIO} soft size={52}>+20 per loop</Chip>
      <EqSplit x={100} y={420} parts={[[T`50 - 2`, wf(scene, 2, 'fiftieth')], [T`= 48`, wf(scene, 2, 'forty')]]} />
      <EqSplit x={100} y={530} parts={[[T`48 = 12 \times 4`, wf(scene, 2, 'twelve')]]} />
      <EqSplit x={100} y={640} parts={[[T`12 \times 20`, wf(scene, 3, 'twelve')], [T`= 240`, wf(scene, 3, 'two hundred forty')]]} />
      <EqSplit x={100} y={750} lastColor={f >= end ? OK : undefined} parts={[[T`18 + 240`, wf(scene, 3, 'now')], [f >= end ? T`= 258` : T`= ?`, wf(scene, 3, 'now')]]} />
      <Tile x={1200} y={500} w={260} h={150} fs={90} t={{ v: end >= L(4) ? 258 : '?', p: '50th', at: wf(scene, 3, 'now'), val: end, ghost: end < L(4), tone: end >= L(4) ? 'green' : 'norm' }} />
      <Confetti x={1330} y={620} start={end} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = L(2);
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'find')} end={e} size={72} weight={900}>Find the loop of ones digits</Label>
      <Wheel cx={480} cy={520} digits={[2, 4, 8, 6]} starts={sq(scene, 0, 'find loop one whole')} end={e} />
      <Chip x={820} y={380} start={wf(scene, 0, 'adds')} end={e} color={VIO} size={64}>+20 per loop</Chip>
      <Label x={1280} y={540} start={wf(scene, 0, 'jump')} end={e} size={64} weight={800} color={GRN}>then jump by whole loops</Label>
      <Chip x={820} y={660} start={wf(scene, 1, 'begins')} end={e} color={VIO} soft size={56}>start of the loop</Chip>
      <Chip x={1380} y={660} start={wf(scene, 1, 'left')} end={e} color={RED} soft size={56}>left over</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  loop: Loop,
  jump: Jump,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tile 16 with its 6 curling back as "+6", then 22. No loop, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['It Eats', 'Its Last ', <span key="u" style={{ color: RED }}>Digit</span>]}>
    <div style={{ position: 'relative', width: 680, height: 420 }}>
      <svg width={680} height={420} viewBox="0 0 680 420" style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs><marker id="ta" viewBox="0 0 6 6" markerUnits="userSpaceOnUse" markerWidth="30" markerHeight="30" refX="4" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill={VIO} /></marker></defs>
        <path d="M 190 175 C 190 10, 525 10, 525 172" fill="none" stroke={VIO} strokeWidth={11} strokeLinecap="round" markerEnd="url(#ta)" />
      </svg>
      <div style={{ position: 'absolute', left: 295, top: 70, fontSize: 80, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>+6</div>
      {[[16, 0], [22, 400]].map(([v, x]) => (
        <div key={x} style={{ position: 'absolute', left: x, top: 190, width: 250, height: 190, boxSizing: 'border-box', borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, background: NEU, color: C.ink, border: `8px solid ${BORDER}` }}>
          {x === 0 ? <span>1<span style={{ color: VIO }}>6</span></span> : v}
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
