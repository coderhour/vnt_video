import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-heavy-statue-from-paint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const RED = C.red;
const OK = C.green;
const PAINT = C.amber;
const STONE = '#c3c9d6';
type Hue = { fill: string; line: string };
const SMALL: Hue = { fill: '#cfc6ff', line: C.violet };
const BIG: Hue = { fill: '#b9eed9', line: C.primary };
const COAT: Hue = { fill: '#ffd68a', line: PAINT };
const PLAIN: Hue = { fill: '#dfe3ec', line: '#8d9ab3' };

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Start frame of the k-th run of speech in line i (the words inside a number share one time, the pauses don't). */
const seg = (s: Scene, i: number, k: number) => {
  const g = (WORDS as unknown as Record<string, [number, number][]>)[`${s.id}:${i}:segs`];
  if (!g?.[k]) throw new Error(`no segment ${k} in line ${i} of ${s.id}`);
  return s.lines[i].from + g[k][0];
};

// ---------- text blocks ----------
type Part = [React.ReactNode, number, string?];
/** One row of maths; each part shows when it is said, the room is reserved from the start. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 72, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.26, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.2, transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s, c], i) => <span key={i} style={{ display: 'inline-block', color: c ?? C.ink, ...fadeUp(f, s, 8) }}>{t}</span>)}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -20, end = INF, size = 52, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -20, end = INF, color, size = 52, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', whiteSpace: 'nowrap', lineHeight: 1.2, background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)) }}>{children}</div>;
};
/** A group that fades in at `from` and out just after `to`, so it crosses with the group that starts at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -20, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to + 10) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to, 10)) }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>{children}</svg>;
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;

// ---------- the stone lion, 300 units tall, feet on y = 0 ----------
const LionShape: React.FC<{ hue: Hue; detail?: boolean }> = ({ hue, detail = true }) => {
  const parts = (p: React.SVGProps<SVGPathElement>) => (
    <g {...(p as React.SVGProps<SVGGElement>)}>
      <path d="M84 -26 C132 -28 124 -70 108 -84" fill="none" stroke={p.stroke ?? hue.fill} strokeWidth={p.stroke ? 26 : 12} strokeLinecap="round" />
      <circle cx={106} cy={-92} r={16} />
      <circle cx={0} cy={-207} r={64} />
      <path d="M-52 -150 C-84 -110 -104 -52 -94 -2 L94 -2 C104 -52 84 -110 52 -150 Z" />
      {range(12).map((k) => <circle key={k} cx={Math.cos((k * Math.PI) / 6) * 62} cy={-207 + Math.sin((k * Math.PI) / 6) * 62} r={26} />)}
    </g>
  );
  return (
    <>
      {parts({ fill: hue.line, stroke: hue.line, strokeWidth: 14, strokeLinejoin: 'round' })}
      {parts({ fill: hue.fill })}
      {detail && (
        <g fill="none" stroke={hue.line} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={0} cy={-207} r={56} fill="#fff" fillOpacity={0.55} />
          <path d="M-40 -244 q-12 -20 8 -20 M40 -244 q12 -20 -8 -20" />
          <path d="M-11 -204 L11 -204 L0 -190 Z" fill={hue.line} />
          <path d="M0 -190 V-180 M0 -180 q-12 12 -22 2 M0 -180 q12 12 22 2" />
          <circle cx={-22} cy={-221} r={4} fill={C.ink} stroke={C.ink} /><circle cx={22} cy={-221} r={4} fill={C.ink} stroke={C.ink} />
          <path d="M-46 -8 V-84 M46 -8 V-84 M0 -8 V-70 M-46 -24 q22 -14 46 0 M0 -24 q23 -14 46 0" />
        </g>
      )}
    </>
  );
};
const SPECKS = [[14, -262], [40, -240], [62, -212], [24, -214], [44, -176], [14, -158], [16, -118], [42, -128], [64, -92], [30, -86], [12, -52], [48, -50], [78, -46], [28, -22], [66, -18]];
/** `paint` 0..1 = how far a coat of paint has run down; `cut` 0..1 = the right half opened up: a thin coat, stone all through. */
const Lion: React.FC<{ cx: number; by: number; h: number; hue: Hue; paint?: number; cut?: number; o?: number }> = ({ cx, by, h, hue, paint = 0, cut = 0, o = 1 }) => (
  <g transform={`translate(${cx} ${by}) scale(${h / 300})`} opacity={o}>
    <LionShape hue={hue} />
    {paint > 0 && <svg x={-150} y={-310} width={300} height={320 * paint} viewBox={`-150 -310 300 ${320 * paint}`}><LionShape hue={COAT} /></svg>}
    {cut > 0 && (
      <g opacity={cut}>
        <svg x={0} y={-310} width={150} height={320} viewBox="0 -310 150 320">
          <LionShape hue={{ fill: STONE, line: paint > 0 ? PAINT : hue.line }} detail={false} />
          {SPECKS.map(([x, y], i) => <path key={i} d={`M${x - 6} ${y} l6 -6 l6 7 z`} fill="#7f889b" />)}
        </svg>
        <line x1={0} y1={-296} x2={0} y2={0} stroke={C.ink} strokeWidth={4} strokeDasharray="12 9" />
      </g>
    )}
  </g>
);
/** Heights marked off in small-lion heights. */
const Ruler: React.FC<{ x: number; by: number; u: number; n: number; color: string; o: number }> = ({ x, by, u, n, color, o }) => (
  <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o}>
    <line x1={x} y1={by} x2={x} y2={by - n * u} />
    {range(n + 1).map((k) => <line key={k} x1={x - 14} y1={by - k * u} x2={x + 14} y2={by - k * u} />)}
  </g>
);

/** A solid w × d × h (in blocks of u px), front-bottom-left corner at (x, y), with a line at every whole block. */
const Box: React.FC<{ x: number; y: number; u: number; w?: number; d?: number; h?: number; hue?: Hue; sw?: number }> = ({ x, y, u, w = 1, d = 1, h = 1, hue = { fill: STONE, line: '#5d6780' }, sw = 5 }) => {
  const P = (a: number, b: number, c: number) => [x + a * u + b * u * 0.5, y - c * u - b * u * 0.4];
  const poly = (ps: number[][]) => ps.map((p) => p.join(',')).join(' ');
  const cuts = (n: number) => range(Math.ceil(n - 1e-6)).slice(1);
  const ln = (k: string, a: number[], b: number[]) => <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
  return (
    <g stroke={hue.line} strokeWidth={sw} strokeLinejoin="round">
      <polygon points={poly([P(0, 0, h), P(w, 0, h), P(w, d, h), P(0, d, h)])} fill="#e6e9f0" />
      <polygon points={poly([P(w, 0, 0), P(w, d, 0), P(w, d, h), P(w, 0, h)])} fill="#a4adbf" />
      <polygon points={poly([P(0, 0, 0), P(w, 0, 0), P(w, 0, h), P(0, 0, h)])} fill={hue.fill} />
      {cuts(w).flatMap((k) => [ln(`wf${k}`, P(k, 0, 0), P(k, 0, h)), ln(`wt${k}`, P(k, 0, h), P(k, d, h))])}
      {cuts(h).flatMap((k) => [ln(`hf${k}`, P(0, 0, k), P(w, 0, k)), ln(`hs${k}`, P(w, 0, k), P(w, d, k))])}
      {cuts(d).flatMap((k) => [ln(`dt${k}`, P(0, k, h), P(w, k, h)), ln(`ds${k}`, P(w, k, 0), P(w, k, h))])}
    </g>
  );
};

/** Dolphin, 300 units long, facing right, centred on (cx, cy). */
const Dolphin: React.FC<{ cx: number; cy: number; len: number; hue: Hue }> = ({ cx, cy, len, hue }) => (
  <g transform={`translate(${cx} ${cy}) scale(${len / 300}) translate(-150 -66)`} fill={hue.fill} stroke={hue.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
    <path d="M206 98 C200 122 184 136 164 142 C166 124 172 110 180 98 Z" />
    <path d="M297 80 C288 68 272 66 260 60 C246 36 214 20 178 19 C170 4 156 -6 138 -10 C144 4 142 16 134 26 C98 36 66 56 42 80 C32 70 18 64 3 64 C8 78 14 88 24 96 C18 106 14 118 14 132 C32 126 46 114 54 98 C96 108 150 112 200 105 C236 100 268 94 297 88 Z" />
    <circle cx={246} cy={66} r={5} fill={C.ink} stroke="none" />
    <path d="M297 84 C282 84 268 84 256 80" fill="none" strokeWidth={5} />
  </g>
);

const Can: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-88 -150 C-88 -250 88 -250 88 -150" fill="none" stroke="#8d9ab3" strokeWidth={9} />
    <rect x={-90} y={-150} width={180} height={150} rx={14} fill="#dfe3ec" stroke="#8d9ab3" strokeWidth={8} />
    <path d="M-90 -150 H90 V-104 q-15 26 -30 0 v-10 q-15 -14 -30 0 v44 q-15 26 -30 0 v-50 q-15 -14 -30 0 v24 q-15 24 -30 0 v-20 q-20 -12 -30 0 Z" fill={PAINT} />
    <ellipse cx={0} cy={-150} rx={90} ry={22} fill="#ffd68a" stroke={PAINT} strokeWidth={8} />
  </g>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[] }> = ({ x = 60, y = 130, w, m }) => {
  const f = useCurrentFrame();
  const mk = (i: number, t: string) => (m ? <Mark on={m[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...(m ? fadeUp(f, 0, 8) : {}) }}>
      A small statue needs {mk(0, '6 liters')} of paint to cover it and weighs {mk(1, '20 kg')}. A big statue of the {mk(2, 'same shape and material')} needs {mk(3, '54 liters')} of paint. {mk(4, 'How much does the big statue weigh')}, in kg?
    </div>
  );
};
const VAL = ['60', '180', '540', '1,080', '1,620'];
const ChoiceRow: React.FC<{ x: number; y: number; center?: boolean; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ x, y, center = false, pulses, greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {VAL.map((v, i) => {
        const p = pulses ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30))) : 0;
        const bg = i === 2 && f >= greenAt ? OK : hot.some(([k, a, b]) => k === i && f >= a && f < b) ? RED : null;
        return (
          <div key={v} style={{ background: bg ?? C.card, color: bg ? '#fff' : C.ink, border: `4px solid ${bg ?? (p > 0.01 ? C.violet : 'transparent')}`, borderRadius: 18, padding: '6px 26px', fontSize: 50, lineHeight: 1.36, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: bg ? '#fff' : C.violet }}>{'ABCDE'[i]}</span> {v}
            {bg === OK && <span style={{ position: 'absolute', right: -30, top: -30, width: 60, height: 60, borderRadius: 30, background: '#fff', color: OK, fontSize: 48, lineHeight: '60px', textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.15)' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The two lions at 2 : 3 (not to scale) with what the question says about each. t = frames the four tags appear. */
const Fig: React.FC<{ xs: number; xb: number; by: number; k?: number; note: [number, number]; t?: number[]; paint?: number; cut?: number; glow?: [number, number] }> = ({ xs, xb, by, k = 1, note, t = [-20, -20, -20, -20], paint = 0, cut = 0, glow = [INF, INF] }) => {
  const f = useCurrentFrame();
  const g = (s: number) => 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)));
  const tag = (x: number, y: number, s: number, c: string, txt: string, gl: number) => (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 60, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap', color: c, opacity: ease(f, s, 8), transform: `scale(${g(gl)})`, transformOrigin: '0 50%' }}>{txt}</div>
  );
  return (
    <>
      <Svg>
        <Lion cx={xs} by={by} h={200 * k} hue={SMALL} paint={paint} cut={cut} />
        <Lion cx={xb} by={by} h={300 * k} hue={BIG} paint={paint} cut={cut} />
      </Svg>
      {tag(xs + 105 * k, by - 170, t[0], '#c47b00', '6 L', glow[0])}
      {tag(xs + 105 * k, by - 90, t[1], C.ink, '20 kg', INF)}
      {tag(xb + 150 * k, by - 210, t[2], '#c47b00', '54 L', glow[0])}
      {tag(xb + 150 * k, by - 130, t[3], RED, '? kg', glow[1])}
      <Label x={note[0]} y={note[1]} size={48} color="#6b7282">not to scale</Label>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tP = wf(scene, 0, 'much'), tH = wf(scene, 0, 'heavy');
  const p = ease(f, tP, 40);
  return (
    <>
      <Svg>
        <Can x={480} y={640} s={1.35} />
        <path d="M680 470 C760 410 800 410 860 440" fill="none" stroke={PAINT} strokeWidth={14} strokeLinecap="round" strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - ease(f, 4, 16)} />
        {f >= 18 && <path d="M832 412 L866 443 L822 456" fill="none" stroke={PAINT} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
        <rect x={960} y={640} width={440} height={34} rx={12} fill="#8d9ab3" />
        <path d="M1010 674 H1350 L1390 800 H970 Z" fill="#dfe3ec" stroke="#8d9ab3" strokeWidth={8} strokeLinejoin="round" />
        <rect x={1060} y={692} width={240} height={92} rx={16} fill="#fff" stroke="#8d9ab3" strokeWidth={6} />
        <Lion cx={1180} by={638} h={400} hue={PLAIN} paint={p} />
      </Svg>
      <Label x={1180} y={700} start={tH} size={64} color={RED}>? kg</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} m={[wf(scene, 1, 'six liters'), wf(scene, 1, 'twenty'), wf(scene, 2, 'same shape'), wf(scene, 2, 'fifty-four'), wf(scene, 3, 'how much')]} />
    <Fig xs={330} xb={1230} by={712} note={[850, 590]} t={[wf(scene, 1, 'six'), wf(scene, 1, 'twenty'), wf(scene, 2, 'fifty-four'), wf(scene, 3, 'weigh')]} />
    <ChoiceRow x={960} y={736} center pulses={range(5).map((k) => seg(scene, 4, k))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tC = wf(scene, 0, 'covers'), tI = wf(scene, 0, 'everything');
  return (
    <>
      <QCard w={1800} />
      <Fig xs={330} xb={1230} by={712} note={[850, 650]} paint={ease(f, tC, 30)} cut={ease(f, tI, 14)} glow={[wf(scene, 1, 'paint'), wf(scene, 1, 'weight')]} />
      <Chip x={850} y={430} start={wf(scene, 0, 'outside')} color="#c47b00" size={48}>paint: outside</Chip>
      <Chip x={850} y={530} start={wf(scene, 0, 'inside')} color="#5d6780" size={48}>weight: inside</Chip>
      <ChoiceRow x={960} y={736} center />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} />
    <Fig xs={180} xb={690} by={720} k={0.88} note={[1130, 580]} />
    <ChoiceRow x={60} y={736} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

const XS = 230, XB = 640, BY = 762; // the two lions of solution 1
const Length: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const tTh = wf(scene, 3, 'three times three'), tTh2 = wf(scene, 3, 'three', 1);
  const tSo = wf(scene, 3, 'so'), tX3 = wf(scene, 3, 'three times as');
  const tP = wf(scene, 1, 'square patch'), tW = wf(scene, 2, 'width'), tH = wf(scene, 2, 'height');
  const m = ease(f, tSo, 26);
  const hS = 200 - 70 * m, hB = 300 + 90 * m;
  const pS = 0.13 * hS, onBig = 0.13 * hB;
  const three = ease(f, tTh, 12);
  const pw = 100 + 140 * ease(f, tW, 18) + 60 * three, ph = 100 + 140 * ease(f, tH, 18) + 60 * three;
  const chest = (cx: number, h: number, w: number, ht: number, o: number) => <rect x={cx - w / 2} y={BY - 0.36 * h - ht / 2} width={w} height={ht} fill={PAINT} stroke="#fff" strokeWidth={3} opacity={o} />;
  const PX = 1300, SX = 1040;
  const digit = (known: boolean) => <span style={{ display: 'inline-block', width: '0.62em', textAlign: 'center' }}>{known ? '3' : '?'}</span>; // same width, so the row stays still
  return (
    <>
      <Svg>
        <Lion cx={XS} by={BY} h={hS} hue={SMALL} />
        <Lion cx={XB} by={BY} h={hB} hue={BIG} />
        {chest(XS, hS, pS, pS, ease(f, tP, 8))}
        {chest(XB, hB, pS + (onBig - pS) * ease(f, tW, 18), pS + (onBig - pS) * ease(f, tH, 18), ease(f, wf(scene, 2, 'patch'), 8))}
        <Ruler x={XB + 205} by={BY} u={130} n={3} color={C.primary} o={ease(f, tX3, 10)} />
        <Ruler x={XS + 95} by={BY} u={130} n={1} color={C.violet} o={ease(f, tX3, 10)} />
        {f >= tP && (
          <g opacity={ease(f, tP, 10)}>
            <rect x={SX} y={BY - 100} width={100} height={100} fill={COAT.fill} stroke={PAINT} strokeWidth={7} />
          </g>
        )}
        {f >= L2 && (
          <g opacity={ease(f, wf(scene, 2, 'patch'), 8)} stroke={PAINT} strokeWidth={7}>
            <rect x={PX} y={BY - ph} width={pw} height={ph} fill={COAT.fill} />
            <g opacity={ease(f, tTh2, 8)}>
              {[1, 2].map((k) => <line key={k} x1={PX + k * 100} y1={BY} x2={PX + k * 100} y2={BY - 300} />)}
              {[1, 2].map((k) => <line key={`h${k}`} x1={PX} y1={BY - k * 100} x2={PX + 300} y2={BY - k * 100} />)}
            </g>
          </g>
        )}
      </Svg>
      <Label x={XS} y={BY - hS - 72} color="#c47b00" size={56}>6 L</Label>
      <Label x={XB} y={BY - hB - 72} color="#c47b00" size={56}>54 L</Label>
      <Label x={435} y={772} end={tSo + 4} size={48} color="#6b7282">not to scale</Label>
      <Label x={435} y={772} start={tSo + 14} size={48} color="#6b7282">true scale</Label>
      <Eq x={1380} y={160} center size={88} end={L3 + 8} parts={[['54', wf(scene, 0, 'fifty-four')], ['÷ 6', wf(scene, 0, 'by')], ['= 9', wf(scene, 0, 'nine'), C.ink]]} />
      <Eq x={1380} y={160} center size={88} parts={[[digit(f >= tTh), L3 + 1], [<>× {digit(f >= tTh2)}</>, L3 + 1], ['= 9', wf(scene, 3, 'nine')]]} />
      <Chip x={1380} y={290} start={wf(scene, 0, 'nine times')} color="#c47b00">9 × the paint</Chip>
      <Label x={1380} y={480} start={wf(scene, 1, 'how much')} end={tP + 4} size={60}>How many times as tall?</Label>
      <Label x={SX + 50} y={772} start={tP} size={48} color={C.violet}>small</Label>
      <Label x={PX + pw / 2} y={772} start={wf(scene, 2, 'patch')} size={48} color={C.primary}>big</Label>
      <Label x={PX + pw / 2} y={BY - ph - 70} start={tW} end={tTh + 6} size={56}>?</Label>
      <Label x={PX + pw + 34} y={BY - ph / 2 - 34} start={tH} end={tTh2 + 6} size={56}>?</Label>
      <Label x={PX + 150} y={BY - 374} start={tTh} size={56}>3</Label>
      <Label x={PX + 334} y={BY - 184} start={tTh2} size={56}>3</Label>
      <Chip x={435} y={200} start={tX3} color={C.primary}>every length × 3</Chip>
    </>
  );
};

const Weight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = wf(scene, 0, 'block'), L1 = at(scene, 1);
  const [a, b, c] = [wf(scene, 1, 'three times as wide'), seg(scene, 1, 2), seg(scene, 1, 3)];
  const dim = { w: 1 + 2 * ease(f, a, 24), d: 1 + 2 * ease(f, b, 24), h: 1 + 2 * ease(f, c, 24) };
  const X = 1180, Y = 750, U = 90;
  return (
    <>
      <Svg>
        <Lion cx={XS} by={BY} h={130} hue={SMALL} cut={ease(f, wf(scene, 0, 'picture'), 12)} />
        <Lion cx={XB} by={BY} h={390} hue={BIG} cut={ease(f, wf(scene, 1, 'big one'), 12)} />
        {f >= tB && (
          <g opacity={ease(f, tB, 10)}>
            <Box x={XS + 3} y={BY - 18} u={18} sw={2} />
            <Box x={X} y={Y} u={U} {...dim} />
          </g>
        )}
        {f >= L1 && <g opacity={ease(f, wf(scene, 1, 'big one'), 10)}><Box x={XB + 9} y={BY - 54} u={18} {...dim} sw={2} /></g>}
      </Svg>
      <Label x={435} y={772} size={48} color="#6b7282">true scale</Label>
      <Label x={X + 60} y={Y + 14} start={tB} end={a} size={52}>1 block</Label>
      <Label x={X + 135} y={Y + 10} start={a} size={56} color={C.primary}>× 3 wide</Label>
      <Label x={X + 360} y={Y - 70} start={b} size={56} color={C.primary} center={false}>× 3 deep</Label>
      <Label x={X - 140} y={Y - 170} start={c} size={56} color={C.primary}>× 3 tall</Label>
      <Eq x={1380} y={150} center size={88} parts={[['3', wf(scene, 2, 'three')], ['× 3', wf(scene, 2, 'three', 1)], ['× 3', wf(scene, 2, 'three', 2)], ['= 27', wf(scene, 2, 'twenty-seven')]]} />
      <Chip x={1380} y={270} start={wf(scene, 2, 'twenty-seven', 1)} color="#5d6780">27 × the material</Chip>
    </>
  );
};

const AnswerPill: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 60, padding: '20px 64px', fontSize: 130, lineHeight: 1.2, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>;
};
const lastWord = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <>
      <Svg>
        <Lion cx={XS} by={BY} h={130} hue={SMALL} />
        <Lion cx={XB} by={BY} h={390} hue={BIG} />
      </Svg>
      <Label x={XS} y={BY - 205} start={wf(scene, 0, 'twenty')} size={56}>20 kg</Label>
      <Label x={XB} y={BY - 465} end={L1 + 2} size={56} color={RED}>? kg</Label>
      <Label x={XB} y={BY - 465} start={L1 + 2} size={56} color={OK}>540 kg</Label>
      <Label x={435} y={772} size={48} color="#6b7282">true scale</Label>
      <Eq x={1360} y={300} center size={92} parts={[['20 kg', wf(scene, 0, 'twenty', 1)], ['× 27', wf(scene, 0, 'twenty-seven')], [<>= <span style={{ color: f >= L1 ? 'transparent' : RED }}>?</span></>, wf(scene, 0, 'makes')]]} />
      <Confetti x={1360} y={550} start={L1} seed={4} />
      <AnswerPill x={1360} y={550} start={L1}>540 kg</AnswerPill>
      <ChoiceRow x={960} y={140} center greenAt={wf(scene, 1, 'choice c')} />
      <Chime start={lastWord(scene, 1)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(6).map((i) => at(scene, i));
  const t9 = wf(scene, 0, 'line up');
  const tF = wf(scene, 2, 'the big statue'), tT = wf(scene, 2, 'three times');
  const tPa = wf(scene, 3, 'patch'), tB3 = wf(scene, 3, 'three');
  const same = ease(f, wf(scene, 1, 'just as'), 20);
  // side view: how deep the stone goes behind one patch of paint (1 block / 3 blocks of 110 px)
  const D = 110, SY = 652;
  const slab = (x: number, n: number, hue: Hue, grow: number) => (
    <g>
      <rect x={x} y={SY} width={D * grow} height={D} fill={STONE} stroke="#5d6780" strokeWidth={5} />
      <g opacity={ease(f, tB3, 8)}>{range(n).slice(1).map((k) => <line key={k} x1={x + k * D} y1={SY} x2={x + k * D} y2={SY + D} stroke="#5d6780" strokeWidth={5} />)}</g>
      <rect x={x - 22} y={SY - 2} width={20} height={D + 4} fill={PAINT} opacity={ease(f, tPa, 8)} />
      <line x1={x} y1={SY - 26} x2={x + D * grow} y2={SY - 26} stroke={hue.line} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
  return (
    <>
      <Win to={tF}>
        <Svg>
          {range(9).map((k) => {
            const s = t9 + k * 4;
            return f >= s && <Lion key={k} cx={110 + k * 148} by={BY} h={130} hue={SMALL} o={ease(f, s, 6)} paint={ease(f, wf(scene, 0, 'nine times'), 24)} />;
          })}
          {f >= L[1] && <Lion cx={1640} by={BY} h={390} hue={BIG} o={ease(f, L[1], 8)} paint={same} />}
        </Svg>
        <Label x={702} y={BY - 215} start={wf(scene, 0, 'nine small')} size={56} color={C.violet}>9 small statues</Label>
        <Label x={1640} y={BY - 465} start={wf(scene, 1, 'just as')} size={56} color="#c47b00">54 L</Label>
        <Eq x={330} y={160} size={76} end={L[2] + 4} parts={[['paint:', wf(scene, 0, 'they'), '#c47b00'], ['9 × 6 L', wf(scene, 0, 'nine times')], ['= 54 L', wf(scene, 0, 'fifty-four')]]} />
        <Eq x={330} y={280} size={76} end={L[2] + 4} parts={[['weight:', wf(scene, 1, 'weigh')], ['9 × 20 kg', wf(scene, 1, 'nine times')], ['= 180 kg', wf(scene, 1, 'one')]]} />
      </Win>
      <Label x={800} y={160} start={L[2] + 4} end={L[4]} size={92}>180 kg?</Label>
      <Chip x={1160} y={172} start={wf(scene, 2, 'not yet')} end={L[4]} color={RED} size={60}>not yet</Chip>
      <Win from={tF}>
        <Svg>
          <Lion cx={190} by={BY} h={130} hue={SMALL} />
          <Lion cx={860} by={BY} h={390} hue={BIG} />
          {slab(350, 1, SMALL, 1)}
          {slab(1120, 3, BIG, 1 + 2 * ease(f, tT, 24))}
        </Svg>
        <Label x={405} y={SY - 104} size={52} color={C.violet}>thickness</Label>
        <Label x={1285} y={SY - 104} start={tT} size={52} color={C.primary}>3 × as thick</Label>
        <Label x={405} y={772} start={tB3 - 14} size={48}>1 block</Label>
        <Label x={1285} y={772} start={tB3} size={48}>3 blocks</Label>
        <Label x={1095} y={772} start={tPa} size={48} color="#c47b00">paint</Label>
      </Win>
      <Eq x={960} y={150} center size={88} parts={[['3', wf(scene, 4, 'three')], ['× 180 kg', wf(scene, 4, 'one')], ['= 540 kg', wf(scene, 4, 'five'), OK]]} />
      <Chip x={1440} y={290} start={wf(scene, 4, 'answers')} color={OK}>same as Solution 1 ✓</Chip>
      <Chip x={1440} y={400} start={wf(scene, 5, 'like to skip')} color={C.violet}>no 20 × 27 needed</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(4).map((i) => at(scene, i));
  const order = [0, 1, 4, 3];
  const end = (i: number) => (i < 3 ? L[i + 1] : INF);
  const yes = (t: string) => <>{t} <span style={{ color: OK }}>✓</span></>;
  const no = (t: string) => <span style={{ color: RED }}>{t} ✗</span>;
  const tri = wf(scene, 2, 'triples'), four = wf(scene, 2, 'four'), solid = wf(scene, 2, 'a solid');
  return (
    <>
      <ChoiceRow x={960} y={135} center hot={order.map((c, i) => [c, L[i], end(i)])} />
      <div style={{ position: 'absolute', left: 80, top: 245, width: 1760, height: 582, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30 }} />
      <Win to={end(0)}>
        <Eq x={150} y={290} size={84} parts={[['20', wf(scene, 0, 'twenty')], ['× 3', wf(scene, 0, 'three')], ['= 60', wf(scene, 0, 'three') + 6]]} />
        <Label x={150} y={470} center={false} start={wf(scene, 0, "that's how")} size={64}>{yes('length × 3')}</Label>
        <Label x={150} y={590} center={false} start={wf(scene, 0, "that's how")} size={64}>{no('weight × 3')}</Label>
        <Svg>
          <Lion cx={1060} by={795} h={130} hue={SMALL} /><Lion cx={1450} by={795} h={390} hue={BIG} />
          <Ruler x={1155} by={795} u={130} n={1} color={C.violet} o={ease(f, wf(scene, 0, 'length'), 10)} /><Ruler x={1660} by={795} u={130} n={3} color={C.primary} o={ease(f, wf(scene, 0, 'length'), 10)} />
        </Svg>
      </Win>
      <Win from={L[1]} to={end(1)}>
        <Eq x={150} y={290} size={84} parts={[['20', wf(scene, 1, 'twenty')], ['× 9', wf(scene, 1, 'nine')], ['= 180', wf(scene, 1, 'nine') + 6]]} />
        <Label x={150} y={440} center={false} start={wf(scene, 1, 'paint')} size={64}>{yes('paint × 9')}</Label>
        <Label x={760} y={440} center={false} start={wf(scene, 1, "it's")} size={64}>{no('weight × 9')}</Label>
        <Svg>{range(9).map((k) => <Lion key={k} cx={200 + k * 188} by={782} h={150} hue={SMALL} />)}</Svg>
        <Label x={952} y={550} start={wf(scene, 1, "it's")} size={56} color={C.violet}>just 9 small statues</Label>
      </Win>
      <Win from={L[2]} to={end(2)}>
        <Eq x={150} y={400} size={76} parts={[['20 kg', L[2] + 8], ...range(4).map((k): Part => [
          <span key={k} style={{ position: 'relative', display: 'inline-block', background: k === 3 ? '#fde3e3' : '#eef0f6', borderRadius: 20, padding: '4px 26px' }}>
            × 3
            {k === 3 && <span style={{ position: 'absolute', left: 6, right: 6, top: '46%', height: 10, borderRadius: 5, background: RED, transform: `rotate(-22deg) scaleX(${ease(f, solid, 12)})` }} />}
            <span style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 54, color: k === 3 ? RED : C.primary }}>{['wide', 'deep', 'tall', '???'][k]}</span>
          </span>, k === 3 ? four : tri + 4 + k * 6])]} />
        <Label x={150} y={660} center={false} start={solid} size={60}>A solid has only 3 directions.</Label>
        <Svg><Box x={1370} y={780} u={80} w={3} d={3} h={3} /></Svg>
      </Win>
      <Win from={L[3]}>
        <Eq x={150} y={290} size={84} parts={[['20', wf(scene, 3, 'twenty')], ['× 54', wf(scene, 3, 'fifty-four')], ['= 1,080', wf(scene, 3, 'fifty-four') + 8]]} />
        <Label x={150} y={470} center={false} start={wf(scene, 3, 'liters')} size={64}>{yes('54 liters of paint')}</Label>
        <Label x={150} y={590} center={false} start={wf(scene, 3, 'not')} size={64}>{no('54 times as big')}</Label>
        <Svg>
          <Lion cx={1330} by={795} h={390} hue={BIG} />
          <ellipse cx={1640} cy={500} rx={130} ry={70} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - ease(f, wf(scene, 3, 'liters'), 16)} opacity={ease(f, wf(scene, 3, 'liters'), 2)} />
        </Svg>
        <Label x={1640} y={460} size={68} color="#c47b00">54 L</Label>
      </Win>
    </>
  );
};

/** The two dolphins; before the answer they are drawn 2 : 3, not to scale. */
const Pod: React.FC<{ x1: number; x2: number; cy: number; l1: number; l2: number; t?: number[]; note?: [number, number]; ly?: number; ans?: number }> = ({ x1, x2, cy, l1, l2, t = [-20, -20, -20, -20], note, ly = 100, ans = INF }) => (
  <>
    <Svg>
      <Dolphin cx={x1} cy={cy} len={l1} hue={SMALL} />
      <Dolphin cx={x2} cy={cy} len={l2} hue={BIG} />
    </Svg>
    <Label x={x1} y={cy + ly} start={t[0]} size={56} color="#c47b00">3 L</Label>
    <Label x={x1} y={cy + ly + 70} start={t[1]} size={56}>7 kg</Label>
    <Label x={x2} y={cy + ly} start={t[2]} size={56} color="#c47b00">48 L</Label>
    <Label x={x2} y={cy + ly + 70} start={t[3]} end={ans} size={56} color={RED}>? kg</Label>
    <Label x={x2} y={cy + ly + 70} start={ans} size={56} color={OK}>448 kg</Label>
    {note && <Label x={note[0]} y={note[1]} size={48} color="#6b7282">not to scale</Label>}
  </>
);
const VCard: React.FC<{ w: number; t?: number[] }> = ({ w, t = [-20, -20, -20] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 140, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.36 }}>
      {['Two metal dolphins: same shape, same material.', 'Small: 3 liters of paint, 7 kg.', 'Big: 48 liters of paint. How many kg?'].map((s, i) => <div key={i} style={fadeUp(f, t[i], 8)}>{s}</div>)}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} t={[-20, at(scene, 1), at(scene, 2)]} />
    <Pod x1={520} x2={1320} cy={560} l1={260} l2={390} note={[920, 700]} t={[wf(scene, 1, 'three'), wf(scene, 1, 'seven'), wf(scene, 2, 'forty-eight'), wf(scene, 2, 'how many')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1260} />
    <Pod x1={260} x2={960} cy={560} l1={260} l2={390} note={[600, 700]} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4);
  const tSo = wf(scene, 1, 'so every');
  const m = ease(f, tSo, 26);
  const four = (i: number, n: number) => wf(scene, i, 'four', n);
  return (
    <>
      <Pod x1={170} x2={650} cy={480} l1={260 - 130 * m} l2={390 + 130 * m} ly={140} ans={L4} />
      <Label x={420} y={772} end={tSo + 4} size={48} color="#6b7282">not to scale</Label>
      <Label x={420} y={772} start={tSo + 14} size={48} color="#6b7282">true scale</Label>
      <Chip x={650} y={230} start={four(1, 2)} color={C.primary}>every length × 4</Chip>
      <Eq x={1040} y={150} size={76} parts={[['48 ÷ 3', wf(scene, 0, 'forty-eight')], ['= 16', wf(scene, 0, 'sixteen')], ['(paint)', wf(scene, 0, 'paint'), '#c47b00']]} />
      <Eq x={1040} y={270} size={76} parts={[['4 × 4', four(1, 0)], ['= 16', wf(scene, 1, 'sixteen')]]} />
      <Eq x={1040} y={390} size={76} parts={[['4', four(2, 0)], ['× 4', four(2, 1)], ['× 4', four(2, 2)], ['= 64', wf(scene, 2, 'sixty-four')], ['(weight)', wf(scene, 2, 'sixty-four') + 10, '#5d6780']]} />
      <Eq x={1040} y={510} size={76} parts={[['64', wf(scene, 3, 'sixty-four')], ['× 7 kg', wf(scene, 3, 'seven')], [<>= <span style={{ color: f >= L4 ? 'transparent' : RED }}>?</span></>, wf(scene, 3, 'makes')]]} />
      <Confetti x={1400} y={725} start={L4} seed={9} />
      <AnswerPill x={1400} y={725} start={L4}>448 kg</AnswerPill>
      <Chime start={lastWord(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tP = wf(scene, 0, 'paint'), tL = wf(scene, 0, 'length'), tW = wf(scene, 0, 'weight');
  const arrow = (x: number, s: number) => f >= s && <path d={`M${x} 390 H${x + 130} m-30 -28 l30 28 l-30 28`} fill="none" stroke="#8d9ab3" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, s, 10)} />;
  return (
    <>
      <Svg>
        <Can x={360} y={460} s={0.9} />
        {arrow(560, wf(scene, 0, 'back'))}
        {f >= tL && <g opacity={ease(f, tL, 10)}><rect x={770} y={350} width={380} height={90} rx={10} fill="#d9d1ff" stroke={C.violet} strokeWidth={7} />{range(9).map((k) => <line key={k} x1={808 + k * 38} y1={350} x2={808 + k * 38} y2={k % 2 ? 390 : 374} stroke={C.violet} strokeWidth={6} />)}</g>}
        {arrow(1230, wf(scene, 0, 'on'))}
        {f >= tW - 4 && <g opacity={ease(f, tW - 4, 8)}><rect x={1420} y={310} width={270} height={28} rx={10} fill="#8d9ab3" /><path d="M1450 338 H1660 L1690 460 H1420 Z" fill="#dfe3ec" stroke="#8d9ab3" strokeWidth={8} strokeLinejoin="round" /><rect x={1490} y={358} width={130} height={76} rx={12} fill="#fff" stroke="#8d9ab3" strokeWidth={6} /></g>}
      </Svg>
      <Label x={1555} y={366} start={tW - 4} size={50}>kg</Label>
      <Label x={360} y={490} start={tP} size={68} color="#c47b00">paint</Label>
      <Label x={960} y={490} start={tL} size={68} color={C.violet}>length</Label>
      <Label x={1555} y={490} start={tW - 4} size={68}>weight</Label>
      <Eq x={360} y={640} center size={76} parts={[['3', wf(scene, 1, 'number')], ['× 3', wf(scene, 1, 'twice'), C.ink]]} />
      <Eq x={960} y={640} center size={76} parts={[['3', wf(scene, 1, 'length'), C.violet]]} />
      <Eq x={1555} y={640} center size={76} parts={[['3', wf(scene, 1, 'weight')], ['× 3', wf(scene, 1, 'weight') + 5], ['× 3', wf(scene, 1, 'weight') + 10]]} />
      <SignOff start={at(scene, 2) + 10} text="Next time you pass a big statue, guess its weight!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-length': Length, 'sol1-weight': Weight, 'sol1-total': Total,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

const Tag: React.FC<{ a: string; b: string; red?: boolean }> = ({ a, b, red }) => (
  <div style={{ textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: 1.15, whiteSpace: 'nowrap' }}><div style={{ color: '#c47b00' }}>{a}</div><div style={{ color: red ? RED : C.ink }}>{b}</div></div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Guess', 'the', <span key="k" style={{ color: RED }}>kilos?</span>]}>
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 30 }}>
      <div><svg width={230} height={270} viewBox="-115 -265 230 270"><Lion cx={-6} by={0} h={256} hue={SMALL} /></svg><Tag a="6 L" b="20 kg" /></div>
      <div><svg width={350} height={395} viewBox="-175 -390 350 395"><Lion cx={-8} by={0} h={384} hue={BIG} /></svg><Tag a="54 L" b="? kg" red /></div>
    </div>
  </ThumbFrame>
);
