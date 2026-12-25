import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-power-2026-vs-6';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TEAL = C.primary; // winners
const ORANGE = C.amber; // multiples of 13
const PURPLE = C.violet; // number a / jumps
const RED = C.red;
const GREEN = C.green;
const GREY = '#9aa1b0';
const BASE = '\\textcolor{#7b61ff}{a^6}';

// ---------- small helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border = C.line, bg = C.card, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, border: `5px solid ${border}`, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties; center?: number }> = ({ x, y, tex, size = 56, color = C.ink, style, center }) => (
  <div style={{ position: 'absolute', left: center === undefined ? x : x - center / 2, width: center, top: y, whiteSpace: 'nowrap', textAlign: center === undefined ? 'left' : 'center', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lab: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 800, size = 48, color = C.ink, weight = 800, align = 'left', style, children }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...style }}>{children}</div>
);
const Pill: React.FC<{ x: number; y: number; color: string; w?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color, w, size = 48, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.2, ...style }}>{children}</div>
);
const bump = (f: number, a: number, len = 18) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / len)));
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

/** Content for line i of a scene fades in at its start and out when line i+1 begins. */
const Swap: React.FC<{ scene: Scene; items: React.ReactNode[]; keepLast?: boolean }> = ({ scene, items, keepLast = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((n, i) => {
        if (n === null || n === undefined) return null;
        const s = at(scene, i, 0.03);
        const out = i < items.length - 1 || !keepLast ? 1 - ease(f, at(scene, i + 1, 0) - 6, 6) : 1;
        return <div key={i} style={{ ...fadeUp(f, s), opacity: ease(f, s, 14) * out }}>{n}</div>;
      })}
    </>
  );
};

// ---------- Fig A: the expression card ----------
const Expr: React.FC<{ y: number; size?: number; sA?: number; sB?: number; o?: number }> = ({ y, size = 120, sA = 1, sB = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, opacity: o }}>
    <div style={{ transform: `scale(${sA})`, color: sA > 1.02 ? RED : C.ink }}><Tex tex="a^{2026}" size={size} /></div>
    <Tex tex="-" size={size} />
    <div style={{ transform: `scale(${sB})` }}><Tex tex="a^6" size={size} color={sB > 1.02 ? PURPLE : C.ink} /></div>
  </div>
);

// ---------- question / variant cards ----------
const Hl: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => (
  <span style={{ background: `rgba(245,159,10,${0.4 * o})`, borderRadius: 10, padding: '0 8px', whiteSpace: 'nowrap' }}>{children}</span>
);
const QuestionCard: React.FC<{ x: number; y: number; w: number; o?: number; h1?: number; h2?: number; h3?: number }> = ({ x, y, w, o = 1, h1 = 0, h2 = 0, h3 = 0 }) => (
  <Card x={x} y={y} w={w} border={TEAL} style={{ padding: '26px 36px', opacity: o }}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.6, color: C.ink }}>
      For how many integers <Tex tex="a" size={50} /> with <Hl o={h1}><Tex tex="1 \le a \le 100" size={50} /></Hl> is <Hl o={h2}><Tex tex="a^{2026} - a^6" size={52} /></Hl> <Hl o={h3}>divisible by 13</Hl>?
    </div>
  </Card>
);
const CHOICES = ['22', '31', '38', '62', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; show?: (i: number) => number; active?: (i: number) => number }> = ({ x, y, show = () => 1, active = () => 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
    {CHOICES.map((c, i) => {
      const a = active(i);
      const s = show(i);
      return (
        <div key={i} style={{ opacity: s, transform: `translateY(${(1 - s) * 20}px) scale(${1 + 0.12 * a})`, background: a > 0.05 ? C.violetSoft : C.card, border: `4px solid ${a > 0.05 ? PURPLE : 'transparent'}`, borderRadius: 18, padding: '10px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);
const VariantCard: React.FC<{ o?: number; x?: number; y?: number; w?: number }> = ({ o = 1, x = 110, y = 190, w = 1700 }) => (
  <Card x={x} y={y} w={w} border={PURPLE} style={{ padding: '26px 36px', opacity: o }}>
    <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.6 }}>
      For how many integers <Tex tex="a" size={50} /> with <Tex tex="1 \le a \le 50" size={50} /> is <Tex tex="a^{2026} - a" size={52} /> divisible by 7?
    </div>
  </Card>
);

// ---------- Fig B: the doubling clock ----------
const CXC = 560;
const CYC = 482;
const RR = 225;
const LBL = 305;
const NUMAT = [1, 2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7]; // number at hour h (h % 12)
const hp = (h: number, r = RR) => ({ x: CXC + r * Math.sin((h * Math.PI) / 6), y: CYC - r * Math.cos((h * Math.PI) / 6) });
const arcD = (a0: number, a1: number, r: number) => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * 8));
  return range(n + 1).map((i) => { const p = hp(a0 + ((a1 - a0) * i) / n, r); return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join(' ');
};
type Disc = { h: number; at: number; fill?: string; ring?: number; ringColor?: string; tick?: number; dim?: number };
type Arc = { a0: number; a1: number; at: number; dur?: number; color?: string; r?: number; head?: boolean; w?: number };
const Clock: React.FC<{ f: number; discs: Disc[]; arcs?: Arc[]; mini?: boolean; children?: React.ReactNode; under?: React.ReactNode; labels?: boolean; opacity?: number }> = ({ f, discs, arcs = [], mini = false, children, under, labels = true, opacity = 1 }) => (
  <g fontFamily={NUNITO} opacity={opacity} transform={mini ? `translate(330 540) scale(0.62) translate(${-CXC} ${-CYC})` : undefined}>
    <circle cx={CXC} cy={CYC} r={RR} fill="none" stroke={C.line} strokeWidth={8} />
    {labels && range(12).map((i) => {
      const h = i + 1;
      const p = hp(h, LBL);
      return <text key={h} x={p.x} y={p.y + 2} fontSize={44} fontWeight={800} fill="#555b6e" textAnchor="middle" dominantBaseline="central">{h}</text>;
    })}
    {arcs.map((a, i) => {
      const q = ease(f, a.at, a.dur ?? 14);
      if (q <= 0) return null;
      const e = a.a0 + (a.a1 - a.a0) * q;
      const r = a.r ?? 345;
      const p = hp(e, r);
      const th = (e * Math.PI) / 6;
      const t = { x: Math.cos(th), y: Math.sin(th) };
      const col = a.color ?? PURPLE;
      return (
        <g key={i}>
          <path d={arcD(a.a0, e, r)} fill="none" stroke={col} strokeWidth={a.w ?? 9} strokeLinecap="round" opacity={0.9} />
          {a.head !== false && <polygon points={`${p.x + 20 * t.x},${p.y + 20 * t.y} ${p.x - 8 * t.x - 14 * t.y},${p.y - 8 * t.y + 14 * t.x} ${p.x - 8 * t.x + 14 * t.y},${p.y - 8 * t.y - 14 * t.x}`} fill={col} />}
        </g>
      );
    })}
    {under}
    {discs.map((d, i) => {
      const s = pop(f, d.at, 30);
      if (s <= 0) return null;
      const p = hp(d.h);
      const n = NUMAT[d.h % 12];
      const fill = d.fill ?? PURPLE;
      return (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(${Math.min(1.15, s) * (1 + 0.28 * (d.ring ? bump(f, d.ring, 24) : 0))})`} opacity={1 - 0.65 * (d.dim ?? 0)}>
          {d.ringColor && <circle r={54} fill="none" stroke={d.ringColor} strokeWidth={7} />}
          <circle r={42} fill={fill} stroke="#fff" strokeWidth={4} />
          <text x={0} y={2} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{n}</text>
        </g>
      );
    })}
    {children}
  </g>
);
const ALL12 = (start: number, fill?: string): Disc[] => range(12).map((i) => ({ h: i + 1, at: start, fill }));

// ---------- Fig C: the block board ----------
const colX = (c: number) => 150 + 80 * c;
const rowY = (r: number) => 215 + 70 * r;
const REM = (c: number) => (c + 1) % 13; // remainder of column c
const WIN_COLS = [0, 4, 7, 11]; // remainders 1, 5, 8, 12
const MULT_COL = 12;
type CellTone = { fill: string; stroke: string; ink: string };
const Board: React.FC<{ f: number; tone: (n: number, r: number, c: number) => CellTone & { at: number }; hdr?: (c: number) => string | null; headerColor?: (c: number) => string; extra?: React.ReactNode }> = ({ f, tone, hdr = (c) => String(REM(c)), headerColor = () => C.muted, extra }) => (
  <g fontFamily={NUNITO}>
    {range(13).map((c) => {
      const t = hdr(c);
      return t === null ? null : <text key={c} x={colX(c)} y={150} fontSize={36} fontWeight={800} fill={headerColor(c)} textAnchor="middle" dominantBaseline="central">{t}</text>;
    })}
    {range(8).map((r) =>
      range(13).map((c) => {
        const n = 13 * r + c + 1;
        if (n > 100) return null;
        const t = tone(n, r, c);
        const k = ease(f, t.at, 8);
        const lit = k > 0.01 && t.fill !== 'none';
        return (
          <g key={n}>
            <rect x={colX(c) - 37} y={rowY(r) - 33} width={74} height={66} rx={10} fill={C.card} stroke={C.line} strokeWidth={2} />
            {lit && <rect x={colX(c) - 37} y={rowY(r) - 33} width={74} height={66} rx={10} fill={t.fill} stroke={t.stroke} strokeWidth={4} opacity={k} />}
            <text x={colX(c)} y={rowY(r) + 2} fontSize={34} fontWeight={800} fill={lit && k > 0.5 ? t.ink : C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>
          </g>
        );
      }),
    )}
    {extra}
  </g>
);
const WIN: CellTone = { fill: TEAL, stroke: TEAL, ink: '#fff' };
const MULT: CellTone = { fill: ORANGE, stroke: ORANGE, ink: '#fff' };
const NONE: CellTone = { fill: 'none', stroke: C.line, ink: C.ink };

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = ['Rarely', 'Sometimes', 'Always'];
  const offs = [0.05, 0.26, 0.5];
  return (
    <>
      <Expr y={200} size={130} />
      <Pill x={820} y={420} color={PURPLE} size={72} w={280} style={{ opacity: ease(f, at(scene, 0, 0.7), 12) }}>÷ 13</Pill>
      {cards.map((t, i) => (
        <div key={t} style={fadeUp(f, at(scene, 1, offs[i]))}>
          <Card x={150 + 560 * i} y={600} w={500} h={150} border={C.line} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>{t}<span style={{ color: PURPLE, marginLeft: 14 }}>?</span></Card>
        </div>
      ))}
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const offs = [0.05, 0.28, 0.5, 0.7, 0.86];
  const h1 = win(f, at(scene, 0, 0.35), at(scene, 1, 0));
  const h2 = win(f, at(scene, 1, 0.1), at(scene, 2, 0));
  const h3 = win(f, at(scene, 1, 0.6), at(scene, 2, 0));
  return (
    <>
      <Lab x={960} y={110} w={1700} size={46} color={C.muted} align="center" style={fadeUp(f, 4)}>AMC 10-style question</Lab>
      <QuestionCard x={110} y={190} w={1700} o={ease(f, at(scene, 0, 0), 16)} h1={h1} h2={h2} h3={h3} />
      <ChoiceRow x={150} y={470} show={(i) => ease(f, at(scene, 2, offs[i]), 10)} active={(i) => bump(f, at(scene, 2, offs[i]), 30)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = [1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <>
      <Expr y={90} size={110} o={0.9} />
      <Pill x={330} y={300} color={TEAL} size={52} style={fadeUp(f, at(scene, 0, 0.15))}>winner = 13 divides the difference</Pill>
      <div style={fadeUp(f, at(scene, 1, 0.05))}>
        <div style={{ position: 'absolute', left: 110, top: 480, display: 'flex', gap: 14 }}>
          {nums.map((n) => (
            <div key={n} style={{ width: 118, height: 100, borderRadius: 18, background: C.card, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800 }}>{n}</div>
          ))}
          <div style={{ fontSize: 60, fontWeight: 900, color: C.muted, alignSelf: 'center', whiteSpace: 'nowrap' }}>… 100</div>
        </div>
        <Lab x={960} y={640} w={1500} size={60} color={PURPLE} weight={900} align="center">how many winners?</Lab>
      </div>
    </>
  );
};

// ============================================================ pause cards
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VariantCard x={80} y={170} w={1250} o={ease(f, 4, 12)} /> : <QuestionCard x={80} y={150} w={1250} o={ease(f, 4, 12)} />}
      {!variant && <div style={{ opacity: ease(f, 10, 10) }}><ChoiceRow x={80} y={520} /></div>}
      <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
    </>
  );
};

// ============================================================ s1-factor
const S1Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 105, textAlign: 'center' }}><Tex tex={`a^{2026} - ${BASE}`} size={110} /></div>
      <Tx x={110} y={265} tex={`a^{2026} = ${BASE} \\times a^{2020}`} size={76} style={fadeUp(f, at(scene, 0, 0.05))} />
      <div style={fadeUp(f, at(scene, 1, 0.05))}>
        <Tx x={110} y={365} tex={`= ${BASE}\\,(a^{2020} - 1)`} size={84} />
        <Tx x={1250} y={380} tex="2026 - 6 = 2020" size={58} color={C.muted} style={{ opacity: ease(f, at(scene, 1, 0.5), 12) }} />
      </div>
      <div style={fadeUp(f, at(scene, 2, 0.05))}>
        <Pill x={110} y={500} color={PURPLE} size={50}>13 is prime</Pill>
        <Tx x={560} y={500} tex={`13 \\text{ divides } ${BASE} \\ \\text{ or } \\ a^{2020} - 1`} size={58} />
      </div>
      <div style={fadeUp(f, at(scene, 3, 0.05))}>
        <Tx x={110} y={610} tex="13,\ 26,\ 39,\ \dots" size={74} color={ORANGE} />
        <Lab x={760} y={620} w={1100} size={50} color={GREEN} weight={900}>✓ a is a multiple of 13</Lab>
      </div>
      <div style={fadeUp(f, at(scene, 4, 0.05))}>
        <Tx x={110} y={730} tex="\text{otherwise: } a^{2020} \text{ leaves } 1" size={74} color={TEAL} />
      </div>
    </>
  );
};

// ============================================================ s1-swap
const S1Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = ease(f, at(scene, 1, 0.55), 14);
  return (
    <>
      <Pill x={110} y={130} color={PURPLE} size={52} style={fadeUp(f, at(scene, 0, 0.1))}>multiply → swap a number for its remainder</Pill>
      <div style={{ opacity: ease(f, at(scene, 1, 0.02), 12) }}>
        <Stage>
          <g>
            {range(3).map((r) => (
              <g key={r}>
                {range(15).map((c) => {
                  const big = c < 13;
                  return <circle key={c} cx={140 + c * 46} cy={330 + r * 70} r={19} fill={big ? PURPLE : TEAL} opacity={big ? 1 - 0.8 * fade : 1} />;
                })}
                <line x1={140 + 12 * 46 + 23} y1={300 + r * 70} x2={140 + 12 * 46 + 23} y2={360 + r * 70} stroke={C.muted} strokeWidth={4} opacity={0.7} />
              </g>
            ))}
          </g>
        </Stage>
        <Lab x={130} y={500} w={620} size={46} color={C.muted}>each row: 15 = 13 + 2</Lab>
        <Tx x={900} y={250} tex="15 \times 3 = 45" size={74} />
        <Tx x={900} y={360} tex="45 \to 6" size={80} color={TEAL} style={{ opacity: fade }} />
        <Tx x={900} y={470} tex="2 \times 3 = 6" size={74} color={TEAL} style={{ opacity: fade }} />
        <Lab x={900} y={560} w={900} size={44} color={C.muted} style={{ opacity: fade }}>the 39 in the 13s fade away</Lab>
      </div>
      <div style={{ opacity: ease(f, at(scene, 2, 0.05), 12) }}>
        <div style={{ position: 'absolute', left: 110, top: 650, display: 'flex', gap: 12 }}>
          {range(12).map((i) => (
            <div key={i} style={{ width: 130, height: 100, borderRadius: 16, background: C.card, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, opacity: ease(f, at(scene, 2, 0.1 + 0.05 * i), 8) }}>{i + 1}</div>
          ))}
        </div>
      </div>
    </>
  );
};

// ============================================================ s1-clock
const S1Clock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const discs: Disc[] = [
    { h: 12, at: at(scene, 0, 0.45) },
    { h: 1, at: at(scene, 1, 0.02) },
    { h: 2, at: at(scene, 1, 0.14) },
    { h: 3, at: at(scene, 1, 0.26) },
    { h: 4, at: at(scene, 1, 0.78) },
    ...[5, 6, 7, 8, 9, 10, 11].map((h, i) => ({ h, at: at(scene, 2, 0.04 + 0.1 * i) })),
  ];
  discs[0].ring = at(scene, 2, 0.88);
  const work = ['12 \\times 2 = 24 \\to 11', '11 \\times 2 = 22 \\to 9', '9 \\times 2 = 18 \\to 5', '10 \\times 2 = 20 \\to 7', '7 \\times 2 = 14 \\to 1'];
  const wAt = [0.17, 0.37, 0.47, 0.67, 0.85];
  const l3 = ease(f, at(scene, 3, 0), 10);
  const out2 = 1 - ease(f, at(scene, 3, 0) - 6, 6);
  return (
    <>
      <Stage>
        <Clock f={f} discs={discs} arcs={[{ a0: 0, a1: 1, at: at(scene, 0, 0.7), color: PURPLE }]} />
      </Stage>
      <div style={{ opacity: ease(f, at(scene, 0, 0.7), 10) * (1 - ease(f, at(scene, 1, 0), 6)) }}>
        <Pill x={1100} y={200} color={PURPLE} size={70}>× 2 = 1 hour</Pill>
      </div>
      <Tx x={1000} y={150} tex="8 \times 2 = 16 = 13 + 3" size={64} style={{ opacity: ease(f, at(scene, 1, 0.5), 12) * out2 }} />
      {work.map((w, i) => (
        <Tx key={i} x={1000} y={260 + 90 * i} tex={w} size={58} style={{ opacity: ease(f, at(scene, 2, wAt[i]), 10) * out2 }} />
      ))}
      <Stage>
        {range(12).map((i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const t = at(scene, 3, 0.35 + 0.05 * i);
          const k = ease(f, t, 8);
          return (
            <g key={i} fontFamily={NUNITO} opacity={l3}>
              <rect x={1060 + col * 170} y={220 + row * 150} width={150} height={120} rx={18} fill={C.card} stroke={C.line} strokeWidth={4} />
              <text x={1060 + col * 170 + 75} y={220 + row * 150 + 64} fontSize={58} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
              <path d={`M${1060 + col * 170 + 108} ${220 + row * 150 + 22} l12 14 l24 -30`} fill="none" stroke={PURPLE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={k} />
            </g>
          );
        })}
      </Stage>
      <Lab x={1060} y={690} w={760} size={46} color={C.muted} style={{ opacity: l3 }}>every remainder, exactly once</Lab>
    </>
  );
};

// ============================================================ s1-jumps
const S1Jumps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const discs = ALL12(-100).map((d) => ({ ...d, fill: PURPLE }));
  const t5 = at(scene, 1, 0.55);
  const arcs: Arc[] = [
    { a0: 0, a1: 1, at: at(scene, 0, 0.12), dur: 14, color: PURPLE },
    { a0: 0, a1: 1, at: at(scene, 0, 0.6), dur: 8, color: PURPLE, r: 345 },
    { a0: 1, a1: 2, at: at(scene, 0, 0.7), dur: 8, color: PURPLE },
    { a0: 2, a1: 3, at: at(scene, 0, 0.8), dur: 8, color: PURPLE },
    { a0: 0, a1: 9, at: t5, dur: 40, color: ORANGE, r: 350, head: true },
  ];
  // arc 0 (one hour) is only for the first sentence; the second reuses the same 3 steps from the top
  const a0hide = 1 - ease(f, at(scene, 0, 0.5), 6);
  const l0 = (1 - ease(f, at(scene, 1, 0) - 6, 6)) * ease(f, at(scene, 0, 0), 8);
  const l1on = ease(f, at(scene, 1, 0), 8) * (1 - ease(f, at(scene, 2, 0) - 6, 6));
  // L3: h = 2, twelve jumps of two hours
  const l3 = at(scene, 3, 0.1);
  const l3end = at(scene, 3, 0.9);
  const prog = Math.min(1, Math.max(0, (f - l3) / (l3end - l3)));
  const hrs = 24 * prog;
  const jumps = Math.min(12, Math.floor(hrs / 2 + 1e-6));
  const l3vis = ease(f, at(scene, 3, 0), 8) * (1 - ease(f, at(scene, 4, 0) - 6, 6));
  const mk = hp(hrs, 345);
  return (
    <>
      <Stage>
        <Clock f={f} discs={discs} arcs={[]} opacity={0.85}>
          <g opacity={l0}>
            <path d={arcD(0, 1, 345)} fill="none" stroke={PURPLE} strokeWidth={10} strokeLinecap="round" opacity={a0hide * ease(f, at(scene, 0, 0.12), 10)} />
            {[1, 2, 3].map((k) => <path key={k} d={arcD(k - 1, k, 345)} fill="none" stroke={ORANGE} strokeWidth={10} strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.55 + 0.1 * k), 8)} />)}
          </g>
          <g opacity={l1on}>
            <path d={arcD(0, 9 * ease(f, t5, 40), 350)} fill="none" stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />
          </g>
          <g opacity={ease(f, at(scene, 2, 0.4), 12) * (1 - ease(f, at(scene, 3, 0) - 6, 6))}>
            <circle cx={hp(0).x} cy={hp(0).y} r={58} fill="none" stroke={TEAL} strokeWidth={8} />
          </g>
          <g opacity={l3vis}>
            <path d={arcD(0, Math.min(hrs, 12), 345)} fill="none" stroke={PURPLE} strokeWidth={9} strokeLinecap="round" />
            {hrs > 12 && <path d={arcD(12, hrs, 357)} fill="none" stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />}
            {range(12).map((k) => {
              const p = hp(2 * (k + 1), 345);
              return k < jumps ? <circle key={k} cx={p.x} cy={p.y} r={8} fill={PURPLE} /> : null;
            })}
            <circle cx={mk.x} cy={mk.y} r={14} fill={RED} />
          </g>
        </Clock>
      </Stage>
      <Swap
        scene={scene}
        items={[
          <>
            <Tx x={1030} y={170} tex="\times 2 = 1 \text{ hour}" size={68} />
            <Tx x={1030} y={290} tex="\times 8 = \times 2 \times 2 \times 2" size={60} style={{ opacity: ease(f, at(scene, 0, 0.55), 10) }} />
            <Tx x={1030} y={380} tex="= 3 \text{ hours}" size={68} color={ORANGE} style={{ opacity: ease(f, at(scene, 0, 0.7), 10) }} />
          </>,
          <>
            <Lab x={1030} y={170} w={800} size={48} weight={900}>hour h holds the number that jumps h hours</Lab>
            <Tx x={1030} y={360} tex="5 \to 9 \text{ hours}" size={72} color={ORANGE} style={{ opacity: ease(f, at(scene, 1, 0.5), 10) }} />
          </>,
          <>
            <Tx x={1030} y={190} tex="a^{2020} = 1 \times a \times a \times \dots \times a" size={50} />
            <Pill x={1030} y={310} color={PURPLE} size={48} style={{ opacity: ease(f, at(scene, 2, 0.45), 10) }}>2020 jumps from the top</Pill>
          </>,
          <>
            <Lab x={1030} y={170} w={800} size={46} weight={900}>12 jumps of h hours = h full laps</Lab>
            <Tx x={1030} y={300} tex="h = 2:\ 12 \times 2 = 24" size={64} style={{ opacity: ease(f, at(scene, 3, 0.2), 10) }} />
            <Pill x={1030} y={420} color={TEAL} size={48} style={{ opacity: ease(f, at(scene, 3, 0.75), 10) }}>2 laps, back at the top</Pill>
          </>,
          <>
            <Tx x={1030} y={170} tex="12 \times 168 = 2016" size={72} />
            <Tx x={1030} y={290} tex="2020 - 2016 = 4" size={72} style={{ opacity: ease(f, at(scene, 4, 0.35), 10) }} />
            <Pill x={1030} y={430} color={PURPLE} size={56} style={{ opacity: ease(f, at(scene, 4, 0.7), 10) }}>4 jumps left</Pill>
          </>,
        ]}
      />
    </>
  );
};

// ============================================================ s1-land
const S1Land: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hrs = [3, 6, 9, 12];
  const wordAt = [0.12, 0.28, 0.44, 0.6];
  const L2 = [0.1, 0.4, 0.62, 0.8];
  const discs: Disc[] = ALL12(-100).map((d) => {
    const k = hrs.indexOf(d.h);
    if (k < 0) return { ...d, dim: 0.3 * ease(f, at(scene, 1, 0), 10) };
    const lit = ease(f, at(scene, 1, wordAt[k]), 8);
    const win2 = f >= at(scene, 2, L2[k]);
    return { ...d, fill: win2 ? TEAL : PURPLE, ringColor: lit > 0.1 ? (win2 ? TEAL : ORANGE) : undefined, ring: at(scene, 1, wordAt[k]) };
  });
  const sq = hrs.map((h) => hp(h));
  const sqT = ease(f, at(scene, 1, 0.78), 22);
  const polyLen = 4 * Math.hypot(sq[0].x - sq[1].x, sq[0].y - sq[1].y);
  const test2 = ease(f, at(scene, 0, 0.45), 10) * (1 - ease(f, at(scene, 1, 0) - 6, 6));
  return (
    <>
      <Stage>
        <Clock f={f} discs={discs} under={<>
          <polygon points={sq.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={ORANGE} strokeWidth={9} strokeLinejoin="round" strokeDasharray={`${sqT * polyLen} ${polyLen * 2}`} opacity={0.9} />
          </>}>
          <g opacity={test2}>
            <path d={arcD(0, 2, 345)} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
            <path d={arcD(2, 4, 345)} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
            <path d={arcD(4, 6, 345)} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
            <path d={arcD(6, 8, 345)} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </g>
        </Clock>
      </Stage>
      <Tx x={1030} y={150} tex="4 \times \text{hour} = \text{a multiple of } 12" size={54} style={fadeUp(f, at(scene, 0, 0.08))} />
      <div style={{ opacity: test2 }}>
        <Tx x={1030} y={250} tex="\text{hour } 2:\ 4 \times 2 = 8" size={60} color={RED} />
        <Lab x={1030} y={330} w={800} size={50} color={RED} weight={900}>✗ ends at hour 8, not home</Lab>
      </div>
      {['4 \\times 3 = 12', '4 \\times 6 = 24', '4 \\times 9 = 36', '4 \\times 12 = 48'].map((t, i) => (
        <Tx key={i} x={1030} y={300 + 85 * i} tex={t} size={62} color={ORANGE} style={{ opacity: ease(f, at(scene, 1, wordAt[i]), 10) }} />
      ))}
      <Tx x={1030} y={660} tex="5^4 = 625 = 13 \times 48 + 1" size={56} color={TEAL} style={{ opacity: ease(f, at(scene, 2, 0.45), 12) }} />
      <Lab x={1030} y={740} w={800} size={46} color={TEAL} weight={900} style={{ opacity: ease(f, at(scene, 2, 0.8), 12) }}>✓ winning remainders: 8, 12, 5, 1</Lab>
    </>
  );
};

// ============================================================ s1-count
const S1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tone = (n: number, r: number, c: number): CellTone & { at: number } => {
    const win1 = WIN_COLS.includes(c);
    const m = c === MULT_COL;
    if (r === 0) {
      const k = win1 ? WIN_COLS.indexOf(c) : 4;
      return { ...(m ? MULT : win1 ? WIN : NONE), at: at(scene, 0, 0.15 + 0.15 * k) };
    }
    if (r <= 6) return { ...(m ? MULT : win1 ? WIN : NONE), at: at(scene, 1, 0.15 + 0.07 * r) };
    const k = n === 92 ? 0 : n === 96 ? 1 : 2;
    return { ...(win1 ? WIN : NONE), at: at(scene, 2, 0.4 + 0.16 * k) };
  };
  // winners in the 92-100 row: 92 (leaves 1), 96 (leaves 5), 99 (leaves 8); 100 leaves 9 -> not a winner
  return (
    <>
      <Stage>
        <Board f={f} tone={tone} headerColor={(c) => (WIN_COLS.includes(c) ? TEAL : c === MULT_COL ? ORANGE : C.muted)} />
      </Stage>
      <Lab x={1210} y={135} w={600} size={44} color={C.muted}>top row = remainder</Lab>
      <Tx x={1230} y={170} tex="4 + 1 = 5" size={72} style={fadeUp(f, at(scene, 0, 0.6))} />
      <div style={fadeUp(f, at(scene, 1, 0.15))}>
        <Tx x={1230} y={280} tex="7 \times 13 = 91" size={60} />
        <Tx x={1230} y={365} tex="7 \times 5 = 35" size={60} color={TEAL} style={{ opacity: ease(f, at(scene, 1, 0.55), 10) }} />
      </div>
      <Pill x={1230} y={470} color={PURPLE} size={48} style={fadeUp(f, at(scene, 2, 0.05))}>9 left</Pill>
      <Tx x={1230} y={570} tex="35 + 3" size={72} style={fadeUp(f, at(scene, 3, 0.1))} />
      <Tx x={1500} y={570} tex="= 38" size={78} color={GREEN} style={{ opacity: ease(f, at(scene, 3, 0.85), 10) }} />
      <Answer x={1700} y={760} value="C" start={at(scene, 3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ s2-fermat
const S2Fermat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Clock f={f} discs={ALL12(-100).map((d) => ({ ...d, fill: PURPLE }))} mini labels={false} opacity={0.8} />
      </Stage>
      <Swap
        scene={scene}
        items={[
          <>
            <Tx x={760} y={180} tex="a^{12} \to \text{leaves } 1" size={92} color={TEAL} />
            <Pill x={760} y={340} color={PURPLE} size={52}>13 doesn't divide a</Pill>
          </>,
          <>
            <Card x={700} y={150} w={1160} border={TEAL} bg="#f2fbf7" style={{ padding: '22px 34px' }}>
              <div style={{ fontSize: 50, fontWeight: 900, color: C.ink }}>Fermat's little theorem</div>
              <div style={{ marginTop: 10 }}><Tex tex="p \text{ prime},\ p \nmid a \Rightarrow a^{p-1} \text{ leaves } 1" size={56} /></div>
            </Card>
            <Tx x={730} y={470} tex="p = 13 \to \text{power } 12" size={60} color={TEAL} style={{ opacity: ease(f, at(scene, 1, 0.5), 10) }} />
            <Tx x={730} y={570} tex="p = 7 \to \text{power } 6" size={60} color={PURPLE} style={{ opacity: ease(f, at(scene, 1, 0.75), 10) }} />
          </>,
          <>
            <Tx x={730} y={200} tex="a^{2020} = (a^{12})^{168} \times a^4" size={68} />
            <Tx x={730} y={330} tex="\to\ a^4" size={130} color={TEAL} style={{ opacity: ease(f, at(scene, 2, 0.55), 12) }} />
          </>,
        ]}
      />
    </>
  );
};

// ============================================================ s2-squares
const S2Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 130;
  const tx = 110;
  const vals = [
    ['a', [1, 2, 3, 4, 5, 6]],
    ['a^2', [1, 4, 9, 16, 25, 36]],
  ] as const;
  const leaves = [1, 4, 9, 3, 12, 10];
  const lAt = [0.08, 0.2, 0.32, 0.44, 0.58, 0.68];
  const win5 = ease(f, at(scene, 3, 0.82), 10);
  const Cell: React.FC<{ x: number; y: number; w?: number; o?: number; hl?: number; tex: string; col?: string }> = ({ x, y, w = cw, o = 1, hl = 0, tex, col = C.ink }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w - 8, height: 76, boxSizing: 'border-box', borderRadius: 14, background: hl > 0.05 ? TEAL : C.card, border: `3px solid ${hl > 0.05 ? TEAL : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
      <Tex tex={tex} size={52} color={hl > 0.05 ? '#fff' : col} />
    </div>
  );
  return (
    <>
      <Tx x={110} y={140} tex="a^4 - 1" size={82} style={fadeUp(f, at(scene, 0, 0.1))} />
      <Tx x={110} y={235} tex="= (a^2 - 1)(a^2 + 1)" size={82} style={fadeUp(f, at(scene, 1, 0.1))} />
      <div style={{ ...fadeUp(f, at(scene, 2, 0.05)), opacity: ease(f, at(scene, 2, 0.05), 10) * (1 - ease(f, at(scene, 4, 0.02) - 6, 6)) }}>
        <Tx x={110} y={345} tex="a^2 - 1 \text{ a multiple of } 13 \to a^2 \text{ leaves } 1" size={56} color={PURPLE} />
        <Tx x={110} y={430} tex="a^2 + 1 \text{ a multiple of } 13 \to a^2 \text{ leaves } 12" size={56} color={ORANGE} style={{ opacity: ease(f, at(scene, 2, 0.5), 10) }} />
      </div>
      <div style={{ opacity: ease(f, at(scene, 3, 0), 10) }}>
        {vals.map(([name, row], ri) => (
          <div key={ri}>
            <Cell x={tx} y={560 + ri * 88} w={cw + 70} tex={ri === 0 ? 'a' : 'a^2'} col={C.muted} />
            {row.map((v, i) => <Cell key={i} x={tx + cw + 70 + i * cw} y={560 + ri * 88} tex={String(v)} hl={win5 * (i === 0 || i === 4 ? 1 : 0)} />)}
          </div>
        ))}
        <Cell x={tx} y={560 + 176} w={cw + 70} tex="\text{leaves}" col={C.muted} />
        {leaves.map((v, i) => <Cell key={i} x={tx + cw + 70 + i * cw} y={560 + 176} tex={String(v)} o={ease(f, at(scene, 3, lAt[i]), 8)} hl={win5 * (i === 0 || i === 4 ? 1 : 0)} />)}
        <Lab x={1260} y={640} w={560} size={48} color={TEAL} weight={900} style={{ opacity: win5 }}>✓ a = 1 and a = 5 win</Lab>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, at(scene, 4, 0.02), 10), background: 'transparent' }}>
        <Tx x={110} y={345} tex="(13 - a)^2 = 13(13 - 2a) + a^2" size={72} />
        <Tx x={110} y={435} tex="1 \leftrightarrow 12 \qquad 5 \leftrightarrow 8" size={72} color={TEAL} style={{ opacity: ease(f, at(scene, 4, 0.5), 10) }} />
      </div>
    </>
  );
};

// ============================================================ s2-count
const S2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const colCount = (c: number) => (c <= 8 ? 8 : 7);
  const wins = [0, 4, 7];
  const tone = (n: number, r: number, c: number): CellTone & { at: number } => {
    const k = wins.indexOf(c);
    if (k >= 0) return { ...WIN, at: at(scene, 1, 0.1 + 0.23 * k) };
    if (c === 11) return { ...WIN, at: at(scene, 1, 0.78) };
    if (c === MULT_COL) return { ...MULT, at: at(scene, 2, 0.1) };
    return { ...NONE, at: 0 };
  };
  const cnt: [number, number][] = [[0, 0.1], [4, 0.33], [7, 0.56], [11, 0.78], [12, 0.1]];
  return (
    <>
      <Stage>
        <Board f={f} tone={tone} headerColor={() => C.muted} />
        <g fontFamily={NUNITO}>
          {cnt.map(([c, t], i) => {
            const L = i === 4 ? 2 : 1;
            const k = ease(f, at(scene, L, t + 0.06), 8);
            return (
              <text key={c} x={colX(c)} y={785} fontSize={54} fontWeight={900} fill={c === 12 ? ORANGE : TEAL} textAnchor="middle" dominantBaseline="central" opacity={k}>{colCount(c)}</text>
            );
          })}
        </g>
      </Stage>
      <div style={fadeUp(f, at(scene, 2, 0.25))}>
        <Tx x={1230} y={200} tex="8 + 8 + 8 + 7 + 7" size={60} />
        <Tx x={1230} y={300} tex="= 38" size={96} color={GREEN} />
        <Lab x={1560} y={316} w={300} size={80} color={GREEN} weight={900}>✓</Lab>
      </div>
      <Card x={1230} y={470} w={640} border={ORANGE} bg="#fff8e8" style={{ padding: '16px 28px', opacity: ease(f, at(scene, 3, 0.1), 14) }}>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.3 }}>giant power + prime → Fermat</div>
      </Card>
    </>
  );
};

// ============================================================ traps
const TRAPS: { choice: string; tex: string; note: string; x: number; y: number; noteColor?: string }[] = [
  { choice: 'A  22', tex: '8 + 7 + 7 = 22', note: 'only a² leaves 1: columns 1, 12, 0', x: 70, y: 115 },
  { choice: 'B  31', tex: '8 + 8 + 8 + 7 = 31', note: 'forgot the 7 multiples of 13', x: 970, y: 115, noteColor: ORANGE },
  { choice: 'D  62', tex: '100 - 38 = 62', note: 'that counts the losers', x: 70, y: 470 },
  { choice: 'E  100', tex: '2^4 = 16 = 13 + 3', note: 'all 100? it leaves 3, not 1 ✗', x: 970, y: 470 },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAPS.map((t, i) => {
        const s = at(scene, i, 0.08);
        return (
          <div key={i} style={fadeUp(f, s)}>
            <Card x={t.x} y={t.y} w={880} h={340} border={RED} style={{ padding: '14px 30px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 54, fontWeight: 900 }}>{t.choice}</div>
                <div style={{ fontSize: 48, fontWeight: 900, color: RED }}>✗</div>
              </div>
              <div style={{ marginTop: 14 }}><Tex tex={t.tex} size={54} /></div>
              <div style={{ marginTop: 10, fontSize: 38, fontWeight: 800, color: t.noteColor ?? C.muted, opacity: ease(f, at(scene, i, 0.5), 10) }}>{t.note}</div>
              {i === 0 && <div style={{ marginTop: 6, fontSize: 38, fontWeight: 900, color: RED, opacity: ease(f, at(scene, 0, 0.7), 8) * (0.55 + 0.45 * Math.abs(Math.sin(f / 5))) }}>missed columns 5 and 8</div>}
              {i === 1 && <div style={{ marginTop: 6 }}><Tex tex="31 + 7 = 38" size={50} color={GREEN} /></div>}
              
            </Card>
          </div>
        );
      })}
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tx x={960} y={200} tex="1 \le a \le 50" size={150} center={1500} style={fadeUp(f, at(scene, 0, 0.3))} color={PURPLE} />
      <VariantCard o={ease(f, at(scene, 1, 0.05), 12)} y={470} />
    </>
  );
};

// ============================================================ variant-sol
const SolVariant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 150;
  const cubes = [1, 8, 27, 64, 125, 216];
  const leaves = [1, 1, 6, 1, 6, 6];
  const lAt = [0.12, 0.27, 0.42, 0.57, 0.72, 0.85];
  const t2 = ease(f, at(scene, 2, 0.75), 10);
  const Cell: React.FC<{ x: number; y: number; w?: number; o?: number; hl?: number; tex: string; col?: string }> = ({ x, y, w = cw, o = 1, hl = 0, tex, col = C.ink }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w - 8, height: 84, boxSizing: 'border-box', borderRadius: 14, background: hl > 0.05 ? TEAL : C.card, border: `3px solid ${hl > 0.05 ? TEAL : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
      <Tex tex={tex} size={54} color={hl > 0.05 ? '#fff' : col} />
    </div>
  );
  const hlc = (i: number) => t2 * (leaves[i] === 1 ? 1 : 0);
  const blkOn = ease(f, at(scene, 3, 0.02), 10);
  const BL = [1, 2, 4, 7];
  return (
    <>
      <Swap
        scene={scene}
        items={[
          <>
            <Tx x={110} y={150} tex="a\,(a^{2025} - 1)" size={90} />
            <Pill x={110} y={330} color={ORANGE} size={52} style={{ opacity: ease(f, at(scene, 0, 0.35), 10) }}>left: a multiple of 7</Pill>
            <Pill x={110} y={450} color={TEAL} size={52} style={{ opacity: ease(f, at(scene, 0, 0.7), 10) }}>right: <Tex tex="a^{2025}" size={52} color="#fff" /> leaves 1</Pill>
          </>,
          <>
            <Tx x={110} y={170} tex="2025 = 6 \times 337 + 3" size={84} />
            <Tx x={110} y={310} tex="a^{2025} \to a^3" size={96} color={TEAL} style={{ opacity: ease(f, at(scene, 1, 0.6), 10) }} />
          </>,
          null,
          null,
          null,
        ]}
      />
      <div style={{ opacity: ease(f, at(scene, 2, 0.02), 10) * (1 - ease(f, at(scene, 3, 0) - 6, 6)) }}>
        <Cell x={110} y={190} w={200} tex="a" col={C.muted} />
        {[1, 2, 3, 4, 5, 6].map((v, i) => <Cell key={i} x={110 + 200 + i * cw} y={190} tex={String(v)} hl={hlc(i)} />)}
        <Cell x={110} y={300} w={200} tex="a^3" col={C.muted} />
        {cubes.map((v, i) => <Cell key={i} x={110 + 200 + i * cw} y={300} tex={String(v)} hl={hlc(i)} />)}
        <Cell x={110} y={410} w={200} tex="\text{leaves}" col={C.muted} />
        {leaves.map((v, i) => <Cell key={i} x={110 + 200 + i * cw} y={410} tex={String(v)} o={ease(f, at(scene, 2, lAt[i]), 8)} hl={hlc(i)} />)}
        <Lab x={110} y={540} w={1500} size={52} color={TEAL} weight={900} style={{ opacity: t2 }}>✓ a = 1, 2, 4 win</Lab>
      </div>
      <div style={{ opacity: blkOn }}>
        <div style={{ position: 'absolute', left: 110, top: 190, display: 'flex', gap: 14 }}>
          {range(7).map((i) => {
            const n = i + 1;
            const on = BL.includes(n);
            return (
              <div key={n} style={{ width: 120, height: 110, borderRadius: 18, background: on ? (n === 7 ? ORANGE : TEAL) : C.card, border: `3px solid ${on ? 'transparent' : C.line}`, color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800 }}>{n}</div>
            );
          })}
        </div>
        <Lab x={110} y={320} w={900} size={44} color={C.muted}>every block of 7: four winners</Lab>
        <Tx x={110} y={400} tex="7 \times 7 = 49" size={66} style={{ opacity: ease(f, at(scene, 3, 0.5), 10) }} />
        <Tx x={110} y={490} tex="7 \times 4 = 28" size={66} color={TEAL} style={{ opacity: ease(f, at(scene, 3, 0.75), 10) }} />
      </div>
      <div style={fadeUp(f, at(scene, 4, 0.04))}>
        <Tx x={960} y={420} tex="50 = 49 + 1" size={66} />
        <Tx x={960} y={510} tex="28 + 1" size={66} color={TEAL} style={{ opacity: ease(f, at(scene, 4, 0.35), 10) }} />
        <Tx x={960} y={610} tex="= 29" size={110} color={GREEN} style={{ opacity: ease(f, at(scene, 4, 0.9), 10) }} />
      </div>
      <Answer x={1640} y={560} value="✓" start={at(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={fadeUp(f, at(scene, 0, 0.1))}>
        <Card x={110} y={140} w={1700} border={TEAL} style={{ padding: '12px 36px', height: 205 }}>
          <div style={{ fontSize: 50, fontWeight: 900 }}>1. shrink the power</div>
          <div style={{ marginTop: 6 }}><Tex tex="a^{2020} \to a^4" size={60} color={TEAL} /></div>
        </Card>
      </div>
      <div style={fadeUp(f, at(scene, 0, 0.55))}>
        <Card x={110} y={370} w={1700} border={PURPLE} style={{ padding: '12px 36px', height: 205 }}>
          <div style={{ fontSize: 50, fontWeight: 900 }}>2. test small remainders</div>
          <div style={{ marginTop: 6 }}><Tex tex="1,\ 5,\ 8,\ 12" size={60} color={PURPLE} /></div>
        </Card>
      </div>
      <div style={fadeUp(f, at(scene, 1, 0.1))}>
        <Card x={110} y={600} w={1700} border={ORANGE} bg="#fff8e8" style={{ padding: '12px 36px', height: 205 }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: C.ink }}>3. check the multiples of the prime</div>
          <div style={{ marginTop: 6 }}><Tex tex="13,\ 26,\ 39,\ \dots" size={60} color={ORANGE} /></div>
        </Card>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  's1-factor': S1Factor,
  's1-swap': S1Swap,
  's1-clock': S1Clock,
  's1-jumps': S1Jumps,
  's1-land': S1Land,
  's1-count': S1Count,
  's2-fermat': S2Fermat,
  's2-squares': S2Squares,
  's2-count': S2Count,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': SolVariant,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the expression over 13 as a big fraction, a big "?" beside it. No clock, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Rarely?', <span key="a" style={{ color: RED }}>Always?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <Tex tex="\dfrac{a^{2026} - a^6}{13}" size={120} />
      <div style={{ fontSize: 260, fontWeight: 900, color: PURPLE, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
