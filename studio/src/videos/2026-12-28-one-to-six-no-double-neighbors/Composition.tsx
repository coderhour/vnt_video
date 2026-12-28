import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-one-to-six-no-double-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GRN = C.green;
const ORG = '#f59e0b';
const BLK = '#5b3fa0';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const X6 = range(6).map((i) => 560 + 160 * i);
const X5 = range(5).map((i) => 640 + 160 * i);
const VX = range(5).map((i) => 380 + 160 * i); // variant row on the pause card
const vis = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b - d, d));

// ---------- spoken-word timing (words.json) ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase. Throws when it isn't spoken. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small UI ----------

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Answer: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Chime start={start} />
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

/** Fades a whole layer (svg + html) in and out. */
const Win: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) =>
  o <= 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
    {children}
  </svg>
);

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
    {ok ? (
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    )}
  </svg>
);

/** The same tick / cross, inside an svg. */
const MkS: React.FC<{ x: number; y: number; ok: boolean; o?: number; r?: number }> = ({ x, y, ok, o = 1, r = 30 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${r / 27})`}>
      <circle r={27} fill={ok ? GRN : RED} />
      {ok ? <path d="M-12 1 L-3 10 L13 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </g>
  );

/** KaTeX row, fades up at `start`; centred on x when `center`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, size = 60, color = C.ink, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={fadeUp(f, start)}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** A row that grows term by term: each step replaces the previous one. `right` aligns it to the right edge. */
const Build: React.FC<{ x: number; y: number; size?: number; color?: string; center?: boolean; right?: boolean; steps: { tex: string; at: number }[] }> = ({ x, y, size = 60, color = C.ink, center, right, steps }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find((s) => f >= s.at);
  if (!cur) return null;
  const idx = steps.indexOf(cur);
  const pos: React.CSSProperties = right ? { right: x } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...pos }}>
      <div style={idx === 0 ? fadeUp(f, cur.at, 10) : undefined}>
        <Tex tex={cur.tex} size={size} color={color} />
      </div>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; color?: string; size?: number; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.ink, size = 48, o = 1, style, children }) => (
  <div style={{ position: 'absolute', left: x - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center', pointerEvents: 'none', opacity: o }}>
    <div style={{ background: C.card, border: `5px solid ${color === C.ink ? C.line : color}`, color, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
      {children}
    </div>
  </div>
);

const Label: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 48, color = C.muted, o = 1, children }) => (
  <Text x={x + w / 2} y={y} w={w} size={size} weight={800} color={color} align="center" style={{ opacity: o }}>
    {children}
  </Text>
);

/** The bad pairs, one chip each (top left), appearing at `ats[i]`; `hl` pulses a chip. */
const PAIRS = ['1–2', '2–4', '3–6'];
const VPAIRS = ['2–4', '4–8', '3–6'];
const Strip: React.FC<{ pairs?: string[]; ats?: number[]; hl?: number[]; x?: number; y?: number }> = ({ pairs = PAIRS, ats = [-100, -100, -100], hl = [0, 0, 0], x = 60, y = 126 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {pairs.map((r, i) => (
        <div key={i} style={{ opacity: ease(f, ats[i], 10), background: hl[i] ? '#fff3d6' : C.card, border: `4px solid ${hl[i] ? ORG : C.line}`, borderRadius: 18, padding: '4px 20px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${1 + 0.06 * hl[i]})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          {r} <Mk ok={false} size={44} />
        </div>
      ))}
    </div>
  );
};

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hiAt?: number }> = ({ y, start, hi = -1, hiAt = 0 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 10);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {['192', '216', '240', '264', '288'].map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: i === hi && h > 0 ? '#d9f7e4' : C.card, border: `5px solid ${i === hi && h > 0 ? GRN : 'transparent'}`, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- tiles, links, blocks ----------

const TC: Record<string, { s: string; f: string }> = {
  '1': { s: C.violet, f: '#e4dfff' },
  '2': { s: C.primary, f: '#d4f5e9' },
  '4': { s: ORG, f: '#fdeccb' },
  '3': { s: C.blue, f: '#dbe8fe' },
  '6': { s: '#ec4899', f: '#fce7f3' },
  '8': { s: '#7e22ce', f: '#f3e8ff' },
};
const GC = { s: '#9aa1b0', f: '#eceef3' };

const Tok: React.FC<{ x: number; y: number; l: string; r?: number; o?: number; dy?: number; s?: number; ring?: string }> = ({ x, y, l, r = 55, o = 1, dy = 0, s = 1, ring }) => {
  if (o <= 0) return null;
  const k = TC[l] ?? GC;
  return (
    <g opacity={o}>
      <g transform={`translate(${x} ${y + dy}) scale(${s})`}>
        {ring && <rect x={-r - 14} y={-r - 14} width={2 * r + 28} height={2 * r + 28} rx={r * 0.5} fill="none" stroke={ring} strokeWidth={8} />}
        <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={r * 0.42} fill={k.f} stroke={k.s} strokeWidth={7} />
        <text fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.3} textAnchor="middle" dominantBaseline="central" y={3}>
          {l}
        </text>
      </g>
    </g>
  );
};

/** Link between two tile centres with a circle mark at the middle: red cross (forbidden) or green tick. */
const Lk: React.FC<{ a: [number, number]; b: [number, number]; r?: number; o?: number; ok?: boolean }> = ({ a, b, r = 55, o = 1, ok }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const col = ok ? GRN : RED;
  return (
    <g opacity={o}>
      <line x1={a[0] + ux * (r - 6)} y1={a[1] + uy * (r - 6)} x2={b[0] - ux * (r - 6)} y2={b[1] - uy * (r - 6)} stroke={col} strokeWidth={10} strokeLinecap="round" />
      <circle cx={mx} cy={my} r={23} fill={C.card} stroke={col} strokeWidth={6} />
      {ok ? <path d={`M${mx - 11} ${my} L${mx - 3} ${my + 9} L${mx + 12} ${my - 9}`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M${mx - 9} ${my - 9} L${mx + 9} ${my + 9} M${mx + 9} ${my - 9} L${mx - 9} ${my + 9}`} stroke={col} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};

/** Rounded outline (glued block) centred at x spanning n tiles `sp` apart. */
const Ol: React.FC<{ x: number; y: number; n: number; sp?: number; o?: number; color?: string }> = ({ x, y, n, sp = 160, o = 1, color = BLK }) =>
  o <= 0 ? null : <rect x={x - ((n - 1) * sp) / 2 - 73} y={y - 73} width={(n - 1) * sp + 146} height={146} rx={42} fill={color} fillOpacity={0.1} stroke={color} strokeWidth={7} opacity={o} />;

/** A row of tiles; `pcs[i]` at xs[i]. */
const Row: React.FC<{ pcs: string; xs: number[]; y: number; o?: number; ring?: Record<string, string>; pulse?: string; pulseT?: number }> = ({ pcs, xs, y, o = 1, ring = {}, pulse, pulseT = 0 }) => (
  <g opacity={o}>
    {[...pcs].map((l, i) => (
      <Tok key={i} x={xs[i]} y={y} l={l} ring={ring[l]} s={pulse === l ? 1 + 0.18 * Math.sin(Math.PI * pulseT) : 1} />
    ))}
  </g>
);

/** A loose piece: one tile or a glued block (centre x), `flip` 0..1 reverses it with a hop. Tiles sit 120 apart. */
const Piece: React.FC<{ x: number; y: number; s: string; o?: number; flip?: number; num?: number; numO?: number }> = ({ x, y, s, o = 1, flip = 0, num, numO = 1 }) => {
  const n = s.length;
  const xs = [...s].map((_, k) => x + (k - (n - 1) / 2) * 120);
  return (
    <g opacity={o}>
      {n > 1 && <Ol x={x} y={y} n={n} sp={120} />}
      {[...s].map((l, k) => {
        const tx = lerp(xs[k], xs[n - 1 - k], flip);
        const hop = Math.sin(Math.PI * flip) * 40 * (k < n / 2 ? -1 : k > (n - 1) / 2 ? 1 : 0);
        return <Tok key={l} x={tx} y={y} dy={hop} l={l} />;
      })}
      {num !== undefined && (
        <text x={x} y={y - 90} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" opacity={numO}>
          {num}
        </text>
      )}
    </g>
  );
};

/** Pieces laid out left to right with wide gaps. Returns [{s, x}]. */
const layout = (pcs: string[], from: number, gap = 90): { s: string; x: number }[] => {
  let x = from;
  return pcs.map((s) => {
    const w = s.length * 120 + 20;
    const c = x + w / 2;
    x += w + gap;
    return { s, x: c };
  });
};
const pieceCenter = (pcs: string[], gap = 90) => {
  const total = pcs.reduce((a, s) => a + s.length * 120 + 20, 0) + gap * (pcs.length - 1);
  return layout(pcs, 960 - total / 2, gap);
};

/** "a doubles to b" arc over (or under) a row of tiles at y; `p` 0..1 draws it. */
const Arc: React.FC<{ x1: number; x2: number; y: number; ry: number; p: number; down?: boolean }> = ({ x1, x2, y, ry, p, down }) => {
  if (p <= 0) return null;
  const ya = down ? y + 62 : y - 62;
  const rx = (x2 - x1) / 2;
  const ty = down ? ya + ry + 54 : ya - ry - 22;
  return (
    <g opacity={Math.min(1, p * 3)}>
      <path d={`M ${x1} ${ya} A ${rx} ${ry} 0 0 ${down ? 0 : 1} ${x2} ${ya}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={ORG} strokeWidth={9} strokeLinecap="round" />
      {p > 0.95 && <polygon points={down ? `${x2 - 15},${ya + 28} ${x2 + 15},${ya + 28} ${x2},${ya}` : `${x2 - 15},${ya - 28} ${x2 + 15},${ya - 28} ${x2},${ya}`} fill={ORG} />}
      <text x={(x1 + x2) / 2} y={ty} fill={ORG} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" opacity={ease(p, 0.5, 0.4)}>×2</text>
    </g>
  );
};

// ---------- question cards ----------

const QCard: React.FC<{ y?: number; marks?: boolean[] }> = ({ y = 130, marks = [false, false] }) => {
  const f = useCurrentFrame();
  const M: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => (
    <span style={{ background: on ? C.primarySoft : 'transparent', borderRadius: 8, fontWeight: on ? 900 : 700, padding: '0 4px' }}>{children}</span>
  );
  return (
    <div style={{ position: 'absolute', left: 190, top: y, width: 1540, background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, 0, 8) }}>
      How many ways can the numbers <M on={marks[0]}>1, 2, 3, 4, 5, 6</M> be arranged in a row so that no number is next to <M on={marks[1]}>the number that is twice it?</M>
    </div>
  );
};

const VCard: React.FC<{ part2: number }> = ({ part2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 190, top: 130, width: 1540, background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, 0, 8) }}>
      Put the numbers 2, 3, 4, 6, 8 in a row. <span style={{ opacity: part2 }}>No number may be next to the number that is twice it. How many ways?</span>
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const barW = 1000;
  const o1 = ease(f, at(scene, 1, 0), 10);
  return (
    <>
      <Text x={960} y={250} w={1700} size={60} weight={900} color={C.ink} align="center" style={fadeUp(f, at(scene, 0, 0.35))}>keep each number away from its double</Text>
      <Svg>
        <Row pcs="143256" xs={X6} y={470} o={ease(f, 3, 12)} />
      </Svg>
      <Win o={o1}>
        <div style={{ position: 'absolute', left: 460, top: 650, width: barW, height: 64, borderRadius: 32, background: C.card, border: `5px solid ${C.line}` }} />
        <div style={{ position: 'absolute', left: 960 - 3, top: 625, width: 6, height: 114, background: C.ink, borderRadius: 3 }} />
        <Text x={960} y={745} w={400} size={52} weight={800} color={C.muted} align="center">half</Text>
        <Text x={460} y={745} w={400} size={52} weight={800} color={C.muted} align="left">all rows</Text>
        <Text x={1540} y={625} w={200} size={100} weight={900} color={C.violet} align="center">?</Text>
      </Win>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m0 = f >= wf(scene, 0, 'one');
  const m1 = f >= wf(scene, 1, 'twice');
  return (
    <>
      <QCard marks={[m0, m1]} />
      <Svg>
        <Row pcs="123456" xs={X6} y={530} o={ease(f, 0, 10)} ring={m0 ? { '1': C.violet, '2': C.primary, '3': C.blue, '4': ORG, '5': GC.s, '6': '#ec4899' } : {}} />
      </Svg>
      <ChoiceRow y={680} start={() => 0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [a1, a2, a3] = ['one and two', 'two and four', 'three and six'].map((p) => wf(scene, 1, p));
  const arcP = (s: number) => ease(f, s, 22);
  const arcsO = 1 - ease(f, L(2, 0), 8);
  const free = wf(scene, 2, 'free');
  const dbl = wf(scene, 2, 'double');
  const half = wf(scene, 2, 'half');
  const one4 = wf(scene, 2, 'one next');
  const eqO = vis(f, dbl, one4 - 4);
  const y = 520;
  return (
    <>
      <Strip ats={[a1 + 20, a2 + 20, a3 + 20]} />
      <Svg>
        <Row pcs="123456" xs={X6} y={y} o={ease(f, 0, 10)} ring={{ '5': ease(f, free, 8) > 0 ? GRN : '' }} />
        <g opacity={arcsO}>
          <Arc x1={X6[0]} x2={X6[1]} y={y} ry={45} p={arcP(a1)} />
          <Arc x1={X6[1]} x2={X6[3]} y={y} ry={130} p={arcP(a2)} />
          <Arc x1={X6[2]} x2={X6[5]} y={y} ry={150} p={arcP(a3)} down />
        </g>
      </Svg>
      <Chip x={X6[4]} y={640} color={GRN} o={ease(f, free, 10)}>5 is free</Chip>
      <Win o={eqO}>
        <Eq x={700} y={640} center tex="2 \times 5 = 10 \quad \text{not here}" start={dbl} size={56} />
      </Win>
      <Win o={vis(f, half, one4 - 4)}>
        <Eq x={700} y={725} center tex="5 \div 2 = 2.5 \quad \text{not here}" start={half} size={56} />
      </Win>
      <Win o={ease(f, one4, 10)}>
        <Svg>
          <Tok x={760} y={760} l="1" />
          <Tok x={900} y={760} l="4" />
          <Lk a={[760, 760]} b={[900, 760]} ok />
        </Svg>
      </Win>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VCard part2={1} /> : <QCard />}
      {!variant && <ChoiceRow y={350} start={() => -100} />}
      <Svg>
        <Row pcs={variant ? '23468' : '123456'} xs={variant ? VX : range(6).map((i) => 300 + 160 * i)} y={variant ? 480 : 600} />
      </Svg>
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1560px 560px', opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={1560} y={720} tick={TICK} />
      </div>
    </>
  );
};

// Tally (top right): grows through Solution 1.
const Tally: React.FC<{ steps: { tex: string; at: number }[] }> = ({ steps }) => <Build x={60} y={112} right size={52} steps={steps} />;

const S1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = sq(scene, 1, 'six five four three two one');
  const nums = [6, 5, 4, 3, 2, 1];
  const t720 = wf(scene, 1, 'seven hundred twenty');
  return (
    <>
      <Strip />
      <Text x={960} y={260} w={1600} size={56} weight={900} color={C.ink} align="center" style={fadeUp(f, at(scene, 0, 0.5))}>Every row, no rules</Text>
      <Svg>
        {X6.map((x, i) => (
          <rect key={i} x={x - 65} y={470 - 65} width={130} height={130} rx={30} fill={C.card} stroke={C.line} strokeWidth={5} />
        ))}
        {nums.map((n, i) => (
          <text key={i} x={X6[i]} y={470} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central" opacity={ease(f, ts[i], 8)}>
            {n}
          </text>
        ))}
      </Svg>
      <Label x={460} y={550} w={1000} o={ease(f, ts[0], 10)}>choices for each spot</Label>
      <Eq x={960} y={650} center tex="6! = 720" start={t720} size={90} />
      <Tally steps={[{ tex: '720', at: t720 + 6 }]} />
    </>
  );
};

const S1Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pcs = pieceCenter(['12', '3', '4', '5', '6']);
  const flip = ease(f, wf(scene, 2, 'two one'), 30);
  const showRow = vis(f, 0, L(1, 0));
  const showPcs = vis(f, L(1, 0), L(3, 0));
  const showList = vis(f, L(3, 0), L(4, 0));
  const showL4 = vis(f, L(4, 0));
  const tm = sq(scene, 3, 'subtract two hundred forty three times');
  const sub = [tm[0], tm[4] - 10, tm[5]];
  const zero = wf(scene, 4, 'zero');
  const tally = [
    { tex: '720', at: 0 },
    { tex: '720 - 240', at: sub[0] },
    { tex: '720 - 240 - 240', at: sub[1] },
    { tex: '720 - 240 - 240 - 240', at: sub[2] },
    { tex: '720 - 720 = 0', at: zero },
  ];
  const tags = ease(f, wf(scene, 4, 'subtracted twice'), 10);
  return (
    <>
      <Strip />
      <Tally steps={tally} />
      <Win o={showRow}>
        <Svg>
          <Ol x={(X6[1] + X6[2]) / 2} y={470} n={2} />
          <Row pcs="512346" xs={X6} y={470} />
          <Lk a={[X6[1], 470]} b={[X6[2], 470]} />
        </Svg>
        <Label x={460} y={640} w={1000} color={RED}>the only bad pair here: 1 and 2</Label>
      </Win>
      <Win o={showPcs}>
        <Svg>
          {pcs.map((p, i) => (
            <Piece key={i} x={p.x} y={400} s={p.s} flip={i === 0 ? flip : 0} num={i + 1} numO={ease(f, L(1, 0.1 + i * 0.1), 8)} />
          ))}
        </Svg>
        <Eq x={960} y={540} center tex="5! = 120" start={wf(scene, 1, 'one hundred twenty')} size={72} />
        <Eq x={960} y={650} center tex="2 \times 120 = 240" start={wf(scene, 2, 'two hundred forty')} size={72} />
      </Win>
      <Win o={showList}>
        {PAIRS.map((p, i) => (
          <div key={p} style={{ position: 'absolute', left: 620, top: 270 + i * 120, display: 'flex', alignItems: 'center', gap: 36 }}>
            <span style={{ fontSize: 56, fontWeight: 900, color: C.muted, width: 190 }}>{p}</span>
            <span style={fadeUp(f, sub[i])}><Tex tex="-\,240" size={72} color={RED} /></span>
          </div>
        ))}
      </Win>
      <Win o={showL4}>
        <Svg>
          <Row pcs="124356" xs={X6} y={400} />
          <Lk a={[X6[0], 400]} b={[X6[1], 400]} />
          <Lk a={[X6[1], 400]} b={[X6[2], 400]} />
          <g opacity={tags}>
            {[640, 800].map((x) => (
              <g key={x}>
                <rect x={x - 50} y={265} width={100} height={64} rx={32} fill={RED} />
                <text x={x} y={298} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">−1</text>
              </g>
            ))}
          </g>
        </Svg>
        <Label x={460} y={520} w={1000} color={RED} o={tags}>1–2 and 2–4 both broken: subtracted twice</Label>
        <Eq x={960} y={640} center tex="720 - 720 = 0" start={zero} size={80} />
      </Win>
    </>
  );
};

const S1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (a: number, b?: number) => vis(f, L(a, 0), b === undefined ? undefined : L(b, 0));
  const pcsA = pieceCenter(['124', '3', '5', '6']);
  const pcsB = pieceCenter(['12', '36', '4', '5']);
  const pcsC = pieceCenter(['24', '36', '1', '5']);
  const flipB = ease(f, wf(scene, 5, 'times two'), 30);
  const pulse1 = ease(f, L(1, 0.4), 40);
  const t48 = wf(scene, 3, 'forty eight');
  const t96a = wf(scene, 5, 'ninety six');
  const t96b = wf(scene, 6, 'ninety six');
  const tbl = [
    { l: '1–2 & 2–4', v: '48', t: t48 },
    { l: '1–2 & 3–6', v: '96', t: t96a },
    { l: '2–4 & 3–6', v: '96', t: t96b },
  ];
  const swap6 = L(6, 0.45);
  return (
    <>
      <Strip />
      <Tally steps={[{ tex: '720 - 720 + \\dots', at: L(0, 0.6) }]} />
      <Win o={w(0, 1)}>
        <Label x={460} y={370} w={1000} size={60} color={C.ink}>pick 2 of the 3 bad pairs</Label>
      </Win>
      <Win o={w(1, 2)}>
        <Svg>
          <Ol x={X6[1]} y={400} n={3} />
          <Row pcs="124356" xs={X6} y={400} pulse="2" pulseT={pulse1} />
          <Lk a={[X6[0], 400]} b={[X6[1], 400]} />
          <Lk a={[X6[1], 400]} b={[X6[2], 400]} />
        </Svg>
      </Win>
      <Win o={w(2, 3)}>
        <Svg>
          <Piece x={600} y={400} s="124" />
          <Piece x={1320} y={400} s="421" o={ease(f, wf(scene, 2, 'four two one'), 10)} />
        </Svg>
        <Label x={460} y={230} w={1000} size={60} color={C.ink} o={ease(f, wf(scene, 2, 'only two'), 10)}>2 ways, not 4</Label>
      </Win>
      <Win o={w(3, 4)}>
        <Svg>
          {pcsA.map((p, i) => <Piece key={i} x={p.x} y={360} s={p.s} />)}
        </Svg>
        <Eq x={1400} y={460} center tex="4! = 24" start={wf(scene, 3, 'twenty four')} size={64} />
        <Eq x={1400} y={550} center tex="2 \times 24 = 48" start={t48} size={64} />
      </Win>
      <Win o={w(4, 5)}>
        <Svg>
          <Ol x={(X6[0] + X6[1]) / 2} y={400} n={2} />
          <Ol x={(X6[3] + X6[4]) / 2} y={400} n={2} />
          <Row pcs="125364" xs={X6} y={400} />
          <Lk a={[X6[0], 400]} b={[X6[1], 400]} />
          <Lk a={[X6[3], 400]} b={[X6[4], 400]} />
        </Svg>
      </Win>
      <Win o={w(5, 6)}>
        <Svg>
          {pcsB.map((p, i) => <Piece key={i} x={p.x} y={360} s={p.s} flip={i < 2 ? flipB : 0} />)}
        </Svg>
        <Build x={1400} y={460} center size={64} steps={[{ tex: '24 \\times 2 \\times 2', at: wf(scene, 5, 'twenty four') }, { tex: '24 \\times 2 \\times 2 = 96', at: t96a }]} />
      </Win>
      <Win o={vis(f, L(6, 0), swap6)}>
        <Svg>
          <Ol x={(X6[0] + X6[1]) / 2} y={400} n={2} />
          <Ol x={(X6[3] + X6[4]) / 2} y={400} n={2} />
          <Row pcs="245361" xs={X6} y={400} />
          <Lk a={[X6[0], 400]} b={[X6[1], 400]} />
          <Lk a={[X6[3], 400]} b={[X6[4], 400]} />
        </Svg>
      </Win>
      <Win o={w(6)}>
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, swap6, 8) }}>
          <Svg>
            {pcsC.map((p, i) => <Piece key={i} x={p.x} y={360} s={p.s} />)}
          </Svg>
        </div>
        <Build x={1400} y={460} center size={64} steps={[{ tex: '24 \\times 2 \\times 2', at: swap6 }, { tex: '24 \\times 2 \\times 2 = 96', at: t96b }]} />
      </Win>
      <div style={{ position: 'absolute', left: 80, top: 610, opacity: ease(f, 0, 10) }}>
        {tbl.map((r, i) => (
          <div key={i} style={{ height: 80, display: 'flex', alignItems: 'center', gap: 30, fontSize: 52, fontWeight: 800 }}>
            <span style={{ width: 360 }}>{r.l}</span>
            <span style={{ width: 150, color: C.violet, fontWeight: 900, opacity: ease(f, r.t, 10) }}>{r.v}</span>
          </div>
        ))}
      </div>
    </>
  );
};

const S1Triple: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pcs = pieceCenter(['124', '36', '5']);
  const steps = [
    { tex: '+1', at: wf(scene, 0, 'counted') },
    { tex: '1 \\;-3', at: wf(scene, 1, 'subtracted') },
    { tex: '1 \\;-3\\;+3', at: wf(scene, 1, 'added') },
    { tex: '1 \\;-3\\;+3 = 1', at: wf(scene, 1, 'counts once') },
    { tex: '1 \\;-3\\;+3\\;-1 = 0', at: wf(scene, 2, 'subtract') },
  ];
  const six = wf(scene, 3, 'six orders');
  return (
    <>
      <Strip />
      <Svg>
        <Ol x={X6[1]} y={298} n={3} />
        <Ol x={(X6[4] + X6[5]) / 2} y={298} n={2} />
        <Row pcs="124536" xs={X6} y={298} />
        <Lk a={[X6[0], 298]} b={[X6[1], 298]} />
        <Lk a={[X6[1], 298]} b={[X6[2], 298]} />
        <Lk a={[X6[4], 298]} b={[X6[5], 298]} />
      </Svg>
      <Label x={210} y={384} w={1500} o={ease(f, steps[1].at, 10)}>−3: once per bad pair · +3: once per overlap</Label>
      <Build x={960} y={445} center size={72} steps={steps} />
      <Label x={1480} y={460} w={380} color={GRN} o={ease(f, wf(scene, 2, 'zero'), 10)}>target: 0</Label>
      <Win o={vis(f, L(2, 0.3), L(3, 0))}>
        <Svg>
          <Piece x={360} y={670} s="124" />
          <Piece x={790} y={670} s="421" />
          <Piece x={1250} y={670} s="36" />
          <Piece x={1590} y={670} s="63" />
        </Svg>
      </Win>
      <Win o={vis(f, L(3, 0))}>
        <Svg>
          {pcs.map((p, i) => <Piece key={i} x={p.x} y={655} s={p.s} />)}
        </Svg>
        <Eq x={560} y={742} center tex="3! = 6" start={six} size={64} />
        <Eq x={1260} y={742} center tex="6 \times 2 \times 2 = 24" start={wf(scene, 3, 'twenty four')} size={64} />
      </Win>
    </>
  );
};

const S1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t216 = wf(scene, 1, 'two hundred sixteen');
  const steps = [
    { tex: '720', at: wf(scene, 0, 'seven') },
    { tex: '720 - 720', at: wf(scene, 0, 'seven hundred twenty', 0, 0, 1) },
    { tex: '720 - 720 + 240', at: wf(scene, 0, 'two hundred forty') },
    { tex: '720 - 720 + 240 - 24', at: wf(scene, 1, 'minus') },
    { tex: '720 - 720 + 240 - 24 = 216', at: t216 },
  ];
  const bar = ease(f, L(2, 0.25), 30) * 0.3;
  return (
    <>
      <Strip />
      <Build x={960} y={200} center size={90} steps={steps} />
      <Win o={vis(f, wf(scene, 0, 'seven'), L(2, 0))}>
        <Eq x={960} y={340} center tex="\text{pairs: } 3 \times 240 = 720" start={wf(scene, 0, 'seven')} size={56} color={C.muted} />
        <Eq x={960} y={420} center tex="\text{overlaps: } 48 + 96 + 96 = 240" start={wf(scene, 0, 'plus')} size={56} color={C.muted} />
        <Eq x={960} y={500} center tex="\text{triple: } 24" start={steps[3].at} size={56} color={C.muted} />
      </Win>
      <Win o={ease(f, L(2, 0.1), 10)}>
        <div style={{ position: 'absolute', left: 460, top: 400, width: 1000, height: 64, borderRadius: 32, background: C.card, border: `5px solid ${C.line}`, overflow: 'hidden' }}>
          <div style={{ width: 1000 * bar, height: '100%', background: C.primary }} />
        </div>
        <div style={{ position: 'absolute', left: 960 - 3, top: 375, width: 6, height: 114, background: C.ink, borderRadius: 3 }} />
        <Text x={960} y={490} w={400} size={52} weight={800} color={C.muted} align="center">half</Text>
        <Text x={460} y={490} w={500} size={52} weight={800} color={C.muted} align="left">216 of 720</Text>
      </Win>
      <ChoiceRow y={700} start={() => -100} hi={1} hiAt={t216 + 8} />
      <Answer x={1640} y={560} value="216" start={lineEnd(scene, 1)} />
    </>
  );
};

const S2Place: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const step = Math.sin(Math.PI * ease(f, wf(scene, 0, 'number two', 1), 36));
  const badAt = wf(scene, 1, 'one or four');
  const goodAt = wf(scene, 1, 'three five and six');
  return (
    <>
      <Strip hl={[ease(f, wf(scene, 0, 'two of the bad pairs'), 10), ease(f, wf(scene, 0, 'two of the bad pairs'), 10), 0]} />
      <Win o={vis(f, 0, L(2, 0))}>
        <Svg>
          <Row pcs="123456" xs={X6} y={450} pulse="2" pulseT={step} />
          <MkS x={X6[0]} y={340} ok={false} o={ease(f, badAt, 8)} />
          <MkS x={X6[3]} y={340} ok={false} o={ease(f, badAt + 14, 8)} />
          <MkS x={X6[2]} y={340} ok o={ease(f, goodAt, 8)} />
          <MkS x={X6[4]} y={340} ok o={ease(f, goodAt + 12, 8)} />
          <MkS x={X6[5]} y={340} ok o={ease(f, goodAt + 24, 8)} />
        </Svg>
      </Win>
      <Win o={vis(f, L(2, 0), L(4, 0))}>
        <Svg>
          <Row pcs="251346" xs={X6} y={450} />
          <rect x={X6[5] - 72} y={450 - 72} width={144} height={144} rx={40} fill="none" stroke={GRN} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, wf(scene, 2, 'two ends'), 10)} />
        </Svg>
        <Label x={X6[0] - 150} y={310} w={300} color={GRN} o={ease(f, wf(scene, 2, 'an end'), 10)}>end</Label>
        <Label x={X6[5] - 150} y={310} w={300} color={GRN} o={ease(f, wf(scene, 2, 'two ends'), 10)}>end</Label>
        <Eq x={960} y={580} center tex="2 \times 3 = 6" start={wf(scene, 2, 'is six', 1)} size={72} />
        <Eq x={720} y={690} center tex="4! = 24" start={wf(scene, 3, 'twenty four')} size={72} />
        <Eq x={1260} y={690} center tex="6 \times 24 = 144" start={wf(scene, 3, 'one hundred forty four')} size={72} />
      </Win>
      <Win o={vis(f, L(4, 0))}>
        <Svg>
          <Row pcs="132546" xs={X6} y={400} />
          {[1, 2, 3, 4].map((n, i) => (
            <g key={n} opacity={ease(f, wf(scene, 4, 'four spots') + i * 6, 8)}>
              <circle cx={X6[i + 1]} cy={510} r={36} fill={C.card} stroke={ORG} strokeWidth={6} />
              <text x={X6[i + 1]} y={512} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{n}</text>
            </g>
          ))}
        </Svg>
        <Chip x={X6[1]} y={235} color={C.blue} o={ease(f, wf(scene, 4, 'three choices'), 10)}>3 choices</Chip>
        <Chip x={X6[3]} y={235} color={C.blue} o={ease(f, wf(scene, 4, 'then two'), 10)}>2 choices</Chip>
        <Label x={1460} y={370} w={400} o={ease(f, L(4, 0.05), 10)}>ends: 144</Label>
        <Build x={960} y={562} center size={64} steps={[{ tex: '4 \\times 3 \\times 2', at: wf(scene, 4, 'right side', 1) }, { tex: '4 \\times 3 \\times 2 \\times 6 = 144', at: wf(scene, 5, 'one hundred forty four') }]} />
        <Eq x={960} y={652} center tex="144 + 144 = 288" start={wf(scene, 5, 'two hundred eighty eight')} size={64} />
        <Chip x={960} y={752} color={ORG} o={ease(f, wf(scene, 5, 'two hundred eighty eight') + 20, 10)}>2 is safe, 3 and 6 not checked yet</Chip>
      </Win>
    </>
  );
};

const S2Remove: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pcs = pieceCenter(['1', '2', '4', '5', '36']);
  const g = (a: number) => ease(f, a, 8);
  const gl = X6[3] + (X6[4] - X6[3]) / 2;
  const t24 = wf(scene, 2, 'twenty four');
  const t72 = wf(scene, 4, 'seventy two');
  return (
    <>
      <Strip />
      <Win o={vis(f, 0, L(1, 0))}>
        <Svg>
          {pcs.map((p, i) => <Piece key={i} x={p.x} y={330} s={p.s} />)}
        </Svg>
        <Label x={460} y={450} w={1000} o={g(wf(scene, 0, 'five pieces'))}>glue 3 and 6: five pieces</Label>
      </Win>
      <Win o={vis(f, L(1, 0), L(2, 0))}>
        <Svg>
          <Lk a={[960, 440]} b={[620, 330]} o={g(L(1, 0.55))} />
          <Lk a={[960, 440]} b={[620, 550]} o={g(L(1, 0.55) + 10)} />
          <Lk a={[960, 440]} b={[1300, 330]} ok o={g(wf(scene, 1, 'five or the'))} />
          <Lk a={[960, 440]} b={[1300, 550]} ok o={g(wf(scene, 1, 'glued block'))} />
          <Tok x={960} y={440} l="2" />
          <Tok x={620} y={330} l="1" />
          <Tok x={620} y={550} l="4" />
          <Tok x={1300} y={330} l="5" />
          <Piece x={1300 + 60} y={550} s="36" />
        </Svg>
      </Win>
      <Win o={vis(f, L(2, 0), L(4, 0))}>
        <Win o={vis(f, L(2, 0), L(3, 0))}>
          <Svg>
            <Ol x={gl} y={330} n={2} />
            <Row pcs="251364" xs={X6} y={330} />
          </Svg>
        </Win>
        <Win o={vis(f, L(3, 0), L(4, 0))}>
          <Svg>
            <Ol x={gl} y={330} n={2} />
            <Row pcs="152364" xs={X6} y={330} />
          </Svg>
        </Win>
        <Eq x={960} y={470} center tex="2 \times 2 \times 3! = 24" start={t24} size={64} />
        <Build x={960} y={570} center size={64} steps={[{ tex: '3 \\times 2 \\times 2', at: wf(scene, 3, 'two orders') }, { tex: '3 \\times 2 \\times 2 = 12', at: wf(scene, 3, 'twelve') }]} />
      </Win>
      <Win o={vis(f, L(4, 0))}>
        <Eq x={800} y={260} center tex="24 + 12 = 36" start={wf(scene, 4, 'thirty six')} size={72} />
        <Eq x={800} y={380} center tex="36 \times 2 = 72" start={t72} size={72} />
        <Eq x={800} y={500} center tex="288 - 72 = 216" start={wf(scene, 4, 'two hundred sixteen')} size={80} color={C.green} />
      </Win>
      <Answer x={1560} y={400} value="216" start={lineEnd(scene, 4)} />
      <Chip x={960} y={700} color={C.primary} o={ease(f, L(5, 0.3), 12)}>One number in several bad pairs? Place it first.</Chip>
    </>
  );
};

const TrapHead: React.FC<{ letter: string; value: string; o: number }> = ({ letter, value, o }) => (
  <div style={{ position: 'absolute', left: 260, top: 150, width: 1400, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 80, fontWeight: 900, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', opacity: o }}>
    <span style={{ color: C.muted, fontSize: 56 }}>Choice {letter}</span>
    <span style={{ color: RED }}>{value}</span>
    <span style={{ marginLeft: 'auto' }}><Mk ok={false} size={70} /></span>
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: { a: number; b: number; letter: string; value: string; tex: string; note: string }[] = [
    { a: 0, b: 1, letter: 'C', value: '240', tex: '720 - 720 + 240 = 240', note: 'the last − 24 was skipped' },
    { a: 1, b: 3, letter: 'D', value: '264', tex: '720 - 720 + 96 + 96 + 96 - 24 = 264', note: 'the overlap 1–2 and 2–4 taken as 96' },
    { a: 3, b: 4, letter: 'A', value: '192', tex: '720 - 720 + 240 - 48 = 192', note: '' },
    { a: 4, b: 99, letter: 'E', value: '288', tex: '144 + 144 = 288', note: '' },
  ];
  return (
    <>
      {cards.map((c) => (
        <Win key={c.letter} o={vis(f, L(c.a, 0), c.b === 99 ? undefined : L(c.b, 0))}>
          <TrapHead letter={c.letter} value={c.value} o={1} />
          <Eq x={960} y={340} center tex={c.tex} start={L(c.a, 0.15)} size={c.letter === 'D' ? 60 : 64} />
          {c.note && <Label x={460} y={450} w={1000} color={RED}>{c.note}</Label>}
        </Win>
      ))}
      <Win o={vis(f, L(2, 0), L(3, 0))}>
        <Svg>
          <Piece x={480} y={600} s="124" />
          <Piece x={960} y={600} s="421" />
          <Piece x={1440} y={600} s="214" />
        </Svg>
        <div style={{ position: 'absolute', left: 480 - 32, top: 685, ...fadeUp(f, L(2, 0.3)) }}><Mk ok size={64} /></div>
        <div style={{ position: 'absolute', left: 960 - 32, top: 685, ...fadeUp(f, L(2, 0.4)) }}><Mk ok size={64} /></div>
        <div style={{ position: 'absolute', left: 1440 - 32, top: 685, ...fadeUp(f, L(2, 0.6)) }}><Mk ok={false} size={64} /></div>
        <Label x={1090} y={765} w={760} color={RED} o={ease(f, L(2, 0.65), 10)}>2 and 4 don’t touch</Label>
      </Win>
      <Win o={vis(f, L(3, 0), L(4, 0))}>
        <Label x={260} y={480} w={620} color={RED} o={ease(f, L(3, 0.4), 10)}>1–2–4 read 4 ways</Label>
        <Eq x={1240} y={470} center tex="3! \times 4 \times 2 = 48" start={L(3, 0.4)} size={64} color={RED} />
        <Label x={260} y={620} w={620} color={GRN} o={ease(f, L(3, 0.65), 10)}>it reads only 2 ways</Label>
        <Eq x={1240} y={610} center tex="3! \times 2 \times 2 = 24" start={L(3, 0.65)} size={64} color={GRN} />
      </Win>
      <Win o={vis(f, L(4, 0))}>
        <Svg>
          <g opacity={0.9}>
            <rect x={600} y={440} width={260} height={90} rx={22} fill={C.card} stroke={C.line} strokeWidth={5} />
            <text x={730} y={485} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">1–2 ✓</text>
            <rect x={900} y={440} width={260} height={90} rx={22} fill={C.card} stroke={C.line} strokeWidth={5} />
            <text x={1030} y={485} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">2–4 ✓</text>
            <rect x={1200} y={440} width={260} height={90} rx={22} fill="#eceef3" stroke="#b9bfcc" strokeWidth={5} strokeDasharray="12 10" />
            <text x={1330} y={485} fill="#9aa1b0" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">3–6 ?</text>
            <line x1={1215} y1={520} x2={1445} y2={450} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          </g>
        </Svg>
        <Label x={460} y={580} w={1000} color={RED} o={ease(f, L(4, 0.5), 10)}>3–6 forgotten</Label>
        <Eq x={960} y={680} center tex="720 - 480 + 48 = 288" start={L(4, 0.6)} size={60} color={C.muted} />
      </Win>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VCard part2={ease(f, at(scene, 1, 0), 10)} />
      <Svg>
        <Row pcs="23468" xs={X5} y={560} />
      </Svg>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [b1, b2, b3] = ['two and four', 'four and eight', 'three and six'].map((p) => wf(scene, 0, p));
  const arcP = (s: number) => ease(f, s, 22);
  const t60 = wf(scene, 3, 'sixty');
  const t8 = wf(scene, 4, 'eight rows');
  const end = lineEnd(scene, 4);
  const y = 470;
  return (
    <>
      <Strip pairs={VPAIRS} ats={[b1 + 20, b2 + 20, b3 + 20]} />
      <Win o={vis(f, 0, L(1, 0))}>
        <Svg>
          <Row pcs="23468" xs={X5} y={y} pulse="4" pulseT={Math.sin(Math.PI * ease(f, wf(scene, 0, 'four is shared', 0), 36))} />
          <Arc x1={X5[0]} x2={X5[2]} y={y} ry={110} p={arcP(b1)} />
          <Arc x1={X5[2]} x2={X5[4]} y={y} ry={110} p={arcP(b2)} />
          <Arc x1={X5[1]} x2={X5[3]} y={y} ry={110} p={arcP(b3)} down />
        </Svg>
      </Win>
      <Win o={vis(f, L(1, 0), L(3, 0))}>
        <Eq x={960} y={230} center tex="5! = 120" start={wf(scene, 1, 'one hundred twenty')} size={80} />
        <Eq x={960} y={350} center tex="2 \times 4! = 48" start={wf(scene, 1, 'forty eight')} size={80} />
        <Eq x={960} y={470} center tex="3 \times 48 = 144" start={wf(scene, 2, 'one hundred forty four')} size={80} />
        <Eq x={960} y={590} center tex="120 - 144 = -24" start={wf(scene, 2, 'too many')} size={80} color={RED} />
        <Label x={460} y={700} w={1000} color={RED} o={ease(f, wf(scene, 2, 'overlaps'), 10)}>some rows were subtracted twice</Label>
      </Win>
      <Win o={vis(f, L(3, 0), L(4, 0))}>
        <Svg>
          <Ol x={X5[2]} y={290} n={3} />
          <Row pcs="32486" xs={[X5[0], X5[1], X5[2], X5[3], X5[4]]} y={290} />
          <Lk a={[X5[1], 290]} b={[X5[2], 290]} />
          <Lk a={[X5[2], 290]} b={[X5[3], 290]} />
        </Svg>
        <Eq x={800} y={410} center tex="2 \times 3! = 12" start={wf(scene, 3, 'twelve')} size={60} />
        <Eq x={800} y={490} center tex="2 \times 2 \times 3! = 24" start={wf(scene, 3, 'twenty four')} size={60} />
        <Eq x={800} y={570} center tex="2 \times 2 \times 3! = 24" start={wf(scene, 3, 'twenty four') + 40} size={60} />
        <Label x={1130} y={420} w={640} size={48} o={ease(f, wf(scene, 3, 'twelve'), 10)}>block 2 4 8</Label>
        <Label x={1130} y={500} w={640} size={48} o={ease(f, wf(scene, 3, 'twenty four'), 10)}>pairs 2–4 and 3–6</Label>
        <Label x={1130} y={580} w={640} size={48} o={ease(f, wf(scene, 3, 'twenty four') + 40, 10)}>pairs 4–8 and 3–6</Label>
        <Eq x={800} y={690} center tex="12 + 24 + 24 = 60" start={t60} size={72} />
      </Win>
      <Win o={vis(f, L(4, 0))}>
        <Svg>
          <Piece x={700} y={290} s="248" />
          <Piece x={1100} y={290} s="36" />
        </Svg>
        <Eq x={900} y={400} center tex="2! \times 2 \times 2 = 8" start={t8} size={72} />
        <Build x={900} y={530} center size={84} steps={[{ tex: '120 - 144 + 60', at: L(4, 0) }, { tex: '120 - 144 + 60 - 8', at: t8 + 14 }, { tex: '120 - 144 + 60 - 8 = 28', at: end - 8 }]} />
      </Win>
      <Answer x={1640} y={640} value="28" start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = ease(f, wf(scene, 1, 'glue'), 40);
  const ax = (a: number, b: number) => lerp(a, b, t);
  const o = ease(f, L(1, 0.1), 12);
  return (
    <>
      <Eq x={960} y={230} center tex="\text{all} - \text{each bad pair} + \text{overlaps} - \text{triple}" start={L(0, 0.1)} size={64} />
      <Svg>
        <g opacity={o}>
          <rect x={ax(560, 840) - 70} y={560 - 70} width={190 + 0} height={140} rx={40} fill={BLK} fillOpacity={0.1} stroke={BLK} strokeWidth={7} opacity={1 - t} />
          <rect x={ax(1240, 960) - 70} y={560 - 70} width={190} height={140} rx={40} fill="#c2570c" fillOpacity={0.1} stroke="#c2570c" strokeWidth={7} opacity={1 - t} />
          <Ol x={960} y={560} n={3} sp={120} o={t} />
          <Tok x={ax(560, 840)} y={560} l="1" />
          <Tok x={ax(680, 960)} y={560} l="2" />
          <Tok x={ax(1360, 1080)} y={560} l="4" o={1} />
          <Tok x={ax(1240, 960)} y={560} l="2" o={1 - ease(t, 0.97, 0.03)} />
        </g>
      </Svg>
      <Label x={460} y={690} w={1000} o={ease(f, wf(scene, 1, 'only'), 12)}>a block of three: 2 ways</Label>
      <SignOff start={L(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-all': S1All,
  'sol1-glue': S1Glue,
  'sol1-pairs': S1Pairs,
  'sol1-triple': S1Triple,
  'sol1-total': S1Total,
  'sol2-place': S2Place,
  'sol2-remove': S2Remove,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the six tiles in counting order, no links, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Who Can’t</span>, <span key="b" style={{ color: RED }}>Touch?</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      {['1', '2', '3', '4', '5', '6'].map((l, i) => <Tok key={l} x={110 + 220 * (i % 3)} y={170 + 230 * Math.floor(i / 3)} l={l} r={95} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
