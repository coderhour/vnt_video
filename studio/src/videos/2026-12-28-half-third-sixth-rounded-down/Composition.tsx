import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-half-third-sixth-rounded-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = C.violet; // floor(n/2)
const GRN = '#0cc281'; // floor(n/3)
const GRY = '#8a8a8a'; // floor(n/6)
const TOT = '#333333'; // total k
const RED = C.red;
const OK = C.green;
const NEU = '#e8eaf1';
const INK = C.ink;

const F2 = T`\left\lfloor\dfrac n2\right\rfloor`;
const F3 = T`\left\lfloor\dfrac n3\right\rfloor`;
const F6 = T`\left\lfloor\dfrac n6\right\rfloor`;
const I2 = T`\left\lfloor n/2\right\rfloor`;
const I3 = T`\left\lfloor n/3\right\rfloor`;
const I6 = T`\left\lfloor n/6\right\rfloor`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number, string?];
/** Maths parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 64, center = true, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={c ?? color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, strike = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, textDecoration: strike ? 'line-through' : undefined, textDecorationThickness: strike ? 6 : undefined, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; strike?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, strike = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, textDecoration: strike ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: strike ? 6 : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

/** Centered box with a value. */
const Cell: React.FC<{ cx: number; cy: number; w?: number; h?: number; t?: React.ReactNode; bg?: string; color?: string; start: number; end?: number; size?: number; border?: string }> = ({
  cx, cy, w = 100, h = 84, t, bg = NEU, color = INK, start, end = INF, size = 56, border,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, background: bg, color, border: border ?? 'none', fontSize: Math.max(48, size), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: p * (1 - ease(f, end - 7, 7)), transform: `scale(${0.85 + 0.15 * p})` }}>{t}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A curved "+3" jump arrow between two x positions over a strip. */
const Jump: React.FC<{ x1: number; x2: number; y: number; start: number; text: string; color?: string }> = ({ x1, x2, y, start, text, color = PUR }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 16);
  if (e <= 0) return null;
  const mx = (x1 + x2) / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${x1} ${y} Q ${mx} ${y - 80} ${x2 - 8} ${y - 8}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={500} strokeDashoffset={500 * (1 - e)} />
        <path d={`M ${x2 - 30} ${y - 30} L ${x2 - 6} ${y - 6} L ${x2 - 38} ${y + 2}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={e} />
      </svg>
      <Label x={mx} y={y - 110} start={start + 6} size={60} color={color} weight={900}>{text}</Label>
    </>
  );
};

// ---------- the prompt and the choices ----------
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['500', '664', '667', '833', '1000'];

const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number; note?: boolean }> = ({ x = 60, y = 125, w, m1 = INF, m2 = INF, m3 = INF, note = true }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      <div style={{ whiteSpace: 'nowrap' }}>For how many integers <Tex tex="k" size={56} /> with {mk(m3, <Tex tex={T`1\le k\le1000`} size={56} />)}</div>
      <div style={{ whiteSpace: 'nowrap' }}>is there a positive integer <Tex tex="n" size={56} /> with</div>
      <div style={{ whiteSpace: 'nowrap', padding: '2px 0' }}>{mk(m1, <Tex tex={`${F2}+${F3}+${F6}`} size={64} />)} {mk(m2, <Tex tex="=k" size={64} />)}<span style={{ fontSize: 56 }}> ?</span></div>
      {note && <div style={{ fontSize: 48, color: C.muted, whiteSpace: 'nowrap' }}>(Here <Tex tex={T`\lfloor x\rfloor`} size={56} /> is the greatest integer not more than <Tex tex="x" size={56} />.)</div>}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : PUR }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table (main and variant) ----------
type Col = { n: number; fl: number[]; k: number; tf: number[]; tk: number; kbad?: boolean };
const COLX = (i: number) => 640 + i * 170;
const Table: React.FC<{ cols: Col[]; rows: { tex: string; c: string }[]; tHead: number; end?: number }> = ({ cols, rows, tHead, end = INF }) => {
  const R = rows.length;
  const yk = 320 + R * 100 + 20;
  const ncol = Math.max(6, cols.length);
  return (
    <>
      <Cell cx={270} cy={215} w={300} t={<Tex tex="n" size={64} />} bg="transparent" start={tHead} end={end} />
      {rows.map((r, i) => (
        <Cell key={i} cx={270} cy={320 + i * 100} w={300} h={100} t={<Tex tex={r.tex} size={60} color={r.c} />} bg="transparent" start={tHead} end={end} />
      ))}
      <Cell cx={270} cy={yk} w={300} t={<Tex tex="k" size={64} color={TOT} />} bg="transparent" start={tHead} end={end} />
      {Array.from({ length: ncol }, (_, i) => (
        <div key={i}>
          <Cell cx={COLX(i)} cy={215} w={150} t={i + 1} bg={C.card} start={tHead + i * 3} end={end} />
          {rows.map((_r, j) => <Cell key={j} cx={COLX(i)} cy={320 + j * 100} w={150} bg={NEU} start={tHead + i * 3} end={end} />)}
          <Cell cx={COLX(i)} cy={yk} w={150} bg={NEU} start={tHead + i * 3} end={end} />
        </div>
      ))}
      {cols.map((c, i) => (
        <div key={i}>
          {c.fl.map((v, j) => <Cell key={j} cx={COLX(i)} cy={320 + j * 100} w={150} t={v} bg="#fff" color={rows[j].c} border={`4px solid ${rows[j].c}`} start={c.tf[j]} end={end} />)}
          <Cell cx={COLX(i)} cy={yk} w={150} t={c.k} bg={c.kbad ? RED : TOT} color="#fff" start={c.tk} end={end} />
        </div>
      ))}
    </>
  );
};

const KStrip: React.FC<{ x0: number; cy: number; step?: number; cells: { t: string | number; c: string; at: number }[]; w?: number }> = ({ x0, cy, step = 108, cells, w = 96 }) => (
  <>
    {cells.map((c, i) => <Cell key={i} cx={x0 + i * step} cy={cy} w={w} h={92} t={c.t} bg={c.c} color="#fff" start={c.at} size={58} />)}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 0, 'half'), wf(scene, 0, 'third'), wf(scene, 0, 'sixth')];
  const tAdd = wf(scene, 0, 'add');
  const tOne = wf(scene, 0, 'one');
  const g = 70 * (1 - ease(f, tAdd, 24));
  const pcs = [{ w: 600, tex: T`\dfrac12`, c: PUR }, { w: 400, tex: T`\dfrac13`, c: GRN }, { w: 200, tex: T`\dfrac16`, c: GRY }];
  let cum = 0;
  const L = pcs.map((p, i) => {
    const x = 960 - 600 - g + cum + i * g;
    cum += p.w;
    return x;
  });
  const tR = wf(scene, 1, 'round');
  return (
    <>
      {pcs.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: L[i], top: 400, width: p.w, height: 210, boxSizing: 'border-box', background: p.c, borderRadius: 18, border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, opacity: ease(f, t[i], 10), transform: `scale(${0.8 + 0.2 * ease(f, t[i], 10)})` }}>
          <Tex tex={p.tex} size={60} color="#fff" />
        </div>
      ))}
      <Eq x={960} y={635} parts={[[T`\dfrac12+\dfrac13+\dfrac16=1`, tOne]]} size={72} />
      {[660, 1160, 1460].map((cx, i) => (
        <div key={i}>
          <Label x={cx + (i === 1 ? -30 : i === 2 ? 40 : 0)} y={230} start={tR + i * 14} size={48} color={RED}>round down</Label>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <g opacity={ease(f, tR + i * 14, 10)} stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <line x1={cx} y1={300} x2={cx} y2={375} />
              <path d={`M ${cx - 18} ${355} L ${cx} ${379} L ${cx + 18} ${355}`} />
            </g>
          </svg>
        </div>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((i) => at(scene, 2, 0.5) + i * 16);
  return (
    <>
      <QCard w={1800} m1={wf(scene, 0, 'round')} m2={wf(scene, 1, 'total')} m3={wf(scene, 1, 'from one')} />
      <ChoiceRow x={120} y={600} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const t7 = wf(scene, 3, 'seven');
  return (
    <>
      <QCard w={1800} note={false} />
      <ChoiceRow x={60} y={490} size={48} />
      <Chip x={960} y={650} center start={wf(scene, 0, 'vantee')} end={L1} color={PUR} size={72}>Vantee</Chip>
      <Win from={L1} to={L2}>
        <Eq x={700} y={640} parts={[[T`\lfloor x\rfloor`, wf(scene, 1, 'floor'), PUR], ['=', wf(scene, 1, 'rounds')]]} size={72} />
        <Chip x={830} y={635} start={wf(scene, 1, 'down')} color={PUR} size={64}>round DOWN</Chip>
        <Label x={960} y={770} start={wf(scene, 1, 'whole number')} size={52} color={C.muted}>to a whole number</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={560} y={630} parts={[[T`\left\lfloor\dfrac72\right\rfloor`, wf(scene, 2, 'seven'), PUR], ['=3', wf(scene, 2, 'is three', 1)]]} size={64} />
        <Eq x={1360} y={650} parts={[[T`\lfloor5\rfloor`, wf(scene, 2, 'five'), PUR], ['=5', wf(scene, 2, 'five', 0, 0, 1)]]} size={64} />
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={100} y={630} start={t7} color={INK} soft size={52}>n = 7</Chip>
        <Eq x={680} y={635} parts={[[T`\left\lfloor 7/2\right\rfloor=3`, wf(scene, 3, 'three', 0, 0, 1), PUR]]} size={60} />
        <Eq x={1130} y={635} parts={[[T`\left\lfloor 7/3\right\rfloor=2`, wf(scene, 3, 'two'), GRN]]} size={60} />
        <Eq x={1580} y={635} parts={[[T`\left\lfloor 7/6\right\rfloor=1`, wf(scene, 3, 'one'), GRY]]} size={60} />
        <Eq x={960} y={750} parts={[['3+2+1', wf(scene, 3, 'add')], ['=6', wf(scene, 3, 'six')]]} size={64} />
      </Win>
      <Win from={L4}>
        <Eq x={600} y={643} parts={[[T`3+2+1=6`, L4 + 4]]} size={64} />
        <Chip x={1130} y={635} center start={wf(scene, 4, 'equals')} color={OK} size={56}>k = 6 can be made</Chip>
        <Label x={960} y={755} start={wf(scene, 4, 'counting')} size={56} color={RED}>count the totals k, not n</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} note={false} />
    <ChoiceRow x={60} y={600} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: table ----------
const ROWS3 = [{ tex: I2, c: PUR }, { tex: I3, c: GRN }, { tex: I6, c: GRY }];
const Tbl: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const c1: Col = { n: 1, fl: [0, 0, 0], k: 0, tf: [0, 0, 0].map(() => wf(scene, 1, 'one')), tk: wf(scene, 1, 'zero') };
  const c2: Col = { n: 2, fl: [1, 0, 0], k: 1, tf: [0, 0, 0].map(() => wf(scene, 1, 'two')), tk: wf(scene, 1, 'gives one', 1) };
  const c3: Col = { n: 3, fl: [1, 1, 0], k: 2, tf: [0, 0, 0].map(() => wf(scene, 1, 'three')), tk: wf(scene, 1, 'gives two', 1) };
  const c4: Col = { n: 4, fl: [2, 1, 0], k: 3, tf: [wf(scene, 2, 'two'), wf(scene, 2, 'plus one', 1), wf(scene, 2, 'plus zero', 1)], tk: wf(scene, 2, 'is three', 1) };
  const c5: Col = { n: 5, fl: [2, 1, 0], k: 3, tf: [0, 0, 0].map(() => wf(scene, 2, 'five')), tk: wf(scene, 2, 'gives three', 1) };
  const c6: Col = { n: 6, fl: [3, 2, 1], k: 6, tf: [wf(scene, 3, 'three'), wf(scene, 3, 'two'), wf(scene, 3, 'one')], tk: wf(scene, 3, 'is six', 1) };
  const tSk = wf(scene, 3, 'skipped');
  const strip = [0, 1, 2, 3, 4, 5, 6].map((k) => ({
    t: k,
    c: k === 4 || k === 5 ? RED : OK,
    at: k === 4 ? wf(scene, 3, 'four') : k === 5 ? wf(scene, 3, 'five') : tSk + (k === 6 ? 14 : k * 3),
  }));
  return (
    <>
      <Table cols={[c1, c2, c3, c4, c5, c6]} rows={ROWS3} tHead={wf(scene, 0, 'starting')} />
      <Eq x={960} y={715} parts={[['2', c4.tf[0], PUR], ['+1', c4.tf[1], GRN], ['+0', c4.tf[2], GRY], ['=3', c4.tk, TOT]]} size={64} end={L3} />
      <Eq x={960} y={715} parts={[['3', c6.tf[0], PUR], ['+2', c6.tf[1], GRN], ['+1', c6.tf[2], GRY], ['=6', c6.tk, TOT]]} size={64} end={wf(scene, 3, 'we')} />
      <Label x={500} y={742} start={tSk} size={60} color={TOT} center={false}>k:</Label>
      <KStrip x0={640} cy={780} cells={strip} />
      <Label x={1480} y={745} start={wf(scene, 3, 'four')} size={60} color={RED} center={false}>skipped!</Label>
      <div style={{ opacity: f < 0 || L2 < 0 ? 0 : 1 }} />
    </>
  );
};

// ---------- repeat ----------
const Repeat: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const tAdd = wf(scene, 0, 'add');
  const hx = [400, 960, 1520];
  const cols = [PUR, GRN, GRY];
  const heads = [F2, F3, F6];
  const hT = [wf(scene, 1, 'over two'), wf(scene, 1, 'over three'), wf(scene, 1, 'over six')];
  const dT = [wf(scene, 1, 'by three'), wf(scene, 1, 'by two'), wf(scene, 1, 'by one')];
  const dTex = [T`+\dfrac62=+3`, T`+\dfrac63=+2`, T`+\dfrac66=+1`];
  const kk = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const kAt = (k: number): number => (k <= 5 ? L3 + 4 + k * 2 : k === 6 ? wf(scene, 3, 'six', 0, 0, 1) : k === 7 ? wf(scene, 3, 'seven') : k === 8 ? wf(scene, 3, 'eight') : k === 9 ? wf(scene, 3, 'nine') : k === 12 ? wf(scene, 3, 'twelve') : wf(scene, 3, 'leap'));
  const kc = (k: number) => (k === 4 || k === 5 || k === 10 || k === 11 ? RED : OK);
  const r = [0, 1, 2, 3, 4, 5];
  const rAt = [wf(scene, 4, 'zero'), wf(scene, 4, 'one'), wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'five')];
  return (
    <>
      <Eq x={960} y={150} parts={[['n', tAdd], [T`\to n+6`, wf(scene, 0, 'six')]]} size={80} />
      <Win from={wf(scene, 1, 'then')} to={L3}>
        {hx.map((x, i) => (
          <div key={i}>
            <Eq x={x} y={285} parts={[[heads[i], hT[i], cols[i]]]} size={64} />
            <Eq x={x} y={455} parts={[[dTex[i], dT[i], cols[i]]]} size={64} />
          </div>
        ))}
        <Eq x={720} y={665} parts={[[T`3+2+1=6`, wf(scene, 2, 'total')]]} size={72} />
        <Chip x={1240} y={660} center start={wf(scene, 2, 'by six')} color={OK} size={60}>total + 6</Chip>
      </Win>
      <Label x={250} y={340} start={L3 + 2} size={64} color={TOT} center={false}>k:</Label>
      {kk.map((k) => <Cell key={k} cx={400 + k * 112} cy={380} w={98} h={92} t={k} bg={kc(k)} color="#fff" start={kAt(k)} size={58} />)}
      <Label x={960} y={500} start={L4} size={56} color={C.muted}>remainder when we divide by 6</Label>
      <Label x={440} y={642} start={wf(scene, 4, 'divide')} size={60} color={TOT} center={false}>÷ 6</Label>
      {r.map((q) => <Cell key={q} cx={640 + q * 120} cy={680} w={100} h={96} t={q} bg={q >= 4 ? RED : OK} color="#fff" start={rAt[q]} size={64} />)}
    </>
  );
};

// ---------- rows of six ----------
const CX = (j: number) => 310 + j * 148;
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tYes = wf(scene, 0, 'four');
  const tNo = wf(scene, 0, 'two');
  const rowDef = [{ y: 190, a: 1 }, { y: 278, a: 7 }, { y: 366, a: 13 }];
  const base = [wf(scene, 0, 'rows'), wf(scene, 0, 'rows', 0, 8), wf(scene, 0, 'rows', 0, 16)];
  const can = (j: number) => j !== 3 && j !== 4;
  const tCol = (j: number) => (can(j) ? tYes + (j === 5 ? 6 : j * 4) : tNo + (j - 3) * 6);
  const t1 = wf(scene, 1, 'nine');
  const tShort = at(scene, 3, 0.05);
  const tG = wf(scene, 4, 'work');
  const tR = wf(scene, 4, 'out');
  return (
    <>
      {rowDef.map((r, ri) => [0, 1, 2, 3, 4, 5].map((j) => (
        <Cell key={`${ri}-${j}`} cx={CX(j)} cy={r.y} w={138} h={76} t={r.a + j} bg={f >= tCol(j) ? (can(j) ? OK : RED) : NEU} color={f >= tCol(j) ? '#fff' : INK} start={base[ri] + j} size={52} />
      )))}
      <Label x={CX(2.5)} y={405} start={wf(scene, 1, 'full')} size={56} color={C.muted}>⋮</Label>
      {[0, 1, 2, 3, 4, 5].map((j) => <Cell key={j} cx={CX(j)} cy={526} w={138} h={76} t={991 + j} bg={can(j) ? OK : RED} color="#fff" start={t1 + j} size={52} />)}
      {[0, 1, 2, 3].map((j) => <Cell key={j} cx={CX(j)} cy={646} w={138} h={76} t={997 + j} bg={f >= tG && j < 3 ? OK : f >= tR && j === 3 ? RED : NEU} color={f >= tG && j < 3 || f >= tR && j === 3 ? '#fff' : INK} start={tShort + j * 4} size={52} />)}
      <Chip x={1290} y={150} start={tYes} color={OK} size={56}>4 yes</Chip>
      <Chip x={1540} y={150} start={tNo} color={RED} size={56}>2 no</Chip>
      <Eq x={1510} y={430} parts={[[T`6\times166=996`, wf(scene, 1, 'one hundred')]]} size={64} />
      <Chip x={1510} y={300} center start={wf(scene, 1, 'rows', 0, 0, 1)} color={INK} soft size={52}>166 rows</Chip>
      <Eq x={1510} y={560} parts={[['166', wf(scene, 2, 'one')], [T`\times4`, wf(scene, 2, 'four')], ['=664', wf(scene, 2, 'six hundred sixty four')]]} size={64} />
      <Label x={CX(1)} y={705} start={tG} size={52} color={OK}>remainders 1, 2, 3</Label>
      <Label x={CX(3) + 100} y={615} start={wf(scene, 4, 'remainder four')} size={52} color={RED} center={false}>remainder 4</Label>
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const tC = wf(scene, 0, 'choice');
  return (
    <>
      <Eq x={960} y={170} parts={[['664', 0], ['+3', wf(scene, 0, 'plus')], ['=', wf(scene, 0, 'is')], ['667', wf(scene, 0, 'six hundred sixty seven'), OK]]} size={130} />
      <Chip x={960} y={430} center start={tC} color={OK} size={120}>C · 667</Chip>
      <ChoiceRow x={340} y={700} size={52} greenAt={tC} start={tC - 20} />
      <Confetti x={960} y={480} start={tC} seed={11} />
      <Chime start={lineEnd(scene, 0)} />
    </>
  );
};

// ---------- solution 2: jumps ----------
const LX = (n: number) => 560 + (n - 1) * 160;
const LY = [240, 340, 440];
const FK = [0, 1, 2, 3, 3, 6];
const Jumps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lanes = [{ tex: I2, c: PUR, ns: [2, 4, 6] }, { tex: I3, c: GRN, ns: [3, 6] }, { tex: I6, c: GRY, ns: [6] }];
  const tLane = wf(scene, 0, 'let');
  const markAt = (l: number, n: number): number => {
    if (l === 0) return wf(scene, 1, 'every') + (n / 2 - 1) * 16;
    if (l === 1) return n === 3 ? wf(scene, 2, 'multiples') : wf(scene, 2, 'three', 0, 0, 1);
    return wf(scene, 2, 'multiples', 0, 0, 1);
  };
  const tFlash = wf(scene, 4, 'all three');
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tFlash) / 24)));
  // walker position over time: (frame, n)
  const walk: [number, number][] = [[0, 1], [at(scene, 3, 0) + 3, 2], [at(scene, 3, 0) + 19, 3], [at(scene, 3, 0) + 37, 4], [wf(scene, 3, 'one'), 1], [wf(scene, 3, 'five'), 5], [wf(scene, 4, 'six'), 6]];
  let cur = 1;
  for (const [t, n] of walk) if (f >= t) cur = n;
  const tK6 = wf(scene, 4, 'together');
  const kShow = cur === 6 && f < tK6 ? FK[3] : FK[cur - 1];
  const kCol = at(scene, 5);
  const sx = (k: number) => 760 + (k - 3) * 130;
  return (
    <>
      <Win from={tLane}>
        {lanes.map((l, i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 150, top: LY[i] - 50, width: 330, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={l.tex} size={60} color={l.c} /></div>
            <div style={{ position: 'absolute', left: LX(1) - 60, top: LY[i] - 4, width: LX(6) - LX(1) + 120, height: 8, borderRadius: 4, background: l.c, opacity: 0.35 }} />
          </div>
        ))}
        {[1, 2, 3, 4, 5, 6].map((n) => <Cell key={n} cx={LX(n)} cy={545} w={96} h={88} t={n} bg={C.card} start={tLane} />)}
        <div style={{ position: 'absolute', left: LX(cur) - 56, top: 545 - 56, width: 112, height: 112, boxSizing: 'border-box', borderRadius: '50%', border: `8px solid ${RED}`, transition: 'none' }} />
        <Cell cx={315} cy={545} t={<Tex tex="n" size={64} />} bg="transparent" start={tLane} />
      </Win>
      {lanes.map((l, i) => l.ns.map((n) => {
        const t = markAt(i, n);
        const big = n === 6 ? 1 + 0.25 * flash : 1;
        return <Cell key={`${i}-${n}`} cx={LX(n)} cy={LY[i]} w={110} h={76} t="+1" bg={l.c} color="#fff" start={t} size={52} border={n === 6 && flash > 0.05 ? `6px solid ${RED}` : undefined} />;
      }))}
      <div style={{ position: 'absolute', left: 1500, top: 300, width: 330, textAlign: 'center', opacity: ease(f, tLane + 10, 12) }}>
        <Tex tex="k" size={96} color={TOT} />
        <div style={{ fontSize: 150, fontWeight: 900, color: TOT, lineHeight: 1.1 }}>{kShow}</div>
      </div>
      <Cell cx={sx(3)} cy={780} w={100} h={92} t={3} bg={OK} color="#fff" start={wf(scene, 5, 'from')} size={58} />
      <Cell cx={sx(4)} cy={780} w={100} h={92} t={4} bg={RED} color="#fff" start={wf(scene, 5, 'four')} size={58} />
      <Cell cx={sx(5)} cy={780} w={100} h={92} t={5} bg={RED} color="#fff" start={wf(scene, 5, 'and five')} size={58} />
      <Cell cx={sx(6)} cy={780} w={100} h={92} t={6} bg={OK} color="#fff" start={wf(scene, 5, 'six')} size={58} />
      <Jump x1={sx(3)} x2={sx(6)} y={735} start={wf(scene, 5, 'six')} text="+3" />
      <div style={{ opacity: kCol < 0 ? 0 : 1 }} />
    </>
  );
};

// ---------- solution 2: skips ----------
const Skips: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6);
  const L5 = at(scene, 5);
  const L4 = at(scene, 4);
  const bx = [300, 660, 1020, 1380];
  const bt = ['1–6', '7–12', '⋯', '991–996'];
  const r4 = ['4', '10', '⋯', '994'];
  const r5 = ['5', '11', '⋯', '995'];
  const tB = at(scene, 1, 0.05);
  const tR4 = wf(scene, 1, 'remainder four');
  const tR5 = wf(scene, 3, 'remainder five');
  return (
    <>
      <Win to={L5}>
        <Eq x={960} y={108} parts={[['1000', wf(scene, 0, 'one thousand')], ['=6', wf(scene, 0, 'six')], [T`\times166`, wf(scene, 0, 'one hundred sixty six')], ['+4', wf(scene, 0, 'plus four', 1)]]} size={64} />
        {bx.map((x, i) => (
          <div key={i}>
            <Cell cx={x} cy={255} w={310} h={90} t={bt[i]} bg={i === 2 ? 'transparent' : C.card} start={tB + i * 6} size={52} border={i === 2 ? undefined : `4px solid ${GRY}`} />
            <Cell cx={x} cy={358} w={i === 3 ? 150 : 120} h={90} t={r4[i]} bg={i === 2 ? 'transparent' : RED} color={i === 2 ? INK : '#fff'} start={tR4 + i * 8} size={56} />
            <Cell cx={x} cy={461} w={i === 3 ? 150 : 120} h={90} t={r5[i]} bg={i === 2 ? 'transparent' : RED} color={i === 2 ? INK : '#fff'} start={tR5 + i * 8} size={56} />
          </div>
        ))}
        <Cell cx={1740} cy={358} w={160} h={90} t="1000" bg={RED} color="#fff" start={wf(scene, 2, 'one thousand')} size={56} />
        <Chip x={960} y={518} center start={wf(scene, 1, 'blocks')} color={INK} soft size={52}>166 blocks</Chip>
        <Eq x={520} y={622} parts={[[T`\text{remainder 4: }166+1`, wf(scene, 2, 'so')], ['=167', wf(scene, 2, 'sixty seven')]]} size={64} />
        <Eq x={1430} y={622} parts={[[T`\text{remainder 5: }166`, wf(scene, 3, 'sixty six')]]} size={64} />
        <Eq x={960} y={725} parts={[['167+166', at(scene, 4, 0.05)], ['=333', wf(scene, 4, 'thirty three')]]} size={72} end={L5} />
      </Win>
      <Eq x={960} y={250} parts={[['1000', wf(scene, 5, 'one thousand')], ['-', wf(scene, 5, 'minus')], ['333', wf(scene, 5, 'three hundred')], ['=667', wf(scene, 5, 'six hundred sixty seven'), OK]]} size={96} />
      <Chip x={960} y={460} center start={wf(scene, 6, 'fewer')} color={C.amber} soft size={52}>fewer skipped than made? count the skips</Chip>
      <Eq x={960} y={580} parts={[[T`\textcolor{#ef4343}{333}<\textcolor{#21c45d}{667}`, wf(scene, 6, 'than')]]} size={80} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ s: number; e: number; chip: string; idea: string; tIdea: number; tex: string; tEq: number }> = ({ s, e, chip, idea, tIdea, tex, tEq }) => (
  <Win from={s} to={e}>
    <div style={{ position: 'absolute', left: 260, top: 230, width: 1400, height: 465, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Chip x={960} y={246} center start={s} color={RED} size={64}>{chip}</Chip>
    <Eq x={960} y={tex.includes('frac') ? 390 : 415} parts={[[tex, tEq]]} size={72} />
    <Label x={960} y={588} start={tIdea} size={56} color={RED} strike>{idea}</Label>
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Chip x={960} y={400} center start={wf(scene, 0, 'each')} end={L(1)} color={RED} size={64}>each wrong answer is a trap</Chip>
      <TrapCard s={wf(scene, 1, 'five hundred')} e={L(2)} chip="A · 500" idea="remainder 3 doesn't work" tIdea={wf(scene, 1, 'missed')} tex={T`167+167+166=500`} tEq={wf(scene, 1, 'what')} />
      <TrapCard s={wf(scene, 2, 'six hundred')} e={L(3)} chip="B · 664" idea="stop after the full rows" tIdea={wf(scene, 2, 'stopped')} tex={T`166\times4=664`} tEq={wf(scene, 2, 'what')} />
      <TrapCard s={wf(scene, 3, 'eight hundred')} e={L(4)} chip="D · 833" idea="skip only remainder 4" tIdea={wf(scene, 3, 'skipped')} tex={T`1000-167=833`} tEq={wf(scene, 3, 'what')} />
      <TrapCard s={wf(scene, 4, 'one thousand')} e={L(5)} chip="E · 1000" idea="no rounding" tIdea={wf(scene, 4, 'forgot')} tex={T`\dfrac n2+\dfrac n3+\dfrac n6=n`} tEq={wf(scene, 4, 'then')} />
      <Win from={L(5)}>
        <div style={{ position: 'absolute', left: 260, top: 230, width: 1400, height: 440, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.amber}`, borderRadius: 30 }} />
        <Label x={960} y={300} start={wf(scene, 5, 'habit')} size={64} color={C.amber} weight={900}>A great habit</Label>
        <Label x={960} y={410} start={wf(scene, 5, 'watch')} size={64}>watch for big jumps</Label>
        <Label x={960} y={520} start={wf(scene, 5, 'check')} size={64}>check the last number on its own</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VAR_EQ = `${F2}+${F3}`;
const VarCard: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, t, 8) }}>
      <div>Just two floors, with <Tex tex="n" size={56} /> a positive integer:</div>
      <div style={{ whiteSpace: 'nowrap', padding: '14px 0' }}><Tex tex={`${VAR_EQ}=k`} size={64} /></div>
      <div>How many integers <Tex tex="k" size={56} /> with <Tex tex={T`1\le k\le100`} size={56} /> can you make?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={190} start={wf(scene, 0, 'same')} size={64} color={PUR} weight={900}>Same idea, a small twist</Label>
    <Eq x={960} y={380} parts={[[F2, wf(scene, 1, 'over two'), PUR], ['+', wf(scene, 1, 'plus')], [F3, wf(scene, 1, 'over three'), GRN], ['=k', wf(scene, 2, 'k')]]} size={96} />
    <Eq x={960} y={650} parts={[[T`1\le k\le100`, wf(scene, 2, 'from one')]]} size={88} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={60} y={200} w={1240} t={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const ROWS2 = [{ tex: I2, c: PUR }, { tex: I3, c: GRN }];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const tF = wf(scene, 0, 'to five');
  const kt = [wf(scene, 0, 'zero'), wf(scene, 0, 'one', 0, 0, 1), wf(scene, 0, 'two'), wf(scene, 0, 'three'), wf(scene, 0, 'three', 0, 0, 1)];
  const g2 = (n: number) => [Math.floor(n / 2), Math.floor(n / 3)];
  const cols: Col[] = [1, 2, 3, 4, 5].map((n, i) => ({ n, fl: g2(n), k: g2(n)[0] + g2(n)[1], tf: [tF + i * 2, tF + i * 2], tk: kt[i] }));
  const t6 = wf(scene, 1, 'six');
  cols.push({ n: 6, fl: g2(6), k: 5, tf: [t6, t6 + 4], tk: wf(scene, 1, 'five') });
  const tFour = wf(scene, 1, 'four');
  const gy = [200, 300, 400];
  const tRows = wf(scene, 3, 'rows');
  const tYes = wf(scene, 3, 'four');
  const tNo = wf(scene, 3, 'one');
  const gx = (j: number) => 330 + j * 120;
  const tEnd = lineEnd(scene, 4);
  return (
    <>
      <Table cols={cols} rows={ROWS2} tHead={wf(scene, 0, 'from')} end={L3} />
      <Cell cx={COLX(3)} cy={640} w={150} t={4} bg={RED} color="#fff" start={tFour} end={L3} />
      <Label x={COLX(3) + 110} y={615} start={tFour} end={L3} size={56} color={RED} center={false}>skipped!</Label>
      <Eq x={960} y={730} parts={[['+3', wf(scene, 2, 'three'), PUR], ['+2', wf(scene, 2, 'two'), GRN], ['=+5', wf(scene, 2, 'five'), TOT]]} size={72} end={L3} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((j) => {
        const bad = j === 3;
        const on = f >= (bad ? tNo : tYes);
        return <Cell key={`${r}-${j}`} cx={gx(j)} cy={gy[r]} w={108} h={80} t={1 + r * 5 + j} bg={on ? (bad ? RED : OK) : NEU} color={on ? '#fff' : INK} start={tRows + r * 6 + j} size={52} />;
      }))}
      <Chip x={1180} y={170} start={tYes} color={OK} size={56}>4 yes</Chip>
      <Chip x={1180} y={290} start={tNo} color={RED} size={56}>1 no</Chip>
      <Eq x={1450} y={520} parts={[['100', wf(scene, 4, 'one hundred')], [T`=5\times20`, wf(scene, 4, 'twenty')]]} size={72} />
      <Eq x={1450} y={640} parts={[[T`20\times4=`, wf(scene, 4, 'twenty', 0, 0, 1)], ['80', wf(scene, 4, 'eighty'), OK]]} size={88} />
      <Chime start={tEnd} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const k = [0, 1, 2, 3, 4, 5, 6, 7];
  const kc = (n: number) => (n === 4 || n === 5 ? RED : OK);
  const t0 = wf(scene, 0, 'find');
  return (
    <>
      <Label x={960} y={140} start={t0} size={64} color={INK} weight={900}>find where the floors jump</Label>
      {k.map((n) => <Cell key={n} cx={400 + n * 160} cy={390} w={110} h={100} t={n} bg={kc(n)} color="#fff" start={t0 + 10 + n * 3} size={62} />)}
      <Jump x1={400 + 3 * 160} x2={400 + 6 * 160} y={340} start={wf(scene, 0, 'jump', 0, 0, 1)} text="+3" color={PUR} />
      <Label x={960} y={465} start={wf(scene, 0, 'skips')} size={60} color={RED} weight={900}>a jump bigger than 1 skips numbers</Label>
      <Label x={960} y={605} start={L1} size={56} color={C.muted}>remainders when we divide by 6</Label>
      {[0, 1, 2, 3, 4, 5].map((q) => <Cell key={q} cx={640 + q * 128} cy={750} w={104} h={96} t={q} bg={q >= 4 ? RED : OK} color="#fff" start={wf(scene, 1, 'remainders') + q * 5} size={64} />)}
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  table: Tbl,
  repeat: Repeat,
  rows: Rows,
  reveal: Reveal,
  jumps: Jumps,
  skips: Skips,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the intro bar cut into 1/2, 1/3, 1/6 with a round-down arrow on each piece and "k = ?". No table, no answer.
export const Thumb: React.FC = () => {
  const pcs = [{ w: 300, tex: T`\dfrac12`, c: PUR }, { w: 200, tex: T`\dfrac13`, c: GRN }, { w: 100, tex: T`\dfrac16`, c: GRY }];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Half,', 'Third,', <span key="s" style={{ color: RED }}>Sixth</span>]}>
      <div style={{ width: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 0, width: 600, justifyContent: 'center' }}>
          {pcs.map((p, i) => (
            <div key={i} style={{ width: p.w, display: 'flex', justifyContent: 'center' }}>
              <svg width={60} height={90} viewBox="0 0 60 90">
                <g stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <line x1={30} y1={8} x2={30} y2={76} />
                  <path d="M 10 54 L 30 80 L 50 54" />
                </g>
              </svg>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', width: 600 }}>
          {pcs.map((p, i) => (
            <div key={i} style={{ width: p.w, height: 190, boxSizing: 'border-box', background: p.c, border: '5px solid #fff', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
              <Tex tex={p.tex} size={i === 2 ? 50 : 60} color="#fff" />
            </div>
          ))}
        </div>
        <div style={{ fontSize: 120, fontWeight: 900, color: INK }}>
          <Tex tex={T`k=\,?`} size={130} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
