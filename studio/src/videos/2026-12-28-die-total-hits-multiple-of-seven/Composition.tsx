import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text, Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-die-total-hits-multiple-of-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // home
const VIO = '#7b61ff'; // every other spot behaves the same
const spotCol = (k: number) => (k === 0 ? GRN : VIO);
const GREY = '#c9cedb';
const HI = '#fff0a8';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `skip` picks a word inside the phrase, `nth` the n-th match. Throws when missing. */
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

// ---------- dice ----------
const PIPS: Record<number, number[][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};
const Die: React.FC<{ v: number; size?: number; x?: number; y?: number; ring?: string; style?: React.CSSProperties }> = ({ v, size = 110, x, y, ring, style }) => {
  const pad = size * 0.2;
  const cell = (size - pad * 2) / 2;
  const pr = size * 0.085;
  const bw = Math.max(3, size * 0.035); // pips are placed inside the border
  return (
    <div style={{ position: x === undefined ? 'relative' : 'absolute', left: x, top: y, width: size, height: size, flexShrink: 0, background: '#fff', borderRadius: size * 0.2, border: `${bw}px solid ${ring ?? '#333'}`, boxSizing: 'border-box', boxShadow: '0 5px 14px rgba(30,40,80,0.16)', ...style }}>
      {PIPS[v].map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: pad + a * cell - pr - bw, top: pad + b * cell - pr - bw, width: pr * 2, height: pr * 2, borderRadius: '50%', background: '#333' }} />
      ))}
    </div>
  );
};

// ---------- small UI ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, at: a, out, size = 48, color = C.muted, w = 700, align = 'left', weight = 800, style, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * o, ...style }}>{children}</Text>;
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, at: a, bg = C.violet, color = '#fff', border, size = 48, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** A red bar drawn across its children from frame `at`. */
const Struck: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at: a, children, style }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block', ...style }}>
      {children}
      <span style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 9, marginTop: -4, background: C.red, borderRadius: 5, transform: `scaleX(${ease(f, a, 10)})`, transformOrigin: 'left' }} />
    </span>
  );
};
const CH = ['6', '7', '8', '12', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number; read?: number[] }> = ({ x, y, start, hl, hlAt = 0, read }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = hl === i && f >= hlAt;
        const reading = read !== undefined && f >= read[i] && f < (read[i + 1] ?? read[i] + 45);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 12, background: on ? C.green : reading ? HI : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? 'scale(1.1)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the remainder loop (SVG group, drawn inside <Stage>) ----------
const CY = 460; // loop centre: low enough that arrows clear the chapter pill
type Hop = { at: number; spot: number; jump?: boolean };
const ang = (k: number, n: number) => -90 + (360 * k) / n;
const polar = (cx: number, cy: number, R: number, deg: number): [number, number] => [cx + R * Math.cos((deg * Math.PI) / 180), cy + R * Math.sin((deg * Math.PI) / 180)];

type LoopProps = {
  n?: number; cx?: number; cy?: number; R?: number; r?: number;
  show?: number; stagger?: number; tokens?: Hop[]; letters?: ([string, number] | null)[];
  flashAt?: number; stopAt?: number; crowd?: boolean; bare?: boolean;
};
const LoopG: React.FC<LoopProps> = ({ n = 7, cx = 560, cy = CY, R = 230, r = 52, show = 0, stagger = 0, tokens, letters, flashAt, stopAt, crowd, bare }) => {
  const f = useCurrentFrame();
  const sc = r / 62;
  const ringO = ease(f, show, 12);
  let tokenEl: React.ReactNode = null;
  if (tokens && tokens.length) {
    let cur = tokens[0].spot;
    let prev = cur;
    let tAt = -1e6;
    for (let i = 1; i < tokens.length; i++) {
      if (f >= tokens[i].at) {
        if (tokens[i].jump) {
          prev = cur = tokens[i].spot;
        } else {
          prev = cur;
          cur = tokens[i].spot;
        }
        tAt = tokens[i].at;
      }
    }
    const p = ease(f, tAt, 14);
    const steps = (((cur - prev) % n) + n) % n;
    const th = ang(prev, n) + p * steps * (360 / n);
    const [tx, ty] = polar(cx, cy, R, th);
    tokenEl = <circle cx={tx} cy={ty} r={r + 9} fill="none" stroke="#333" strokeWidth={8 * sc} opacity={ease(f, tokens[0].at, 8)} />; // the token = a dark ring round its spot
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={GREY} strokeWidth={14 * sc} opacity={ringO} />
      {range(n).map((k) => {
        const mid = ang(k + 0.5, n);
        const [mx, my] = polar(cx, cy, R, mid);
        return <polygon key={k} points={`0,0 ${-30 * sc},${-16 * sc} ${-30 * sc},${16 * sc}`} fill="#8d94a6" transform={`translate(${mx + 15 * sc * Math.cos(((mid + 90) * Math.PI) / 180)} ${my + 15 * sc * Math.sin(((mid + 90) * Math.PI) / 180)}) rotate(${mid + 90})`} opacity={ringO} />;
      })}
      {range(n).map((k) => {
        const [px, py] = polar(cx, cy, R, ang(k, n));
        const s = pop(f, show + k * stagger);
        if (f < show + k * stagger) return null;
        return (
          <g key={k} transform={`translate(${px} ${py}) scale(${Math.min(1.05, s)})`}>
            <circle r={r} fill={spotCol(k)} stroke="#fff" strokeWidth={6 * sc} />
            {!bare && <text y={crowd ? -20 : 0} fontSize={crowd ? 50 : 58} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{k}</text>}
            {crowd && range(6).map((i) => <circle key={i} cx={((i % 3) - 1) * 19} cy={13 + Math.floor(i / 3) * 17} r={6} fill="#fff" />)}
          </g>
        );
      })}
      {letters?.map((l, k) => {
        if (!l) return null;
        const [px, py] = polar(cx, cy, R, ang(k, n));
        const o = ease(f, l[1], 10);
        const [lx, ly] = polar(cx, cy, R - r - 36, ang(k, n));
        return (
          <g key={k} opacity={o} transform={`translate(${lx} ${ly})`}>
            <circle r={36} fill="#fff" stroke={spotCol(k)} strokeWidth={6 * sc} />
            <text fontSize={52} fontWeight={900} fill={spotCol(k)} textAnchor="middle" dominantBaseline="central" y={2 * sc}>{l[0]}</text>
          </g>
        );
      })}
      {flashAt !== undefined && f >= flashAt && f < flashAt + 30 && (() => {
        const [px, py] = polar(cx, cy, R, ang(0, n));
        const q = ease(f, flashAt, 24);
        return <circle cx={px} cy={py} r={r + q * 44 * sc} fill="none" stroke={C.green} strokeWidth={12 * sc} opacity={1 - q} />;
      })()}
      {stopAt !== undefined && f >= stopAt && (() => {
        const [px, py] = polar(cx, cy, R, ang(0, n));
        const s = pop(f, stopAt);
        return (
          <g transform={`translate(${px + r + 100} ${py - 34}) scale(${Math.min(1.08, s)})`}>
            <rect x={-80} y={-34} width={160} height={68} rx={34} fill={C.green} />
            <text fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">stop</text>
          </g>
        );
      })()}
      {tokenEl}
    </g>
  );
};

type MoveItem = { steps: number; label: string; at: number; out?: number; color?: string };
/** Arc arrows from spot `from`, one per item, each ending on the spot `steps` further round, with a number chip. */
const MovesG: React.FC<{ n?: number; cx?: number; cy?: number; R?: number; r?: number; from: number; items: MoveItem[]; font?: number; thin?: boolean }> = ({ n = 7, cx = 560, cy = CY, R = 230, r = 52, from, items, font = 48, thin }) => {
  const f = useCurrentFrame();
  const sc = r / 62;
  return (
    <g>
      {items.map((it, i) => {
        const dest = (from + it.steps) % n;
        const col = it.color ?? spotCol(dest);
        const o = ease(f, it.at, 10) * (it.out === undefined ? 1 : 1 - ease(f, it.out, 10));
        if (o <= 0) return null;
        const w = it.label.length * font * 0.55 + 44;
        const h = font * 1.4;
        let chipX: number;
        let chipY: number;
        const raOf = (st: number) => R + r + (6 + (thin ? 13 : 5) * (st - 1)) * sc;
        if (dest === 0) {
          chipX = cx - r - 14 * sc - w / 2;
          chipY = cy - R;
        } else {
          const a = ang(dest, n);
          [chipX, chipY] = polar(cx, cy, raOf(it.steps) + 26 * sc, a);
          chipX += (Math.cos((a * Math.PI) / 180) * w) / 2;
          chipY += (Math.sin((a * Math.PI) / 180) * h) / 2;
        }
        const ra = raOf(it.steps);
        const d = (Math.asin(Math.min(1, (r + 8 * sc) / ra)) * 180) / Math.PI;
        const a0 = ang(from, n) + d;
        const a1 = ang(from + it.steps, n) - d;
        const [x0, y0] = polar(cx, cy, ra, a0);
        const [x1, y1] = polar(cx, cy, ra, a1);
        return (
          <g key={i} opacity={o}>
            <path d={`M ${x0} ${y0} A ${ra} ${ra} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} stroke={col} strokeWidth={thin ? 5 : 9 * sc + 2} fill="none" strokeLinecap="round" />
            <polygon points={thin ? '0,0 -20,-9 -20,9' : `0,0 ${-26 * sc - 6},${-14 * sc - 4} ${-26 * sc - 6},${14 * sc + 4}`} fill={col} transform={`translate(${x1} ${y1}) rotate(${a1 + 90})`} />
            <rect x={chipX - w / 2} y={chipY - h / 2} width={w} height={h} rx={h / 2} fill={col} stroke="#fff" strokeWidth={thin ? 5 : 0} />
            <text x={chipX} y={chipY + 2} fontSize={font} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{it.label}</text>
          </g>
        );
      })}
    </g>
  );
};

/** Centre-of-loop text list. */
const Centre: React.FC<{ at: number; out?: number; lines: { t: string; color?: string; size?: number }[]; y?: number }> = ({ at: a, out, lines, y = CY }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: 560 - 165, top: y - lines.length * 30, width: 330, textAlign: 'center', opacity: o }}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontSize: l.size ?? 50, fontWeight: 900, color: l.color ?? C.ink, lineHeight: 1.25 }}>{l.t}</div>
      ))}
    </div>
  );
};

// equation row in the right panel
const Eq: React.FC<{ y: number; at: number; tex: string; size?: number; x?: number; dim?: number; color?: string; style?: React.CSSProperties }> = ({ y, at: a, tex, size = 56, x = 1080, dim = 1, color, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * dim, ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const q = wf(s, 1, 'how');
  const top = 1 - ease(f, q, 12);
  return (
    <>
      <div style={{ opacity: top }}>
        <Die v={4} size={230} x={110} y={190} style={{ opacity: ease(f, 6, 10) }} />
        <LB x={110} y={440} at={wf(s, 0, 'roll', 0, 2)} size={52} color={C.ink} w={300}>roll a die</LB>
        <div style={{ position: 'absolute', left: 400, top: 235, fontSize: 90, fontWeight: 900, color: C.muted, ...fadeUp(f, wf(s, 0, 'add')) }}>→</div>
        <div style={{ position: 'absolute', left: 520, top: 170, width: 500, height: 270, borderRadius: 32, border: `7px solid ${C.violet}`, background: C.violetSoft, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, wf(s, 0, 'add')) }}>
          <div style={{ fontSize: 52, fontWeight: 800, color: '#5b3fe0' }}>running total</div>
          <div style={{ fontSize: 120, fontWeight: 900, color: '#5b3fe0', lineHeight: 1.1 }}>?</div>
        </div>
        <Chip x={1090} y={215} w={740} h={180} at={wf(s, 0, 'stop')} bg={C.red} size={56} style={{ whiteSpace: 'normal', lineHeight: 1.2, padding: '0 30px' }}>stop at a multiple of 7</Chip>
      </div>
      {f >= q && <QCard t0={q + 6} />}
      <div style={{ position: 'absolute', left: 390, top: 705, fontSize: 150, fontWeight: 900, color: C.amber, lineHeight: 1, opacity: ease(f, q + 20, 10), transform: `scale(${0.6 + 0.4 * pop(f, q + 20)})` }}>?</div>
      <Chip x={500} y={715} w={900} h={110} at={q + 24} size={62} bg={C.violet}>rolls, on average?</Chip>
    </>
  );
};

/** The full question card + dice + choices; the intro shows it from its second line on (up before frame 240), then `question` reuses it. */
const QCard: React.FC<{ t0?: number; line?: (i: number) => boolean; mark1?: number; mark2?: number; read?: number[] }> = ({ t0 = 0, line = () => false, mark1 = 1e9, mark2 = 1e9, read }) => {
  const f = useCurrentFrame();
  const P: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (
    <div style={{ background: line(i) ? HI : 'transparent', borderRadius: 14, padding: '0 14px', margin: '0 -14px', width: 'fit-content' }}>{children}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, height: 400, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '34px 50px', display: 'flex', flexDirection: 'column', gap: 26, fontSize: 50, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, t0 + 4, 10) }}>
        <P i={0}>A fair six-sided die is rolled again and again.</P>
        <P i={1}>A running total is kept. Stop as soon as it is a <Mark on={mark1}><span style={{ fontWeight: 800 }}>multiple of 7</span></Mark>.</P>
        <P i={2}>What is the <Mark on={mark2}><span style={{ fontWeight: 800 }}>expected number</span></Mark> of rolls?</P>
      </div>
      <Die v={1} size={120} x={1550} y={370} style={{ opacity: ease(f, t0 + 8, 10) }} />
      <Die v={2} size={120} x={1690} y={370} style={{ opacity: ease(f, t0 + 10, 10) }} />
      <ChoiceRow x={552} y={590} start={(i) => t0 + 12 + i * 3} read={read} />
    </>
  );
};
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <QCard
      line={(i) => i < 3 && f >= L(i, 0) && f < L(i + 1, 0)}
      mark1={wf(s, 1, 'multiple of seven')}
      mark2={wf(s, 2, 'expected number')}
      read={sq(s, 2, 'six seven eight twelve twenty')}
    />
  );
};
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};

const Strip: React.FC<{ y: number; steps: { d: number; tot: number; done?: boolean }[]; at: (i: number) => number; label: string; labelAt: number }> = ({ y, steps, at: a, label, labelAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      {steps.map((st, i) => {
        const x0 = 120 + i * 480;
        const o = ease(f, a(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x0, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: o }}>
            <Die v={st.d} size={120} />
            <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>→</div>
            <div style={{ position: 'relative', width: 140, height: 120, borderRadius: 24, background: C.card, border: `7px solid ${st.done ? C.green : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, boxShadow: st.done ? '0 0 0 8px rgba(33,196,93,0.25)' : undefined }}>
              <span style={{ position: 'absolute', top: -84, left: 0, width: '100%', textAlign: 'center', fontSize: 48, color: C.muted, fontWeight: 800 }}>total</span>
              {st.tot}
            </div>
          </div>
        );
      })}
      <Chip x={1530} y={y + 14} w={340} h={92} at={labelAt} bg={C.green} size={52}>{label}</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Chip x={290} y={126} w={1340} h={100} at={L(0, 0.15)} size={54} bg={C.violetSoft} color="#5b3fe0" border={C.violet}>expected = average over many games</Chip>
      <Strip y={338} steps={[{ d: 3, tot: 3 }, { d: 4, tot: 7, done: true }]} at={(i) => wf(s, 1, i === 0 ? 'three' : 'four')} label="2 rolls" labelAt={wf(s, 1, 'we stop', 1)} />
      <Strip y={544} steps={[{ d: 6, tot: 6 }, { d: 5, tot: 11 }, { d: 3, tot: 14, done: true }]} at={(i) => wf(s, 2, ['six', 'five', 'three'][i])} label="3 rolls" labelAt={wf(s, 2, 'we stop', 1)} />
      <div style={{ position: 'absolute', left: 120, top: 684, fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, 20, 10) }}>Expected rolls until the total is a multiple of 7?</div>
      <ChoiceRow x={120} y={750} start={() => 24} />
    </>
  );
};

const makePause = (prompt: string[]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={150 + i * 90} w={1250} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      {prompt.length === 3 && prompt[0].includes('fair') && (
        <>
          <Die v={1} size={120} x={120} y={440} />
          <Die v={2} size={120} x={260} y={440} />
          <ChoiceRow x={120} y={620} start={() => 24} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
    </>
  );
};

const NumRow: React.FC<{ s: Scene; line: number }> = ({ s, line }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const lineOut = 1 - ease(f, L(1, 0.02), 14);
  const colorOn = ease(f, L(line, 0.55), 12);
  return (
    <div style={{ opacity: lineOut }}>
      <LB x={60} y={190} at={L(0, 0.3)} color={C.ink}>the running total</LB>
      {range(17).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 60 + i * 106, top: 290, width: 98, height: 98, borderRadius: 22, background: colorOn > 0 ? `color-mix(in srgb, ${i % 7 === 0 ? GRN : VIO} ${Math.round(colorOn * 100)}%, #e9ecf4)` : '#e9ecf4', color: colorOn > 0.5 ? '#fff' : C.ink, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(0, 0.02 + i * 0.02), 8) }}>{i}</div>
      ))}
      <LB x={60} y={430} at={L(0, 0.6)} color={C.ink} w={1500}>multiples of 7 are green: 0, 7, 14</LB>
    </div>
  );
};

const SolLoop: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const land = wf(s, 3, 'lands on home');
  const fwd = wf(s, 3, 'forward');
  return (
    <>
      <NumRow s={s} line={0} />
      <Stage>
        <LoopG
          show={L(1, 0.05)}
          stagger={10}
          tokens={[{ at: L(2, 0.55), spot: 2 }, { at: L(3, 0.0), spot: 5, jump: true }, { at: fwd, spot: 2 }, { at: land - 14, spot: 0 }]}
          flashAt={land}
          stopAt={land}
        />
      </Stage>
      <Centre at={L(1, 0.5)} lines={[{ t: 'remainder' }, { t: 'after ÷ 7' }]} out={L(2, 0.0)} />
      {f >= L(2, 0.0) && <Chip x={316} y={160} w={170} h={76} at={wf(s, 2, 'spot zero is home', 0)} bg={GRN} size={48}>home</Chip>}
      <LB x={1080} y={230} at={wf(s, 2, 'sixteen')} color={C.ink} out={L(3, 0.0)}>total 16 sits on spot 2</LB>
      <TX x={1080} y={310} at={wf(s, 2, 'fourteen')} tex="16 = 14 + 2" size={84} style={{ opacity: ease(f, wf(s, 2, 'fourteen'), 12) * (1 - ease(f, L(3, 0.0), 10)) }} />
      <Chip x={1080} y={500} w={320} h={100} at={L(3, 0.05)} bg={C.card} color={C.ink} border={C.line}>
        roll <Die v={4} size={66} />
      </Chip>
      <Chip x={1440} y={500} w={320} h={100} at={land - 24} bg={C.card} color={C.ink} border={C.line}>
        roll <Die v={5} size={66} />
      </Chip>
    </>
  );
};

const SolFirst: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const lap = [0, 1, 2, 3, 4, 5, 6].map((k) => L(1, 0.3 + k * 0.09));
  return (
    <>
      <Stage>
        <LoopG tokens={[{ at: 0, spot: 0 }]} />
        {range(7).map((k) => {
          const [x, y] = polar(560, CY, k === 6 ? 128 : 145, ang(k + 1, 7));
          return <text key={k} x={x} y={y} fontSize={54} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central" opacity={ease(f, lap[k], 8)}>{k + 1}</text>;
        })}
        <MovesG thin from={0} items={[{ steps: 6, label: '6', at: wf(s, 1, 'only goes up to six', 4) - 10 }]} />
        <MovesG thin from={0} items={range(5).map((i) => ({ steps: i + 1, label: String(i + 1), at: L(2, 0.15 + i * 0.1) }))} />
      </Stage>
      <LB x={1080} y={140} at={L(0, 0.1)} color={C.ink} out={L(1, 0.0)}>first roll</LB>
      <div style={{ position: 'absolute', left: 1080, top: 210, width: 150, height: 150, borderRadius: 30, border: `7px dashed ${C.violet}`, background: C.violetSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: '#5b3fe0', ...fadeUp(f, L(0, 0.2)), opacity: ease(f, L(0, 0.2), 10) * (1 - ease(f, L(1, 0.0), 10)) }}>?</div>
      {range(6).map((i) => (
        <Die key={i} v={i + 1} size={100} x={1080 + i * 125} y={330} style={{ opacity: ease(f, L(1, 0.5 + i * 0.04), 10) }} />
      ))}
      <Chip x={1080} y={500} w={720} h={90} at={wf(s, 1, 'seven steps', 0)} bg={C.violetSoft} color="#5b3fe0" border={C.violet}>a full lap = 7 steps</Chip>
      <Chip x={1080} y={640} w={720} h={100} at={wf(s, 2, 'first roll')} bg={C.violet} size={52}>first roll: never home</Chip>
    </>
  );
};

const SolOneway: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const t5 = wf(s, 1, 'spot five', 1, -6);
  const t1 = wf(s, 1, 'spot one', 1, -6);
  const win = f < t5 ? 4 : f < t1 ? 2 : 6;
  const winAt = f < t5 ? wf(s, 0, 'only a four', 2) : f < t1 ? wf(s, 1, 'only a two', 2) : wf(s, 1, 'only a six', 2);
  const from = f < t5 ? '3' : f < t1 ? '5' : '1';
  const diceO = 1 - ease(f, L(2, 0.0), 12);
  return (
    <>
      <Stage>
        <LoopG tokens={[{ at: 0, spot: 3 }, { at: t5, spot: 5, jump: true }, { at: t1, spot: 1, jump: true }]} />
        <MovesG from={3} items={[{ steps: 4, label: '4', at: wf(s, 0, 'four'), out: t5 }]} />
        <MovesG from={5} items={[{ steps: 2, label: '2', at: t5 + 12, out: t1 }]} />
        <MovesG from={1} items={[{ steps: 6, label: '6', at: t1 + 12, out: L(2, 0.0) }]} />
      </Stage>
      <div style={{ opacity: diceO }}>
        <LB x={1080} y={130} at={4} color={C.ink}>{`from spot ${from}`}</LB>
        {range(6).map((i) => {
          const on = win === i + 1 && f >= winAt;
          return <Die key={i} v={i + 1} size={100} x={1080 + i * 125} y={230} ring={on ? C.green : undefined} style={{ opacity: ease(f, 8 + i * 3, 10) * (on ? 1 : 0.35), transform: on ? 'scale(1.18)' : undefined, boxShadow: on ? '0 0 0 8px rgba(33,196,93,0.3)' : undefined }} />;
        })}
        <LB x={1080} y={380} at={winAt} color={C.green}>{`only a ${win} wins`}</LB>
      </div>
      <LB x={1080} y={130} at={L(2, 0.0)} color={C.ink}>spot → winning face</LB>
      {range(6).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 1080 + Math.floor(i / 3) * 400, top: 230 + (i % 3) * 100, display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, L(2, 0.1 + i * 0.1), 10), opacity: ease(f, L(2, 0.1 + i * 0.1), 10) * (1 - 0.7 * ease(f, L(3, 0.0), 10)) }}>
          <span style={{ color: VIO }}>spot {i + 1}</span> → <Die v={6 - i} size={70} ring={C.green} />
        </div>
      ))}
      <TX x={1080} y={560} at={wf(s, 3, 'one over six')} tex="\dfrac{1}{6}" size={72} />
      <LB x={1170} y={612} at={wf(s, 3, 'one over six', 2)} color={C.ink} w={680}>every roll after the first</LB>
    </>
  );
};

const SolWait: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const xlt = wf(s, 0, 'average');
  const dimF = 1 - 0.6 * ease(f, L(3, 0.0), 10);
  return (
    <>
      <Stage>
        <LoopG letters={[null, ...range(6).map((): [string, number] => ['x', xlt])]} />
      </Stage>
      {range(6).map((i) => {
        const [x, y] = polar(560, CY, 332, ang(i + 1, 7) + (i === 2 ? -18 : i === 3 ? 18 : 0));
        return <TX key={i} x={x - 22} y={y - 70} at={wf(s, 1, 'one over six', 0, i * 3)} tex="\dfrac{1}{6}" size={56} color={VIO} />;
      })}
      <LB x={1080} y={98} at={L(0, 0.2)} color={C.ink}>x = average rolls left</LB>
      <div style={{ position: 'absolute', left: 1080, top: 158, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900, ...fadeUp(f, wf(s, 2, 'one roll')) }}>
        <svg width={56} height={56} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        1 roll used
      </div>
      <Eq x={1080} y={238} at={wf(s, 2, 'always')} tex="\dfrac{1}{6} \to 0 \text{ left}" size={56} dim={dimF} />
      <LB x={1080} y={380} at={wf(s, 2, 'always')} color={C.green} w={380} style={{ opacity: ease(f, wf(s, 2, 'always'), 12) * dimF }}>win</LB>
      <Eq x={1500} y={238} at={wf(s, 2, 'five times')} tex="\dfrac{5}{6} \to x \text{ left}" size={56} dim={dimF} />
      <LB x={1500} y={380} at={wf(s, 2, 'five times')} color={C.red} w={380} style={{ opacity: ease(f, wf(s, 2, 'five times'), 12) * dimF }}>miss</LB>
      <Eq y={458} at={wf(s, 3, 'x equals')} tex="x = 1 + \dfrac{5x}{6}" size={56} />
      <Eq y={628} at={wf(s, 4, 'six x')} tex="6x = 6 + 5x" size={60} />
      <LB x={1560} y={634} at={wf(s, 5, 'take')} color={VIO} w={300} out={wf(s, 5, 'equals six', 1)}>− 5x</LB>
      <Eq y={715} at={wf(s, 5, 'equals six', 1)} tex="x = 6" size={84} color={C.green} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const slide = ease(f, wf(s, 0, 'first roll'), 22);
  const seven = wf(s, 1, 'seven');
  return (
    <>
      <Die v={3} size={160} x={-220 + slide * 600} y={170} />
      <LB x={260} y={340} at={wf(s, 0, 'first roll')} color={C.ink} w={400} align="center" style={{ left: 260 }}>first roll</LB>
      <div style={{ position: 'absolute', left: 820, top: 170, width: 330, height: 160, borderRadius: 32, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, 4) }}>x = 6</div>
      <LB x={785} y={340} at={8} color={C.ink} w={400} align="center" style={{ left: 785 }}>rolls left</LB>
      <div style={{ position: 'absolute', left: 655, top: 190, fontSize: 90, fontWeight: 900, color: C.muted, opacity: ease(f, wf(s, 0, 'first roll'), 22) }}>+</div>
      {f < seven ? (
        <TX x={440} y={450} at={wf(s, 0, 'could never win', 1)} tex="1 + 6 = {?}" size={130} />
      ) : (
        <TX x={440} y={450} at={seven - 12} tex="1 + 6 = 7" size={130} color={C.green} />
      )}
      <ChoiceRow x={330} y={700} start={() => wf(s, 1, 'expected')} hl={1} hlAt={lineEnd(s, 1)} />
      <Answer x={1560} y={440} value="7" start={lineEnd(s, 1)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const TABLE = range(7).map((r) => range(6).map((c) => (r + c + 1) % 7));
// 4 games of 5, 9, 6 and 8 rolls (28 rolls): consecutive spots always differ, so every step is a legal roll
const STRIP = [3, 5, 1, 4, 0, 2, 6, 3, 1, 5, 2, 4, 6, 0, 4, 1, 6, 2, 5, 0, 1, 3, 6, 2, 4, 1, 5, 0];
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const tab = ease(f, L(1, 0.02), 10) * (1 - ease(f, L(3, 0.0), 12));
  const T0 = 110, TY = 222;
  const phase = (k: number) => L(2, 0.1 + k * 0.1);
  const active = (k: number) => f >= phase(k) && f < phase(k) + 20;
  const anyActive = range(7).some(active);
  const count = (k: number) => Math.round(6 * ease(f, phase(k), 18));
  const stripOpacity = ease(f, L(4, 0.05), 10) * (1 - 0.7 * ease(f, L(5, 0.0), 10) * (1 - ease(f, L(6, 0.0), 10))) * (1 - ease(f, L(7, 0.0), 12));
  const barO = ease(f, L(5, 0.05), 12) * (1 - ease(f, L(6, 0.0), 12));
  const cellX = (i: number) => 60 + i * 64;
  const homes = STRIP.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  return (
    <>
      {f < L(1, 0.0) && (
        <>
          <Stage>
            <LoopG cx={960} />
          </Stage>
          <Text x={960} y={CY - 38} w={330} size={58} weight={900} align="center" color={C.violet} style={fadeUp(f, 6)}>Fair share</Text>
        </>
      )}
      <div style={{ opacity: tab }}>
        {range(6).map((c) => (
          <Die key={c} v={c + 1} size={62} x={T0 + 200 + c * 100 + 17} y={TY - 82} />
        ))}
        {TABLE.map((row, r) => (
          <div key={r}>
            <div style={{ position: 'absolute', left: T0, top: TY + r * 80 + 2, fontSize: 48, fontWeight: 900, color: spotCol(r), whiteSpace: 'nowrap', ...fadeUp(f, L(1, 0.05 + r * 0.1)) }}>from {r}</div>
            {row.map((v, c) => {
              const dimmed = anyActive && !active(v);
              const lit = active(v);
              return (
                <div key={c} style={{ position: 'absolute', left: T0 + 200 + c * 100, top: TY + r * 80, width: 96, height: 70, borderRadius: 18, background: spotCol(v), color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(1, 0.05 + r * 0.1 + c * 0.01), 8) * (dimmed ? 0.25 : 1), outline: lit ? `7px solid ${C.ink}` : undefined, ...(lit ? { transform: 'scale(1.06)' } : {}) }}>{v}</div>
              );
            })}
          </div>
        ))}
        <LB x={1010} y={450} at={L(1, 0.2)} out={L(2, 0.0)} color={C.ink} w={420}>1 box = 1 arrow</LB>
        <LB x={1010} y={530} at={L(1, 0.35)} out={L(2, 0.0)} color={C.ink} w={420}>its number = where it lands</LB>
        <LB x={1010} y={115} at={L(2, 0.02)} color={C.ink} w={800}>arrows into each spot</LB>
        {range(7).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 1010, top: 195 + k * 88, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, L(2, 0.05), 10) }}>
            <div style={{ width: 230, height: 76, borderRadius: 24, background: spotCol(k), color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k === 0 ? 'home' : `spot ${k}`}</div>
            <div style={{ fontSize: 70, fontWeight: 900, color: count(k) === 6 ? C.green : C.ink, minWidth: 90 }}>{count(k)}</div>
          </div>
        ))}
        <Chip x={1440} y={300} w={400} h={110} at={wf(s, 1, 'forty two')} bg={C.violet} size={64}>7 × 6 = 42</Chip>
      </div>
      {f >= L(3, 0) && f < L(4, 0.0) + 14 && (
        <div style={{ opacity: ease(f, L(3, 0), 12) * (1 - ease(f, L(4, 0.0), 12)) }}>
          <Stage>
            <LoopG show={L(3, 0)} crowd />
          </Stage>
          <Centre at={L(3, 0.4)} lines={[{ t: 'one roll' }]} />
          <LB x={1080} y={200} at={L(3, 0.15)} color={C.ink}>before</LB>
          <LB x={1080} y={430} at={L(3, 0.6)} color={C.ink}>after one roll</LB>
          {[0, 1].map((row) => (
            <div key={row} style={{ position: 'absolute', left: 1080, top: 275 + row * 225, display: 'flex', gap: 14, ...fadeUp(f, L(3, row === 0 ? 0.2 : 0.65)) }}>
              {range(7).map((k) => (
                <div key={k} style={{ width: 100, height: 100, borderRadius: 24, background: spotCol(k), color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>6</div>
              ))}
            </div>
          ))}
        </div>
      )}
      <div style={{ opacity: stripOpacity, transform: 'translateY(24px)' }}>
        <LB x={60} y={110} at={L(4, 0.05)} color={C.ink} w={1700}>a long run of rolls: the token's spot each time</LB>
        {STRIP.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: cellX(i), top: 190, width: 60, height: 64, borderRadius: 14, background: spotCol(v), color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(4, 0.04 + i * 0.012), 8) }}>{v}</div>
        ))}
        {homes.map((i, n) => (
          <div key={i} style={{ position: 'absolute', left: cellX(i) + 62, top: 170, width: 0, height: 110, borderLeft: `5px dashed ${C.ink}`, opacity: ease(f, wf(s, 4, 'home') + n * 4, 10) }} />
        ))}
        <LB x={60} y={295} at={wf(s, 4, 'new game', 0)} color={C.ink} w={900}>game ends, next game starts</LB>
        <div style={{ position: 'absolute', left: cellX(0), top: 372, width: 28 * 64 - 4, height: 22, borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}`, borderBottom: `6px solid ${C.ink}`, borderRadius: '0 0 14px 14px', boxSizing: 'border-box', opacity: ease(f, wf(s, 6, 'seven rolls') - 6, 10) }} />
        <Chip x={510} y={420} w={900} h={100} at={wf(s, 6, 'seven rolls')} bg={C.green} size={54}>7 rolls per game, on average</Chip>
        <LB x={440} y={545} at={L(6, 0.6)} color={C.ink} w={1100} align="center" size={48} style={{ left: 440 }}>this run: 4 games, 28 rolls</LB>
      </div>
      <div style={{ opacity: barO }}>
        <LB x={480} y={430} at={L(5, 0.1)} color={C.ink} w={1000}>how often the token visits each spot</LB>
        {range(7).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 480 + k * 130, top: 520, width: 104, height: 220, borderRadius: '18px 18px 0 0', background: spotCol(k), color: '#fff', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 14, transformOrigin: 'bottom', transform: `scaleY(${ease(f, L(5, 0.2 + k * 0.05), 14)})` }}>
            <Tex tex="\dfrac17" size={64} />
          </div>
        ))}
        {range(7).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 480 + k * 130, top: 748, width: 104, textAlign: 'center', fontSize: 52, fontWeight: 900, color: spotCol(k) }}>{k}</div>
        ))}
      </div>
      <Chip x={500} y={330} w={920} h={110} at={wf(s, 7, 'fast check')} bg={C.green} size={54}>fast check: fair share</Chip>
      <Chip x={500} y={500} w={920} h={110} at={wf(s, 7, 'show your work')} bg={C.violet} size={54}>show your work: equation</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; letter: string; value: string; title: string; strikeAt: number; children?: React.ReactNode }> = ({ x, y, w, h, at: a, letter, value, title, strikeAt, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff5f5', border: `6px solid ${C.red}`, borderRadius: 30, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 14, display: 'flex', alignItems: 'center', gap: 26, fontSize: 48, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 16, padding: '0 18px' }}>{letter}</span>
        <Struck at={strikeAt}><span style={{ fontSize: 56 }}>{value}</span></Struck>
        <span style={{ fontSize: 48, color: C.ink }}>{title}</span>
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const [hx, hy] = polar(815, 345, 80, ang(0, 7));
  return (
    <>
      <TrapCard x={50} y={125} w={900} h={345} at={L(0, 0.02)} letter="A" value="6" title="first roll wins too" strikeAt={L(1, 0.7)}>
        <TX x={24} y={98} at={L(0, 0.3)} tex="\dfrac{1}{6}\ \text{each roll}" size={56} />
        <TX x={364} y={125} at={L(0, 0.6)} tex="\to 6 \text{ rolls}" size={56} color="#c62828" />
        <LB x={24} y={255} at={L(1, 0.3)} size={48} color={C.ink} w={560}>from home, all 6 miss</LB>
      </TrapCard>
      <Stage>
        <g opacity={ease(f, L(1, 0.05), 10)}>
          {range(7).map((k) => {
            const [px, py] = polar(815, 345, 80, ang(k, 7));
            return k === 0 ? null : <line key={k} x1={hx} y1={hy} x2={px} y2={py} stroke={VIO} strokeWidth={5} opacity={ease(f, L(1, 0.1 + k * 0.05), 8)} />;
          })}
          {range(7).map((k) => {
            const [px, py] = polar(815, 345, 80, ang(k, 7));
            return <circle key={k} cx={px} cy={py} r={20} fill={spotCol(k)} stroke="#fff" strokeWidth={4} />;
          })}
        </g>
      </Stage>
      <TrapCard x={970} y={125} w={900} h={345} at={L(2, 0.02)} letter="C" value="8" title="extra roll, twice" strikeAt={L(2, 0.75)}>
        <div style={{ position: 'absolute', left: 24, top: 100, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, L(2, 0.25)) }}>
          <Tex tex="1 + {}" size={64} />
          <Struck at={L(2, 0.55)}><Tex tex="1" size={64} /></Struck>
          <Tex tex="{} + 6 = 8" size={64} />
        </div>
        <LB x={24} y={195} at={L(2, 0.5)} size={48} color={C.ink} w={820}>the extra roll, counted twice</LB>
      </TrapCard>
      <TrapCard x={50} y={485} w={900} h={345} at={L(3, 0.02)} letter="D" value="12" title="two wins" strikeAt={L(4, 0.8)}>
        <div style={{ position: 'absolute', left: 24, top: 100, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, L(3, 0.3)) }}>
          <Tex tex="6 + {}" size={64} />
          <Struck at={L(4, 0.45)}><Tex tex="6" size={64} /></Struck>
          <Tex tex="{} = 12" size={64} />
        </div>
        <LB x={24} y={195} at={L(3, 0.6)} size={48} color={C.ink} w={820}>waits for a second win</LB>
        <LB x={24} y={258} at={L(4, 0.15)} size={48} color={C.red} w={820} weight={900}>but it stops at win 1</LB>
      </TrapCard>
      <TrapCard x={970} y={485} w={900} h={345} at={L(5, 0.02)} letter="E" value="21" title="dots, not rolls" strikeAt={L(6, 0.8)}>
        <TX x={24} y={100} at={L(5, 0.3)} tex="1 + 2 + 3 + 4 + 5 + 6 = 21" size={56} />
        <LB x={24} y={195} at={L(5, 0.6)} size={48} color={C.ink} w={820}>adds the faces of one die</LB>
        <LB x={24} y={258} at={L(6, 0.15)} size={48} color={C.red} w={820} weight={900}>that counts dots, not rolls</LB>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, height: 560, background: C.card, borderRadius: 32, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', ...fadeUp(f, 6) }} />
      <Text x={210} y={185} w={1400} size={56} weight={900} color={C.violet} style={fadeUp(f, 8)}>A ten-sided die</Text>
      <div style={{ position: 'absolute', left: 210, top: 285, display: 'flex', gap: 16, ...fadeUp(f, L(0, 0.3)) }}>
        {range(10).map((i) => (
          <div key={i} style={{ width: 128, height: 128, borderRadius: 26, background: C.violetSoft, border: `6px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: '#5b3fe0', ...fadeUp(f, L(0, 0.3 + i * 0.06), 10) }}>{i + 1}</div>
        ))}
      </div>
      <Text x={210} y={470} w={1500} size={56} weight={800} style={fadeUp(f, L(1, 0.05))}>Roll until the running total is a <Mark on={wf(s, 1, 'multiple of five')}><span style={{ fontWeight: 800 }}>multiple of 5</span></Mark>.</Text>
      <Text x={210} y={570} w={1400} size={56} weight={900} style={fadeUp(f, L(1, 0.5))}>Expected number of rolls?</Text>
    </>
  );
};

const VariantA: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const home = wf(s, 1, 'from home');
  const two = wf(s, 2, 'spot two');
  const lit = f < home ? [] : f < two ? [5, 10] : [3, 8];
  const gone = ease(f, L(3, 0.0), 12);
  const xAt = wf(s, 5, 'five rolls');
  const WIN = [[5, 10], [4, 9], [3, 8], [2, 7], [1, 6]];
  return (
    <>
      <Stage>
        <LoopG n={5} tokens={[{ at: 0, spot: 0 }, { at: two - 14, spot: 2 }]} />
      </Stage>
      <div style={{ opacity: 1 - gone }}>
        <Chip x={1080} y={110} w={380} h={80} at={wf(s, 0, 'five is one full lap', 3)} bg={C.violetSoft} color="#5b3fe0" border={C.violet} size={48}>5 = 1 lap</Chip>
        <Chip x={1490} y={110} w={380} h={80} at={wf(s, 0, 'ten is two laps', 3)} bg={C.violetSoft} color="#5b3fe0" border={C.violet} size={48}>10 = 2 laps</Chip>
        {range(10).map((i) => {
          const v = i + 1;
          const on = lit.includes(v);
          return (
            <div key={i} style={{ position: 'absolute', left: 1080 + (i % 5) * 160, top: 225 + Math.floor(i / 5) * 120, width: 140, height: 100, borderRadius: 24, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, border: `5px solid ${on ? C.green : C.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, ...fadeUp(f, 6 + i * 2, 10), transform: on ? 'scale(1.08)' : undefined }}>{v}</div>
          );
        })}
        {WIN.map((w, r) => (
          <div key={r} style={{ position: 'absolute', left: 1080, top: 465 + r * 70, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, L(2, 0.45 + r * 0.1), 10) }}>
            <span style={{ color: spotCol(r) }}>spot {r}</span> → {w[0]}, {w[1]}
          </div>
        ))}
      </div>
      <div style={{ opacity: 1 - ease(f, wf(s, 6, 'and'), 12) }}>
        <TX x={1080} y={110} at={L(3, 0.2)} tex="\dfrac{2}{10} = \dfrac{1}{5}" size={64} />
        <LB x={1400} y={162} at={wf(s, 3, 'even the first')} color={C.ink} w={440}>first roll too</LB>
        <Eq y={300} at={wf(s, 4, 'x equals')} tex="x = 1 + \dfrac{4x}{5}" size={60} />
        <Eq y={500} at={wf(s, 4, 'five x', 0, 0, 0)} tex="5x = 5 + 4x" size={60} />
      </div>
      <Eq y={640} at={xAt} tex="x = 5" size={90} color={C.green} />
      <Chip x={1500} y={660} w={200} h={84} at={wf(s, 5, 'no extra')} bg={C.card} color={C.muted} border={C.line} size={52}>
        <Struck at={wf(s, 5, 'no extra', 0, 12)}>+ 1</Struck>
      </Chip>
      <Chime at={lineEnd(s, 5)} />
      <Chip x={1080} y={330} w={760} h={100} at={wf(s, 6, 'five spots')} bg={C.green} size={50}>5 spots → 5 rolls</Chip>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Stage>
        <LoopG cx={480} cy={400} R={200} r={46} tokens={[{ at: 0, spot: 3 }]} />
        <MovesG cx={480} cy={400} R={200} r={46} from={3} items={[{ steps: 4, label: '4', at: L(0, 0.3) }]} />
      </Stage>
      {range(6).map((i) => (
        <Die key={i} v={i + 1} size={76} x={160 + i * 100} y={700} ring={i === 3 && f >= L(0, 0.3) ? C.green : undefined} style={{ opacity: ease(f, 8 + i * 3, 10) * (i === 3 && f >= L(0, 0.3) ? 1 : 0.4) }} />
      ))}
      <LB x={960} y={150} at={L(0, 0.2)} color={C.ink} w={880}>away from home: ONE winning face</LB>
      <Eq x={980} y={290} at={L(1, 0.3)} tex="\dfrac{1}{n} \to n \text{ rolls}" size={84} />
      <LB x={980} y={540} at={L(2, 0.1)} color={C.violet} w={880} weight={900}>First roll: can it win,</LB>
      <LB x={980} y={610} at={L(2, 0.3)} color={C.violet} w={880} weight={900}>or is it an extra +1?</LB>
      <SignOff start={at(s, 3, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['A fair die, rolled again and again.', 'Stop at a multiple of 7.', 'Expected number of rolls?']),
  'sol1-loop': SolLoop,
  'sol1-first': SolFirst,
  'sol1-oneway': SolOneway,
  'sol1-wait': SolWait,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(['A ten-sided die: 1 to 10.', 'Stop at a multiple of 5.', 'Expected number of rolls?']),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big die, a running-total box and a stop sign reading "÷ 7". No loop, no count of rolls, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['When', 'Does It', <span style={{ color: C.red }}>Stop?</span>]}>
    <svg viewBox="0 0 660 600" style={{ width: '100%', height: '100%' }}>
      <foreignObject x={10} y={30} width={250} height={250}>
        <Die v={5} size={230} style={{ margin: 10 }} />
      </foreignObject>
      <text x={290} y={150} fontSize={80} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central">+</text>
      <rect x={330} y={50} width={310} height={200} rx={32} fill={C.violetSoft} stroke={C.violet} strokeWidth={8} />
      <text x={485} y={110} fontSize={46} fontWeight={800} fill="#5b3fe0" textAnchor="middle" dominantBaseline="central">total</text>
      <text x={485} y={190} fontSize={96} fontWeight={900} fill="#5b3fe0" textAnchor="middle" dominantBaseline="central">?</text>
      <polygon points={range(8).map((k) => polar(330, 430, 150, 22.5 + k * 45).join(',')).join(' ')} fill={C.red} stroke="#fff" strokeWidth={10} />
      <text x={330} y={432} fontSize={110} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">÷ 7</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
