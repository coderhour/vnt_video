import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-divisor-product-n5';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const GREEN = '#08a06f'; // pair arcs and their labels (a shade darker than brand green, for text)
const AMB = C.amber;
const P2 = C.blue;
const P3 = C.violet;
const cl = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const struck = (s: string) => cl(C.red, `\\;\\cancel{${s}}`);
const two = (s: string) => cl(P2, s);
const three = (s: string) => cl(P3, s);

// ---------- cues ----------
const wordsOf = (s: Scene, i: number) => (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];

/** Scene-relative frame of the nth time a phrase is spoken in line i. Hyphenated words are ONE word ("six" never matches "thirty-six"). */
const cue = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = wordsOf(s, i);
  const toks = phrase.split(' ');
  const hits = ws.map((_, k) => k).filter((k) => toks.every((t, j) => ws[k + j]?.[0] === t));
  if (hits[nth] === undefined) throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[hits[nth]][1];
};
const lineEnd = (s: Scene, i: number) => {
  const ws = wordsOf(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const Chime: React.FC<{ from: number }> = ({ from }) => (
  <Sequence from={from} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- small building blocks ----------
const Card: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `6px solid ${color ?? 'transparent'}`, ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const pill = (color: string, size = 48): React.CSSProperties => ({ background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap' });

type Part = [React.ReactNode, number];
/** Parts on one line, each fading in at its own frame. Strings are KaTeX. In normal flow; <Line> places it. */
const Parts: React.FC<{ parts: Part[]; size?: number; gap?: number; center?: boolean }> = ({ parts, size = 64, gap = 18, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : undefined, gap, whiteSpace: 'nowrap', fontSize: Math.max(48, size * 0.8), fontWeight: 900, color: INK }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={fadeUp(f, s, 10)}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};
const Line: React.FC<{ x: number; y: number; parts: Part[]; size?: number; gap?: number; o?: number }> = ({ x, y, o = 1, ...rest }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <Parts {...rest} />
  </div>
);

const CHOICES = [32, 36, 48, 80, 512];
/** The five choice chips in one row. `lit(i)` = frame chip i lights up. */
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; color?: string; dim?: number }> = ({ x, y, lit, color = C.primary, dim = 0.45 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((c, i) => {
        const on = lit ? ease(f, lit(i), 8) : 1;
        return (
          <div key={i} style={{ boxSizing: 'border-box', background: C.card, borderRadius: 20, padding: '4px 18px', display: 'flex', alignItems: 'center', gap: 14, border: `6px solid ${lit && on > 0.5 ? color : 'transparent'}`, opacity: dim + (1 - dim) * on, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 54, fontWeight: 900 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

const NEVER = 1e9;
/** The bank question; highlight sweeps `m` = start frames of [n > 1, product…, n^5, smallest]. */
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m?: number[] }> = ({ x, y, w, size = 52, m = [NEVER, NEVER, NEVER, NEVER] }) => (
  <Card x={x} y={y} w={w} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '14px 26px' }}>
    The <Mark on={m[1]}>product of all the positive divisors</Mark> of a number <Mark on={m[0]}>n &gt; 1</Mark> is{' '}
    <Mark on={m[2]}>
      <Tex tex="n^5" size={size * 1.1} />
    </Mark>
    . What is the <Mark on={m[3]}>smallest</Mark> possible value of n?
  </Card>
);

/** "? × ? × … × ? = n^k": the dots keep the number of divisors open. */
const Blanks: React.FC<{ d?: number; power: number; a?: number; b?: number; c?: number; stack?: boolean }> = ({ d = 120, power, a = -20, b = -20, c = -20, stack }) => {
  const f = useCurrentFrame();
  const ring = (
    <span style={{ ...fadeUp(f, a), width: d, height: d, boxSizing: 'border-box', borderRadius: d, border: `6px solid ${P3}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.55, fontWeight: 900 }}>?</span>
  );
  const times = <span style={{ opacity: ease(f, b, 10), fontSize: d * 0.5, fontWeight: 900 }}>×</span>;
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: d * 0.2 };
  return (
    <div style={{ ...row, flexDirection: stack ? 'column' : 'row', color: INK }}>
      <div style={row}>
        {ring}{times}{ring}{times}
        <span style={{ opacity: ease(f, a, 10), fontSize: d * 0.6, fontWeight: 900 }}>…</span>
        {times}{ring}
      </div>
      <div style={{ ...row, opacity: ease(f, c, 10) }}>
        <Tex tex={`= ${cl(GREEN, `n^${power}`)}`} size={d} />
      </div>
    </div>
  );
};

// ---------- divisor chips and pairing arcs (SVG, inside <Stage>) ----------
const DChip: React.FC<{ cx: number; cy: number; d?: number; w?: number; label: string | number; start: number; font?: number; stroke?: string; fill?: string }> = ({ cx, cy, d = 92, w = d, label, start, font = 48, stroke = '#b9c0d0', fill = '#fff' }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <g opacity={p} transform={`translate(0 ${(1 - p) * 14})`}>
      <rect x={cx - w / 2} y={cy - d / 2} width={w} height={d} rx={d / 2} fill={fill} stroke={stroke} strokeWidth={5} />
      <text x={cx} y={cy + font * 0.35} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={font} fill={INK}>{label}</text>
    </g>
  );
};

/** Arc over a row of chips, from x1 to x2, peaking `ph` px above `top` (below it when negative). Draws itself from `start`. */
const Arc: React.FC<{ x1: number; x2: number; top: number; ph: number; start: number; label?: string; color?: string; w?: number }> = ({ x1, x2, top, ph, start, label, color = C.primary, w = 6 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const H = (ph * 4) / 3;
  return (
    <g>
      {p > 0 && <path d={`M ${x1} ${top} C ${x1} ${top - H}, ${x2} ${top - H}, ${x2} ${top}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />}
      {label && (
        <text x={(x1 + x2) / 2} y={top - ph - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={GREEN} opacity={ease(f, start + 10, 10)}>{label}</text>
      )}
    </g>
  );
};

/** The count of a row, with a tick or a cross. */
const CountBadge: React.FC<{ cx: number; cy: number; value: number; ok: boolean; start: number }> = ({ cx, cy, value, ok, start }) => {
  const f = useCurrentFrame();
  const col = ok ? C.green : C.red;
  return (
    <g opacity={ease(f, start, 12)}>
      <circle cx={cx} cy={cy} r={46} fill={col} />
      <text x={cx} y={cy + 17} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff">{value}</text>
      <path d={ok ? `M${cx + 66} ${cy + 2} l16 18 l32 -38` : `M${cx + 66} ${cy - 18} l38 38 M${cx + 104} ${cy - 18} l-38 38`} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ---------- intro, question ----------
const BLANKS_AT: React.CSSProperties = { position: 'absolute', left: 0, width: 1920, top: 590, display: 'flex', justifyContent: 'center' };

const Intro: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={130} y={130} w={1660} />
    <ChoiceRow x={130} y={360} />
    <div style={BLANKS_AT}>
      <Blanks d={150} power={5} a={cue(scene, 0, 'divisors')} b={cue(scene, 0, 'multiply')} c={cue(scene, 0, 'fifth')} />
    </div>
  </AbsoluteFill>
);

const Question: SceneComponent = ({ scene }) => {
  const said = ['thirty-two', 'thirty-six', 'forty-eight', 'eighty', 'five hundred twelve'];
  return (
    <AbsoluteFill>
      <QCard x={130} y={130} w={1660} m={[cue(scene, 1, 'bigger'), cue(scene, 2, 'multiply'), cue(scene, 2, 'fifth'), cue(scene, 3, 'smallest')]} />
      <ChoiceRow x={130} y={360} dim={1} lit={(i) => cue(scene, 4, said[i])} />
      <div style={BLANKS_AT}>
        <Blanks d={150} power={5} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const names = ['one', 'two', 'five', 'ten'];
  return (
    <AbsoluteFill>
      <QCard x={130} y={120} w={1660} size={48} />
      <ChoiceRow x={130} y={318} />
      <Stage>
        <DChip cx={200} cy={490} d={120} label={10} start={cue(scene, 0, 'ten')} font={62} stroke={P3} />
        {[1, 2, 5, 10].map((v, i) => (
          <DChip key={v} cx={430 + i * 150} cy={490} d={104} label={v} start={cue(scene, 0, names[i], v === 10 ? 1 : 0)} font={52} />
        ))}
      </Stage>
      <Line x={1070} y={458} parts={[[<span style={pill(P3)}>divides with no remainder</span>, cue(scene, 0, 'divides')]]} />
      <Line x={130} y={585} size={66} parts={[['1 \\times 2 \\times 5 \\times 10', cue(scene, 1, 'one')], ['= 100', cue(scene, 1, 'one hundred')], ['= 10^2', cue(scene, 1, 'ten squared')], [<span style={{ marginLeft: 60, color: C.red }}>not</span>, cue(scene, 1, 'not')], [struck('10^5'), cue(scene, 1, 'not') + 6]]} />
      <Card x={130} y={700} w={1660} start={cue(scene, 2, 'why')} color={P3} style={{ padding: '14px 28px' }}>
        <Parts size={60} gap={36} parts={[['n = 1:', cue(scene, 2, 'one')], [<>only divisor 1</>, cue(scene, 2, 'only')], ['1 = 1^5', cue(scene, 2, 'one', 3)], [<span style={pill(P3)}>too easy, so n &gt; 1</span>, cue(scene, 2, 'too')]]} />
      </Card>
    </AbsoluteFill>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={100} y={135} w={1080} />
    <ChoiceRow x={100} y={500} />
    <div style={{ position: 'absolute', left: 110, top: 660 }}>
      <Blanks d={110} power={5} />
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </AbsoluteFill>
);

const VQ = () => (
  <>
    What&apos;s the smallest n &gt; 1 whose divisors multiply to <Tex tex="n^7" size={74} />?
  </>
);
const VCARD: React.CSSProperties = { fontSize: 64, fontWeight: 800, lineHeight: 1.35, padding: '30px 40px' };

const Variant: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={260} y={230} w={1400} start={cue(scene, 0, "what's")} color={P3} style={{ ...VCARD, textAlign: 'center' }}><VQ /></Card>
    <div style={BLANKS_AT}>
      <Blanks d={150} power={7} a={cue(scene, 0, 'divisors')} b={cue(scene, 0, 'multiply')} c={cue(scene, 0, 'seventh')} />
    </div>
  </AbsoluteFill>
);

const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={100} y={210} w={1080} start={-20} style={VCARD}><VQ /></Card>
    <div style={{ position: 'absolute', left: 110, top: 620 }}>
      <Blanks d={110} power={7} />
    </div>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </AbsoluteFill>
);

// ---------- Solution 1: pair up ----------
const Sol1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const X = (i: number) => 305 + i * 262;
  const top = 464;
  const ph = (a: number, b: number) => 50 + 0.17 * (X(b) - X(a));
  const names = ['one', 'two', 'three', 'four', 'six', 'twelve'];
  const l6 = at(scene, 5, 0);
  const l7 = c(6, 'so'); // 12^3 stays up into the next line
  return (
    <AbsoluteFill>
      <div style={{ opacity: 1 - ease(f, at(scene, 1, 0) - 10, 10) }}>
        <Card x={560} y={360} w={800} start={c(0, 'pair')} color={C.primary} style={{ fontSize: 92, fontWeight: 900, textAlign: 'center' }}>Pair them up!</Card>
      </div>
      <Stage>
        {[1, 2, 3, 4, 6, 12].map((v, i) => (
          <DChip key={v} cx={X(i)} cy={520} d={100} label={v} start={c(1, names[i], v === 12 ? 1 : 0)} font={54} />
        ))}
        <Arc x1={X(0)} x2={X(5)} top={top} ph={ph(0, 5)} start={c(2, 'one')} label="1 × 12 = 12" w={8} />
        <Arc x1={X(1)} x2={X(4)} top={top} ph={ph(1, 4)} start={c(3, 'two')} label="2 × 6 = 12" w={8} />
        <Arc x1={X(2)} x2={X(3)} top={top} ph={ph(2, 3)} start={c(3, 'three')} label="3 × 4 = 12" w={8} />
      </Stage>
      <div style={{ opacity: 1 - ease(f, l6 - 10, 10) }}>
        <Card x={180} y={640} w={1560} start={c(4, 'twelve')} style={{ height: 180, padding: '14px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
          <Parts center gap={90} parts={[['12 \\div 2 = 6', c(4, 'divided')], ['12 \\div 3 = 4', c(4, 'any')]]} />
          <Parts center parts={[[<span style={{ color: GREEN, fontSize: 48 }}>divide by a divisor, get its partner</span>, c(4, 'partner')]]} />
        </Card>
      </div>
      <Line x={180} y={630} o={1 - ease(f, l7 - 10, 10)} parts={[[<span style={pill(C.primary, 52)}>6 divisors</span>, c(5, 'six')], [<span style={pill(C.primary, 52)}>3 pairs</span>, c(5, 'three')]]} />
      <Line x={180} y={735} o={1 - ease(f, l7 - 10, 10)} parts={[['1 \\cdot 2 \\cdot 3 \\cdot 4 \\cdot 6 \\cdot 12', c(5, 'product')], ['= 12 \\times 12 \\times 12', c(5, 'three', 1)], ['= 12^3', c(5, 'cubed')]]} />
      <Card x={180} y={588} w={1560} start={l7} color={C.primary} style={{ padding: '10px 24px' }}>
        <Parts center gap={26} size={66} parts={[[<span style={{ marginRight: 50 }}>each pair = n</span>, c(6, 'pair')], ['n^5', c(6, 'fifth')], ['\\Rightarrow', c(6, 'five')], [<>5 pairs</>, c(6, 'five')], ['\\Rightarrow', c(6, 'ten')], [<span style={{ color: GREEN }}>10 divisors</span>, c(6, 'ten')]]} />
      </Card>
      <Stage>
        {[1, 3, 9].map((v, i) => {
          const amber = v === 3 && f >= c(7, 'middle');
          return <DChip key={v} cx={235 + i * 150} cy={782} label={v} start={c(7, 'square') + i * 5} stroke={amber ? AMB : undefined} fill={amber ? '#fdecce' : undefined} />;
        })}
        {[310, 460].map((x) => (
          <text key={x} x={x} y={800} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={INK} opacity={ease(f, c(7, 'product'), 10)}>×</text>
        ))}
      </Stage>
      <Line x={600} y={742} size={62} parts={[['= 27', c(7, 'product')], [<span style={{ marginLeft: 40 }}><Tex tex="9^1 < 27 < 9^2" size={62} /></span>, c(7, 'between')], [<span style={{ ...pill(AMB), marginLeft: 24 }}>never a power of n</span>, c(7, 'powers')]]} />
    </AbsoluteFill>
  );
};

// ---------- sol1-check ----------
const CX = (i: number) => 330 + i * 126;
const ROWS: { label: string; vals: number[]; names: string[]; cy: number }[] = [
  { label: '32:', vals: [1, 2, 4, 8, 16, 32], names: ['one', 'two', 'four', 'eight', 'sixteen', 'thirty-two'], cy: 300 },
  { label: '36:', vals: [1, 2, 3, 4, 6, 9, 12, 18, 36], names: ['one', 'two', 'three', 'four', 'six', 'nine', 'twelve', 'eighteen', 'thirty-six'], cy: 412 },
  { label: 'C:', vals: [1, 2, 3, 4, 6, 8, 12, 16, 24], names: ['one', 'two', 'three', 'four', 'six', 'eight', 'twelve', 'sixteen', 'twenty-four'], cy: 655 },
];

const RowLabel: React.FC<{ cy: number; start: number; children: string }> = ({ cy, start, children }) => {
  const f = useCurrentFrame();
  return <text x={130} y={cy + 21} fontFamily={NUNITO} fontWeight={900} fontSize={62} fill={INK} opacity={ease(f, start, 10)}>{children}</text>;
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const reveal = c(4, 'forty-eight');
  const shown = f >= reveal;
  const badge = c(4, 'choice');
  const p = ease(f, badge, 12);
  const rowStart = [c(0, 'thirty-two'), c(1, 'thirty-six'), c(2, 'next choice')];
  const arcAt = c(3, 'five');
  return (
    <AbsoluteFill>
      <ChoiceRow x={120} y={128} color={P3} lit={(i) => rowStart[i] ?? NEVER} />
      <Card x={1120} y={122} w={750} start={-20} color={C.primary} style={{ padding: '6px 10px' }}>
        <Parts center gap={16} size={56} parts={[['n^5', -20], ['\\Rightarrow', -20], [<>5 pairs</>, -20], ['\\Rightarrow', -20], [<span style={{ color: GREEN }}>10 divisors</span>, -20]]} />
      </Card>
      <Stage>
        {ROWS.map((r, ri) => (
          <g key={r.label}>
            <RowLabel cy={r.cy} start={rowStart[ri]}>{ri === 2 && shown ? '48:' : r.label}</RowLabel>
            {r.vals.map((v, i) => (
              // the choice itself is said first, then again as its own last divisor
              <DChip key={v} cx={CX(i)} cy={r.cy} label={v} start={c(ri, r.names[i], v === 32 || v === 36 ? 1 : 0)} stroke={ri === 2 && shown ? C.green : undefined} />
            ))}
          </g>
        ))}
        <CountBadge cx={CX(5) + 130} cy={300} value={6} ok={false} start={c(0, 'only')} />
        <CountBadge cx={CX(8) + 130} cy={412} value={9} ok={false} start={c(1, 'nine', 1)} />
        <DChip cx={CX(9) + 40} cy={655} w={170} label={shown ? 48 : 'itself'} start={c(2, 'itself')} stroke={shown ? C.green : P3} fill={shown ? '#e2f8ea' : undefined} />
        <CountBadge cx={1700} cy={655} value={10} ok start={c(3, 'ten')} />
        {range(5).map((i) => {
          const a = CX(i);
          const b = i === 0 ? CX(9) + 40 : CX(9 - i);
          return <Arc key={i} x1={a} x2={b} top={602} ph={24 + 0.09 * (b - a)} start={arcAt + i * 6} />;
        })}
      </Stage>
      <Line x={130} y={740} size={64} parts={[[<span style={{ fontSize: 52 }}>product =</span>, reveal], ['48^5', reveal]]} />
      <Card x={600} y={730} w={800} start={c(5, 'smaller')} color={P3} style={{ padding: '10px 24px' }}>
        <Parts center parts={[[<span style={{ fontSize: 48 }}>smaller than 48?</span>, c(5, 'smaller')], [<span style={{ fontSize: 48, color: P3 }}>→ Solution 2</span>, c(5, 'solution')]]} />
      </Card>
      <Confetti x={1650} y={790} start={badge} seed={7} />
      {p > 0 && (
        <div style={{ position: 'absolute', left: 1480, top: 726, width: 340, height: 108, borderRadius: 34, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: `scale(${0.7 + 0.3 * p})`, opacity: p, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>C · 48</div>
      )}
      <Chime from={lineEnd(scene, 4)} />
    </AbsoluteFill>
  );
};

// ---------- Solution 2: recipe ----------
/** How often a prime can appear in a divisor (count on top, the factor it gives below). */
const OptBox: React.FC<{ x: number; w: number; color: string; title: string; opts: [number, number, number][]; start: number; ways: string; waysAt: number }> = ({ x, w, color, title, opts, start, ways, waysAt }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={258} w={w} start={start} color={color} style={{ height: 320, padding: '12px 22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
        {title}
        <span style={{ ...pill(color), opacity: ease(f, waysAt, 10) }}>{ways}</span>
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 24 }}>
        <div style={{ width: 140, fontSize: 48, fontWeight: 800, color: C.muted }}>
          <div style={{ height: 84, lineHeight: '84px' }}>use</div>
          <div style={{ height: 100, lineHeight: '100px' }}>gives</div>
        </div>
        {opts.map(([n, v, s]) => (
          <div key={n} style={{ width: 104, textAlign: 'center', fontWeight: 900, ...fadeUp(f, s, 10) }}>
            <div style={{ height: 84, lineHeight: '74px', boxSizing: 'border-box', border: `5px solid ${color}`, borderRadius: 18, fontSize: 54 }}>{n}</div>
            <div style={{ height: 100, lineHeight: '100px', fontSize: 54, color }}>{v}</div>
          </div>
        ))}
      </div>
    </Card>
  );
};

const Sol2Recipe: SceneComponent = ({ scene }) => {
  const c = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  return (
    <AbsoluteFill>
      <Line x={130} y={140} size={76} parts={[['48 =', c(0, 'forty-eight')], [two('2'), c(0, 'two')], ...[1, 2, 3].map((n): Part => [`\\times\\; ${two('2')}`, c(0, 'two', n)]), [`\\times\\; ${three('3')}`, c(0, 'three')], [`= ${two('2^4')} \\cdot ${three('3')}`, c(0, 'three') + 14]]} />
      <OptBox x={130} w={870} color={P2} title="how many 2s?" start={c(1, 'how')} ways="5 ways" waysAt={c(1, 'five')} opts={[[0, 1, c(1, 'none')], [1, 2, c(1, 'one')], [2, 4, c(1, 'two')], [3, 8, c(1, 'three')], [4, 16, c(1, 'four')]]} />
      <OptBox x={1050} w={740} color={P3} title="how many 3s?" start={c(2, 'how')} ways="2 ways" waysAt={c(2, 'two')} opts={[[0, 1, c(2, 'none')], [1, 3, c(2, 'one')]]} />
      <Line x={130} y={598} size={70} parts={[[`${two('5')} \\times ${three('2')}`, c(2, 'five')], ['= 10', c(2, 'ten')], [<span style={{ ...pill(C.green), marginLeft: 40 }}>✓ matches the list</span>, c(2, 'matches')]]} />
      <Card x={130} y={718} w={1660} start={c(3, 'rule')} color={C.primary} style={{ padding: '12px 24px' }}>
        <Parts center size={62} parts={[[<>each prime:</>, c(3, 'each')], [<span style={{ color: GREEN }}>(times it appears)</span>, c(3, 'how')], [<span style={{ color: GREEN }}>+ 1</span>, c(3, 'plus')], [<>, then multiply</>, c(3, 'multiply')]]} />
      </Card>
    </AbsoluteFill>
  );
};

// ---------- sol2-shapes, variant-answer ----------
const SplitCard: React.FC<{ x: number; w: number; label: string; start: number; win?: boolean; o?: number; children: React.ReactNode }> = ({ x, w, label, start, win, o = 1, children }) => (
  <div style={{ opacity: o }}>
    <Card x={x} y={232} w={w} start={start} color={win ? C.green : undefined} style={{ height: 470, padding: '12px 34px', boxShadow: win ? '0 0 0 10px rgba(33,196,93,0.25)' : '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.2 }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>{children}</div>
    </Card>
  </div>
);

const note = (t: string) => <span style={{ fontSize: 48, color: C.muted, marginLeft: 26 }}>{t}</span>;

const Sol2Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const winAt = c(5, 'forty-eight');
  const dim = 1 - 0.6 * ease(f, winAt, 14);
  const l7 = at(scene, 6, 0);
  return (
    <AbsoluteFill>
      <Line x={130} y={145} parts={[[<span style={{ fontSize: 56 }}>Which numbers multiply to</span>, c(0, 'numbers')], [<span style={{ fontSize: 56, color: GREEN }}>10?</span>, c(0, 'ten')]]} />
      <SplitCard x={130} w={760} label="10" start={c(0, 'ten alone')} o={dim}>
        <Parts parts={[['p^9', c(1, 'nine')], [note('9 + 1 = 10'), c(1, 'nine') + 10]]} />
        <Parts size={70} parts={[[two('2^9'), c(1, 'two')], ['= 512', c(1, 'five')]]} />
        <Parts parts={[[<span style={pill(C.red, 52)}>huge!</span>, c(1, 'huge')]]} />
      </SplitCard>
      <SplitCard x={940} w={850} label="5 × 2" start={c(0, 'five times')} win={f >= winAt}>
        <Parts parts={[['p^4', c(2, 'four')], ['\\cdot\\; q', c(2, 'once')], [note('4 + 1 = 5,  1 + 1 = 2'), c(2, 'once') + 10]]} />
        <Parts size={70} parts={[[two('2^4'), c(3, 'four')], ['= 16', c(3, 'sixteen')], [<span style={{ marginLeft: 40, color: P3, fontSize: 52 }}>next prime: 3</span>, c(3, 'next')]]} />
        <Parts size={76} parts={[[two('16'), c(3, 'sixteen', 1)], [`\\times\\; ${three('3')}`, c(3, 'three', 1)], ['= 48', c(3, 'forty-eight')], [<span style={{ ...pill(C.green, 60), marginLeft: 40 }}>C ✓</span>, c(5, 'choice')]]} />
      </SplitCard>
      <Line x={130} y={730} size={70} o={dim * (1 - ease(f, l7 - 10, 10))} parts={[[<span style={{ fontSize: 52 }}>swap:</span>, c(4, 'swap')], [three('3^4'), c(4, 'fourth')], [`\\cdot\\; ${two('2')}`, c(4, 'two')], ['= 81 \\times 2 = 162', c(4, 'one')], [<span style={{ ...pill(C.red, 52), marginLeft: 30 }}>bigger</span>, c(4, 'bigger')]]} />
      <Card x={360} y={725} w={1200} start={c(6, 'when', 1)} color={P3} style={{ padding: '14px 24px' }}>
        <Parts center parts={[[<span style={{ fontSize: 54 }}>Answer too big to list?</span>, c(6, 'when', 1)], [<span style={{ fontSize: 54, color: P3 }}>Build it!</span>, c(6, 'listing')]]} />
      </Card>
    </AbsoluteFill>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const winAt = c(3, 'one');
  const won = f >= winAt;
  return (
    <AbsoluteFill>
      <Line x={130} y={130} size={78} gap={26} parts={[['n^7', c(0, 'this')], ['\\Rightarrow', c(0, 'seven')], [<>7 pairs</>, c(0, 'seven')], ['\\Rightarrow', c(0, 'fourteen')], [<span style={{ color: GREEN }}>14 divisors</span>, c(0, 'fourteen')]]} />
      <SplitCard x={130} w={760} label="14" start={c(0, 'fourteen alone')} o={1 - 0.6 * ease(f, winAt, 14)}>
        <Parts parts={[['p^{13}', c(1, 'thirteenth')], [note('13 + 1 = 14'), c(1, 'thirteenth')]]} />
        <Parts size={76} parts={[[two('2^{13}'), c(1, 'thirteenth')], ['= 8192', c(1, 'eight')]]} />
        <Parts parts={[[<span style={pill(C.red, 52)}>huge!</span>, c(1, 'huge')]]} />
      </SplitCard>
      <SplitCard x={940} w={850} label="7 × 2" start={c(0, 'seven times')} win={won}>
        <Parts parts={[['p^6', c(2, 'six')], ['\\cdot\\; q', c(2, 'three')], [note('6 + 1 = 7,  1 + 1 = 2'), c(2, 'once')]]} />
        <Parts size={76} parts={[[two('2^6'), c(2, 'six')], [`\\cdot\\; ${three('3')}`, c(2, 'three')]]} />
        <Parts size={76} parts={[[two('64'), c(2, 'sixty-four')], [`\\times\\; ${three('3')}`, c(2, 'three', 1)], [won ? '= 192' : '=\\; ?', c(2, 'which')], [<span style={{ ...pill(C.green, 60), marginLeft: 30 }}>✓</span>, winAt + 10]]} />
      </SplitCard>
      <Card x={560} y={722} w={800} start={c(3, 'smallest')} color={C.green} style={{ padding: '10px 24px', textAlign: 'center', fontSize: 64, fontWeight: 900 }}>
        smallest n = <span style={{ color: GREEN }}>192</span>
      </Card>
      <Chime from={lineEnd(scene, 3)} />
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; n: number; children?: React.ReactNode }> = ({ letter, n, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 64, fontWeight: 900, lineHeight: 1.2 }}>
    <span style={{ background: C.red, color: '#fff', borderRadius: 16, padding: '0 20px' }}>{letter}</span>
    {n}
    {children}
  </div>
);
const COL: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 26, height: 700, padding: '24px 36px' };

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p: string, n = 0) => cue(scene, i, p, n);
  const flip = c(3, 'thirty-six'); // "too big" stays up into the next line
  const XB = (i: number) => 470 + i * 140;
  const XA = (i: number) => 470 + i * 150;
  const works = (s: number) => <span style={{ ...pill(C.green, 52), marginLeft: 'auto', opacity: ease(f, s, 10) }}>✓ works</span>;
  return (
    <AbsoluteFill>
      <div style={{ opacity: 1 - ease(f, flip - 10, 10) }}>
        <Card x={90} y={130} w={860} start={c(0, 'choice')} color={C.red} style={COL}>
          <Head letter="D" n={80}>{works(c(0, 'works'))}</Head>
          <Parts size={68} parts={[['80 =', c(0, 'eighty')], [two('2^4'), c(0, 'fourth')], [`\\cdot\\; ${cl(AMB, '5')}`, c(0, 'five')]]} />
          <Parts parts={[['10 \\text{ divisors} \\to 80^5', c(0, 'ten')]]} />
          <Parts parts={[[<span style={{ fontSize: 52, color: C.red }}>skipped the prime 3</span>, c(1, 'skipped')]]} />
          <Parts size={68} parts={[[`${two('2^4')} \\cdot ${cl(AMB, '5')}`, c(1, 'swap')], [`\\to\\; ${two('2^4')} \\cdot ${three('3')}`, c(1, 'three', 1)], ['= 48', c(1, 'smaller')]]} />
          <Parts parts={[[<span style={pill(C.red, 52)}>✗ not the smallest</span>, c(1, 'smaller')]]} />
        </Card>
        <Card x={970} y={130} w={860} start={c(2, 'choice')} color={C.red} style={COL}>
          <Head letter="E" n={512}>{works(c(2, 'works'))}</Head>
          <Parts parts={[['10 \\text{ divisors} \\to 512^5', c(2, 'works')]]} />
          <Parts parts={[[<span style={{ fontSize: 52, color: C.red }}>used only one prime</span>, c(2, 'used')]]} />
          <Parts size={68} parts={[[`512 = ${two('2^9')}`, c(2, 'one')]]} />
          <Parts parts={[[<span style={pill(C.red, 52)}>✗ too big</span>, c(2, 'too', 1)]]} />
        </Card>
      </div>
      <Card x={90} y={125} w={1740} start={flip} color={C.red} style={{ height: 370, padding: '14px 30px' }}>
        <Head letter="B" n={36} />
      </Card>
      <Card x={90} y={508} w={1740} start={c(5, 'choice')} color={C.red} style={{ height: 328, padding: '14px 30px' }}>
        <Head letter="A" n={32} />
      </Card>
      <Stage>
        {[1, 2, 3, 4, 6, 9, 12, 18, 36].map((v, i) => {
          const mid = v === 6 && f >= c(3, 'middle');
          return <DChip key={v} cx={XB(i)} cy={305} label={v} start={c(3, 'nine') + i * 4} stroke={mid ? AMB : undefined} fill={mid ? '#fdecce' : undefined} />;
        })}
        <Arc x1={XB(4) - 26} x2={XB(4) + 26} top={356} ph={-34} start={c(3, 'its own')} color={AMB} w={7} />
        <text x={XB(4)} y={450} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill="#b87400" opacity={ease(f, c(3, 'partner'), 10)}>6 × 6 = 36</text>
        {range(4).map((i) => (
          <Arc key={i} x1={XB(i)} x2={XB(8 - i)} top={253} ph={26 + 0.066 * (XB(8 - i) - XB(i))} start={c(4, 'four') + i * 6} />
        ))}
        {[1, 2, 4, 8, 16, 32].map((v, i) => (
          <DChip key={v} cx={XA(i)} cy={762} label={v} start={c(6, 'six') + i * 4} />
        ))}
        {range(3).map((i) => (
          <Arc key={i} x1={XA(i)} x2={XA(5 - i)} top={710} ph={24 + 0.055 * (XA(5 - i) - XA(i))} start={c(6, 'three') + i * 6} />
        ))}
      </Stage>
      <Line x={126} y={275} parts={[[<span style={{ fontSize: 50 }}>9 divisors</span>, c(3, 'nine')]]} />
      <Line x={126} y={400} parts={[[<span style={{ fontSize: 50, color: GREEN }}>4 pairs, and a 6 left</span>, c(4, 'four')]]} />
      <Line x={1225} y={392} size={66} parts={[['36^4', c(4, 'fourth')], ['\\times\\, 6', c(4, 'six')], [<span style={{ color: C.red, marginLeft: 16 }}>not</span>, c(4, 'not')], [struck('36^5'), c(4, 'thirty-six', 1)]]} />
      <Line x={470} y={530} size={64} gap={22} parts={[[<span style={{ color: C.red }}>mixed up</span>, c(5, 'mixed')], ['n^5', c(5, 'n')], [<>with</>, c(5, 'with')], [`${two('2^5')} = 32`, c(5, 'two')]]} />
      <Line x={126} y={730} parts={[[<span style={{ fontSize: 50, color: GREEN }}>3 pairs</span>, c(6, 'three')]]} />
      <Line x={1330} y={720} size={66} parts={[[<span style={{ fontSize: 52 }}>product =</span>, c(6, 'product')], ['32^3', c(6, 'thirty-two')]]} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const MiniPairs: React.FC = () => (
  <svg width={250} height={170} viewBox="0 0 250 170">
    {range(6).map((i) => <circle key={i} cx={22 + i * 41} cy={135} r={16} fill="#fff" stroke="#b9c0d0" strokeWidth={4} />)}
    {[[0, 5, 95], [1, 4, 66], [2, 3, 37]].map(([a, b, h]) => (
      <path key={a} d={`M ${22 + a * 41} 115 C ${22 + a * 41} ${115 - h * 1.33}, ${22 + b * 41} ${115 - h * 1.33}, ${22 + b * 41} 115`} fill="none" stroke={C.primary} strokeWidth={6} strokeLinecap="round" />
    ))}
  </svg>
);

const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; parts: Part[] }> = ({ y, start, icon, parts }) => (
  <Card x={230} y={y} w={1460} start={start} style={{ height: 200, display: 'flex', alignItems: 'center', gap: 40, padding: '0 44px' }}>
    <div style={{ width: 250, display: 'flex', justifyContent: 'center' }}>{icon}</div>
    <Parts size={72} gap={22} parts={parts} />
  </Card>
);

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, p: string) => cue(scene, i, p);
  return (
    <AbsoluteFill>
      <RecapRow y={150} start={c(0, 'big')} icon={<MiniPairs />} parts={[[<>Divisors pair up:</>, c(0, 'divisors')], [<span style={{ color: GREEN }}>each pair = n</span>, c(0, 'each')]]} />
      <RecapRow y={385} start={at(scene, 1, 0)} icon={<Tex tex="n^5" size={92} />} parts={[['\\Rightarrow', c(1, 'five')], [<>5 pairs</>, c(1, 'five')], ['\\Rightarrow', c(1, 'ten')], [<span style={{ color: GREEN }}>10 divisors</span>, c(1, 'ten')]]} />
      <RecapRow y={620} start={c(1, 'then')} icon={<span style={{ fontSize: 88, fontWeight: 900 }}>10</span>} parts={[[<>10 or 5 × 2:</>, c(1, 'split')], [<span style={{ color: GREEN }}>keep the smallest</span>, c(1, 'keep')]]} />
      <SignOff start={at(scene, 2, 0.3)} text="Pair them all up!" />
    </AbsoluteFill>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Sol1Pairs,
  'sol1-check': Sol1Check,
  'sol2-recipe': Sol2Recipe,
  'sol2-shapes': Sol2Shapes,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: blanks only (no count of divisors, no pairs, no answer) ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<>Hits <Tex tex={cl(GREEN, 'n^5')} size={112} />.</>, 'Who?']}>
    <Blanks d={118} power={5} stack />
  </ThumbFrame>
);
