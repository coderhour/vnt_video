import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-n-squared-plus-2024n';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PUR = C.violet;
const GRN = C.primary;
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const AMB = '#d98200';
const NEVER = 1e9;
const T = String.raw;
const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
const tr = (s: string) => T`{\color{#ef4343}${s}}`;
const ta = (s: string) => T`{\color{#d98200}${s}}`;
const tb = (s: string) => T`{\color{#3c83f6}${s}}`;
const N = tg('n');
const PRIME_COL: Record<number, string> = { 2: PUR, 11: AMB, 23: BLU };

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!ws) throw new Error(`no words for ${s.id}:${i}`);
  return ws.flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const w = (s: Scene, i: number, phrase: string, skip = 0, nth = 0, off = 0) => {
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
const st = (s: Scene, i: number) => s.lines[i].from; // start of line i
const en = (s: Scene, i: number) => (i + 1 < s.lines.length ? s.lines[i + 1].from : s.frames); // start of the next line

// ---------- primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};

/** Maths, centred on (x, y) when c, else left edge at x. */
const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; s?: number; o?: number; c?: boolean }> = ({ x, y, tex, size = 60, s = 0, o, c }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', whiteSpace: 'nowrap', color: C.ink }}>
      <Tex tex={tex} size={size} />
    </div>
  </A>
);

/** A row of maths parts, each fading in when spoken ([tex, frame]); centred on x when c. */
const EqP: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; c?: boolean; o?: number; gap?: number }> = ({ x, y, parts, size = 64, c, o = NEVER, gap = 0 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1) return null;
  const out = 1 - ease(f, o, 10);
  if (out < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'baseline', color: C.ink, opacity: out }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>
          <Tex tex={/^(=|\\times|\\cdot|\\div|\\to)/.test(t) ? `{}${t}{}` : t} size={size} />
        </span>
      ))}
    </div>
  );
};

/** Plain text centred on (x, y) (left edge when l). */
const Lb: React.FC<{ x: number; y: number; size?: number; color?: string; s?: number; o?: number; weight?: number; l?: boolean; rot?: boolean; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, s = 0, o, weight = 900, l, rot, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: `${l ? 'translateY(-50%)' : 'translate(-50%,-50%)'}${rot ? ' rotate(-90deg)' : ''}`, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: weight, color }}>{children}</div>
  </A>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; dashed?: boolean; bg?: string; children?: React.ReactNode }> = ({ x, y, w: ww, h, s = 0, o, color, dashed, bg, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: bg ?? C.card, borderRadius: 28, border: color ? `6px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', boxShadow: dashed ? 'none' : '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

const Icon: React.FC<{ x: number; y: number; ok: boolean; s?: number; o?: number; d?: number }> = ({ x, y, ok, s = 0, o, d = 84 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(k, 1.15)})` }}>
        <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
    </A>
  );
};

/** A red strike line across [x1, x2] at y, drawn left to right from s. */
const Strike: React.FC<{ x1: number; x2: number; y: number; s: number; o?: number; wd?: number }> = ({ x1, x2, y, s, o, wd = 8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: x1, top: y - wd / 2, width: (x2 - x1) * p, height: wd, borderRadius: wd, background: RED }} />
    </A>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pill: React.FC<{ x: number; y: number; color: string; s?: number; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s = 0, o, size = 56, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);

/** A prime / number tile centred on (x, y). */
const Tile: React.FC<{ x: number; y: number; v: number | string; color: string; s?: number; o?: number; d?: number; dim?: boolean; moveTo?: [number, number, number, number] }> = ({ x, y, v, color, s = 0, o, d = 112, dim, moveTo }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const out = 1 - ease(f, o ?? NEVER, 10);
  if (p * out < 0.01) return null;
  let cx = x;
  let cy = y;
  if (moveTo) {
    const [tx, ty, a, b] = moveTo; // go to (tx, ty) between frames a and b
    const k = ease(f, a, 10) - ease(f, b, 10);
    cx = x + (tx - x) * k;
    cy = y + (ty - y) * k - 40 * Math.sin(Math.PI * k);
  }
  return (
    <div style={{ position: 'absolute', zIndex: moveTo ? 2 : undefined, left: cx - d / 2, top: cy - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: 24, background: dim ? '#eceef4' : color, color: dim ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: p * out, transform: `scale(${Math.min(1.08, pop(f, s))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.16)' }}>{v}</div>
  );
};

// ---------- figure A: rectangle -> almost-square (3 px per unit, schematic, never labelled with a value for n) ----------
type FL = { tex: string; x: number; y: number; s: number; o?: number; rot?: boolean; size?: number };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => clamp01(x) * clamp01(x) * (3 - 2 * clamp01(x));
const FigA: React.FC<{ sc?: number; ox?: number; oy?: number; d?: number; s: number; mv?: number; mvd?: number; cut?: number; sq?: number; cr?: number; labels?: FL[]; plain?: boolean }> = ({
  sc = 1, ox = 0, oy = 0, d = 150, s, mv, mvd = 80, cut, sq, cr, labels = [],
}) => {
  const f = useCurrentFrame();
  const fixed = mv === undefined;
  const a = ease(f, s, 18);
  const lin = fixed ? 1 : clamp01((f - mv) / mvd);
  const u1 = smooth(lin / 0.3);
  const u2 = smooth((lin - 0.3) / 0.3);
  const u3 = smooth((lin - 0.6) / 0.4);
  const sx = 800 - d / 2;
  const lx = 320;
  const ly = 440 - d / 2;
  const cx = sx + (lx - sx) * u3;
  const cy = lin <= 0.6 ? 620 + (300 - 620) * u1 : 300 + (ly - 300) * u3;
  const rot = 90 * u2;
  const cutP = fixed ? 1 : cut === undefined ? ease(f, mv - 20, 10) : ease(f, cut, 12);
  const sqP = fixed ? ease(f, sq ?? s, 14) : sq === undefined ? 0 : ease(f, sq, 20);
  const crP = fixed ? ease(f, cr ?? s, 14) : cr === undefined ? 0 : ease(f, cr, 14);
  const pulse = cr !== undefined && f > cr ? 1 + 0.35 * Math.max(0, Math.sin(clamp01((f - cr) / 50) * Math.PI)) : 1;
  const sw = 7 * Math.max(1, 0.75 / sc);
  const side = 360 + d;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
        <g transform={`translate(${ox} ${oy}) scale(${sc})`}>
          <rect x={140} y={440} width={360 + d} height={360} fill={GRN} fillOpacity={0.22} />
          <polyline points={`${500 + d},440 140,440 140,800 ${500 + d},800`} fill="none" stroke={GRN} strokeWidth={sw} strokeLinejoin="round" />
          {!fixed && (
            <>
              <rect x={800 - d} y={440} width={d} height={360} fill={GRN} fillOpacity={0.22 * (1 - cutP)} />
              <polyline points={`${500 + d},440 ${800},440 ${800},800 ${500 + d},800`} fill="none" stroke={GRN} strokeOpacity={1 - cutP} strokeWidth={sw} />
            </>
          )}
          {sqP > 0 && <rect x={140} y={440 - d} width={side} height={side} fill="none" stroke={C.ink} strokeOpacity={sqP} strokeWidth={sw} strokeLinejoin="round" />}
          <g transform={`translate(${cx} ${cy}) rotate(${rot}) translate(${-d / 2} -180)`}>
            <rect width={d} height={360} fill={PUR} fillOpacity={0.28 * cutP} stroke={PUR} strokeOpacity={cutP} strokeWidth={sw} />
          </g>
          {!fixed && cutP > 0 && lin < 0.02 && <line x1={800 - d} y1={420} x2={800 - d} y2={820} stroke={C.ink} strokeWidth={sw * 0.7} strokeDasharray="14 10" opacity={cutP} />}
          {crP > 0 && <rect x={500 + (d - d * pulse) / 2} y={440 - d + (d - d * pulse) / 2} width={d * pulse} height={d * pulse} fill="#fff" fillOpacity={0.6 * crP} stroke={RED} strokeOpacity={crP} strokeWidth={sw} strokeDasharray="16 11" />}
        </g>
      </svg>
      {labels.map((l, i) => (
        <A key={i} s={l.s} o={l.o}>
          <div style={{ position: 'absolute', left: ox + l.x * sc, top: oy + l.y * sc, transform: `translate(-50%,-50%)${l.rot ? ' rotate(-90deg)' : ''}`, whiteSpace: 'nowrap', color: C.ink }}>
            <Tex tex={l.tex} size={l.size ?? 52} />
          </div>
        </A>
      ))}
    </>
  );
};

// ---------- question card ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i>{children}</i>;
const QCard: React.FC<{ x: number; y: number; w: number; size: number; h: number; m1?: number; m2?: number; m3?: number; s?: number }> = ({ x, y, w: ww, size, h, m1 = NEVER, m2 = NEVER, m3 = NEVER, s = 2 }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  const c = ease(f, m3, 18);
  return (
    <Card x={x} y={y} w={ww} h={h} s={s}>
      <div style={{ padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
        For <span style={hl(b)}>how many</span> positive integers <I>n</I> is{' '}
        <span style={{ ...hl(a), whiteSpace: 'nowrap' }}><I>n</I><sup style={{ fontSize: '0.65em' }}>2</sup> + 2024<I>n</I></span> a{' '}
        <span style={hl(c)}>perfect square</span>?
      </div>
    </Card>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; size: number; h: number; m1?: number; m2?: number; s?: number }> = ({ x, y, w: ww, size, h, m1 = NEVER, m2 = NEVER, s = 2 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={ww} h={h} s={s}>
      <div style={{ padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
        For <span style={hl(ease(f, m2, 18))}>how many</span> positive integers <I>n</I> is <span style={{ ...hl(ease(f, m1, 18)), whiteSpace: 'nowrap' }}><I>n</I>(<I>n</I> + 60)</span> a perfect square?
      </div>
    </Card>
  );
};
const CH = ['13', '14', '26', '27', '45'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number; hot?: (i: number) => number }> = ({ x, y, start, hot, size = 56, w: ww = 235, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: hot && f >= hot(i) ? `0 0 0 6px ${C.primarySoft}` : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.62), marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const fs = w(scene, 0, 'forty five');
  return (
    <>
      <Eq x={520} y={300} tex="1" size={120} s={0} c />
      <Eq x={624} y={300} tex={T`\times`} size={120} s={0} c />
      <Eq x={840} y={300} tex="2025" size={120} s={w(scene, 0, 'two thousand')} c />
      <Lb x={1190} y={420} size={60} color={C.muted} s={fs + 14} weight={800}>a perfect square</Lb>
      <Eq x={1020} y={300} tex={T`= {\color{#0cc281}45^2}`} size={120} s={fs} />
      <Icon x={1660} y={300} ok s={fs + 8} d={110} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M520 400 C 560 470, 800 470, 840 400" stroke={PUR} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="600" strokeDashoffset={600 * (1 - ease(useCurrentFrame(), w(scene, 0, 'two thousand'), 20))} />
        <polygon points="840,400 818,418 834,432" fill={PUR} opacity={ease(useCurrentFrame(), w(scene, 0, 'two thousand') + 14, 6)} />
      </svg>
      <Lb x={680} y={500} size={64} color={PUR} s={w(scene, 0, 'two thousand')}>+ 2024</Lb>
      <Card x={400} y={620} w={1120} h={180} s={st(scene, 1)} color={C.muted} dashed bg="rgba(255,255,255,0.6)">
        <div style={{ lineHeight: '168px', textAlign: 'center' }}><Tex tex={T`{\color{#ef4343}?} \times ({\color{#ef4343}?} + 2024)`} size={96} /></div>
      </Card>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={160} y={130} w={1600} size={68} h={250} m1={w(scene, 0, 'take n squared')} m2={w(scene, 1, 'how many')} m3={w(scene, 1, 'perfect square')} s={0} />
    <Chips x={287} y={560} start={(i) => 6 + i * 4} hot={(i) => [w(scene, 3, 'a thirteen', 1), w(scene, 3, 'b fourteen', 1), w(scene, 3, 'c twenty six', 2), w(scene, 4, 'd twenty seven', 2), w(scene, 4, 'e forty five', 2)][i] - 6} size={60} w={250} />
  </>
);

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const B = en(scene, 1);
  return (
    <>
      <EqP x={960} y={190} c size={72} parts={[[T`n^2 + 2024n`, w(scene, 0, 'both parts')], [T`= \boxed{n}\,(n + 2024)`, w(scene, 0, 'times the quantity')]]} />
      <Lb x={960} y={300} size={52} color={GRN} s={w(scene, 0, 'share an n')}>the shared n</Lb>
      <EqP x={140} y={430} size={64} parts={[[T`n = 1:\;\; 1 \times 2025 = 45^2`, w(scene, 1, 'equals one')]]} o={B} />
      <Icon x={1250} y={430} ok s={w(scene, 1, 'works')} o={B} d={80} />
      <EqP x={140} y={550} size={64} parts={[[T`n = 2:\;\; 2 \times 2026`, w(scene, 1, 'equals two')], [T`= 4052`, w(scene, 1, 'four thousand')]]} o={B} />
      <EqP x={140} y={670} size={60} parts={[[T`63^2 = 3969 < 4052 < 4096 = 64^2`, w(scene, 1, 'which isn\'t')]]} o={B} />
      <Lb x={140} y={780} size={52} color={RED} s={w(scene, 1, 'a perfect square')} o={B} l>not a perfect square</Lb>
      <Icon x={1250} y={550} ok={false} s={w(scene, 1, 'a perfect square')} o={B} d={80} />
      <Pill x={960} y={420} color={PUR} s={st(scene, 2)} size={64}>how many?</Pill>
      <Chips x={287} y={730} start={() => st(scene, 2)} size={60} w={250} />
      <Eq x={960} y={580} tex={T`n = 1,\;\; ?,\;\; ?,\;\; \ldots`} size={104} s={w(scene, 2, 'how many')} c />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={54} h={212} s={0} />
    <Chips x={100} y={560} start={() => 0} size={48} w={200} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-picture ==============================
const Pic: SceneComponent = ({ scene }) => {
  const mv = w(scene, 1, 'turn') - 15;
  const nplus = w(scene, 2, 'n plus');
  const labels: FL[] = [
    { tex: N, x: 100, y: 620, s: w(scene, 0, 'n tall'), o: nplus, rot: true },
    { tex: T`${N} + 2024`, x: 470, y: 842, s: w(scene, 0, 'n plus'), o: mv },
    { tex: tv('1012'), x: 725, y: 405, s: w(scene, 1, 'one thousand'), o: mv + 30 },
    { tex: T`${N}(${N} + 2024)`, x: 395, y: 620, s: w(scene, 0, 'wide'), o: mv },
    { tex: T`${N} + ${tv('1012')}`, x: 395, y: 842, s: nplus },
    { tex: T`${N} + ${tv('1012')}`, x: 100, y: 545, s: nplus + 12, rot: true },
    { tex: tr('1012^2'), x: 575, y: 245, s: w(scene, 3, 'one thousand', 0, 1) },
  ];
  return (
    <>
      <FigA oy={-40} s={w(scene, 0, 'rectangle')} mv={mv} cut={w(scene, 1, 'cut')} sq={w(scene, 2, 'square')} cr={w(scene, 2, 'corner')} labels={labels} />
      <Lb x={1100} y={700} size={48} color={C.muted} s={w(scene, 0, 'rectangle')} weight={700} l>not to scale</Lb>
      <Lb x={900} y={165} size={48} color={C.muted} s={nplus} l weight={700}>bottom: cut off the 1012</Lb>
      <Eq x={900} y={235} tex={T`${N} + 2024 - 1012 = ${N} + ${tv('1012')}`} size={58} s={nplus} />
      <Lb x={900} y={330} size={48} color={C.muted} s={nplus + 12} l weight={700}>left: the strip adds 1012</Lb>
      <Eq x={900} y={395} tex={T`${N} + ${tv('1012')}`} size={58} s={nplus + 14} />
      <Eq x={730} y={560} tex={T`${N}(${N} + 2024) = (${N} + ${tv('1012')})^2 - ${tr('1012^2')}`} size={56} s={w(scene, 3, 'its area')} />
    </>
  );
};

// ============================== sol1-factor ==============================
const Factor: SceneComponent = ({ scene }) => {
  const small: FL[] = [
    { tex: T`${N} + ${tv('1012')}`, x: 395, y: 866, s: -10 },
    { tex: tr('1012^2'), x: 810, y: 365, s: -10, size: 48 },
  ];
  const L3 = st(scene, 3);
  return (
    <>
      <FigA sc={0.55} ox={43} oy={150} s={-10} labels={small} />
      <Eq x={640} y={170} tex={T`${N}(${N} + 2024) = ${ta('m^2')}`} size={64} s={w(scene, 0, 'let\'s call')} />
      <Eq x={640} y={290} tex={T`(${N} + ${tv('1012')})^2 - ${tr('1012^2')} = ${ta('m^2')}`} size={64} s={w(scene, 1, 'n plus')} />
      <Eq x={640} y={410} tex={T`(${N} + ${tv('1012')})^2 - ${ta('m^2')} = ${tr('1012^2')}`} size={64} s={w(scene, 1, 'is that')} />
      <Eq x={640} y={560} tex={T`\underbrace{(${N} + 1012 - ${ta('m')})}_{\normalsize\text{difference}}\,\underbrace{(${N} + 1012 + ${ta('m')})}_{\normalsize\text{sum}} = 1012^2`} size={58} s={w(scene, 2, 'difference')} o={L3 + 20} />
      <Eq x={640} y={560} tex={T`\underbrace{(${N} + 1012 - ${ta('m')})}_{\normalsize p}\,\underbrace{(${N} + 1012 + ${ta('m')})}_{\normalsize q} = 1012^2`} size={58} s={L3 + 20} />
      <EqP x={640} y={765} size={76} parts={[[T`p \cdot q`, w(scene, 3, 'p times q')], [T`= 1012^2`, w(scene, 3, 'one thousand')]]} />
    </>
  );
};

// ============================== sol1-even ==============================
const Even: SceneComponent = ({ scene }) => {
  const B = st(scene, 3);
  const Cd: React.FC<{ y: number; s: number; o?: number; grey?: boolean; children: React.ReactNode }> = ({ y, s, o, grey, children }) => (
    <Card x={960} y={y} w={820} h={96} s={s} o={o ?? B} color={grey ? C.muted : GRN} dashed={grey} bg={grey ? 'rgba(255,255,255,0.5)' : undefined}>
      <div style={{ lineHeight: '84px', textAlign: 'center', fontSize: 54, fontWeight: 900, color: grey ? C.muted : C.ink }}>{children}</div>
    </Card>
  );
  const canc = w(scene, 0, 'cancels');
  return (
    <>
      <Eq x={120} y={170} tex={T`p = ${N} + 1012 - ${ta('m')}`} size={64} s={w(scene, 0, 'p and')} o={canc} />
      <Eq x={120} y={280} tex={T`q = ${N} + 1012 + ${ta('m')}`} size={64} s={w(scene, 0, 'p and', 0, 0, 8)} o={canc} />
      <Eq x={120} y={170} tex={T`p = ${N} + 1012 \,\color{#d98200}{\cancel{-m}}`} size={64} s={canc} o={B} />
      <Eq x={120} y={280} tex={T`q = ${N} + 1012 \,\color{#d98200}{\cancel{+m}}`} size={64} s={canc} o={B} />
      <EqP x={120} y={420} size={68} parts={[[T`p + q`, w(scene, 0, 'add p')], [T`= 2(${N} + 1012)`, w(scene, 0, 'two times')]]} o={B} />
      <Cd y={140} s={w(scene, 1, 'both odd')}>odd + odd</Cd>
      <Cd y={260} s={w(scene, 1, 'both even')}>even + even</Cd>
      <Cd y={380} s={w(scene, 1, 'even total')} grey>odd + even = odd</Cd>
      <Strike x1={1000} x2={1740} y={188} s={w(scene, 2, 'so both')} o={B} />
      <Lb x={1370} y={540} size={54} s={w(scene, 2, 'two odd')} o={B}>odd × odd = odd</Lb>
      <Lb x={1370} y={620} size={54} color={RED} s={w(scene, 2, 'an even')} o={B}>but 1012² is even</Lb>
      <Card x={560} y={535} w={800} h={250} s={w(scene, 4, 'and the')} color={GRN} />
      <EqP x={960} y={235} c size={72} parts={[[T`\dfrac{p}{2} \cdot \dfrac{q}{2}`, w(scene, 3, 'multiply')], [T`= \dfrac{1012^2}{4}`, w(scene, 3, 'multiply', 0, 0, 14)], [T`= 506^2`, w(scene, 3, 'five hundred six')]]} o={B + 400} />
      <Eq x={960} y={425} tex={T`u = p \div 2, \qquad v = q \div 2`} size={66} s={w(scene, 3, 'in half')} c />
      <Eq x={960} y={600} tex={T`u \cdot v = 506^2`} size={76} s={w(scene, 3, 'five hundred six')} c />
      <EqP x={960} y={725} c size={76} parts={[[T`u + v`, w(scene, 4, 'halves add')], [T`= ${N} + ${tv('1012')}`, w(scene, 4, 'n plus')]]} />
    </>
  );
};

// ============================== sol1-count ==============================
const Dial: React.FC<{ cx: number; prime: number; sel: number; s: number; chipS: [number, number, number]; selS: number; lblS: number }> = ({ cx, prime, sel, s, chipS, selS, lblS }) => {
  const f = useCurrentFrame();
  const col = PRIME_COL[prime];
  return (
    <>
      <Card x={cx - 215} y={170} w={430} h={380} s={s} color={col} />
      <Tile x={cx} y={270} v={prime} color={col} s={s} d={104} />
      {[0, 1, 2].map((k) => {
        const on = k === sel && f >= selS;
        return (
          <div key={k} style={{ position: 'absolute', left: cx - 185 + k * 128, top: 360, width: 114, height: 100, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${on ? col : '#cfd4e2'}`, background: on ? col : '#fff', color: on ? '#fff' : C.ink, opacity: ease(f, chipS[k], 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>{k}</div>
        );
      })}
      <Lb x={cx} y={505} size={48} color={C.muted} s={lblS} weight={800}>copies of {prime}</Lb>
    </>
  );
};
const Count: SceneComponent = ({ scene }) => {
  const L1 = st(scene, 1);
  const L2 = st(scene, 2);
  const L3 = st(scene, 3);
  const two = w(scene, 1, 'is two');
  const sq = w(scene, 1, 'square it');
  const tiles: [number, number][] = [[2, 0], [2, 1], [11, 0], [11, 1], [23, 0], [23, 1]];
  const tileS = [sq, sq + 8, sq + 16, sq + 24, sq + 32, sq + 40].map((v, i) => (i < 2 ? v : v)).map((v, i) => Math.min(v, w(scene, 1, 'each prime') + i * 6));
  return (
    <>
      <Card x={160} y={150} w={1600} h={300} s={0} o={L1} color={GRN} />
      <Eq x={960} y={230} tex={T`u \cdot v = 506^2 \qquad u + v = ${N} + ${tv('1012')}`} size={64} s={0} o={L1} c />
      <Eq x={960} y={370} tex={T`${N} = u + v - 1012`} size={80} s={w(scene, 0, 'every n')} o={L1} c />
      <EqP x={960} y={250} c size={80} parts={[[T`506`, w(scene, 1, 'five hundred six')], [T`= {\color{#7b61ff}2}`, two], [T`\cdot {\color{#d98200}11}`, w(scene, 1, 'eleven')], [T`\cdot {\color{#3c83f6}23}`, w(scene, 1, 'twenty three', 1)]]} o={L2} />
      <Eq x={120} y={470} tex={T`506^2 =`} size={80} s={sq} o={L2} />
      {tiles.map(([p, k], i) => <Tile key={i} x={520 + (Math.floor(i / 2) * 2 + k) * 132 + (Math.floor(i / 2)) * 28} y={470} v={p} color={PRIME_COL[p]} s={tileS[i]} o={L2} />)}
      <Dial cx={420} prime={2} sel={1} s={w(scene, 2, 'build a')} chipS={[w(scene, 2, 'zero'), w(scene, 2, 'one'), w(scene, 2, 'two')]} selS={w(scene, 2, 'each prime')} lblS={w(scene, 2, 'each prime')} />
      <Dial cx={960} prime={11} sel={2} s={w(scene, 2, 'build a')} chipS={[w(scene, 2, 'zero'), w(scene, 2, 'one'), w(scene, 2, 'two')]} selS={w(scene, 2, 'each prime')} lblS={w(scene, 2, 'each prime')} />
      <Dial cx={1500} prime={23} sel={0} s={w(scene, 2, 'build a')} chipS={[w(scene, 2, 'zero'), w(scene, 2, 'one'), w(scene, 2, 'two')]} selS={w(scene, 2, 'each prime')} lblS={w(scene, 2, 'each prime')} />
      <EqP x={960} y={640} c size={64} parts={[[T`{\color{#7b61ff}2} \cdot {\color{#d98200}11} \cdot {\color{#d98200}11} = 242`, w(scene, 2, 'each prime')]]} />
      <Lb x={960} y={745} size={56} color={PUR} s={w(scene, 2, 'three choices')} o={L3}>3 choices for every prime</Lb>
      <EqP x={960} y={760} c size={92} parts={[[T`3`, w(scene, 3, 'three')], [T`\times 3`, w(scene, 3, 'times three')], [T`\times 3`, w(scene, 3, 'times three', 0, 1)], [T`= {\color{#0cc281}27}`, w(scene, 3, 'twenty seven')]]} />
      <Lb x={1340} y={765} size={52} color={C.muted} s={w(scene, 3, 'factors')} l>factors</Lb>
    </>
  );
};

// ============================== sol1-pairs ==============================
const PAIRS: [number, number][] = [[1, 256036], [2, 128018], [4, 64009], [11, 23276], [22, 11638], [23, 11132], [44, 5819], [46, 5566], [92, 2783], [121, 2116], [242, 1058], [253, 1012], [484, 529]];
const NS = PAIRS.map(([u, v]) => u + v - 1012);
const ROWS: { u: number; v: number; n: number; bad?: boolean }[] = [...PAIRS.map(([u, v], i) => ({ u, v, n: NS[i] })), { u: 506, v: 506, n: 0, bad: true }];
const rowPos = (i: number) => ({ bx: i < 7 ? 100 : 1000, y: 255 + 74 * (i % 7) });
const PairTable: React.FC<{ s: number; stagger: number; nS: number; nStag: number; o?: number; hot?: number; hdrS: number; showN: boolean }> = ({ s, stagger, nS, nStag, o, hot, hdrS, showN }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[100, 1000].map((bx) => (
        <div key={bx}>
          <Eq x={bx + 110} y={175} tex="u" size={56} s={hdrS} o={o} c />
          <Eq x={bx + 380} y={175} tex="v" size={56} s={hdrS} o={o} c />
          {showN && <Eq x={bx + 665} y={175} tex={N} size={56} s={nS - 6} o={o} c />}
        </div>
      ))}
      {ROWS.map((r, i) => {
        const { bx, y } = rowPos(i);
        const rs = s + i * stagger;
        const ns = nS + i * nStag;
        const lit = hot !== undefined && i === 12 && f >= hot;
        return (
          <div key={i}>
            <A s={rs} o={o}>
              <div style={{ position: 'absolute', left: bx, top: y - 33, width: 800, height: 66, borderRadius: 18, boxSizing: 'border-box', background: lit ? 'rgba(12,194,129,0.16)' : C.card, border: lit ? `5px solid ${GRN}` : 'none', boxShadow: '0 3px 10px rgba(30,40,80,0.07)' }} />
            </A>
            <Eq x={bx + 110} y={y} tex={r.bad ? T`{\color{#8a91a0}${r.u}}` : String(r.u)} size={52} s={rs} o={o} c />
            <Eq x={bx + 380} y={y} tex={r.bad ? T`{\color{#8a91a0}${r.v}}` : String(r.v)} size={52} s={rs} o={o} c />
            {showN && <Eq x={bx + 665} y={y} tex={r.bad ? tr('0') : tg(String(r.n))} size={52} s={ns} o={o} c />}
            {r.bad && <Strike x1={bx + 24} x2={bx + 776} y={y} s={rs + 6} o={o} wd={7} />}
          </div>
        );
      })}
    </>
  );
};
const Pairs: SceneComponent = ({ scene }) => {
  const L1 = st(scene, 1);
  const L2 = st(scene, 2);
  const L3 = st(scene, 3);
  const L4 = st(scene, 4);
  const L5 = st(scene, 5);
  const bigger = w(scene, 2, 'bigger');
  const r1 = w(scene, 2, 'same product');
  const r2 = w(scene, 2, 'moving');
  const r3 = w(scene, 2, 'farther');
  return (
    <>
      <EqP x={960} y={290} c size={104} parts={[[T`506`, w(scene, 0, 'five hundred six')], [T`\cdot 506`, w(scene, 0, 'itself')]]} o={L1} />
      <EqP x={960} y={450} c size={72} parts={[[T`506 + 506 - 1012`, w(scene, 0, 'makes n')], [T`= 0`, w(scene, 0, 'zero')]]} o={L1} />
      <Strike x1={700} x2={1220} y={290} s={w(scene, 0, 'cross')} o={L1} />
      <Lb x={960} y={590} size={56} color={RED} s={w(scene, 0, 'isn\'t positive')} o={L1}>n must be positive</Lb>
      <PairTable s={w(scene, 1, 'make')} stagger={3} nS={0} nStag={0} o={L2} hdrS={w(scene, 1, 'make') - 4} showN={false} />
      <EqP x={960} y={790} c size={64} o={L2} parts={[[T`27 - 1`, st(scene, 1) + 4], [T`= 26`, w(scene, 1, 'twenty six')], [T`\;\to\; 26 \div 2`, w(scene, 1, 'make')], [T`= {\color{#0cc281}13}`, w(scene, 1, 'thirteen')]]} />
      <EqP x={960} y={220} c size={64} o={L3} parts={[[T`6 \cdot 6 = 36`, r1], [T`\to`, r1 + 8], [T`6 + 6 = 12`, r1 + 12]]} />
      <EqP x={960} y={340} c size={64} o={L3} parts={[[T`4 \cdot 9 = 36`, r2], [T`\to`, r2 + 8], [T`4 + 9 = 13`, r2 + 12]]} />
      <EqP x={960} y={460} c size={64} o={L3} parts={[[T`1 \cdot 36 = 36`, r3], [T`\to`, r3 + 8], [T`1 + 36 = 37`, r3 + 12]]} />
      <Lb x={1640} y={400} size={52} color={PUR} s={bigger} o={L3}>bigger sum</Lb>
      <Eq x={960} y={620} tex={T`(u + v)^2 = (v - u)^2 + 4uv`} size={58} s={bigger} o={L3} c />
      <PairTable s={L3} stagger={0} nS={w(scene, 3, 'every n') - 10} nStag={2} hdrS={L3} showN hot={w(scene, 4, 'four hundred')} />
      <Eq x={960} y={790} tex={T`${N}(${N} + 2024) = (v - u)^2 \;\text{: a perfect square}`} size={60} s={w(scene, 3, 'sums')} o={L4} c />
      <EqP x={960} y={790} c size={60} o={L5} parts={[[T`484 + 529 = 1013`, w(scene, 4, 'four hundred')], [T`1013 - 1012 = 1`, w(scene, 4, 'is one thousand')], [T`1 \times 2025 = 45^2`, w(scene, 4, 'n equals one')]]} gap={50} />
      <Pill x={960} y={798} color={OK} s={w(scene, 5, 'the answer')} size={64}>A · 13 ✓</Pill>
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

// ============================== sol2-deal ==============================
const DX = (i: number) => 440 + i * 142;
const DECK: [number, number][] = [[2, 0], [2, 1], [2, 2], [2, 3], [11, 0], [11, 1], [23, 0], [23, 1]];
const Deal: SceneComponent = ({ scene }) => {
  const goP = w(scene, 2, 'goes to');
  const goQ = w(scene, 2, 'or to', 1);
  const lock = w(scene, 3, 'at least');
  const trays = (
    <>
      <Card x={110} y={190} w={760} h={250} s={w(scene, 0, 'p times')} color={PUR} />
      <Card x={1050} y={190} w={760} h={250} s={w(scene, 0, 'times q')} color={BLU} />
      <Eq x={140} y={236} tex="p" size={64} s={w(scene, 0, 'p times')} />
      <Eq x={1080} y={236} tex="q" size={64} s={w(scene, 0, 'times q')} />
    </>
  );
  return (
    <>
      <EqP x={960} y={132} c size={68} parts={[[T`p \cdot q`, w(scene, 0, 'p times')], [T`= 1012^2`, st(scene, 1) + 4]]} />
      <Eq x={1560} y={145} tex={T`1012 = 2 \cdot 2 \cdot 11 \cdot 23`} size={48} s={w(scene, 1, 'one thousand')} c />
      {trays}
      {DECK.map(([p, k], i) => {
        const cardS = k === 0 && p === 2 ? w(scene, 1, 'four twos') : p === 2 ? w(scene, 1, 'four twos') + k * 10 : p === 11 ? w(scene, 1, 'two elevens') + k * 10 : w(scene, 1, 'twenty threes') + k * 10;
        let mt: [number, number, number, number] | undefined;
        if (i === 0) mt = [340, 340, goP, goP + 30];
        if (i === 1) mt = [1280, 340, goQ, goQ + 30];
        const x = DX(i);
        return <Tile key={i} x={x} y={520} v={p} color={PRIME_COL[p]} s={cardS} d={112} moveTo={mt} o={i < 2 ? lock : undefined} />;
      })}
      {/* locked: one 2 in each tray from "each gets at least one two" */}
      <Tile x={340} y={340} v={2} color={PUR} s={lock} d={112} />
      <Tile x={1280} y={340} v={2} color={PUR} s={lock + 10} d={112} />
      <Lb x={140} y={650} size={52} s={w(scene, 3, 'p holds')} l>2s in p:</Lb>
      {[1, 2, 3].map((k) => <Chip key={k} x={500 + (k - 1) * 130} y={650} v={k} color={PUR} s={w(scene, 3, ['one', 'two', 'three'][k - 1], 0, k === 3 ? 0 : 1)} />)}
      <Lb x={140} y={740} size={52} s={w(scene, 4, 'elevens')} l>11s in p:</Lb>
      {[0, 1, 2].map((k) => <Chip key={k} x={500 + k * 130} y={740} v={k} color={AMB} s={w(scene, 4, ['zero', 'one', 'two'][k])} />)}
      <Lb x={1000} y={740} size={52} s={w(scene, 4, 'twenty threes')} l>23s in p:</Lb>
      {[0, 1, 2].map((k) => <Chip key={k} x={1400 + k * 130} y={740} v={k} color={BLU} s={w(scene, 4, 'twenty threes') + 14 + k * 8} />)}
    </>
  );
};
const Chip: React.FC<{ x: number; y: number; v: number; color: string; s: number }> = ({ x, y, v, color, s }) => (
  <A s={s}>
    <div style={{ position: 'absolute', left: x, top: y - 42, width: 110, height: 84, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${color}`, color, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
  </A>
);

// ============================== sol2-finish ==============================
const TrayRow: React.FC<{ y: number; p: number[]; q: number[]; s: number; o?: number; grey?: boolean }> = ({ y, p, q, s, o, grey }) => {
  const lw = Math.max(620, 100 * p.length + 140);
  const rx = 110 + lw + 60;
  return (
    <>
      <Card x={110} y={y - 70} w={lw} h={140} s={s} o={o} color={grey ? C.muted : PUR} dashed={grey} bg="rgba(255,255,255,0.6)" />
      <Card x={rx} y={y - 70} w={1810 - rx} h={140} s={s} o={o} color={grey ? C.muted : BLU} dashed={grey} bg="rgba(255,255,255,0.6)" />
      <Lb x={150} y={y} size={56} color={grey ? C.muted : C.ink} s={s} o={o} l>p</Lb>
      <Lb x={rx + 40} y={y} size={56} color={grey ? C.muted : C.ink} s={s} o={o} l>q</Lb>
      {p.map((v, i) => <Tile key={`p${i}`} x={270 + i * 100} y={y} v={v} color={PRIME_COL[v]} s={s + i * 3} o={o} d={90} dim={grey} />)}
      {q.map((v, i) => <Tile key={`q${i}`} x={rx + 160 + i * 100} y={y} v={v} color={PRIME_COL[v]} s={s + i * 3} o={o} d={90} dim={grey} />)}
    </>
  );
};
const Finish: SceneComponent = ({ scene }) => {
  const L1 = st(scene, 1);
  const L2 = st(scene, 2);
  const L3 = st(scene, 3);
  const L4 = st(scene, 4);
  const tie = w(scene, 1, 'p equals');
  return (
    <>
      <EqP x={960} y={400} c size={104} parts={[[T`3`, w(scene, 0, 'three')], [T`\times 3`, w(scene, 0, 'times three')], [T`\times 3`, w(scene, 0, 'times three', 0, 1)], [T`= {\color{#0cc281}27}`, w(scene, 0, 'twenty seven')]]} o={L1} />
      <Lb x={960} y={540} size={56} color={C.muted} s={w(scene, 0, 'ways')} o={L1}>ways to deal</Lb>
      <TrayRow y={230} p={[2, 2, 11, 23]} q={[2, 2, 11, 23]} s={w(scene, 1, 'perfect tie')} o={L2} />
      <EqP x={960} y={420} c size={72} parts={[[T`p = q = 1012`, tie], [T`\;\Rightarrow\; m = 0`, w(scene, 1, 'm is')], [T`,\; n = 0`, w(scene, 1, 'n is')]]} o={L2} />
      <Strike x1={90} x2={1830} y={230} s={w(scene, 1, 'throw')} o={L2} />
      <Icon x={1740} y={420} ok={false} s={w(scene, 1, 'throw')} o={L2} d={80} />
      <TrayRow y={230} p={[2, 11]} q={[2, 2, 2, 11, 23, 23]} s={st(scene, 2) + 4} o={L3} />
      <EqP x={960} y={420} c size={68} parts={[[T`q = p + 2m`, w(scene, 2, 'q must')], [T`\;\Rightarrow\; {\color{#0cc281}p < q}`, w(scene, 2, 'bigger')]]} o={L3} />
      <TrayRow y={600} p={[2, 2, 2, 11, 23, 23]} q={[2, 11]} s={w(scene, 2, 'half')} o={L3} grey />
      <Lb x={960} y={745} size={52} color={C.muted} s={w(scene, 2, 'half')} o={L3}>the mirror: p &gt; q, not allowed</Lb>
      <EqP x={960} y={400} c size={110} parts={[[T`26 \div 2`, w(scene, 3, 'half')], [T`= {\color{#0cc281}13}`, w(scene, 3, 'thirteen')]]} o={L4} />
      <Chime at={lineEnd(scene, 3)} />
      <Card x={140} y={300} w={760} h={260} s={w(scene, 4, 'halving')} color={GRN}>
        <div style={{ textAlign: 'center', paddingTop: 36, fontSize: 60, fontWeight: 900 }}>Halve first:<div style={{ color: GRN, fontSize: 70, marginTop: 14 }}>smaller numbers</div></div>
      </Card>
      <Card x={1020} y={300} w={760} h={260} s={w(scene, 4, 'dealing')} color={PUR}>
        <div style={{ textAlign: 'center', paddingTop: 36, fontSize: 60, fontWeight: 900 }}>Deal the primes:<div style={{ color: PUR, fontSize: 70, marginTop: 14 }}>no halving</div></div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Trap: React.FC<{ x: number; y: number; head: string; s: number; children?: React.ReactNode }> = ({ x, y, head, s, children }) => (
  <Card x={x} y={y} w={880} h={330} s={s} color={RED}>
    <div style={{ position: 'absolute', left: 26, top: 14, fontSize: 60, fontWeight: 900, color: RED }}>{head}</div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => (
  <>
    <Trap x={50} y={130} head="B · 14" s={w(scene, 0, 'choice')} />
    <Eq x={80} y={272} tex={T`13 + 1 = 14`} size={60} s={w(scene, 0, 'fourteen')} />
    <Eq x={80} y={352} tex={T`506 \cdot 506 \to n = ${tr('0')}`} size={56} s={w(scene, 0, 'equal factors')} />
    <Lb x={80} y={418} size={48} color={RED} s={w(scene, 0, 'is zero')} l>that n is zero</Lb>
    <Trap x={990} y={130} head="C · 26" s={w(scene, 1, 'choice')} />
    <Eq x={1020} y={272} tex={T`13 \times 2 = 26`} size={60} s={w(scene, 1, 'twenty six')} />
    <Eq x={1020} y={352} tex={T`484 \cdot 529`} size={52} s={w(scene, 1, 'once')} />
    <Eq x={1450} y={352} tex={T`529 \cdot 484`} size={52} s={w(scene, 1, 'each order')} />
    <Lb x={1020} y={418} size={48} color={RED} s={w(scene, 1, 'order')} l>the same n, counted twice</Lb>
    <Trap x={50} y={490} head="D · 27" s={w(scene, 2, 'choice')} />
    <Eq x={80} y={632} tex={T`3 \times 3 \times 3 = 27`} size={60} s={w(scene, 2, 'twenty seven')} />
    <Lb x={80} y={712} size={48} color={C.muted} s={w(scene, 2, 'every factor')} l weight={800}>27 factors of 506²</Lb>
    <Lb x={80} y={778} size={48} color={RED} s={w(scene, 2, 'takes two')} l>2 factors make 1 n</Lb>
    <Trap x={990} y={490} head="E · 45" s={w(scene, 3, 'choice')} />
    <Eq x={1020} y={628} tex={T`1012^2 = 2^4 \cdot 11^2 \cdot 23^2`} size={52} s={w(scene, 3, 'one thousand')} />
    <Eq x={1020} y={698} tex={T`5 \times 3 \times 3 = 45`} size={58} s={w(scene, 3, 'counts every', 1)} />
    <Lb x={1490} y={702} size={48} color={C.muted} s={w(scene, 3, 'counts every', 1) + 10} l weight={800}>(0 to 4 twos: 5)</Lb>
    <Lb x={1020} y={774} size={48} color={RED} s={w(scene, 3, 'odd ones')} l>odd p: not allowed</Lb>
  </>
);

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => (
  <VCard x={160} y={170} w={1600} size={72} h={262} m1={w(scene, 0, 'n plus')} m2={w(scene, 1, 'how many')} s={0} />
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={130} w={1150} size={54} h={212} s={0} />
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={260} y={470} width={620} height={240} fill={GRN} fillOpacity={0.22} stroke={GRN} strokeWidth={7} />
    </svg>
    <Lb x={205} y={590} size={60} s={0} rot><Tex tex={N} size={60} /></Lb>
    <Eq x={570} y={770} tex={T`${N} + 60`} size={60} c />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-answer ==============================
type VRow = { uv: string; sum: string; n: string; ok: boolean; s: number; nS: number };
const VAns: SceneComponent = ({ scene }) => {
  const L1 = st(scene, 1);
  const L2 = st(scene, 2);
  const L3 = st(scene, 3);
  const eight = w(scene, 3, 'eight');
  const four = w(scene, 3, 'four pairs', 0);
  const rows: VRow[] = [
    { uv: T`15 \cdot 15`, sum: '30', n: '0', ok: false, s: st(scene, 3), nS: w(scene, 3, 'n is') },
    { uv: T`1 \cdot 225`, sum: '226', n: '196', ok: true, s: eight, nS: four },
    { uv: T`3 \cdot 75`, sum: '78', n: '48', ok: true, s: eight + 6, nS: four + 6 },
    { uv: T`5 \cdot 45`, sum: '50', n: '20', ok: true, s: eight + 12, nS: four + 12 },
    { uv: T`9 \cdot 25`, sum: '34', n: '4', ok: true, s: eight + 18, nS: four + 18 },
  ];
  const ys = [300, 395, 490, 585, 680];
  const cx = [700, 1080, 1440];
  const labels: FL[] = [
    { tex: T`${N} + ${tv('30')}`, x: 365, y: 860, s: w(scene, 0, 'half of') + 10 },
    { tex: T`${N} + ${tv('30')}`, x: 84, y: 575, s: w(scene, 0, 'half of') + 16, rot: true },
    { tex: tr('30^2'), x: 545, y: 300, s: w(scene, 0, 'thirty squared'), o: w(scene, 0, 'nine hundred'), size: 52 },
    { tex: tr('900'), x: 545, y: 300, s: w(scene, 0, 'nine hundred'), size: 52 },
  ];
  return (
    <>
      <FigA sc={0.62} ox={44} oy={120} d={90} s={st(scene, 0)} labels={labels} />
      <Eq x={560} y={150} tex={T`(${N} + ${tv('30')})^2 - ${ta('m^2')} = ${tr('900')}`} size={64} s={w(scene, 0, 'nine hundred')} o={L2} />
      <EqP x={1200} y={340} c size={66} parts={[[T`u \cdot v`, w(scene, 1, 'halves')], [T`= \dfrac{900}{4}`, w(scene, 1, 'multiply')], [T`= 225`, w(scene, 1, 'two hundred')], [T`= 15^2`, w(scene, 1, 'fifteen')]]} o={L2} />
      <Eq x={1200} y={520} tex={T`u + v = ${N} + ${tv('30')}`} size={72} s={w(scene, 1, 'halves')} o={L2} c />
      <EqP x={1200} y={430} c size={72} parts={[[T`15^2`, w(scene, 2, 'fifteen')], [T`= 3^2`, w(scene, 2, 'three')], [T`\cdot 5^2`, w(scene, 2, 'five')]]} o={L3} />
      <EqP x={1200} y={590} c size={84} parts={[[T`3`, w(scene, 2, 'three times three')], [T`\times 3`, w(scene, 2, 'three times three', 2)], [T`= {\color{#0cc281}9}`, w(scene, 2, 'nine')]]} o={L3} />
      <Lb x={1200} y={700} size={52} color={C.muted} s={w(scene, 2, 'factors')} o={L3}>factors of 15²</Lb>
      <Eq x={cx[0]} y={205} tex={T`u \cdot v`} size={60} s={L3} c />
      <Eq x={cx[1]} y={205} tex={T`u + v`} size={60} s={L3} c />
      <Eq x={cx[2]} y={205} tex={N} size={60} s={L3} c />
      {rows.map((r, i) => (
        <div key={i}>
          <A s={r.s}>
            <div style={{ position: 'absolute', left: 540, top: ys[i] - 40, width: 1000, height: 80, borderRadius: 24, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }} />
          </A>
          <Eq x={cx[0]} y={ys[i]} tex={r.uv} size={60} s={r.s} c />
          <Eq x={cx[1]} y={ys[i]} tex={r.sum} size={60} s={r.s + 4} c />
          <Eq x={cx[2]} y={ys[i]} tex={r.ok ? tg(r.n) : tr(r.n)} size={60} s={r.nS} c />
          {r.ok ? <Icon x={1620} y={ys[i]} ok s={r.nS + 6} d={64} /> : <><Strike x1={560} x2={1520} y={ys[i]} s={r.nS + 6} /><Icon x={1620} y={ys[i]} ok={false} s={r.nS + 6} d={64} /></>}
        </div>
      ))}
      <EqP x={1200} y={790} c size={76} parts={[[T`8 \div 2`, eight], [T`= {\color{#0cc281}4}`, w(scene, 3, 'is four')]]} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const L1 = st(scene, 1);
  const L2 = st(scene, 2);
  const labels: FL[] = [
    { tex: T`${N} + ${tv('1012')}`, x: 395, y: 864, s: w(scene, 0, 'complete') },
    { tex: tr('1012^2'), x: 795, y: 365, s: w(scene, 0, 'complete'), size: 48 },
  ];
  return (
    <>
      <FigA sc={0.6} ox={-10} oy={60} s={w(scene, 0, 'complete')} labels={labels} />
      <Eq x={1150} y={330} tex={T`(${N} + ${tv('1012')})^2 - ${ta('m^2')} = p \cdot q`} size={64} s={w(scene, 0, 'then factor')} o={L1} c />
      <EqP x={1150} y={250} c size={64} parts={[[T`u = p \div 2,\;\; v = q \div 2`, w(scene, 1, 'cut both')]]} o={L2} />
      <EqP x={1150} y={400} c size={72} parts={[[T`27 - 1 = 26`, w(scene, 1, 'count')], [T`\to\; 26 \div 2 = {\color{#0cc281}13}`, w(scene, 1, 'factor pairs')]]} o={L2} />
      <EqP x={1150} y={560} c size={64} parts={[[T`506 \cdot 506 \to n = {\color{#ef4343}0}`, w(scene, 1, 'leave out')]]} o={L2} />
      <Strike x1={835} x2={1150} y={560} s={w(scene, 1, 'that makes')} o={L2} />
      <SignOff start={L2} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-picture': Pic,
  'sol1-factor': Factor,
  'sol1-even': Even,
  'sol1-count': Count,
  'sol1-pairs': Pairs,
  'sol2-deal': Deal,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="a" style={{ color: RED }}>Work?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 660 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 112, borderRadius: 26, background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink }}>
        <Tex tex={T`${N}^2 + 2024${N} = \square^2`} size={60} />
      </div>
      <svg width={620} height={480} viewBox="0 0 620 480" style={{ position: 'absolute', left: 10, top: 150 }}>
        <rect x={60} y={60} width={540} height={290} fill={GRN} fillOpacity={0.35} stroke={GRN} strokeWidth={10} />
        <text x={30} y={205} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={GRN}>n</text>
        <text x={330} y={420} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={C.ink}>n + 2024</text>
      </svg>
    </div>
  </ThumbFrame>
);
