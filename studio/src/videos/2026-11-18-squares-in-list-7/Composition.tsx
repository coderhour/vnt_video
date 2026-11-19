import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-squares-in-list-7';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // in the list / remainder 4
const VIO = C.violet; // the 7s
const BLU = C.blue; // chain from 2
const AMB = C.amber; // chain from 5
const RED = C.red; // traps
const SUC = C.green; // the correct answer
const GREY = '#9aa3ad';
const GREYBG = '#eef0f4';
const GREYBD = '#c3c9d4';

// KaTeX colour helpers
const tv = (s: string) => `\\textcolor{#7b61ff}{${s}}`;
const tg = (s: string) => `\\textcolor{#0cc281}{${s}}`;
const tb = (s: string) => `\\textcolor{#3c83f6}{${s}}`;
const ta = (s: string) => `\\textcolor{#f59f0a}{${s}}`;
const tr = (s: string) => `\\textcolor{#ef4343}{${s}}`;
const tx = (s: string) => `\\textcolor{#9aa3ad}{${s}}`;

/** Frame (in the scene) where `word` is spoken, estimated from its place in the line's text. */
const W = (scene: Scene, i: number, word: string, off = 0) => {
  const t = scene.lines[i].text;
  const k = t.indexOf(word);
  if (k < 0) throw new Error(`W: "${word}" not in line ${i} of ${scene.id}`);
  return at(scene, i, Math.min(0.97, Math.max(0, k / t.length + off)));
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const pls = (f: number, s: number, d = 20) => Math.sin(Math.PI * clamp01((f - s) / d));

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Everything inside fades in at `a` and out at `b`. */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** A row of maths at (x, y); `start` / `end` fade it in and out. */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round answer badge. The chime is placed separately, at the end of the line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 240 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: SUC, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.54, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p < 0.003) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

type Tone = 'idle' | 'lit' | 'ok' | 'grey' | 'blue' | 'amber' | 'red' | 'violet';
const TONES: Record<Tone, { bg: string; bd: string; fg: string }> = {
  idle: { bg: C.card, bd: C.line, fg: C.ink },
  lit: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: C.ink },
  ok: { bg: '#d9f5e3', bd: SUC, fg: '#157a3c' },
  grey: { bg: GREYBG, bd: GREYBD, fg: GREY },
  blue: { bg: 'rgba(60,131,246,0.16)', bd: BLU, fg: '#1f57b8' },
  amber: { bg: 'rgba(245,159,10,0.18)', bd: AMB, fg: '#a86a00' },
  red: { bg: 'rgba(239,67,67,0.14)', bd: RED, fg: RED },
  violet: { bg: C.violetSoft, bd: VIO, fg: VIO },
};

/** A rounded number chip centred on x, top at y. */
const Chip: React.FC<{ x: number; y: number; w?: number; h?: number; label: React.ReactNode; tone?: Tone; start?: number; end?: number; size?: number; pulse?: number; dashed?: boolean }> = ({ x, y, w = 120, h = 84, label, tone = 'idle', start = 0, end, size = 52, pulse = 0, dashed }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  const t = TONES[tone];
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: t.bg, border: `5px ${dashed ? 'dashed' : 'solid'} ${t.bd}`, color: t.fg, borderRadius: 22, fontSize: size, fontWeight: 900, opacity: o, transform: `translateY(${(1 - o) * 18}px) scale(${1 + 0.12 * pulse})`, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {label}
    </div>
  );
};

/** "+7" hop: an arc between two x positions over chips whose tops are at y. */
const Hop: React.FC<{ x1: number; x2: number; y: number; start: number; label?: string; lift?: number; pulse?: number; size?: number }> = ({ x1, x2, y, start, label = '+7', lift = 56, pulse = 0, size = 40 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.003) return null;
  const mx = (x1 + x2) / 2;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y - 6} Q ${mx} ${y - 6 - lift * 1.6} ${x2} ${y - 6}`} fill="none" stroke={VIO} strokeWidth={5 + 3 * pulse} strokeLinecap="round" />
      <text x={mx} y={y - lift - 14} textAnchor="middle" fontSize={size + 6 * pulse} fontWeight={900} fill={VIO} fontFamily="inherit">{label}</text>
    </g>
  );
};

// ---------- the question (card + choices) ----------
const LIST_TEX = '4,\\ 11,\\ 18,\\ 25,\\ \\ldots,\\ 704';
const CH = ['2', '4', '7', '8', '26'];

const ChRow: React.FC<{ x: number; y: number; start?: (i: number) => number; size?: number; read?: Record<number, number>; good?: number; tone?: Record<number, Tone> }> = ({ x, y, start = () => 0, size = 52, read = {}, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, alignItems: 'center' }}>
      {CH.map((v, i) => {
        const p = ease(f, start(i), 10);
        const isGood = good !== undefined && i === 3 && f >= good;
        const rd = read[i] === undefined ? 0 : ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10));
        return (
          <div key={i} style={{ background: isGood ? '#d9f5e3' : C.card, border: `5px solid ${isGood ? SUC : rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 20, padding: '4px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.08 * rd})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number; start?: number }> = ({ x, y, w, size, marks, start = 0 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
    The list <Tex tex={LIST_TEX} size={size} /> goes up by <Tex tex="7" size={size} /> each time. How many numbers in the list are{' '}
    {marks === undefined ? 'perfect squares' : <Mark on={marks}>perfect squares</Mark>}?
  </Card>
);

// ---------- intro ----------
const AX0 = 170;
const AXU = 17.4;
const ax = (n: number) => AX0 + n * AXU;
const MEMBERS = range(13).map((i) => 4 + 7 * i);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t36 = W(scene, 0, 'thirty-six');
  const t49 = W(scene, 0, 'forty-nine');
  const t64 = W(scene, 0, 'sixty-four');
  const t81 = W(scene, 0, 'eighty-one');
  const drop = ease(f, t81 - 6, 16);
  const hit = f >= t81 + 8;
  const sq = (n: number, s: number) => (
    <g key={n}>
      <line x1={ax(n)} y1={540} x2={ax(n)} y2={640} stroke={GREYBD} strokeWidth={5} strokeDasharray="3 12" strokeLinecap="round" opacity={ease(f, s, 10)} />
    </g>
  );
  return (
    <Bg>
      <Stage>
        <line x1={ax(0)} y1={650} x2={ax(90)} y2={650} stroke={GREYBD} strokeWidth={7} strokeLinecap="round" />
        {MEMBERS.map((m) => (
          <circle key={m} cx={ax(m)} cy={650} r={m === 81 && hit ? 16 : 12} fill={GRN} opacity={ease(f, 4 + m / 6, 8)} />
        ))}
        {sq(36, t36)}
        {sq(49, t49)}
        {sq(64, t64)}
        {drop > 0.01 && <line x1={ax(81)} y1={540} x2={ax(81)} y2={640} stroke={GRN} strokeWidth={6} strokeDasharray="3 12" strokeLinecap="round" opacity={hit ? 1 : 0.2} />}
      </Stage>
      <Chip x={ax(36)} y={450} label="36" tone="grey" start={t36} size={56} />
      <MarkIcon ok={false} size={44} x={ax(36) + 38} y={420} start={t36 + 6} />
      <Chip x={ax(49)} y={450} label="49" tone="grey" start={t49} size={56} />
      <MarkIcon ok={false} size={44} x={ax(49) + 38} y={420} start={t49 + 6} />
      <Chip x={ax(64)} y={450} label="64" tone="grey" start={t64} size={56} />
      <MarkIcon ok={false} size={44} x={ax(64) + 38} y={420} start={t64 + 6} />
      {f >= t81 - 6 && (
        <div style={{ position: 'absolute', left: ax(81) - 60, top: 170 + 280 * drop, width: 120, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: hit ? TONES.lit.bg : C.card, border: `5px solid ${hit ? GRN : C.line}`, borderRadius: 22, fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, t81 - 6, 6) }}>
          81
        </div>
      )}
      <MarkIcon ok size={44} x={ax(81) + 38} y={420} start={t81 + 8} />
      <Say x={AX0} y={470} start={6} size={52} color={C.muted}>squares</Say>
      <Say x={AX0} y={690} start={10} size={52} color={GRN}>the list</Say>
    </Bg>
  );
};

// ---------- question ----------
const SX = [330, 590, 850, 1110, 1370, 1630];
const SLAB = ['4', '11', '18', '25', '…', '704'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = [W(scene, 1, 'four,'), W(scene, 1, 'eleven'), W(scene, 1, 'eighteen'), W(scene, 1, 'twenty-five'), W(scene, 1, 'and so on'), W(scene, 1, 'seven hundred')];
  const up = W(scene, 1, 'goes up');
  return (
    <Bg>
      <QCard x={120} y={150} w={1680} size={50} marks={at(scene, 2, 0.03)} />
      <ChRow x={170} y={390} start={() => 2} read={{ 0: W(scene, 2, 'Two'), 1: W(scene, 2, 'four', 0.03), 2: W(scene, 2, 'seven'), 3: W(scene, 2, 'eight'), 4: W(scene, 2, 'twenty-six') }} />
      <Stage>
        {range(3).map((i) => (
          <Hop key={i} x1={SX[i] + 20} x2={SX[i + 1] - 20} y={590} start={up - 4 + i * 4} pulse={pls(f, up + i * 6)} />
        ))}
      </Stage>
      {SX.map((x, i) => (
        <Chip key={i} x={x} y={590} w={i === 5 ? 150 : 130} label={SLAB[i]} tone={f >= lit[i] ? (i === 4 ? 'idle' : 'lit') : 'idle'} start={4 + i} pulse={pls(f, lit[i], 16)} />
      ))}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 66;
  const gx = 220;
  const gy = 380;
  const g0 = W(scene, 0, 'five times');
  return (
    <Bg>
      <QCard x={120} y={140} w={1680} size={40} />
      <Stage>
        {range(25).map((i) => {
          const c = i % 5;
          const r = Math.floor(i / 5);
          const p = ease(f, g0 + i * 2, 10);
          return <rect key={i} x={gx + c * U + 3} y={gy + r * U + 3} width={U - 6} height={U - 6} rx={9} fill={TONES.lit.bg} stroke={GRN} strokeWidth={4} opacity={p} />;
        })}
      </Stage>
      <Say x={gx + 2.5 * U} y={gy - 80} start={g0 + 20} size={60} center>5</Say>
      <Say x={gx - 50} y={gy + 2.5 * U - 40} start={g0 + 24} size={60} center>5</Say>
      <Tag x={gx + 2.5 * U + 50} y={gy - 80} start={W(scene, 0, 'root')} color={GRN} size={44}>root</Tag>
      <Eq x={760} y={gy + 40} start={g0 + 6} tex="5 \times 5 = 25" size={100} />
      <Card x={760} y={gy + 230} w={1040} start={at(scene, 0, 0.7)} color={GRN} style={{ fontSize: 52, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 24, padding: '14px 30px' }}>
        <span>squares in the list, up to</span>
        <Tex tex="704" size={100} color={GRN} />
      </Card>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1020} size={42} />
    <ChRow x={125} y={560} start={() => 4} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- rule ----------
const Rule: SceneComponent = ({ scene }) => (
  <Bg>
    <Eq x={200} y={190} start={W(scene, 0, 'Four is')} tex={`4 = 4 + ${tv('0')}`} size={72} />
    <Eq x={200} y={310} start={W(scene, 0, 'Eleven')} tex={`11 = 4 + ${tv('7')}`} size={72} />
    <Eq x={200} y={430} start={W(scene, 0, 'Eighteen')} tex={`18 = 4 + ${tv('14')}`} size={72} />
    <Eq x={200} y={590} start={W(scene, 1, 'Each one')} tex={`4 + (${tv('\\text{multiple of } 7')})`} size={64} />
    <Eq x={200} y={700} start={W(scene, 1, 'Divide')} tex={`\\div ${tv('7')} \\to \\text{remainder } 4`} size={64} color={GRN} />
    <Card x={1010} y={200} w={820} start={at(scene, 2, 0.05)} color={GRN} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3, padding: '22px 34px' }}>
      <div>in the list =</div>
      <div style={{ color: GRN }}>remainder 4 when ÷ 7</div>
      <div style={{ marginTop: 10 }}>
        and not past <Tex tex="704" size={56} />
      </div>
    </Card>
  </Bg>
);

// ---------- small: the square checker ----------
type SqRow = { n: number; r: number; yes: boolean; extra?: string; line: number; word: string; root?: number };
const SQROWS: SqRow[] = [
  { n: 1, r: 1, yes: false, line: 0, word: 'One divided' },
  { n: 4, r: 4, yes: true, line: 0, word: 'Four leaves', root: 2 },
  { n: 9, r: 2, yes: false, line: 1, word: 'Nine' },
  { n: 16, r: 2, yes: false, line: 1, word: 'Sixteen' },
  { n: 25, r: 4, yes: true, extra: '25 = 3 \\times 7 + 4', line: 1, word: 'Twenty-five', root: 5 },
  { n: 36, r: 1, yes: false, line: 2, word: 'Thirty-six' },
  { n: 49, r: 0, yes: false, line: 2, word: 'Forty-nine' },
  { n: 64, r: 1, yes: false, line: 2, word: 'Sixty-four' },
  { n: 81, r: 4, yes: true, extra: '81 = 11 \\times 7 + 4', line: 3, word: 'Eighty-one', root: 9 },
];
const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const yesAt = [W(scene, 0, 'Yes'), W(scene, 1, 'Yes'), W(scene, 3, 'Yes')];
  const rootAt = [W(scene, 3, 'two,'), W(scene, 3, 'five'), W(scene, 3, 'nine')];
  let yi = 0;
  return (
    <Bg>
      {SQROWS.map((s, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 90 + col * 590;
        const y = 175 + row * 175;
        const st = W(scene, s.line, s.word);
        const yAt = s.yes ? yesAt[yi++] : 0;
        const live = s.yes && f >= st;
        return (
          <Card key={s.n} x={x} y={y} w={550} start={st} color={live ? GRN : GREYBD} style={{ height: 160, padding: '8px 24px', background: live ? 'rgba(12,194,129,0.10)' : C.card }}>
            <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <Tex tex={`${s.n} \\div 7 \\to ${s.yes ? tg(`\\mathbf{${s.r}}`) : tx(`${s.r}`)}`} size={60} color={s.yes ? C.ink : GREY} />
                {s.extra && (
                  <div style={{ marginTop: 2, opacity: ease(f, st + 10, 10) }}>
                    <Tex tex={s.extra} size={38} color={C.ink} />
                  </div>
                )}
              </div>
              {s.yes && <MarkIcon ok size={56} start={yAt} x={470} y={8} />}
              {s.yes && s.root && (
                <div style={{ position: 'absolute', right: 22, bottom: 10, opacity: ease(f, yAt, 10), color: '#1f57b8', fontSize: 32, fontWeight: 900 }}>
                  <Tex tex={`= ${s.root} \\times ${s.root}`} size={32} color="#1f57b8" />
                </div>
              )}
            </div>
          </Card>
        );
      })}
      <Tag x={90} y={715} start={rootAt[0] - 6} color={BLU} size={40}>roots</Tag>
      {[2, 5, 9].map((r, k) => <Chip key={r} x={330 + k * 120} y={706} w={100} h={76} size={48} label={r} tone="blue" start={rootAt[k]} />)}
      <Eq x={670} y={725} start={W(scene, 4, 'nine is')} tex={`9 = 2 + ${tv('7')}`} size={72} />
      <Card x={1110} y={725} w={730} start={W(scene, 4, 'Does')} color={VIO} style={{ fontSize: 48, fontWeight: 800, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 80, color: VIO, lineHeight: 1 }}>?</span>
        <span>add 7 to a root: always?</span>
      </Card>
    </Bg>
  );
};

// ---------- grow ----------
const GU = 52;
const GX = 200;
const GY = 210;
const Cells: React.FC<{ c: number; r: number; w: number; h: number; fill: string; stroke: string; opacity?: number; scale?: number }> = ({ c, r, w, h, fill, stroke, opacity = 1, scale = 1 }) => {
  const x0 = GX + c * GU;
  const y0 = GY + r * GU;
  return (
    <g opacity={opacity} transform={`translate(${x0} ${y0}) scale(${scale})`}>
      <rect x={0} y={0} width={w * GU} height={h * GU} fill={fill} stroke={stroke} strokeWidth={5} />
      {range(w - 1).map((i) => <line key={`v${i}`} x1={(i + 1) * GU} y1={0} x2={(i + 1) * GU} y2={h * GU} stroke={stroke} strokeWidth={1.5} opacity={0.45} />)}
      {range(h - 1).map((i) => <line key={`h${i}`} x1={0} y1={(i + 1) * GU} x2={w * GU} y2={(i + 1) * GU} stroke={stroke} strokeWidth={1.5} opacity={0.45} />)}
    </g>
  );
};
const PieceLabel: React.FC<{ cx: number; cy: number; o: number; rot?: number; children: React.ReactNode }> = ({ cx, cy, o, rot = 0, children }) => (
  <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) rotate(${rot}deg)`, opacity: o, whiteSpace: 'nowrap', fontWeight: 900 }}>{children}</div>
);

const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gStart = at(scene, 0, 0.45);
  const grow = ease(f, gStart, 30);
  const pOld = at(scene, 1, 0.1);
  const p1 = W(scene, 1, 'two strips');
  const p3 = W(scene, 1, 'seven by seven');
  const sl = at(scene, 3, 0.1);
  const strongV = ease(f, sl, 14);
  const vFill = `rgba(123,97,255,${0.16 + 0.12 * strongV})`;
  const num = (s: string, size = 52, color: string = C.ink) => <Tex tex={s} size={size} color={color} />;
  const l2 = ease(f, at(scene, 1, 0.05), 10);
  const l3 = ease(f, at(scene, 2, 0.05), 10);
  return (
    <Bg>
      <Stage>
        {/* the 9 by 9 outline grows from the old square */}
        <rect x={GX} y={GY} width={GU * (2 + 7 * grow)} height={GU * (2 + 7 * grow)} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={f >= gStart - 2 ? 1 : 0} rx={4} />
        <Cells c={0} r={0} w={2} h={2} fill={TONES.lit.bg} stroke={GRN} opacity={ease(f, 2, 10)} />
        <Cells c={2} r={0} w={7} h={2} fill={vFill} stroke={VIO} opacity={ease(f, p1, 14)} />
        <Cells c={0} r={2} w={2} h={7} fill={vFill} stroke={VIO} opacity={ease(f, p1 + 10, 14)} />
        <Cells c={2} r={2} w={7} h={7} fill={vFill} stroke={VIO} opacity={ease(f, p3, 14)} />
      </Stage>
      <PieceLabel cx={GX - 95} cy={GY + GU} o={ease(f, 8, 10) * (1 - l2)}>{num('2 \\times 2', 48)}</PieceLabel>
      <PieceLabel cx={GX + GU} cy={GY + GU} o={ease(f, pOld, 10)} >
        <span style={{ opacity: l2 }}>{num('4', 56)}</span>
      </PieceLabel>
      <PieceLabel cx={GX + 5.5 * GU} cy={GY + GU} o={ease(f, p1 + 6, 10)}>
        <span style={{ opacity: 1 - l3 }}>{num('7 \\times 2')}</span>
        <span style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', opacity: l3 }}>{num('14', 56, strongV > 0.5 ? VIO : C.ink)}</span>
      </PieceLabel>
      <PieceLabel cx={GX + GU} cy={GY + 5.5 * GU} o={ease(f, p1 + 16, 10)} rot={0}>
        <span style={{ opacity: 1 - l3, display: 'inline-block', transform: 'rotate(-90deg)' }}>{num('7 \\times 2')}</span>
        <span style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', opacity: l3 }}>{num('14', 56, strongV > 0.5 ? VIO : C.ink)}</span>
      </PieceLabel>
      <PieceLabel cx={GX + 5.5 * GU} cy={GY + 5.5 * GU} o={ease(f, p3 + 6, 10)}>
        <span style={{ opacity: 1 - l3 }}>{num('7 \\times 7', 60)}</span>
        <span style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', opacity: l3 }}>{num('49', 72, strongV > 0.5 ? VIO : C.ink)}</span>
      </PieceLabel>
      <Say x={GX + 4.5 * GU} y={GY - 66} start={gStart + 26} size={56} center>9</Say>
      <Say x={GX - 46} y={GY + 4.5 * GU - 34} start={gStart + 26} size={56} center>9</Say>

      <Eq x={900} y={220} start={at(scene, 2, 0.06)} tex={`${tg('4')} + ${tv('14')} + ${tv('14')} + ${tv('49')} = 81`} size={72} />
      <Tag x={900} y={345} start={sl} color={VIO} size={44}>multiples of 7</Tag>
      <Eq x={900} y={440} start={at(scene, 3, 0.45)} tex={`81 \\to ${tg('\\text{leaves } 4')}`} size={64} />
      <Eq x={900} y={540} start={W(scene, 3, 'just like')} tex={`4 \\to ${tg('\\text{leaves } 4')}`} size={64} />
      <Card x={900} y={650} w={940} start={at(scene, 4, 0.1)} color={GRN} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, padding: '16px 30px' }}>
        <span style={{ color: BLU }}>root</span> + <Tex tex="7" size={52} color={VIO} /> → same remainder
      </Card>
    </Bg>
  );
};

// ---------- count ----------
const RX = (n: number) => 250 + 125 * ((n - 1) % 13);
const RY = (n: number) => (n <= 13 ? 405 : 500);
const GOOD = [2, 5, 9, 12, 16, 19, 23, 26];
const CHAIN_B = [2, 9, 16, 23];
const CHAIN_A = [5, 12, 19, 26];

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipsAt = W(scene, 1, 'So the roots');
  const goodAt = W(scene, 3, 'Only two');
  const grpAt = W(scene, 2, 'from one to seven');
  const bT = [W(scene, 4, 'From two'), W(scene, 4, 'nine,'), W(scene, 4, 'sixteen'), W(scene, 4, 'twenty-three')];
  const aT = [W(scene, 4, 'From five'), W(scene, 4, 'twelve'), W(scene, 4, 'nineteen'), W(scene, 4, 'twenty-six.')];
  const g30 = W(scene, 4, 'thirty and');
  const g33 = W(scene, 4, 'thirty-three');
  const sum = W(scene, 5, 'Four roots');
  const eight = W(scene, 5, 'eight!');
  const end4 = at(scene, 5, 0.93);
  const CX = (k: number) => 260 + 200 * k;
  const CHB = 630;
  const CHA = 725;
  const tone = (n: number): Tone => {
    const bi = CHAIN_B.indexOf(n);
    const ai = CHAIN_A.indexOf(n);
    if (bi >= 0 && f >= bT[bi]) return 'blue';
    if (ai >= 0 && f >= aT[ai]) return 'amber';
    if (f >= goodAt) return n === 2 || n === 5 ? 'lit' : 'grey';
    return 'idle';
  };
  return (
    <Bg>
      <Eq x={200} y={155} start={at(scene, 0, 0.3)} tex={`26 \\times 26 = 676 < 704`} size={62} color={GRN} />
      <Eq x={200} y={235} start={at(scene, 1, 0.05)} tex={`27 \\times 27 = 729 > 704`} size={62} color={RED} />
      <Tag x={1130} y={245} start={W(scene, 1, 'So the roots')} color={BLU} size={42}>roots 1 to 26</Tag>
      {range(26).map((k) => {
        const n = k + 1;
        const inGrp = n <= 7 && f >= grpAt;
        return <Chip key={n} x={RX(n)} y={RY(n)} w={100} h={76} size={48} label={n} tone={tone(n)} start={chipsAt + k * 2} pulse={inGrp ? pls(f, grpAt, 40) : 0} />;
      })}
      <Tag x={RX(4)} y={344} start={grpAt} end={goodAt} center color={VIO} size={40}>plus groups of 7</Tag>
      {CHAIN_B.slice(1).map((_, k) => <Say key={`hb${k}`} x={CX(k) + 100} y={CHB + 12} start={bT[k + 1] - 4} size={38} color={VIO} center weight={900}>+7</Say>)}
      {CHAIN_A.slice(1).map((_, k) => <Say key={`ha${k}`} x={CX(k) + 100} y={CHA + 12} start={aT[k + 1] - 4} size={38} color={VIO} center weight={900}>+7</Say>)}
      <Say x={CX(3) + 100} y={CHB + 12} start={g30} size={38} color={VIO} center weight={900}>+7</Say>
      <Say x={CX(3) + 100} y={CHA + 12} start={g33} size={38} color={VIO} center weight={900}>+7</Say>
      {CHAIN_B.map((n, k) => <Chip key={`cb${n}`} x={CX(k)} y={CHB} w={120} h={76} size={48} label={n} tone="blue" start={bT[k]} />)}
      {CHAIN_A.map((n, k) => <Chip key={`ca${n}`} x={CX(k)} y={CHA} w={120} h={76} size={48} label={n} tone="amber" start={aT[k]} />)}
      <Chip x={CX(4)} y={CHB} w={120} h={76} size={48} label="30" tone="grey" dashed start={g30} />
      <Chip x={CX(4)} y={CHA} w={120} h={76} size={48} label="33" tone="grey" dashed start={g33} />
      <Say x={CX(4) + 80} y={CHB + 14} start={g30 + 6} size={40} color={RED}>too big</Say>
      <Say x={CX(4) + 80} y={CHA + 14} start={g33 + 6} size={40} color={RED}>too big</Say>
      <Eq x={1330} y={650} start={sum} tex="4 + 4 =" size={68} />
      <Badge x={1760} y={712} value="8" start={eight} d={190} />
      <Chip x={1440} y={745} w={200} h={64} size={40} label="Choice D" tone={f >= eight ? 'ok' : 'idle'} start={eight} />
      <Chime at={end4} />
    </Bg>
  );
};

// ---------- cut: the 9 by 9 square minus a corner, turned into 7 by 11 ----------
const CU = 48;
const CGX = 110;
const CGY = 210;
const Slab: React.FC<{ cx: number; cy: number; w: number; h: number; rot?: number; fill: string; stroke: string; opacity?: number }> = ({ cx, cy, w, h, rot = 0, fill, stroke, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${cx} ${cy}) rotate(${rot})`}>
    <rect x={(-w * CU) / 2} y={(-h * CU) / 2} width={w * CU} height={h * CU} fill={fill} stroke={stroke} strokeWidth={5} />
    {range(w - 1).map((i) => <line key={`v${i}`} x1={(-w * CU) / 2 + (i + 1) * CU} y1={(-h * CU) / 2} x2={(-w * CU) / 2 + (i + 1) * CU} y2={(h * CU) / 2} stroke={stroke} strokeWidth={1.5} opacity={0.45} />)}
    {range(h - 1).map((i) => <line key={`h${i}`} x1={(-w * CU) / 2} y1={(-h * CU) / 2 + (i + 1) * CU} x2={(w * CU) / 2} y2={(-h * CU) / 2 + (i + 1) * CU} stroke={stroke} strokeWidth={1.5} opacity={0.45} />)}
  </g>
);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const move = at(scene, 2, 0);
  const mv = ease(f, move, 26);
  const pos = (x1: number, y1: number, x2: number, y2: number) => [lerp(x1, x2, mv), lerp(y1, y2, mv)] as const;
  const [ax1, ay1] = pos(200, 215, 980, 175);
  const [bx1, by1] = pos(200, 335, 980, 285);
  const [gx1, gy1] = pos(200, 485, 980, 420);
  const gridAt = at(scene, 2, 0.05);
  const cutAt = W(scene, 2, 'Cut off');
  const cutP = ease(f, cutAt, 20);
  // the strip: slide right, turn and drop, slide back left against the block
  const t0 = at(scene, 3, 0.1);
  const s1 = ease(f, t0, 20);
  const s2 = ease(f, t0 + 24, 30);
  const s3 = ease(f, t0 + 58, 22);
  const c0x = CGX + 3.5 * CU;
  const c0y = CGY + 1 * CU;
  const farX = CGX + 13.5 * CU;
  const fin = CGX + 10 * CU;
  const finY = CGY + 5.5 * CU;
  const sx = s2 > 0 || s3 > 0 ? lerp(farX, fin, s3) : lerp(c0x, farX, s1);
  const sy = lerp(c0y, finY, s2);
  const rot = 90 * s2;
  const done = f >= t0 + 80;
  const rotDone = at(scene, 3, 0.8);
  const swap = at(scene, 4, 0.0);
  const exprs = f >= swap;
  return (
    <Bg>
      <Eq x={ax1} y={ay1} start={W(scene, 0, 'Take away')} tex="4,\ 11,\ 18,\ \ldots" size={64} />
      <Eq x={bx1} y={by1} start={W(scene, 0, 'zero, seven')} tex={`${tv('0,\\ 7,\\ 14,\\ \\ldots')}`} size={64} />
      <Tag x={bx1 + 520} y={by1 + 8} start={W(scene, 0, 'multiples')} color={VIO} size={40}>multiples of 7</Tag>
      <Tag x={ax1 + 520} y={ay1 + 4} start={W(scene, 0, 'Take away')} color={C.muted} size={40}>take away 4</Tag>
      <Eq x={gx1} y={gy1} start={at(scene, 1, 0.1)} tex={`\\text{square} - 4 = ${tv('\\text{multiple of } 7')}`} size={58} />

      <Stage>
        {/* bottom block: 7 tall, 9 wide */}
        <Slab cx={CGX + 4.5 * CU} cy={CGY + 5.5 * CU} w={9} h={7} fill={TONES.lit.bg} stroke={GRN} opacity={ease(f, gridAt, 14)} />
        {/* the cut corner: 2 by 2 at the top right */}
        <Slab cx={CGX + 8 * CU} cy={CGY + 1 * CU} w={2} h={2} fill="rgba(239,67,67,0.14)" stroke={RED} opacity={ease(f, gridAt, 14) * (1 - cutP)} />
        {/* the strip: 7 wide, 2 tall */}
        <Slab cx={sx} cy={sy} w={7} h={2} rot={rot} fill={TONES.violet.bg} stroke={VIO} opacity={ease(f, gridAt, 14)} />
      </Stage>
      <Say x={CGX + 4.5 * CU} y={CGY - 70} start={gridAt + 10} end={t0} size={56} center>9 × 9</Say>
      <Say x={CGX + 8 * CU} y={CGY + 1 * CU - 90} start={cutAt + 4} end={cutAt + 30} size={44} color={RED} center>2 × 2</Say>
      <Eq x={980} y={540} start={at(scene, 2, 0.6)} tex={`81 - 4 = 77`} size={72} />
      <Eq x={980} y={660} start={at(scene, 3, 0.75)} tex={`77 = ${tv('7')} \\times 11`} size={72} />
      <Say x={CGX + 11 * CU + 30} y={CGY + 5.5 * CU - 36} start={rotDone} size={52} color={VIO} weight={900}>
        {exprs ? <Tex tex="7 = 9 - 2" size={52} color={VIO} /> : '7'}
      </Say>
      <Say x={CGX + 5.5 * CU} y={CGY + 9 * CU + 6} start={rotDone} size={52} color={C.ink} weight={900} center>
        {exprs ? <Tex tex="11 = 9 + 2" size={52} /> : '11'}
      </Say>
      {done && null}
    </Bg>
  );
};

// ---------- prime ----------
const Prime: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cU = 22;
  const rx = 1330;
  const ry = 330;
  const p4 = at(scene, 4, 0);
  const blueRows = ['2 - 2 = 0', '9 - 2 = 7', '16 - 2 = 14', '23 - 2 = 21'];
  const amberRows = ['5 + 2 = 7', '12 + 2 = 14', '19 + 2 = 21', '26 + 2 = 28'];
  const sevenAt = at(scene, 1, 0.05);
  const bAt = [W(scene, 2, 'two,'), W(scene, 2, 'nine,'), W(scene, 2, 'sixteen'), W(scene, 2, 'twenty-three')];
  const aAt = [W(scene, 3, 'five,'), W(scene, 3, 'twelve'), W(scene, 3, 'nineteen'), W(scene, 3, 'twenty-six')];
  const rowTex = (s: string, col: 'b' | 'a') => {
    const [lhs, rhs] = s.split(' = ');
    return `${col === 'b' ? tb(lhs) : ta(lhs)} = ${tv(rhs)}`;
  };
  return (
    <Bg>
      <Eq x={120} y={190} start={at(scene, 0, 0.1)} end={undefined} tex="\text{square} - 4 = (\text{root} - 2) \times (\text{root} + 2)" size={58} />
      <Vis a={at(scene, 0, 0.45)} b={at(scene, 1, 0)}>
        <Stage>
          <Slab2 x={rx} y={ry} cu={cU} />
        </Stage>
        <Eq x={rx + 11 * cU - 110} y={ry + 7 * cU + 14} start={at(scene, 0, 0.7)} tex="\text{root} + 2" size={48} />
        <Eq x={rx - 225} y={ry + 3.5 * cU - 30} start={at(scene, 0, 0.6)} tex="\text{root} - 2" size={48} />
      </Vis>
      <Vis a={at(scene, 1, 0.0)} b={p4}>
        <Card x={160} y={330} w={380} start={at(scene, 1, 0.1)} color={BLU} style={{ textAlign: 'center', padding: '10px 10px' }}>
          <Tex tex="\text{root} - 2" size={52} />
        </Card>
        <Card x={600} y={330} w={380} start={at(scene, 1, 0.1)} color={AMB} style={{ textAlign: 'center', padding: '10px 10px' }}>
          <Tex tex="\text{root} + 2" size={52} />
        </Card>
        <Stage>
          <g opacity={ease(f, sevenAt, 12)}>
            <circle cx={570} cy={560} r={52} fill={VIO} />
            <text x={570} y={560} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill="#fff" fontFamily="inherit">7</text>
            <path d="M 540 512 L 400 450" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" fill="none" />
            <path d="M 600 512 L 740 450" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" fill="none" />
          </g>
        </Stage>
        <Tag x={640} y={532} start={at(scene, 1, 0.1)} color={VIO} size={40}>7 is prime</Tag>
        <Say x={470} y={440} start={W(scene, 1, 'One of them')} size={60} color={VIO}>?</Say>
      </Vis>
      <Vis b={p4}>
        {blueRows.map((s, k) => <Eq key={s} x={1060} y={320 + k * 100} start={bAt[k] - 4} tex={rowTex(s, 'b')} size={52} />)}
        {amberRows.map((s, k) => <Eq key={s} x={1460} y={320 + k * 100} start={aAt[k] - 4} tex={rowTex(s, 'a')} size={52} />)}
      </Vis>
      <Vis a={p4}>
        {blueRows.map((s, k) => <Eq key={s} x={1060} y={320 + k * 100} start={0} tex={rowTex(s, 'b')} size={52} />)}
        {amberRows.map((s, k) => <Eq key={s} x={1460} y={320 + k * 100} start={0} tex={rowTex(s, 'a')} size={52} />)}
      </Vis>
      <Card x={120} y={340} w={860} start={W(scene, 4, 'When would')} color={GRN} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3, padding: '16px 30px' }}>
        pick this way when the step is prime and the remainder is a square
      </Card>
      <Badge x={520} y={700} value="8" start={W(scene, 4, 'eight')} d={200} />
    </Bg>
  );
};

/** small 7 tall by 11 wide rectangle (the cut-and-slide result) */
const Slab2: React.FC<{ x: number; y: number; cu: number }> = ({ x, y, cu }) => (
  <g>
    <rect x={x} y={y} width={11 * cu} height={7 * cu} fill={TONES.violet.bg} stroke={VIO} strokeWidth={5} />
    {range(10).map((i) => <line key={`v${i}`} x1={x + (i + 1) * cu} y1={y} x2={x + (i + 1) * cu} y2={y + 7 * cu} stroke={VIO} strokeWidth={1.5} opacity={0.4} />)}
    {range(6).map((i) => <line key={`h${i}`} x1={x} y1={y + (i + 1) * cu} x2={x + 11 * cu} y2={y + (i + 1) * cu} stroke={VIO} strokeWidth={1.5} opacity={0.4} />)}
  </g>
);

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end?: number; letter: string; value: string }> = ({ start, end, letter, value }) => (
  <Card x={620} y={160} w={680} start={start} end={end} color={RED} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, padding: '10px 20px', background: 'rgba(239,67,67,0.06)' }}>
    <span style={{ fontSize: 60, fontWeight: 800, color: C.muted }}>Choice {letter}</span>
    <span style={{ fontSize: 100, fontWeight: 900, color: RED, lineHeight: 1 }}>{value}</span>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const a0 = L(0);
  const a1 = L(2);
  const a2 = L(3);
  const a3 = L(4);
  const a4 = L(5);
  const dots = W(scene, 1, 'Other squares');
  const fiveAt = W(scene, 2, 'The roots from five');
  const c26 = W(scene, 3, 'But six');
  const fadeAt = W(scene, 4, 'Most aren');
  const markE = at(scene, 4, 0.35);
  const toneFor = (n: number): Tone => {
    if (f < a1) return 'idle';
    if (f < a2) {
      if (CHAIN_B.includes(n)) return 'blue';
      if (CHAIN_A.includes(n) && f >= fiveAt) return 'ok';
      return 'idle';
    }
    if (f < a3) {
      if (n === 26) return f >= c26 ? 'ok' : 'idle';
      if (n <= 25 && CHAIN_B.includes(n)) return 'blue';
      if (n <= 25 && CHAIN_A.includes(n)) return 'amber';
      return 'idle';
    }
    if (f < markE) return 'idle';
    if (f < fadeAt) return 'red';
    return GOOD.includes(n) ? 'ok' : 'grey';
  };
  const chipsAt = a1;
  return (
    <Bg>
      <TrapCard start={a0} end={a1} letter="A" value="2" />
      <TrapCard start={a1} end={a2} letter="B" value="4" />
      <TrapCard start={a2} end={a3} letter="C" value="7" />
      <TrapCard start={a3} end={a4} letter="E" value="26" />
      {/* A: the written-out numbers */}
      <Vis a={a0 + 4} b={a1 - 2}>
        {[4, 11, 18, 25].map((n, i) => (
          <Chip key={n} x={400 + i * 240} y={420} w={140} label={n} tone={(n === 4 || n === 25) && f >= W(scene, 0, 'four and') ? 'lit' : 'idle'} start={a0 + 6 + i * 3} />
        ))}
        <Chip x={400 + 4 * 240} y={420} w={140} label="…" tone="idle" pulse={pls(f, dots, 30)} start={a0 + 18} />
        <Say x={960} y={560} start={dots} size={48} color={RED} center>other squares hide behind the dots!</Say>
      </Vis>
      {/* B, C, E: the roots line */}
      {range(26).map((k) => {
        const n = k + 1;
        return <Chip key={n} x={RX(n)} y={RY(n) - 5} w={100} h={76} size={48} label={n} tone={toneFor(n)} start={chipsAt + k} end={a4 - 4} />;
      })}
      <Vis a={a2} b={a3}>
        <Tag x={RX(25) + 62} y={RY(25) + 82} start={at(scene, 3, 0.15)} color={RED} size={36} center>stop</Tag>
        <div style={{ position: 'absolute', left: RX(25) + 58, top: RY(25) - 17, width: 8, height: 96, borderRadius: 4, background: RED, opacity: ease(f, at(scene, 3, 0.15), 8) }} />
        <Eq x={420} y={650} start={c26} tex={`26 \\times 26 = 676`} size={70} color={SUC} />
        <MarkIcon ok x={1010} y={668} size={56} start={c26 + 8} />
        <Say x={1090} y={662} start={c26 + 8} size={48} color={GRN}>in the list</Say>
      </Vis>
      <Vis a={a4}>
        <Card x={260} y={330} w={1400} start={a4 + 6} color={GRN} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.35, padding: '24px 40px', textAlign: 'center' }}>
          <div>check a few small squares</div>
          <div style={{ color: GRN }}>the roots that work repeat every <Tex tex="7" size={60} color={VIO} /></div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VX = [360, 640, 920, 1200, 1480, 1760];
const VLAB = ['1', '8', '15', '22', '…', '400'];
const VStrip: React.FC<{ y: number; start?: number; pulseAt?: number; lastGlow?: number; size?: number }> = ({ y, start = 0, pulseAt, lastGlow, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {range(3).map((i) => <Hop key={i} x1={VX[i] + 22} x2={VX[i + 1] - 22} y={y} start={start + 8 + i * 4} pulse={pulseAt === undefined ? 0 : pls(f, pulseAt + i * 6)} />)}
      </Stage>
      {VX.map((x, i) => (
        <Chip key={i} x={x} y={y} w={i === 5 ? 150 : 130} label={VLAB[i]} size={size} tone={i === 5 && lastGlow !== undefined && f >= lastGlow ? 'ok' : 'idle'} start={start + i * 2} pulse={i === 5 && lastGlow !== undefined ? pls(f, lastGlow, 24) : pulseAt === undefined ? 0 : pls(f, pulseAt + i * 4, 16)} />
      ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Say x={960} y={200} start={at(scene, 0, 0.55)} size={96} center>How many squares?</Say>
    <VStrip y={430} start={W(scene, 0, 'The list')} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>
      The list <Tex tex="1,\ 8,\ 15,\ 22,\ \ldots,\ 400" size={46} /> goes up by <Tex tex="7" size={46} /> each time. How many numbers in the list are perfect squares?
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end4 = at(scene, 4, 0.93);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const six = W(scene, 4, 'six!');
  const cu = 40;
  const px = 150;
  const py = 480;
  const cutP = ease(f, at(scene, 1, 0.1), 16);
  const mv = ease(f, at(scene, 1, 0.35), 40);
  // generic square: 6 by 6 cells, one corner cut, strip (1 tall, 5 wide) turned and slid to the right
  const stripX = lerp(px + 2.5 * cu, px + 6.5 * cu, mv);
  const stripY = lerp(py + 0.5 * cu, py + 3.5 * cu, mv);
  return (
    <Bg>
      <VStrip y={220} start={0} pulseAt={at(scene, 0, 0.25)} lastGlow={at(scene, 2, 0.35)} size={48} />
      <Eq x={160} y={330} start={at(scene, 0, 0.2)} tex={`1 + (${tv('\\text{multiple of } 7')})`} size={58} />
      <Eq x={160} y={405} start={at(scene, 0, 0.55)} tex={`\\text{square} - 1 = ${tv('\\text{multiple of } 7')}`} size={58} />
      <Vis a={at(scene, 1, 0)} b={l2}>
        <Stage>
          <Slab3 x={px} y={py} cu={cu} cutP={cutP} mv={mv} sx={stripX} sy={stripY} />
        </Stage>
        <Eq x={px + 7 * cu + 30} y={py + 2 * cu - 20} start={at(scene, 1, 0.75)} tex="\text{root} - 1" size={46} />
        <Eq x={px + 1.5 * cu} y={py + 6 * cu + 6} start={at(scene, 1, 0.8)} tex="\text{root} + 1" size={46} />
        <Eq x={780} y={560} start={at(scene, 1, 0.55)} tex="\text{square} - 1 = (\text{root} - 1) \times (\text{root} + 1)" size={50} />
      </Vis>
      <Vis a={l2}>
        <Eq x={160} y={510} start={l2 + 4} tex="20 \times 20 = 400" size={66} color={GRN} />
        <Tag x={900} y={525} start={at(scene, 2, 0.6)} color={BLU} size={40}>roots up to 20</Tag>
      </Vis>
      <Vis a={l3}>
        {['1 - 1 = 0', '8 - 1 = 7', '15 - 1 = 14'].map((s, k) => {
          const [l, r] = s.split(' = ');
          return <Eq key={s} x={160} y={610 + k * 70} start={[W(scene, 3, 'one,'), W(scene, 3, 'eight,'), W(scene, 3, 'fifteen.')][k]} tex={`${tb(l)} = ${tv(r)}`} size={52} />;
        })}
        {['6 + 1 = 7', '13 + 1 = 14', '20 + 1 = 21'].map((s, k) => {
          const [l, r] = s.split(' = ');
          return <Eq key={s} x={600} y={610 + k * 70} start={[W(scene, 3, 'six,'), W(scene, 3, 'thirteen,'), W(scene, 3, 'twenty.')][k]} tex={`${ta(l)} = ${tv(r)}`} size={52} />;
        })}
      </Vis>
      <Eq x={1060} y={640} start={at(scene, 4, 0.05)} tex="3 + 3 =" size={76} />
      <Badge x={1560} y={720} value="6" start={six} d={200} />
      <Chime at={end4} />
    </Bg>
  );
};

/** generic picture: a square with one corner cell cut, the strip turned and slid to the right */
const Slab3: React.FC<{ x: number; y: number; cu: number; cutP: number; mv: number; sx: number; sy: number }> = ({ x, y, cu, cutP, mv, sx, sy }) => {
  const rot = 90 * Math.min(1, mv * 2);
  const slide = mv <= 0.5 ? 0 : (mv - 0.5) * 2;
  void slide;
  const block = (
    <g>
      <rect x={x} y={y + cu} width={6 * cu} height={5 * cu} fill={TONES.lit.bg} stroke={GRN} strokeWidth={5} />
      {range(5).map((i) => <line key={`v${i}`} x1={x + (i + 1) * cu} y1={y + cu} x2={x + (i + 1) * cu} y2={y + 6 * cu} stroke={GRN} strokeWidth={1.5} opacity={0.45} />)}
      {range(4).map((i) => <line key={`h${i}`} x1={x} y1={y + (2 + i) * cu} x2={x + 6 * cu} y2={y + (2 + i) * cu} stroke={GRN} strokeWidth={1.5} opacity={0.45} />)}
    </g>
  );
  return (
    <g>
      {block}
      <rect x={x + 5 * cu} y={y} width={cu} height={cu} fill="rgba(239,67,67,0.14)" stroke={RED} strokeWidth={5} opacity={1 - cutP} />
      <g transform={`translate(${sx} ${sy}) rotate(${rot})`}>
        <rect x={-2.5 * cu} y={-0.5 * cu} width={5 * cu} height={cu} fill={TONES.violet.bg} stroke={VIO} strokeWidth={5} />
        {range(4).map((i) => <line key={i} x1={-2.5 * cu + (i + 1) * cu} y1={-0.5 * cu} x2={-2.5 * cu + (i + 1) * cu} y2={0.5 * cu} stroke={VIO} strokeWidth={1.5} opacity={0.45} />)}
      </g>
    </g>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={190} w={1600} start={at(scene, 0, 0.1)} color={GRN} style={{ fontSize: 56, fontWeight: 800, padding: '22px 36px' }}>
      <span style={{ color: BLU }}>root</span> + <Tex tex="7" size={60} color={VIO} /> → same remainder when divided by <Tex tex="7" size={60} color={VIO} />
    </Card>
    <Card x={160} y={400} w={1600} start={at(scene, 0, 0.85)} color={VIO} style={{ fontSize: 52, fontWeight: 800, padding: '22px 36px', display: 'flex', alignItems: 'center', gap: 22 }}>
      <span>check small squares</span>
      <span style={{ color: C.muted }}>→</span>
      <span>find the roots</span>
      <span style={{ color: C.muted }}>→</span>
      <span>step up by <Tex tex="7" size={56} color={VIO} /></span>
    </Card>
    <SignOff start={at(scene, 1, 0.1)} text="Go hunt for squares!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  rule: Rule,
  small: Small,
  grow: Grow,
  count: Count,
  cut: Cut,
  prime: Prime,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the list strip with a faint ? over the dots ----------
export const Thumb: React.FC = () => {
  const row1 = [4, 11, 18];
  const row2 = ['25', '…', '704'];
  const cell = (x: number, y: number, label: string, key: string, w = 150) => (
    <g key={key}>
      <rect x={x - w / 2} y={y} width={w} height={120} rx={30} fill="#fff" stroke={GRN} strokeWidth={9} />
      <text x={x} y={y + 62} textAnchor="middle" dominantBaseline="central" fontSize={label === '704' ? 70 : 78} fontWeight={900} fill={C.ink} fontFamily="inherit">{label}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: GREY }}>36</span> no.</span>, <span key="b"><span style={{ color: GRN }}>81</span> yes?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {row1.map((n, i) => cell(110 + i * 230, 90, String(n), `r1${n}`))}
        {['25', '…', '704'].map((n, i) => cell(110 + i * 230, 360, n, `r2${n}`, n === '704' ? 190 : 150))}
        {[0, 1].map((i) => (
          <g key={i}>
            <path d={`M ${190 + i * 230} 82 Q ${225 + i * 230} 24 ${260 + i * 230} 82`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            <text x={225 + i * 230} y={22} textAnchor="middle" fontSize={50} fontWeight={900} fill={VIO} fontFamily="inherit">+7</text>
          </g>
        ))}
        <text x={340} y={455} textAnchor="middle" dominantBaseline="central" fontSize={230} fontWeight={900} fill={GREY} opacity={0.35} fontFamily="inherit">?</text>
        {[0].map((i) => (
          <g key={i}>
            <path d={`M ${190 + i * 230} 352 Q ${225 + i * 230} 294 ${260 + i * 230} 352`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            <text x={225 + i * 230} y={292} textAnchor="middle" fontSize={50} fontWeight={900} fill={VIO} fontFamily="inherit">+7</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
