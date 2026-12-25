import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-hundred-apart-square-product';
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
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 20;
const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
const tr = (s: string) => T`{\color{#ef4343}${s}}`;
const ta = (s: string) => T`{\color{#d98200}${s}}`;
const tb = (s: string) => T`{\color{#3c83f6}${s}}`;
const N = tg('n');

// ---------- primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};

/** Maths, centred on (x, y) when c, else left edge at x. */
const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; s?: number; o?: number; c?: boolean; color?: string }> = ({ x, y, tex, size = 60, s = 0, o, c, color }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', whiteSpace: 'nowrap', color: color ?? C.ink }}>
      <Tex tex={tex} size={size} />
    </div>
  </A>
);

/** Plain text centred on (x, y) (left edge when l). */
const Lb: React.FC<{ x: number; y: number; size?: number; color?: string; s?: number; o?: number; weight?: number; l?: boolean; rot?: boolean; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, s = 0, o, weight = 900, l, rot, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: `${l ? 'translateY(-50%)' : 'translate(-50%,-50%)'}${rot ? ' rotate(-90deg)' : ''}`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color }}>{children}</div>
  </A>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; dashed?: boolean; bg?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, dashed, bg, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg ?? C.card, borderRadius: 28, border: color ? `6px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', boxShadow: dashed ? 'none' : '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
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
const Strike: React.FC<{ x1: number; x2: number; y: number; s: number; o?: number; w?: number }> = ({ x1, x2, y, s, o, w = 8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: x1, top: y - w / 2, width: (x2 - x1) * p, height: w, borderRadius: w, background: RED }} />
    </A>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: st }) => (
  <Sequence from={st} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pill: React.FC<{ x: number; y: number; color: string; s?: number; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s = 0, o, size = 56, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);

// ---------- figure A: rectangle -> almost-square (3 px per unit, drawn with n = 120, never labelled) ----------
type FL = { tex: string; x: number; y: number; s: number; o?: number; rot?: boolean; color?: string; size?: number };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => clamp01(x) * clamp01(x) * (3 - 2 * clamp01(x));
const FigA: React.FC<{ sc?: number; ox?: number; oy?: number; d?: number; s: number; mv?: number; mvd?: number; cut?: number; sq?: number; cr?: number; q?: number; labels?: FL[] }> = ({
  sc = 1, ox = 0, oy = 0, d = 150, s, mv, mvd = 80, cut, sq, cr, q, labels = [],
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
      {q !== undefined && <Lb x={ox + (500 + d / 2) * sc} y={oy + (440 - d / 2) * sc} size={Math.round(96 * Math.max(sc, 0.8))} color={RED} s={q}>?</Lb>}
      {labels.map((l, i) => (
        <A key={i} s={l.s} o={l.o}>
          <div style={{ position: 'absolute', left: ox + l.x * sc, top: oy + l.y * sc, transform: `translate(-50%,-50%)${l.rot ? ' rotate(-90deg)' : ''}`, whiteSpace: 'nowrap', color: l.color ?? C.ink }}>
            <Tex tex={l.tex} size={l.size ?? 52} />
          </div>
        </A>
      ))}
    </>
  );
};

// ---------- figure B: factor-pair table ----------
type TRow = { uv: string; sum: string; n: string; ok: boolean; uvS: number; sumS: number; nS: number; xS?: number; subS?: number };
const YS = [330, 450, 570];
const Table: React.FC<{ cx: [number, number, number]; hdr: string; hS: number; rows: TRow[]; sub?: string; o?: number }> = ({ cx, hdr, hS, rows, sub, o }) => {
  const x0 = cx[0] - 230;
  const x1 = cx[2] + 170;
  return (
    <>
      <Eq x={cx[0]} y={230} tex={T`u \cdot v`} size={60} s={hS} o={o} c />
      <Eq x={cx[1]} y={230} tex={hdr} size={60} s={hS} o={o} c />
      <Eq x={cx[2]} y={230} tex={N} size={60} s={hS} o={o} c />
      {rows.map((r, i) => (
        <div key={i}>
          <A s={r.uvS} o={o}>
            <div style={{ position: 'absolute', left: x0, top: YS[i] - 50, width: x1 - x0, height: 100, borderRadius: 26, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }} />
          </A>
          <Eq x={cx[0]} y={YS[i]} tex={r.uv} size={64} s={r.uvS} o={o} c />
          <Eq x={cx[1]} y={YS[i]} tex={tv(r.sum)} size={64} s={r.sumS} o={o} c />
          {sub && r.subS !== undefined && <Eq x={(cx[1] + cx[2]) / 2} y={YS[i]} tex={T`\xrightarrow{${tv(sub)}}`} size={56} s={r.subS} o={o} c />}
          <Eq x={cx[2]} y={YS[i]} tex={r.ok ? tg(r.n) : tr(r.n)} size={64} s={r.nS} o={o} c />
          {r.xS !== undefined ? (
            <>
              <Strike x1={x0 + 14} x2={x1 - 14} y={YS[i]} s={r.xS} o={o} />
              <Icon x={x1 + 50} y={YS[i]} ok={false} s={r.xS} o={o} d={72} />
            </>
          ) : (
            <Icon x={x1 + 50} y={YS[i]} ok s={r.nS + 6} o={o} d={72} />
          )}
        </div>
      ))}
    </>
  );
};

// ---------- question card ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i>{children}</i>;
const QCard: React.FC<{ x: number; y: number; w: number; size: number; k?: number; m1?: number; m2?: number; m3?: number; s?: number }> = ({ x, y, w, size, k = 100, m1 = NEVER, m2 = NEVER, m3 = NEVER, s = 2 }) => {
  const f = useCurrentFrame();
  const a = ease(f, m1, 18);
  const b = ease(f, m2, 18);
  const c = ease(f, m3, 18);
  return (
    <Card x={x} y={y} w={w} h={size * 1.45 * (w > 1300 ? 2.4 : 3.6) + 20} s={s}>
      <div style={{ padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
        What is the <span style={hl(c)}>sum of all</span> positive integers <I>n</I> for which{' '}
        {k === 100 ? <span style={hl(a)}><I>n</I>(<I>n</I> + 100)</span> : <span><I>n</I>(<I>n</I> + <span style={hl(a)}>36</span>)</span>} is a{' '}
        <span style={hl(b)}>perfect square</span>?
      </div>
    </Card>
  );
};
const CH = ['80', '576', '626', '656', '706'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 56, w = 235, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const cell = 80;
  const cutP = ease(f, t(1, 0.05), 14);
  const mv = ease(f, t(1, 0.3), 40);
  const sh = 160 * mv;
  const cells = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 8; c++) {
      const right = c >= 4;
      const x = 640 + c * cell + (right ? -320 * mv : 0) + sh;
      const y = 300 + r * cell + (right ? 160 * mv : 0);
      cells.push(<rect key={`${r}-${c}`} x={x + 4} y={y + 4} width={cell - 8} height={cell - 8} rx={10} fill={right ? PUR : GRN} fillOpacity={0.8} />);
    }
  }
  return (
    <>
      <A s={-30}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {cells}
          {cutP > 0 && mv < 0.05 && <line x1={960} y1={280} x2={960} y2={480} stroke={C.ink} strokeWidth={7} strokeDasharray="14 10" opacity={cutP} />}
        </svg>
      </A>
      <Lb x={960} y={235} size={80} s={-30} o={t(1, 0.15)}>8</Lb>
      <Lb x={570} y={380} size={80} s={-30} o={t(1, 0.15)}>2</Lb>
      <Lb x={570} y={560} size={48} color={C.muted} s={t(0, 0.2)} o={t(1, 0.1)}>2: not a square</Lb>
      <Lb x={1330} y={560} size={48} color={C.muted} s={t(0, 0.65)} o={t(1, 0.1)}>8: not a square</Lb>
      <Eq x={900} y={730} tex={T`2 \times 8 = 16 = ${tg('4^2')}`} size={88} s={t(1, 0.7)} c />
      <Icon x={1400} y={730} ok s={t(1, 0.8)} />
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QCard x={160} y={130} w={1600} size={68} m1={t(0, 0.55)} m2={t(1, 0.1)} m3={t(1, 0.55)} />
      <Chips x={287} y={600} start={(i) => (i < 3 ? t(3, 0.12 + i * 0.28) : t(4, 0.08 + (i - 3) * 0.45))} size={60} w={250} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L = t(1, 0);
  return (
    <>
      <Eq x={900} y={220} tex={T`${N} = 1 \;\Rightarrow\; 1 \times 101 = 101`} size={76} s={t(0, 0.15)} o={L} c />
      <Eq x={900} y={400} tex={T`10^2 = 100 < 101 < 121 = 11^2`} size={72} s={t(0, 0.45)} o={L} c />
      <Lb x={900} y={560} size={56} color={RED} s={t(0, 0.7)} o={L}>not a perfect square</Lb>
      <Icon x={1620} y={300} ok={false} s={t(0, 0.75)} o={L} d={110} />
      {[0, 1].map((i) => (
        <Card key={i} x={200 + i * 520} y={250} w={420} h={130} s={t(1, 0.1 + i * 0.12)} color={C.muted} dashed bg="rgba(255,255,255,0.6)">
          <div style={{ lineHeight: '118px', textAlign: 'center' }}><Tex tex={T`${N} = ?`} size={72} /></div>
        </Card>
      ))}
      <Card x={1240} y={250} w={420} h={130} s={t(1, 0.34)} color={C.muted} dashed bg="rgba(255,255,255,0.6)">
        <div style={{ lineHeight: '110px', textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.muted }}>…</div>
      </Card>
      <Lb x={650} y={315} size={70} color={C.muted} s={t(1, 0.2)}>+</Lb>
      <Lb x={1170} y={315} size={70} color={C.muted} s={t(1, 0.3)}>+</Lb>
      <Pill x={960} y={520} color={PUR} s={t(1, 0.55)} size={64}>add them all up</Pill>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={54} />
    <Chips x={100} y={560} start={() => 0} size={48} w={200} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-picture ==============================
const Pic: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const mv = t(1, 0.25);
  const labels: FL[] = [
    { tex: N, x: 100, y: 620, s: t(0, 0.45), o: t(2, 0.3), rot: true },
    { tex: T`${N} + ${tv('100')}`, x: 470, y: 842, size: 48, s: t(0, 0.65), o: mv },
    { tex: tv('50'), x: 725, y: 405, s: t(1, 0.1), o: mv },
    { tex: T`${N}(${N} + 100)`, x: 395, y: 620, s: t(0, 0.85), o: mv },
    { tex: tv('50'), x: 440, y: 365, s: t(1, 0.85) },
    { tex: T`${N} + ${tv('50')}`, x: 395, y: 842, s: t(2, 0.45), size: 48 },
    { tex: T`${N} + ${tv('50')}`, x: 100, y: 545, s: t(2, 0.5), rot: true },
    { tex: T`${tr('50 \\times 50 = 2500')}`, x: 575, y: 245, s: t(3, 0.3) },
  ];
  return (
    <>
      <FigA oy={-30} s={t(0, 0.05)} mv={mv} cut={t(1, 0.08)} sq={t(2, 0.3)} cr={t(2, 0.55)} labels={labels} />
      <Lb x={1100} y={430} size={36} color={C.muted} s={t(0, 0.9)} weight={700} l>not to scale for a real n</Lb>
      <Eq x={900} y={200} tex={T`\text{bottom: } (${N} + 100) - ${tv('50')} = ${N} + ${tv('50')}`} size={56} s={t(2, 0.35)} />
      <Eq x={900} y={320} tex={T`\text{left: } ${N} + ${tv('50')} \;\;(\text{the strip adds } 50)`} size={56} s={t(2, 0.6)} />
      <Eq x={880} y={560} tex={T`${N}(${N} + 100) = (${N} + ${tv('50')})^2 - 2500`} size={58} s={t(3, 0.85)} />
    </>
  );
};

// ============================== sol1-factor ==============================
const Factor: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const small: FL[] = [
    { tex: T`${N} + ${tv('50')}`, x: 395, y: 850, s: -10 },
    { tex: tr('2500'), x: 770, y: 365, s: -10, size: 48 },
  ];
  return (
    <>
      <FigA sc={0.55} ox={43} oy={150} s={-10} labels={small} />
      <Eq x={640} y={170} tex={T`${N}(${N} + 100) = ${ta('m^2')}`} size={64} s={t(0, 0.4)} />
      <Eq x={640} y={290} tex={T`(${N} + ${tv('50')})^2 - 2500 = ${ta('m^2')}`} size={64} s={t(1, 0.2)} />
      <Eq x={640} y={410} tex={T`(${N} + ${tv('50')})^2 - ${ta('m^2')} = 2500`} size={64} s={t(1, 0.65)} />
      <Eq x={640} y={560} tex={T`\underbrace{(${N} + 50 - ${ta('m')})}_{\text{difference}}\,\underbrace{(${N} + 50 + ${ta('m')})}_{\text{sum}} = 2500`} size={60} s={t(2, 0.3)} o={t(3, 0.25)} />
      <Eq x={640} y={560} tex={T`\underbrace{(${N} + 50 - ${ta('m')})}_{p}\,\underbrace{(${N} + 50 + ${ta('m')})}_{q} = 2500`} size={60} s={t(3, 0.25)} />
      <Eq x={640} y={740} tex={T`p \cdot q = 2500`} size={76} s={t(3, 0.7)} />
    </>
  );
};

// ============================== sol1-even ==============================
const Even: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const B = t(3, 0);
  const Cd: React.FC<{ y: number; s: number; o?: number; grey?: boolean; children: React.ReactNode }> = ({ y, s, o, grey, children }) => (
    <Card x={960} y={y} w={820} h={96} s={s} o={o ?? B} color={grey ? C.muted : GRN} dashed={grey} bg={grey ? 'rgba(255,255,255,0.5)' : undefined}>
      <div style={{ lineHeight: '84px', textAlign: 'center', fontSize: 54, fontWeight: 900, color: grey ? C.muted : C.ink }}>{children}</div>
    </Card>
  );
  return (
    <>
      <Eq x={120} y={170} tex={T`p = ${N} + 50 - ${ta('m')}`} size={64} s={t(0, 0.1)} o={t(0, 0.45)} />
      <Eq x={120} y={280} tex={T`q = ${N} + 50 + ${ta('m')}`} size={64} s={t(0, 0.15)} o={t(0, 0.45)} />
      <Eq x={120} y={170} tex={T`p = ${N} + 50 \,\color{#d98200}{\cancel{-m}}`} size={64} s={t(0, 0.45)} o={B} />
      <Eq x={120} y={280} tex={T`q = ${N} + 50 \,\color{#d98200}{\cancel{+m}}`} size={64} s={t(0, 0.45)} o={B} />
      <Eq x={120} y={420} tex={T`p + q = 2(${N} + 50)`} size={68} s={t(0, 0.7)} o={B} />
      <Cd y={140} s={t(1, 0.45)}>odd + odd</Cd>
      <Cd y={260} s={t(1, 0.6)}>even + even</Cd>
      <Cd y={380} s={t(1, 0.8)} grey>odd + even = odd</Cd>
      <Strike x1={1000} x2={1740} y={188} s={t(2, 0.15)} o={B} />
      <Lb x={1370} y={540} size={54} s={t(2, 0.2)} o={B}>odd × odd = odd</Lb>
      <Lb x={1370} y={620} size={54} color={RED} s={t(2, 0.45)} o={B}>but 2500 is even</Lb>
      <Card x={560} y={535} w={800} h={250} s={t(4, 0.4)} color={GRN} />
      <Eq x={960} y={215} tex={T`\dfrac{p}{2} \cdot \dfrac{q}{2} = \dfrac{2500}{4} = 625`} size={72} s={t(3, 0.15)} c />
      <Eq x={960} y={425} tex={T`${tg('u')} = p \div 2, \qquad ${tg('v')} = q \div 2`} size={66} s={t(3, 0.55)} c />
      <Eq x={960} y={600} tex={T`u \cdot v = 625`} size={76} s={t(3, 0.8)} c />
      <Eq x={960} y={725} tex={T`u + v = ${N} + ${tv('50')}`} size={76} s={t(4, 0.2)} c />
    </>
  );
};

// ============================== sol1-list ==============================
const List: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const rows: TRow[] = [
    { uv: T`1 \cdot 625`, sum: '626', n: '576', ok: true, uvS: t(0, 0.4), sumS: t(1, 0.2), nS: t(1, 0.72) },
    { uv: T`5 \cdot 125`, sum: '130', n: '80', ok: true, uvS: t(0, 0.6), sumS: t(2, 0.15), nS: t(2, 0.72) },
    { uv: T`25 \cdot 25`, sum: '50', n: '0', ok: false, uvS: t(0, 0.8), sumS: t(3, 0.12), nS: t(3, 0.36), xS: t(3, 0.5) },
  ];
  return (
    <>
      <Table cx={[420, 960, 1440]} hdr={T`u + v = ${N} + ${tv('50')}`} hS={t(0, 0.1)} rows={rows} />
      <Eq x={960} y={130} tex={T`625 = 5 \cdot 5 \cdot 5 \cdot 5`} size={56} s={t(0, 0.2)} c />
      <Lb x={960} y={675} size={48} color={RED} s={t(3, 0.62)}>n must be positive</Lb>
      <Eq x={900} y={790} tex={T`80 \times 180 = 14400 = 120^2`} size={64} s={t(4, 0.25)} o={t(5, 0)} c />
      <Icon x={1500} y={790} ok s={t(4, 0.75)} o={t(5, 0)} d={72} />
      <Eq x={200} y={790} tex={T`${tg('576')} + ${tg('80')}`} size={84} s={t(5, 0.1)} />
      <Eq x={620} y={790} tex={T`= 656`} size={84} s={t(5, 0.45)} />
      <Pill x={1330} y={790} color={OK} s={t(5, 0.6)} size={64}>D · 656</Pill>
      <Chime at={endOf(scene, 5)} />
    </>
  );
};

// ============================== sol2-share ==============================
const Share: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const B = t(2, 0);
  const D = t(4, 0);
  const tok = (c: string, cx: number, cy: number, k: number) => (
    <A key={k} s={t(4, 0.25 + k * 0.06)}>
      <div style={{ position: 'absolute', left: cx - 36, top: cy - 36, width: 72, height: 72, borderRadius: '50%', background: c, boxShadow: '0 4px 10px rgba(30,40,80,0.18)' }} />
    </A>
  );
  const A0 = [['#e0529c', 0], ['#e0529c', 1], ['#0891b2', 2], ['#0891b2', 3]] as const;
  const B0 = [['#3c83f6', 0], ['#3c83f6', 1], ['#f97316', 2], ['#f97316', 3]] as const;
  return (
    <>
      <Eq x={960} y={150} tex={T`2 \times 8`} size={92} s={t(0, 0.05)} o={B} c />
      <Eq x={900} y={320} tex={T`2 = ${tb('\\boxed{2}')} \cdot 1`} size={84} s={t(0, 0.45)} o={t(1, 0.1)} c />
      <Eq x={900} y={450} tex={T`8 = ${tb('\\boxed{2}')} \cdot 4`} size={84} s={t(0, 0.65)} o={t(1, 0.1)} c />
      <Eq x={900} y={320} tex={T`2 = ${tb('\\boxed{2}')} \cdot ${tg('1')}`} size={84} s={t(1, 0.1)} o={B} c />
      <Eq x={900} y={450} tex={T`8 = ${tb('\\boxed{2}')} \cdot ${tg('4')}`} size={84} s={t(1, 0.1)} o={B} c />
      <Lb x={900} y={580} size={52} color={BLU} s={t(0, 0.8)} o={B}>the shared 2</Lb>
      <Eq x={1260} y={320} tex={T`${tg('1 = 1^2')}`} size={72} s={t(1, 0.35)} o={B} />
      <Eq x={1260} y={450} tex={T`${tg('4 = 2^2')}`} size={72} s={t(1, 0.55)} o={B} />
      <Eq x={960} y={190} tex={T`${N} = ${tb('g')} \cdot A`} size={88} s={t(2, 0.35)} o={D} c />
      <Eq x={960} y={330} tex={T`${N} + 100 = ${tb('g')} \cdot B`} size={88} s={t(2, 0.55)} o={D} c />
      <Lb x={960} y={470} size={56} color={PUR} s={t(2, 0.75)} o={D}>A and B share no prime</Lb>
      <Eq x={960} y={630} tex={T`36 = 2 \cdot 2 \cdot 3 \cdot 3`} size={80} s={t(3, 0.1)} o={t(3, 0.5)} c />
      <Eq x={960} y={630} tex={T`36 = \underbrace{${tg('2 \\cdot 2')}}_{\text{a pair}} \cdot \underbrace{${tv('3 \\cdot 3')}}_{\text{a pair}}`} size={80} s={t(3, 0.5)} o={D} c />
      <Lb x={960} y={790} size={52} color={C.muted} s={t(3, 0.7)} o={D} weight={800}>every prime comes in a pair</Lb>
      <Eq x={960} y={170} tex={T`${N}(${N} + 100) = ${T`{\color{#a3aab8}g^2}`} \cdot A \cdot B`} size={72} s={t(4, 0.1)} c />
      <Card x={240} y={270} w={620} h={340} s={t(4, 0.15)} color={PUR} />
      <Card x={1060} y={270} w={620} h={340} s={t(4, 0.15)} color={PUR} />
      <Eq x={300} y={320} tex="A" size={64} s={t(4, 0.15)} />
      <Eq x={1120} y={320} tex="B" size={64} s={t(4, 0.15)} />
      {A0.map(([c, k]) => tok(c, 380 + (k % 2) * 160 + 80, 430 + Math.floor(k / 2) * 110, k))}
      {B0.map(([c, k]) => tok(c, 1200 + (k % 2) * 160 + 80, 430 + Math.floor(k / 2) * 110, k + 4))}
      <Eq x={560} y={720} tex={T`A = ${tg('a^2')}`} size={84} s={t(4, 0.75)} c />
      <Eq x={1380} y={720} tex={T`B = ${tg('b^2')}`} size={84} s={t(4, 0.8)} c />
    </>
  );
};

// ============================== sol2-gaps ==============================
const Gaps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const B = t(3, 0);
  const ev = [100, 50, 20, 10, 4, 2];
  const od = [25, 5, 1];
  const chip = (v: number, x: number, y: number, s: number, good: boolean, key: string) => (
    <A key={key} s={s}>
      <div style={{ position: 'absolute', left: x, top: y - 45, width: 170, height: 90, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `5px solid ${good ? GRN : C.muted}`, textAlign: 'center', lineHeight: '80px', fontSize: 60, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{v}</div>
    </A>
  );
  return (
    <>
      <Eq x={960} y={150} tex={T`${tb('g')} \cdot B - ${tb('g')} \cdot A = 100`} size={64} s={t(0, 0.15)} o={t(2, 0)} c />
      <Eq x={960} y={290} tex={T`B - A = \dfrac{100}{${tb('g')}}`} size={72} s={t(0, 0.55)} o={t(2, 0)} c />
      <Eq x={960} y={235} tex={T`B - A = \dfrac{100}{${tb('g')}}`} size={72} s={t(2, 0)} o={B} c />
      {ev.map((v, i) => chip(v, 400 + i * 190, 550, t(1, 0.12 + i * 0.06), false, `e${i}`))}
      {od.map((v, i) => chip(v, 400 + i * 190, 690, t(1, 0.55 + i * 0.08), true, `o${i}`))}
      <Lb x={1560} y={550} size={52} color={C.muted} s={t(1, 0.45)} l>6 even</Lb>
      <Lb x={1000} y={690} size={52} color={OK} s={t(1, 0.8)} l>3 odd</Lb>
      <Lb x={960} y={370} size={50} color={OK} s={t(2, 0.15)} o={B}>even gap → both squares odd ✓</Lb>
      <Lb x={960} y={440} size={50} color={RED} s={t(2, 0.55)} o={B}>both even ✗: they would share a 2</Lb>
      <Eq x={960} y={160} tex={T`1 = 8 \cdot 0 + 1,\ \ 9 = 8 \cdot 1 + 1,\ \ 25 = 8 \cdot 3 + 1,\ \ 49 = 8 \cdot 6 + 1`} size={50} s={t(3, 0.2)} c />
      <Eq x={960} y={290} tex={T`(2k+1)^2 = 4k(k+1) + 1`} size={60} s={t(3, 0.55)} c />
      <Lb x={960} y={380} size={46} color={C.muted} s={t(3, 0.7)} weight={800}>k(k + 1) is even, so 4k(k + 1) is a multiple of 8</Lb>
      {ev.map((v, i) => <Strike key={v} x1={400 + i * 190 - 8} x2={400 + i * 190 + 178} y={550} s={t(4, 0.2 + i * 0.08)} w={9} />)}
      <Lb x={960} y={790} size={50} color={RED} s={t(4, 0.55)}>none of the even gaps is a multiple of 8</Lb>
    </>
  );
};

// ============================== sol2-finish ==============================
const Finish: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const D = t(4, 0);
  return (
    <>
      <Eq x={120} y={170} tex={T`\text{gap} = b^2 - a^2 = (b - a)(b + a)`} size={56} s={t(0, 0.05)} o={D} />
      <Eq x={120} y={250} tex={T`\text{gap } 1:\ \ 1 = 1 \cdot 1 \Rightarrow a = 0,\ b = 1`} size={56} s={t(0, 0.3)} o={D} />
      <Lb x={1330} y={250} size={50} color={RED} s={t(0, 0.65)} o={D} l>✗ n would be 0</Lb>
      <Eq x={120} y={325} tex={T`\text{gap } 5:\ \ 5 = 1 \cdot 5 \Rightarrow a = 2,\ b = 3`} size={56} s={t(1, 0.1)} o={D} />
      <Eq x={120} y={400} tex={T`4 \text{ and } 9,\ \ g = 100 \div 5 = 20,\ \ n = 20 \times 4 = 80`} size={56} s={t(1, 0.5)} o={D} />
      <Eq x={120} y={510} tex={T`\text{gap } 25:\ \ 25 = 1 \cdot 25 \Rightarrow a = 12,\ b = 13`} size={56} s={t(2, 0.05)} o={D} />
      <Eq x={120} y={575} tex={T`${T`{\color{#8a91a0}25 = 5 \cdot 5 \Rightarrow a = 0}`}\ ${tr('\\times')}`} size={46} s={t(2, 0.35)} o={D} />
      <Eq x={120} y={640} tex={T`144 \text{ and } 169`} size={56} s={t(2, 0.55)} o={D} />
      <Eq x={650} y={640} tex={T`g = 100 \div 25 = 4,\ \ n = 4 \times 144 = 576`} size={56} s={t(3, 0.2)} o={D} />
      <Eq x={120} y={750} tex={T`${tg('80')} + ${tg('576')} = 656`} size={76} s={t(3, 0.62)} o={D} />
      <Chime at={endOf(scene, 3)} />
      <Card x={140} y={300} w={760} h={260} s={t(4, 0.2)} color={GRN}>
        <div style={{ textAlign: 'center', paddingTop: 36, fontSize: 60, fontWeight: 900 }}>Complete the square:<div style={{ color: GRN, fontSize: 80, marginTop: 14 }}>quick</div></div>
      </Card>
      <Card x={1020} y={300} w={760} h={260} s={t(4, 0.45)} color={PUR}>
        <div style={{ textAlign: 'center', paddingTop: 36, fontSize: 60, fontWeight: 900 }}>Share a factor:<div style={{ color: PUR, fontSize: 80, marginTop: 14 }}>shows why</div></div>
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
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Trap x={50} y={120} head="A · 80" s={t(0, 0.05)} />
      <Eq x={80} y={262} tex={T`${N} = 80`} size={60} s={t(0, 0.1)} />
      <Eq x={80} y={332} tex={T`5 \cdot 125 \to 130 \to 80`} size={48} s={t(0, 0.2)} />
      <Lb x={80} y={398} size={46} color={RED} s={t(0, 0.55)} l>missed n = 576</Lb>
      <Trap x={990} y={120} head="B · 576" s={t(0, 0.15)} />
      <Eq x={1020} y={262} tex={T`${N} = 576`} size={60} s={t(0, 0.2)} />
      <Eq x={1020} y={332} tex={T`1 \cdot 625 \to 626 \to 576`} size={48} s={t(0, 0.3)} />
      <Lb x={1020} y={398} size={46} color={RED} s={t(0, 0.65)} l>missed n = 80</Lb>
      <Trap x={50} y={480} head="C · 626" s={t(1, 0.05)} />
      <Eq x={80} y={612} tex={T`${N} + 50 = 626`} size={58} s={t(1, 0.25)} />
      <Eq x={80} y={682} tex={T`${tg('626 - 50 = 576')}`} size={54} s={t(1, 0.6)} />
      <Lb x={80} y={745} size={42} color={C.muted} s={t(1, 0.75)} l weight={700}>the forgotten step</Lb>
      <Trap x={990} y={480} head="E · 706" s={t(2, 0.05)} />
      <Eq x={1020} y={605} tex={T`626 + 130 - 50 = ${tr('706')}`} size={54} s={t(2, 0.3)} />
      <Lb x={1330} y={520} size={42} color={RED} s={t(2, 0.7)} l weight={800}>50 taken away only once</Lb>
      <Eq x={1020} y={685} tex={T`(626 - 50) + (130 - 50)`} size={48} s={t(3, 0.2)} />
      <Eq x={1020} y={755} tex={T`= ${tg('576 + 80 = 656')}`} size={48} s={t(3, 0.55)} />
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return <QCard x={160} y={170} w={1600} size={72} k={36} m1={t(0, 0.45)} m2={t(1, 0.3)} m3={t(1, 0.05)} />;
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1150} size={54} k={36} />
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <rect x={260} y={520} width={620} height={240} fill={GRN} fillOpacity={0.22} stroke={GRN} strokeWidth={7} />
    </svg>
    <Lb x={210} y={640} size={60} s={0} rot><Tex tex={N} size={60} /></Lb>
    <Eq x={570} y={810} tex={T`${N} + 36`} size={60} c />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-answer ==============================
const VAns: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L = t(2, 0);
  const rows: TRow[] = [
    { uv: T`1 \cdot 81`, sum: '82', n: '64', ok: true, uvS: t(2, 0.1), sumS: t(2, 0.2), nS: t(3, 0.2), subS: t(2, 0.6) },
    { uv: T`3 \cdot 27`, sum: '30', n: '12', ok: true, uvS: t(2, 0.15), sumS: t(2, 0.35), nS: t(3, 0.35), subS: t(2, 0.7) },
    { uv: T`9 \cdot 9`, sum: '18', n: '0', ok: false, uvS: t(2, 0.2), sumS: t(2, 0.5), nS: t(3, 0.5), xS: t(3, 0.6), subS: t(2, 0.8) },
  ];
  const labels: FL[] = [
    { tex: T`${N} + ${tv('18')}`, x: 347, y: 845, s: t(0, 0.25) },
    { tex: T`${N} + ${tv('18')}`, x: 100, y: 593, s: t(0, 0.3), rot: true },
    { tex: tr('18 \\times 18 = 324'), x: 560, y: 345, s: t(0, 0.7), size: 48 },
  ];
  return (
    <>
      <FigA sc={0.62} ox={20} oy={120} d={54} s={t(0, 0.1)} labels={labels} />
      <Eq x={640} y={200} tex={T`(${N} + ${tv('18')})^2 - ${ta('m^2')} = 324`} size={64} s={t(0, 0.8)} o={L} />
      <Eq x={640} y={380} tex={T`u \cdot v = \dfrac{324}{4} = 81`} size={72} s={t(1, 0.2)} o={L} />
      <Eq x={640} y={560} tex={T`u + v = ${N} + ${tv('18')}`} size={72} s={t(1, 0.65)} o={L} />
      <Table cx={[800, 1230, 1660]} hdr={T`u + v = ${N} + 18`} hS={t(2, 0.0)} rows={rows} sub="- 18" />
      <Eq x={1100} y={720} tex={T`${tg('64')} + ${tg('12')} = 76`} size={84} s={t(3, 0.72)} c />
      <Pill x={1620} y={720} color={OK} s={t(3, 0.8)} size={64}>76</Pill>
      <Chime at={endOf(scene, 3)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const labels: FL[] = [
    { tex: T`${N} + ${tv('50')}`, x: 395, y: 850, s: t(0, 0.2) },
    { tex: tr('2500'), x: 770, y: 365, s: t(0, 0.2), size: 48 },
  ];
  const rows: TRow[] = [
    { uv: T`1 \cdot 625`, sum: '626', n: '576', ok: true, uvS: t(1, 0.05), sumS: t(1, 0.15), nS: t(1, 0.45), subS: t(1, 0.35) },
    { uv: T`5 \cdot 125`, sum: '130', n: '80', ok: true, uvS: t(1, 0.1), sumS: t(1, 0.2), nS: t(1, 0.5), subS: t(1, 0.4) },
    { uv: T`25 \cdot 25`, sum: '50', n: '0', ok: false, uvS: t(1, 0.15), sumS: t(1, 0.25), nS: t(1, 0.55), xS: t(1, 0.6), subS: t(1, 0.45) },
  ];
  const E = t(2, 0);
  return (
    <>
      <FigA sc={0.6} ox={-10} oy={60} s={t(0, 0.05)} labels={labels} />
      <Eq x={700} y={330} tex={T`${N}(${N} + 100) = (${N} + ${tv('50')})^2 - 2500`} size={60} s={t(0, 0.4)} o={t(1, 0)} />
      <Table cx={[800, 1230, 1660]} hdr={T`u + v = ${N} + 50`} hS={t(1, 0.0)} rows={rows} sub="- 50" />
      <Eq x={1230} y={700} tex={T`u = p \div 2, \quad v = q \div 2`} size={56} s={t(1, 0.0)} o={E} c />
      <SignOff start={E} text="Happy solving!" />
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
  'sol1-list': List,
  'sol2-share': Share,
  'sol2-gaps': Gaps,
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
  <ThumbFrame chip="AMC 10 Practice" lines={['Only', <span key="a" style={{ color: RED }}>80?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 660 }}>
      <div style={{ position: 'absolute', left: 20, right: 20, top: 0, height: 112, borderRadius: 26, background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink }}>
        <Tex tex={T`${N}(${N} + 100) = \square^2`} size={64} />
      </div>
      <svg width={600} height={520} viewBox="110 270 580 600" style={{ position: 'absolute', left: 20, top: 130 }}>
        <rect x={140} y={440} width={510} height={360} fill={GRN} fillOpacity={0.35} stroke={GRN} strokeWidth={10} />
        <rect x={140} y={290} width={360} height={150} fill={PUR} fillOpacity={0.4} stroke={PUR} strokeWidth={10} />
        <rect x={500} y={290} width={150} height={150} fill="#fff" stroke={RED} strokeWidth={10} strokeDasharray="20 14" />
        <text x={575} y={378} textAnchor="middle" dominantBaseline="central" fontSize={130} fontWeight={900} fill={RED}>?</text>
        <text x={395} y={845} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={C.ink}>n + 50</text>
      </svg>
    </div>
  </ThumbFrame>
);
