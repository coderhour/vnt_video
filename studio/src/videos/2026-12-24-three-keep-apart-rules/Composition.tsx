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

export const SLUG = '2026-12-24-three-keep-apart-rules';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GRN = C.green;
const ORG = '#f59e0b';
const BLK = '#5b3fa0';
const GREY = '#b9bfcc';
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const X7 = range(7).map((i) => 480 + 160 * i);
const X6 = range(6).map((i) => 560 + 160 * i);
const vis = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b - d, d));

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
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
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

/** KaTeX row, fades up at `start`; centred on x when `center`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, size = 58, color = C.ink, center }) => {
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

const Chip: React.FC<{ x: number; y: number; color?: string; size?: number; o?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.ink, size = 44, o = 1, style, children }) => (
  <div style={{ position: 'absolute', left: x - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center', pointerEvents: 'none', opacity: o }}>
    <div style={{ background: C.card, border: `5px solid ${color === C.ink ? C.line : color}`, color, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
      {children}
    </div>
  </div>
);

/** Rule chips: pairs, not people in a line. */
const RULES = ['A–B', 'B–C', 'C–D'];
const RuleStrip: React.FC<{ rules?: string[]; x?: number; y?: number; size?: number; hl?: number[]; center?: boolean; o?: number }> = ({ rules = RULES, x = 60, y = 118, size = 36, hl = [0, 0, 0], center, o = 1 }) => (
  <div style={{ position: 'absolute', left: center ? 0 : x, top: y, width: center ? 1920 : undefined, display: 'flex', justifyContent: center ? 'center' : undefined, gap: center ? 40 : 16, opacity: o }}>
    {rules.map((r, i) => (
      <div key={i} style={{ background: hl[i] ? '#fff3d6' : C.card, border: `4px solid ${hl[i] ? ORG : C.line}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, transform: `scale(${1 + 0.06 * hl[i]})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <span style={{ color: C.muted }}>rule {i + 1}:</span> {r} <Mk ok={false} size={size - 2} />
      </div>
    ))}
  </div>
);

const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hiAt?: number }> = ({ y, start, hi = -1, hiAt = 0 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 10);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {['720', '1152', '1632', '1680', '2112'].map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: i === hi && h > 0 ? '#d9f7e4' : C.card, border: `5px solid ${i === hi && h > 0 ? GRN : 'transparent'}`, borderRadius: 18, padding: '10px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- tokens, links, blocks ----------

const TC: Record<string, { s: string; f: string }> = {
  A: { s: C.violet, f: '#e4dfff' },
  B: { s: C.primary, f: '#d4f5e9' },
  C: { s: ORG, f: '#fdeccb' },
  D: { s: C.blue, f: '#dbe8fe' },
};
const GC = { s: '#9aa1b0', f: '#eceef3' };

const Tok: React.FC<{ x: number; y: number; l: string; r?: number; o?: number; dy?: number; s?: number; ring?: string; name?: string; nameO?: number }> = ({ x, y, l, r = 55, o = 1, dy = 0, s = 1, ring, name, nameO = 1 }) => {
  if (o <= 0) return null;
  const k = TC[l] ?? GC;
  return (
    <g opacity={o}>
      <g transform={`translate(${x} ${y + dy}) scale(${s})`}>
        {ring && <circle r={r + 14} fill="none" stroke={ring} strokeWidth={8} />}
        <circle r={r} fill={k.f} stroke={k.s} strokeWidth={7} />
        <text fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.1} textAnchor="middle" dominantBaseline="central" y={3}>
          {l}
        </text>
      </g>
      {name && (
        <text x={x} y={y + dy + r + 42} fill={C.ink} fontFamily={NUNITO} fontWeight={700} fontSize={32} textAnchor="middle" opacity={nameO}>
          {name}
        </text>
      )}
    </g>
  );
};

/** Link between two token centres with a circle mark at the middle: red cross (forbidden) or green tick. */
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

/** Rounded outline (glued block) centred at x spanning n tokens `sp` apart. */
const Ol: React.FC<{ x: number; y: number; n: number; sp?: number; o?: number; color?: string }> = ({ x, y, n, sp = 160, o = 1, color = BLK }) =>
  o <= 0 ? null : <rect x={x - ((n - 1) * sp) / 2 - 73} y={y - 73} width={(n - 1) * sp + 146} height={146} rx={42} fill={color} fillOpacity={0.1} stroke={color} strokeWidth={7} opacity={o} />;

/** A row of tokens; `pcs[i]` at xs[i]. */
const Row: React.FC<{ pcs: string; xs: number[]; y: number; o?: number; ring?: Record<string, string>; pulse?: string; pulseT?: number; names?: Record<string, string>; nameO?: number | Record<string, number> }> = ({ pcs, xs, y, o = 1, ring = {}, pulse, pulseT = 0, names = {}, nameO = 1 }) => (
  <g opacity={o}>
    {[...pcs].map((l, i) => (
      <Tok key={i} x={xs[i]} y={y} l={l} ring={ring[l]} s={pulse === l ? 1 + 0.18 * Math.sin(Math.PI * pulseT) : 1} name={names[l]} nameO={typeof nameO === 'number' ? nameO : (nameO[l] ?? 1)} />
    ))}
  </g>
);

/** A loose piece: one token or a glued block (centre x), `flip` 0..1 reverses it with a hop. Tokens sit 120 apart. */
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
        <text x={x} y={y - 100} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" opacity={numO}>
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

const Label: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 46, color = C.muted, o = 1, children }) => (
  <Text x={x + w / 2} y={y} w={w} size={size} weight={800} color={color} align="center" style={{ opacity: o }}>
    {children}
  </Text>
);

// ---------- question card ----------

const QCard: React.FC<{ y?: number; marks?: boolean[] }> = ({ y = 130, marks = [false, false, false] }) => {
  const f = useCurrentFrame();
  const M: React.FC<{ on: boolean; children: React.ReactNode }> = ({ on, children }) => (
    <span style={{ background: on ? C.primarySoft : 'transparent', borderRadius: 8, fontWeight: on ? 900 : 700, padding: '0 4px' }}>{children}</span>
  );
  return (
    <div style={{ position: 'absolute', left: 190, top: y, width: 1540, background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, 0, 8) }}>
      Seven people stand in a row. <M on={marks[0]}>Ann may not stand next to Ben,</M> <M on={marks[1]}>Ben may not stand next to Cal,</M> and <M on={marks[2]}>Cal may not stand next to Dee.</M> How many rows are possible?
    </div>
  );
};

// ---------- scenes ----------

const VALID = 'BDACEFG';

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = (i: number) => {
    const t = (f - at(scene, 1, 0)) / 22;
    return i >= 0 && t > 0 && t < 3 ? Math.max(0, Math.sin(Math.PI * Math.min(1, t))) : 0;
  };
  const barW = 1000;
  const g = ease(f, at(scene, 1, 0.1), 30);
  return (
    <>
      <RuleStrip center y={160} size={46} hl={[p(0), p(0), p(0)]} o={ease(f, 0, 10)} />
      <Svg>
        <Row pcs={VALID} xs={X7} y={450} o={ease(f, 3, 12)} />
      </Svg>
      <Win o={ease(f, at(scene, 1, 0), 10)}>
        <div style={{ position: 'absolute', left: 460, top: 650, width: barW, height: 64, borderRadius: 32, background: C.primarySoft, border: `5px solid ${C.primary}`, overflow: 'hidden' }}>
          <div style={{ width: barW * 0.676 * g, height: '100%', background: RED }} />
        </div>
        <Text x={960} y={730} w={barW} size={44} weight={800} color={C.muted} align="center">all rows</Text>
        <Chip x={960} y={795} color={RED} o={ease(f, at(scene, 1, 0.55), 10)}>more than half <Mk ok={false} size={44} /></Chip>
      </Win>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = f >= at(scene, 0, 0.55);
  const r2 = f >= at(scene, 1, 0);
  const r3 = f >= at(scene, 1, 0.35);
  const marks = [r1, r2, r3];
  const ring: Record<string, string> = {};
  if (r1) { ring.A = C.violet; ring.B = C.primary; }
  if (r2) { ring.B = C.primary; ring.C = ORG; }
  if (r3) { ring.C = ORG; ring.D = C.blue; }
  if (f >= at(scene, 1, 0.8)) { delete ring.A; delete ring.B; delete ring.C; delete ring.D; }
  return (
    <>
      <QCard marks={marks} />
      <Svg>
        <Row pcs={VALID} xs={X7} y={500} ring={ring} names={{ A: 'Ann', B: 'Ben', C: 'Cal', D: 'Dee' }} />
      </Svg>
      <ChoiceRow y={660} start={(i) => at(scene, 2, 0) + i * 14} />
    </>
  );
};

const NAMES = { A: 'Ann', B: 'Ben', C: 'Cal', D: 'Dee' };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n1 = ease(f, at(scene, 1, 0.5), 10);
  const g = (i: number, t: number) => ease(f, at(scene, 2, t), 10) * (i >= 0 ? 1 : 0);
  const glowB = g(0, 0.05);
  const glowC = g(0, 0.5);
  const chk = ease(f, at(scene, 2, 0.8), 10);
  return (
    <>
      <Svg>
        <Row pcs={VALID} xs={X7} y={500} o={ease(f, 0, 10)} names={{ ...NAMES, E: 'Eve', F: 'Finn', G: 'Gus' }} nameO={{ A: 1, B: 1, C: 1, D: 1, E: n1, F: n1, G: n1 }} ring={{ B: glowB > 0 ? C.primary : '', C: glowC > 0 ? ORG : '' }} />
        <Lk a={[800, 500]} b={[960, 500]} ok o={chk} />
      </Svg>
      <Chip x={480} y={330} color={ORG} size={36} o={ease(f, at(scene, 2, 0.05), 10)}>rule 1</Chip>
      <Chip x={480} y={250} color={ORG} size={36} o={ease(f, at(scene, 2, 0.25), 10)}>rule 2</Chip>
      <Chip x={960} y={330} color={ORG} size={36} o={ease(f, at(scene, 2, 0.5), 10)}>rule 2</Chip>
      <Chip x={960} y={250} color={ORG} size={36} o={ease(f, at(scene, 2, 0.65), 10)}>rule 3</Chip>
      <Chip x={880} y={680} color={GRN} size={46} o={chk}>Ann next to Cal: fine <Mk ok size={44} /></Chip>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  if (variant) return <><VCard /><VStar cx={480} cy={560} /><Win o={ease(f, 0, 6)}><div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1500px 340px' }}><Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} /></div></Win></>;
  return (
    <>
      <QCard />
      <ChoiceRow y={390} start={() => -100} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '960px 470px', opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={960} y={770} tick={TICK} />
      </div>
    </>
  );
};

// Tally (top right): grows through Solution 1.
const Tally: React.FC<{ steps: { tex: string; at: number }[] }> = ({ steps }) => <Build x={60} y={112} right size={48} steps={steps} />;

const S1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = [7, 6, 5, 4, 3, 2, 1];
  return (
    <>
      <RuleStrip o={ease(f, 0, 10)} />
      <Text x={960} y={260} w={1600} size={56} weight={900} color={C.ink} align="center" style={fadeUp(f, at(scene, 0, 0.3))}>Every row, no rules</Text>
      <Svg>
        {X7.map((x, i) => (
          <rect key={i} x={x - 65} y={470 - 65} width={130} height={130} rx={26} fill={C.card} stroke={C.line} strokeWidth={5} />
        ))}
        {nums.map((n, i) => {
          const o = ease(f, at(scene, 1, 0.12 + i * 0.1), 8);
          return (
            <text key={i} x={X7[i]} y={470} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central" opacity={o}>
              {n}
            </text>
          );
        })}
      </Svg>
      <Eq x={960} y={620} center tex="7! = 5040" start={at(scene, 1, 0.82)} size={90} />
      <Tally steps={[{ tex: '5040', at: at(scene, 1, 0.9) }]} />
    </>
  );
};

const S1Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pcs = pieceCenter(['AB', 'C', 'D', 'E', 'F', 'G']);
  const flip = ease(f, L(2, 0.15), 30);
  const rowX = [480, 640, 800, 960, 1120, 1280, 1440];
  const showRow = vis(f, 0, L(1, 0));
  const showPcs = vis(f, L(1, 0), L(3, 0));
  const showList = vis(f, L(3, 0), L(4, 0));
  const showL4 = vis(f, L(4, 0));
  const tally = [
    { tex: '5040', at: 0 },
    { tex: '5040 - 1440', at: L(3, 0.15) },
    { tex: '5040 - 1440 - 1440', at: L(3, 0.4) },
    { tex: '5040 - 1440 - 1440 - 1440', at: L(3, 0.65) },
    { tex: '5040 - 4320 = 720', at: L(4, 0.15) },
  ];
  const tags = ease(f, L(4, 0.5), 10);
  return (
    <>
      <RuleStrip hl={[showRow > 0 ? 1 : 0, 0, 0]} />
      <Tally steps={tally} />
      <Win o={showRow}>
        <Svg>
          <Ol x={720} y={470} n={2} />
          <Row pcs="EABFCGD" xs={rowX} y={470} />
          <Lk a={[640, 470]} b={[800, 470]} />
        </Svg>
        <Label x={560} y={640} w={800} color={RED}>breaks rule 1 only</Label>
      </Win>
      <Win o={showPcs}>
        <Svg>
          {pcs.map((p, i) => (
            <Piece key={i} x={p.x} y={400} s={p.s} flip={i === 0 ? flip : 0} num={i + 1} numO={ease(f, L(1, 0.1 + i * 0.1), 8)} />
          ))}
        </Svg>
        <Eq x={960} y={540} center tex="6! = 720" start={L(1, 0.7)} size={72} />
        <Eq x={960} y={650} center tex="2 \times 720 = 1440" start={L(2, 0.55)} size={72} />
      </Win>
      <Win o={showList}>
        {[1, 2, 3].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 560, top: 300 + i * 120, display: 'flex', alignItems: 'center', gap: 36, ...fadeUp(f, L(3, 0.1 + i * 0.25)) }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: C.muted, width: 190 }}>rule {n}</span>
            <Tex tex="-\,1440" size={72} color={RED} />
          </div>
        ))}
      </Win>
      <Win o={showL4}>
        <Svg>
          <Row pcs="EABCFDG" xs={rowX} y={400} />
          <Lk a={[640, 400]} b={[800, 400]} />
          <Lk a={[800, 400]} b={[960, 400]} />
          <g opacity={tags}>
            {[720, 880].map((x) => (
              <g key={x}>
                <rect x={x - 42} y={265} width={84} height={56} rx={28} fill={RED} />
                <text x={x} y={294} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">−1</text>
              </g>
            ))}
          </g>
        </Svg>
        <Label x={460} y={520} w={1000} color={RED}>breaks rules 1 and 2: subtracted twice</Label>
        <Eq x={960} y={650} center tex="5040 - 4320 = 720" start={L(4, 0.15)} size={72} />
        <Label x={560} y={750} w={800}>rows left so far</Label>
      </Win>
    </>
  );
};

const S1Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowX = [480, 640, 800, 960, 1120, 1280, 1440];
  const w = (a: number, b?: number) => vis(f, L(a, 0), b === undefined ? undefined : L(b, 0));
  const pcsABC = pieceCenter(['ABC', 'D', 'E', 'F', 'G']);
  const pcs2 = pieceCenter(['AB', 'CD', 'E', 'F', 'G']);
  const flip2 = ease(f, L(6, 0.55), 30);
  const pulse1 = ease(f, L(1, 0.4), 40);
  const tally = [
    { tex: '5040 - 4320 + \\dots', at: L(0, 0.55) },
    { tex: '5040 - 4320 + 240', at: L(3, 0.85) },
    { tex: '5040 - 4320 + 240 + 240', at: L(4, 0.6) },
    { tex: '5040 - 4320 + 240 + 240 + 480', at: L(7, 0.9) },
  ];
  const tbl = [
    { l: 'rules 1 + 2', v: '240', t: L(3, 0.85) },
    { l: 'rules 1 + 3', v: '480', t: L(7, 0.9) },
    { l: 'rules 2 + 3', v: '240', t: L(4, 0.6) },
  ];
  return (
    <>
      <RuleStrip />
      <Tally steps={tally} />
      <Win o={w(1, 2)}>
        <Svg>
          <Ol x={800} y={400} n={3} />
          <Row pcs="EABCFDG" xs={rowX} y={400} pulse="B" pulseT={pulse1} />
          <Lk a={[640, 400]} b={[800, 400]} />
          <Lk a={[800, 400]} b={[960, 400]} />
        </Svg>
      </Win>
      <Win o={w(2, 3)}>
        <Svg>
          <Piece x={600} y={400} s="ABC" />
          <Piece x={1320} y={400} s="CBA" />
        </Svg>
        <Label x={460} y={230} w={1000} size={56} color={C.ink} >2 ways, not 4</Label>
      </Win>
      <Win o={w(3, 4)}>
        <Svg>
          {pcsABC.map((p, i) => <Piece key={i} x={p.x} y={360} s={p.s} />)}
        </Svg>
        <Eq x={1400} y={460} center tex="5! = 120" start={L(3, 0.5)} size={64} />
        <Eq x={1400} y={550} center tex="2 \times 120 = 240" start={L(3, 0.75)} size={64} />
      </Win>
      <Win o={w(4, 5)}>
        <Svg>
          <Ol x={800} y={400} n={3} />
          <Row pcs="EBCDFAG" xs={rowX} y={400} pulse="C" pulseT={ease(f, L(4, 0.2), 40)} />
          <Lk a={[640, 400]} b={[800, 400]} />
          <Lk a={[800, 400]} b={[960, 400]} />
        </Svg>
      </Win>
      <Win o={w(5, 6)}>
        <Svg>
          <Ol x={720} y={400} n={2} />
          <Ol x={1200} y={400} n={2} color="#c2570c" />
          <Row pcs="EABFCDG" xs={rowX} y={400} />
          <Lk a={[640, 400]} b={[800, 400]} />
          <Lk a={[1120, 400]} b={[1280, 400]} />
        </Svg>
      </Win>
      <Win o={w(6, 8)}>
        <Svg>
          {pcs2.map((p, i) => <Piece key={i} x={p.x} y={360} s={p.s} flip={i < 2 ? flip2 : 0} />)}
        </Svg>
        <Eq x={1400} y={460} center tex="5! = 120" start={L(6, 0.2)} size={64} />
        <Eq x={1400} y={550} center tex="120 \times 2 \times 2 = 480" start={L(7, 0.2)} size={64} />
      </Win>
      <div style={{ position: 'absolute', left: 80, top: 600, opacity: ease(f, 0, 10) }}>
        {tbl.map((r, i) => (
          <div key={i} style={{ height: 76, display: 'flex', alignItems: 'center', gap: 30, fontSize: 50, fontWeight: 800 }}>
            <span style={{ width: 300 }}>{r.l}</span>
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
  const rowX = [480, 640, 800, 960, 1120, 1280, 1440];
  const pcs = pieceCenter(['ABCD', 'E', 'F', 'G']);
  const steps = [
    { tex: '+1', at: L(0, 0.35) },
    { tex: '1 \\;-3', at: L(1, 0.15) },
    { tex: '1 \\;-3\\;+3', at: L(1, 0.45) },
    { tex: '1 \\;-3\\;+3 = 1', at: L(1, 0.75) },
    { tex: '1 \\;-3\\;+3\\;-1 = 0', at: L(2, 0.2) },
  ];
  return (
    <>
      <RuleStrip />
      <Svg>
        <Ol x={880} y={280} n={4} />
        <Row pcs="EABCDFG" xs={rowX} y={280} />
        <Lk a={[640, 280]} b={[800, 280]} />
        <Lk a={[800, 280]} b={[960, 280]} />
        <Lk a={[960, 280]} b={[1120, 280]} />
      </Svg>
      <Label x={410} y={375} w={1100} size={42} o={ease(f, L(1, 0.15), 10)}>
        −3: once per rule · +3: once per pair of rules
      </Label>
      <Build x={960} y={430} center size={84} steps={steps} />
      <Label x={1560} y={455} w={300} size={46} color={GRN} o={ease(f, L(1, 0.75), 10)}>target: 0</Label>
      <Win o={vis(f, L(2, 0.3), L(3, 0))}>
        <Svg>
          <Piece x={600} y={640} s="ABCD" />
          <Piece x={1320} y={640} s="DCBA" />
        </Svg>
      </Win>
      <Win o={vis(f, L(3, 0))}>
        <Svg>
          {pcs.map((p, i) => <Piece key={i} x={p.x} y={640} s={p.s} />)}
        </Svg>
        <Eq x={500} y={745} center tex="4! = 24" start={L(3, 0.45)} size={64} />
        <Eq x={1100} y={745} center tex="2 \times 24 = 48" start={L(3, 0.7)} size={64} />
      </Win>
    </>
  );
};

const S1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const steps = [
    { tex: '5040 - 4320', at: L(0, 0.25) },
    { tex: '5040 - 4320 + 960', at: L(1, 0.2) },
    { tex: '5040 - 4320 + 960 - 48', at: L(1, 0.65) },
    { tex: '5040 - 4320 + 960 - 48 = 1632', at: L(2, 0.65) },
  ];
  return (
    <>
      <RuleStrip />
      <Build x={960} y={200} center size={90} steps={steps} />
      <Eq x={960} y={340} center tex="4320 = 3 \times 1440" start={L(0, 0.6)} size={52} color={C.muted} />
      <Eq x={960} y={410} center tex="960 = 240 + 240 + 480" start={L(1, 0.3)} size={52} color={C.muted} />
      <Eq x={960} y={480} center tex="48 = \text{triple overlap}" start={L(1, 0.7)} size={52} color={C.muted} />
      <ChoiceRow y={700} start={() => -100} hi={2} hiAt={L(2, 0.65)} />
      <Answer x={1620} y={470} value="1632" start={L(2, 0.92)} />
    </>
  );
};

const S2Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const step = ease(f, L(0, 0.35), 24);
  const row7 = 'EABFCGD';
  const row6 = 'EAFCGD';
  const pcs = pieceCenter(['CD', 'A', 'E', 'F', 'G']);
  const showRow = vis(f, 0, L(2, 0));
  const showPcs = vis(f, L(2, 0));
  return (
    <>
      <Win o={showRow}>
        <Svg>
          {[...row7].map((l, i) => {
            const j = row6.indexOf(l);
            const tx = l === 'B' ? lerp(X7[i], 240, step) : lerp(X7[i], X6[j], step);
            const ty = l === 'B' ? lerp(450, 700, step) : 450;
            return <Tok key={l} x={tx} y={ty} l={l} />;
          })}
          <Lk a={[1040, 450]} b={[1360, 450]} o={0} />
        </Svg>
        <Label x={140} y={780} w={200} size={46} color={C.primary} o={step}>last!</Label>
        <Chip x={960} y={640} color={RED} o={ease(f, L(1, 0.2), 10)}>C–D <Mk ok={false} size={44} /></Chip>
      </Win>
      <Win o={showPcs}>
        <Svg>
          <Tok x={240} y={700} l="B" />
          {pcs.map((p, i) => <Piece key={i} x={p.x} y={330} s={p.s} />)}
        </Svg>
        <Eq x={960} y={480} center tex="6! = 720" start={L(2, 0.35)} size={72} />
        <Eq x={960} y={590} center tex="2 \times 5! = 240" start={L(2, 0.75)} size={72} color={RED} />
        <Eq x={960} y={710} center tex="720 - 240 = 480" start={L(3, 0.3)} size={80} color={C.primary} />
      </Win>
    </>
  );
};

const GapMark: React.FC<{ x: number; y: number; n: number; c: 'red' | 'green' | 'none'; pulse?: number }> = ({ x, y, n, c, pulse = 0 }) => {
  const col = c === 'red' ? RED : c === 'green' ? GRN : GREY;
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.2 * pulse})`}>
      <circle r={32} fill={c === 'red' ? '#fde2e2' : c === 'green' ? '#d9f7e4' : C.card} stroke={col} strokeWidth={6} />
      <text fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={40} textAnchor="middle" dominantBaseline="central" y={2}>{n}</text>
    </g>
  );
};

const S2Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const part2 = f >= L(2, 0);
  const r1 = 'EAFCGD';
  const r2 = 'EACFDG';
  const redA = f >= L(1, 0.15);
  const redC = f >= L(1, 0.35);
  const green = f >= L(1, 0.55);
  const col1 = (n: number): 'red' | 'green' | 'none' => (n === 2 || n === 3 ? (redA ? 'red' : 'none') : n === 4 || n === 5 ? (redC ? 'red' : 'none') : green ? 'green' : 'none');
  const col2 = (n: number): 'red' | 'green' | 'none' => {
    const t = [0, 0.15, 0.35, 0.55];
    if (n === 2 || n === 3) return f >= L(2, t[1]) ? 'red' : 'none';
    if (n === 4) return f >= L(2, t[2]) ? 'red' : 'none';
    return f >= L(2, t[3]) ? 'green' : 'none';
  };
  const drop = ease(f, L(1, 0.75), 12);
  const gp = (n: number) => 480 + 160 * (n - 1);
  return (
    <>
      <Svg>
        <Row pcs={part2 ? r2 : r1} xs={X6} y={330} />
        {range(7).map((i) => (
          <GapMark key={i} x={gp(i + 1)} y={460} n={i + 1} c={part2 ? col2(i + 1) : col1(i + 1)} pulse={part2 && i === 2 ? Math.sin(Math.PI * ease(f, L(2, 0.2), 30)) : 0} />
        ))}
      </Svg>
      <Win o={ease(f, L(1, 0.55), 10) * (part2 ? 0 : 1)}>
        <Chip x={960} y={540} color={GRN} size={56}>3 gaps</Chip>
      </Win>
      <Win o={ease(f, L(2, 0.55), 10)}>
        <Chip x={960} y={540} color={GRN} size={56}>4 gaps</Chip>
      </Win>
      <Win o={drop * (part2 ? 0 : 1)}>
        <Svg>
          <Row pcs="EAFCGBD" xs={X7} y={760} />
          <Lk a={[1280, 760]} b={[1440, 760]} ok />
        </Svg>
        <Label x={120} y={645} w={700} size={42}>Ben in gap 6: B–D is fine</Label>
      </Win>
      <Win o={part2 ? 1 : 0}>
        <Label x={460} y={680} w={1000} size={46}>A and C share a gap: only 3 are blocked</Label>
      </Win>
    </>
  );
};

const S2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pcs = pieceCenter(['AC', 'D', 'E', 'F', 'G']);
  return (
    <>
      <Win o={vis(f, 0, L(1, 0))}>
        <Svg>
          {pcs.map((p, i) => <Piece key={i} x={p.x} y={320} s={p.s} />)}
        </Svg>
        <Eq x={960} y={470} center tex="2 \times 5! = 240" start={L(0, 0.55)} size={72} />
        <Label x={460} y={400} w={1000} size={42} o={ease(f, L(0, 0.2), 10)}>A and C together: a block</Label>
      </Win>
      <Win o={vis(f, L(1, 0), L(2, 0))}>
        <Svg>
          <Piece x={600} y={320} s="ACD" />
          <Piece x={1320} y={320} s="DCA" />
        </Svg>
        <Eq x={960} y={470} center tex="2 \times 4! = 48" start={L(1, 0.5)} size={72} />
        <Chip x={960} y={580} color={RED} size={44} o={ease(f, L(1, 0.7), 10)}>both break C–D <Mk ok={false} size={44} /></Chip>
      </Win>
      <Win o={ease(f, L(2, 0), 10)}>
        <Eq x={640} y={170} center tex="240 - 48 = 192" start={L(2, 0.1)} size={60} />
        <Chip x={1300} y={165} color={GRN} size={42} o={ease(f, L(2, 0.25), 10)}>A, C together: 4 gaps</Chip>
        <Eq x={640} y={270} center tex="480 - 192 = 288" start={L(2, 0.5)} size={60} />
        <Chip x={1300} y={265} color={ORG} size={42} o={ease(f, L(2, 0.65), 10)}>A, C apart: 3 gaps</Chip>
      </Win>
      <Eq x={640} y={400} center tex="288 \times 3 = 864" start={L(3, 0.15)} size={60} />
      <Eq x={640} y={490} center tex="192 \times 4 = 768" start={L(3, 0.35)} size={60} />
      <Eq x={640} y={600} center tex="864 + 768 = 1632" start={L(3, 0.7)} size={72} color={C.green} />
      <Win o={ease(f, L(3, 0.9), 10)}>
        <div style={{ position: 'absolute', left: 1030, top: 600 }}><Mk ok size={72} /></div>
      </Win>
      <Chime start={L(3, 0.93)} />
      <Chip x={960} y={740} color={C.primary} size={46} o={ease(f, L(4, 0.5), 12)}>One person in several rules? Save them for last.</Chip>
    </>
  );
};

const TrapHead: React.FC<{ letter: string; value: string; o: number }> = ({ letter, value, o }) => (
  <div style={{ position: 'absolute', left: 260, top: 150, width: 1400, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 26, fontSize: 80, fontWeight: 900, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', opacity: o }}>
    <span style={{ color: C.muted, fontSize: 52 }}>Choice {letter}</span>
    <span style={{ color: RED }}>{value}</span>
    <span style={{ marginLeft: 'auto' }}><Mk ok={false} size={70} /></span>
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: { a: number; b: number; letter: string; value: string; tex: string; note: string }[] = [
    { a: 0, b: 1, letter: 'A', value: '720', tex: '5040 - 4320 = 720', note: 'never added anything back' },
    { a: 1, b: 2, letter: 'D', value: '1680', tex: '5040 - 4320 + 960 \\;{\\color{#b9bfcc}-\\,48}\\; = 1680', note: 'the last 48 was skipped' },
    { a: 2, b: 4, letter: 'E', value: '2112', tex: '5040 - 4320 + 480 + 480 + 480 - 48 = 2112', note: 'all three overlaps counted as 480' },
    { a: 4, b: 99, letter: 'B', value: '1152', tex: '5040 - 4320 + 240 + 240 \\;{\\color{#b9bfcc}+\\,480}\\; - 48 = 1152', note: 'the two-block overlap was left out' },
  ];
  return (
    <>
      {cards.map((c) => {
        const o = vis(f, L(c.a, 0), c.b === 99 ? undefined : L(c.b, 0));
        return (
          <Win key={c.letter} o={o}>
            <TrapHead letter={c.letter} value={c.value} o={1} />
            <Eq x={960} y={340} center tex={c.tex} start={L(c.a, 0.15)} size={c.letter === 'E' ? 54 : 62} />
            <Label x={460} y={460} w={1000} size={46} color={RED}>{c.note}</Label>
          </Win>
        );
      })}
      <Win o={vis(f, L(3, 0), L(4, 0))}>
        <Svg>
          <Piece x={480} y={640} s="ABC" />
          <Piece x={960} y={640} s="CBA" />
          <Piece x={1440} y={640} s="BAC" />
        </Svg>
        <div style={{ position: 'absolute', left: 480 - 45, top: 730, ...fadeUp(f, L(3, 0.2)) }}><Mk ok size={64} /></div>
        <div style={{ position: 'absolute', left: 960 - 45, top: 730, ...fadeUp(f, L(3, 0.3)) }}><Mk ok size={64} /></div>
        <div style={{ position: 'absolute', left: 1440 - 45, top: 730, ...fadeUp(f, L(3, 0.5)) }}><Mk ok={false} size={64} /></div>
        <Label x={1090} y={805} w={700} size={38} color={RED} o={ease(f, L(3, 0.55), 10)}>B–C not touching: not a block of three</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------

const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 190, top: 130, width: 1540, background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, 0, 8) }}>
      Six people stand in a row. Ann may not stand next to Ben, Cal or Dee. How many rows are possible?
    </div>
  );
};

const VStar: React.FC<{ cx: number; cy: number; o?: number }> = ({ cx, cy, o = 1 }) => {
  const f = useCurrentFrame();
  const P: Record<string, [number, number]> = { A: [cx, cy], B: [cx - 330, cy - 120], C: [cx + 330, cy - 120], D: [cx, cy + 200] };
  return (
    <Svg>
      <g opacity={o * ease(f, 4, 10)}>
        {['B', 'C', 'D'].map((l) => <Lk key={l} a={P.A} b={P[l]} />)}
        {['A', 'B', 'C', 'D'].map((l) => <Tok key={l} x={P[l][0]} y={P[l][1]} l={l} />)}
        <Tok x={cx + 520} y={cy + 140} l="E" />
        <Tok x={cx + 660} y={cy + 140} l="F" />
      </g>
    </Svg>
  );
};

const Variant: SceneComponent = () => {
  return (
    <>
      <VCard />
      <VStar cx={800} cy={560} />
    </>
  );
};

const VRULES = ['A–B', 'A–C', 'A–D'];

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pcs = pieceCenter(['BAC', 'D', 'E', 'F']);
  const rowX = X6;
  const zero = pop(f, L(1, 0.55), 30);
  return (
    <>
      <RuleStrip rules={VRULES} />
      <Win o={vis(f, 0, L(2, 0))}>
        <Eq x={960} y={250} center tex="6! = 720" start={L(0, 0.15)} size={80} />
        <Eq x={960} y={370} center tex="2 \times 5! = 2 \times 120 = 240" start={L(0, 0.6)} size={80} />
        <Eq x={760} y={520} center tex="720 - 3 \times 240 = 0" start={L(1, 0.35)} size={80} />
        {zero > 0.01 && (
          <div style={{ position: 'absolute', left: 1520, top: 480, width: 240, height: 240, borderRadius: '50%', background: C.amber, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, transform: `scale(${zero})`, boxShadow: '0 16px 40px rgba(245,159,10,0.35)' }}>0</div>
        )}
      </Win>
      <Win o={vis(f, L(2, 0), L(3, 0))}>
        <Svg>
          <Ol x={880} y={290} n={3} />
          <Row pcs="EBACFD" xs={rowX} y={290} pulse="A" pulseT={ease(f, L(2, 0.2), 40)} />
          <Lk a={[720, 290]} b={[880, 290]} />
          <Lk a={[880, 290]} b={[1040, 290]} />
          {pcs.map((p, i) => <Piece key={i} x={p.x} y={560} s={p.s} />)}
        </Svg>
        <Eq x={960} y={690} center tex="2 \times 4! = 48" start={L(2, 0.6)} size={72} />
      </Win>
      <Win o={vis(f, L(3, 0), L(4, 0))}>
        <Svg>
          <Tok x={960} y={330} l="A" />
          {[-170, 170].map((dx, i) => <rect key={i} x={960 + dx - 65} y={330 - 65} width={130} height={130} rx={26} fill={C.card} stroke={C.line} strokeWidth={5} />)}
          <Tok x={790} y={330} l="B" o={ease(f, L(3, 0.2), 10)} />
          <Tok x={1130} y={330} l="C" o={ease(f, L(3, 0.35), 10)} />
          <Tok x={1500} y={330} l="D" />
          <Lk a={[1130, 330]} b={[1500, 330]} o={0} />
        </Svg>
        <Chip x={1500} y={440} color={RED} size={40} o={ease(f, L(3, 0.5), 10)}>no side left</Chip>
        <Label x={460} y={460} w={1000} size={44} o={ease(f, L(3, 0.2), 10)}>Ann has two sides</Label>
        <Eq x={960} y={580} center tex="-\,0" start={L(3, 0.65)} size={96} />
        <Label x={460} y={710} w={1000} size={44} o={ease(f, L(3, 0.65), 10)}>triple overlap: none</Label>
      </Win>
      <Win o={vis(f, L(4, 0))}>
        <Svg>
          <Piece x={480} y={290} s="BAC" />
          <Piece x={960} y={290} s="BAD" />
          <Piece x={1440} y={290} s="CAD" />
        </Svg>
        {[480, 960, 1440].map((x, i) => <Eq key={x} x={x} y={380} center tex="48" start={L(4, 0.15 + i * 0.1)} size={64} />)}
        <Build x={960} y={500} center size={96} steps={[{ tex: '0 + 3 \\times 48 - 0', at: L(4, 0.3) }, { tex: '0 + 3 \\times 48 - 0 = 144', at: L(4, 0.82) }]} />
        <Chime start={L(4, 0.95)} />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={960} y={230} center tex="\text{all} - \text{each rule} + \text{overlaps} - \text{triple}" start={L(0, 0.1)} size={72} />
      <Svg>
        <g opacity={ease(f, L(0, 0.5), 12)}>
          <Ol x={960} y={560} n={3} />
          <Tok x={800} y={560} l="A" />
          <Tok x={960} y={560} l="B" ring={C.primary} s={1 + 0.1 * Math.sin(f / 6)} />
          <Tok x={1120} y={560} l="C" />
        </g>
      </Svg>
      <Label x={460} y={690} w={1000} size={46} o={ease(f, L(0, 0.6), 12)}>someone in two rules: a block of three</Label>
      <SignOff start={L(1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const Intro2 = Intro;
const SCENES: Record<string, SceneComponent> = {
  intro: Intro2,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-all': S1All,
  'sol1-glue': S1Glue,
  'sol1-pairs': S1Pairs,
  'sol1-triple': S1Triple,
  'sol1-total': S1Total,
  'sol2-six': S2Six,
  'sol2-gaps': S2Gaps,
  'sol2-count': S2Count,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four people with three keep-apart links, no answer.
export const Thumb: React.FC = () => {
  const P: Record<string, [number, number]> = { A: [110, 130], B: [330, 130], C: [550, 130], D: [550, 340] };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It’s <span style={{ color: RED }}>720</span>?</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <Lk a={P.A} b={P.B} r={70} />
        <Lk a={P.B} b={P.C} r={70} />
        <Lk a={P.C} b={P.D} r={70} />
        {['A', 'B', 'C', 'D'].map((l) => <Tok key={l} x={P[l][0]} y={P[l][1]} l={l} r={70} />)}
        {['E', 'F', 'G'].map((l, i) => <Tok key={l} x={150 + i * 180} y={540} l={l} r={52} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
