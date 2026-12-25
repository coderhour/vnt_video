import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-three-different-make-sixty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
// smallest / middle / biggest
const SM = C.primary;
const MD = C.violet;
const BG = '#333333';
const RED = C.red;
const PCOL = [SM, MD, BG];
const tc = (c: string, s: string | number) => `\\textcolor{${c}}{${s}}`;
const sumTex = (a: string | number, b: string | number, c: string | number) => `${tc(SM, a)} + ${tc(MD, b)} + ${c}`;

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Vis: React.FC<{ a?: number; out?: number; o?: number; children: React.ReactNode }> = ({ a = -99, out, o: op = 1, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * op;
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - ease(f, a, 12)) * 20}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; start?: number; out?: number; color?: string; c?: boolean; o?: number }> = ({ x, y, tex, size = 64, start = -99, out, color, c, o }) => (
  <Vis a={start} out={out} o={o}>
    <div style={{ position: 'absolute', left: c ? x - 900 : x, width: c ? 1800 : undefined, top: y, display: 'flex', justifyContent: c ? 'center' : 'flex-start', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </Vis>
);

const Lbl: React.FC<{ x: number; y: number; size?: number; color?: string; start?: number; out?: number; c?: boolean; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, start = -99, out, c, w = 900, weight = 800, children }) => (
  <Vis a={start} out={out}>
    <div style={{ position: 'absolute', left: c ? x - w / 2 : x, width: c ? w : undefined, top: y, textAlign: c ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
  </Vis>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start = -99, color, children, style }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', border: color ? `6px solid ${color}` : undefined, padding: '14px 28px', ...fadeUp(f, start), ...style }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start?: number; out?: number; color: string; size?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, out, color, size = 48, c, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: c ? x - 600 : x, width: c ? 1200 : undefined, top: y, display: 'flex', justifyContent: c ? 'center' : 'flex-start', transform: `scale(${s})`, transformOrigin: c ? '50% 50%' : '0 50%', opacity: o }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>;
};

const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <line x1={0} y1={0} x2={w * Math.min(1, p * 2)} y2={h * Math.min(1, p * 2)} stroke={color} strokeWidth={14} strokeLinecap="round" />
      <line x1={w} y1={0} x2={w - w * Math.max(0, p * 2 - 1)} y2={h * Math.max(0, p * 2 - 1)} stroke={color} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number; out?: number }> = ({ x, y, start, size = 64, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0 || (out !== undefined && f >= out)) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the 60-candy strip ----------
const SX = (i: number) => 240 + 24 * (i - 0.5);
const GX = (k: number) => 240 + 24 * k;
const Strip: React.FC<{ y: number; cuts?: number[]; cutAt?: number[]; a?: number; out?: number; labels?: string[]; labelAt?: number[]; colors?: string[]; ticks?: number; tall?: number }> = ({
  y, cuts = [], cutAt = [], a = -99, out, labels, labelAt = [], colors = PCOL, ticks, tall = 120,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 4) * (out === undefined ? 1 : 1 - ease(f, out, 4));
  if (o <= 0) return null;
  const edges = [240, ...cuts, 1680];
  const vis = cuts.map((_, k) => f >= (cutAt[k] ?? -99));
  const dotCol = (i: number) => {
    if (!vis.some(Boolean) && !labels) return '#b7bfd0';
    let p = 0;
    cuts.forEach((cx, k) => {
      if (vis[k] && SX(i) > cx) p++;
    });
    return colors[p] ?? BG;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {range(60).map((j) => (
        <circle key={j} cx={SX(j + 1)} cy={y} r={9} fill={dotCol(j + 1)} />
      ))}
      {ticks !== undefined &&
        range(59).map((j) => (
          <line key={j} x1={GX(j + 1)} x2={GX(j + 1)} y1={y + 24} y2={y + 24 + 40 * ease(f, ticks + j * 0.5, 8)} stroke={C.muted} strokeWidth={4} />
        ))}
      {cuts.map((cx, k) => {
        const p = ease(f, cutAt[k] ?? -99, 10);
        if (p <= 0) return null;
        return <rect key={k} x={cx - 5} y={y - tall / 2 - (1 - p) * 70} width={10} height={tall} rx={5} fill={C.ink} opacity={p} />;
      })}
      {labels &&
        labels.map((t, k) => {
          const lo = edges[k] + 6;
          const hi = edges[k + 1] - 6;
          const p = ease(f, labelAt[k] ?? -99, 12);
          if (p <= 0) return null;
          const col = colors[k] ?? BG;
          return (
            <g key={k} opacity={p}>
              <path d={`M${lo} ${y + 52} v14 H${hi} v-14`} stroke={col} strokeWidth={6} fill="none" strokeLinejoin="round" />
              <text x={(lo + hi) / 2} y={y + 132} textAnchor="middle" fontSize={64} fontWeight={900} fill={col}>{t}</text>
            </g>
          );
        })}
    </svg>
  );
};

// ---------- sums in fixed columns ----------
const SumRow: React.FC<{ x: number; y: number; parts: (string | number)[]; size?: number; start?: number; out?: number; strike?: boolean; hot?: number[]; o?: number }> = ({ x, y, parts, size = 60, start = -99, out, strike, hot = [], o }) => (
  <Vis a={start} out={out} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', textDecoration: strike ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 8 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ width: 130, textAlign: 'center', color: hot.includes(i) ? RED : PCOL[i] }}>{p}</span>
          {i < 2 && <span style={{ width: 60, textAlign: 'center', color: C.muted }}>+</span>}
        </span>
      ))}
    </div>
  </Vis>
);

// ---------- table: smallest | other two add to | middle | sums ----------
type TRow = [number, number, number, number, number];
const HL = 'rgba(245,159,10,0.32)';
const Tbl: React.FC<{ rows: TRow[]; at: number[]; cntAt?: number[]; colX: number[]; y0: number; pitch: number; size?: number; hl?: { lo?: number; hi?: number; add?: number; cnt?: number }; hdr?: number; out?: number; head?: boolean }> = ({
  rows, at: rat, cntAt, colX, y0, pitch, size = 56, hl = {}, hdr = -99, out, head = true,
}) => {
  const f = useCurrentFrame();
  const bg = (on?: number) => (on === undefined ? 'transparent' : `rgba(245,159,10,${0.32 * ease(f, on, 12)})`);
  const cell = (x: number, w: number, y: number, o: number, on: number | undefined, children: React.ReactNode, color: string) => (
    <div style={{ position: 'absolute', left: x - w / 2, width: w, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: o, borderRadius: 14, background: bg(on), whiteSpace: 'nowrap' }}>{children}</div>
  );
  const heads = ['smallest', 'other two add to', 'middle', 'sums'];
  const O = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: O }}>
      {head && heads.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: colX[i] - 200, width: 400, top: y0 - 70, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, hdr) }}>{h}</div>
      ))}
      {rows.map((r, i) => {
        const y = y0 + i * pitch;
        const o = ease(f, rat[i], 12);
        const oc = ease(f, cntAt?.[i] ?? rat[i], 12);
        return (
          <div key={i}>
            {cell(colX[0], 120, y, o, undefined, r[0], SM)}
            {cell(colX[1], 120, y, o, hl.add, r[1], C.ink)}
            <div style={{ position: 'absolute', left: colX[2] - 110, width: 220, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, color: MD, opacity: o, whiteSpace: 'nowrap', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <span style={{ background: bg(hl.lo), borderRadius: 12, padding: '0 6px' }}>{r[2]}</span>
              <span style={{ color: C.muted }}>–</span>
              <span style={{ background: bg(hl.hi), borderRadius: 12, padding: '0 6px' }}>{r[3]}</span>
            </div>
            {cell(colX[3], 110, y, oc, hl.cnt, r[4], C.ink)}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 19 columns ----------
const CNT = range(19).map((i) => Math.floor((59 - (i + 1)) / 2) - (i + 1));
const Chart: React.FC<{ base: number; per: number; start: number; step?: number; missing?: number; labels?: boolean; numY?: number; size?: number; o?: number }> = ({ base, per, start, step = 2, missing, labels = true, numY, size = 48, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {CNT.map((n, i) => {
        const a = i + 1;
        const x = 276 + 76 * (a - 1);
        const col = a % 2 === 1 ? SM : MD;
        const p = ease(f, start + i * step, 10);
        const h = n * per * p;
        const miss = missing === a;
        return (
          <div key={a}>
            {!miss && <div style={{ position: 'absolute', left: x - 28, top: base - h, width: 56, height: h, background: col, borderRadius: '8px 8px 0 0' }} />}
            {miss && p > 0 && <div style={{ position: 'absolute', left: x - 32, top: base - 48, width: 64, height: 48, border: `6px dashed ${RED}`, borderRadius: 10, boxSizing: 'border-box', opacity: p }} />}
            {labels && !miss && p > 0.3 && <div style={{ position: 'absolute', left: x - 38, width: 76, textAlign: 'center', top: base - h - 56, fontSize: size, fontWeight: 900, color: col }}>{n}</div>}
            <div style={{ position: 'absolute', left: x - 38, width: 76, textAlign: 'center', top: numY ?? base + 12, fontSize: size, fontWeight: 800, color: C.muted, opacity: p }}>{a}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- cards ----------
const QCard: React.FC<{ y?: number; size?: number; start?: number; m?: number[] }> = ({ y = 130, size = 52, start = -99, m = [] }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '20px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      In how many ways can 60 be written as a sum of <Mark on={m[0] ?? 1e9}>three different positive integers</Mark>, if <Mark on={m[1] ?? 1e9}>the order of the terms does not matter</Mark>?
    </div>
  </Card>
);
const VCard: React.FC<{ y?: number; size?: number; start?: number }> = ({ y = 130, size = 52, start = -99 }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '20px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>How many sums of three different positive integers make 20? Order doesn&apos;t matter.</div>
  </Card>
);
const BOXES = '60 = \\square + \\square + \\square';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Eq x={960} y={170} c tex={BOXES} size={110} />
      <Strip y={470} cuts={[480, 960]} cutAt={[l(0, 0.3), l(0, 0.45)]} />
      <Lbl x={960} y={580} c size={150} color={RED} start={l(1, 0.35)} w={600} weight={900}>300?</Lbl>
      <Cross x={780} y={600} w={360} h={140} start={l(1, 0.65)} />
      <Tag x={960} y={760} c color={RED} size={56} start={l(1, 0.75)}>wrong</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const starts = [l(2, 0.1), l(2, 0.45), l(2, 0.75), l(3, 0.1), l(3, 0.55)];
  return (
    <Bg>
      <QCard start={-99} m={[l(0, 0.55), l(1, 0.35)]} />
      <Choices x={400} y={450} start={(i) => starts[i]} items={['270', '271', '280', '300', '1626']} />
      <Eq x={960} y={640} c tex={BOXES} size={96} start={l(0, 0.5)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Strip y={300} cuts={[480, 960]} cutAt={[-99, -99]} labels={['10', '20', '30']} labelAt={[l(0, 0.4), l(0, 0.5), l(0, 0.6)]} out={l(2, 0)} a={-99} />
      <Strip y={300} cuts={[600, 960]} cutAt={[l(2, 0), l(2, 0)]} labels={['15', '15', '30']} labelAt={[l(2, 0.05), l(2, 0.05), l(2, 0.05)]} colors={[RED, RED, BG]} a={l(2, 0)} />
      <Cross x={250} y={250} w={700} h={100} start={l(2, 0.5)} />
      <Eq x={560} y={540} c tex={`${sumTex(10, 20, 30)} = 60`} size={64} start={l(1, 0.1)} out={l(2, 0)} />
      <Tick x={880} y={545} start={l(1, 0.3)} out={l(2, 0)} />
      <Eq x={1380} y={540} c tex={`${tc(BG, 30)} + ${tc(SM, 10)} + ${tc(MD, 20)}`} size={64} start={l(1, 0.5)} out={l(2, 0)} />
      <Vis a={l(1, 0.75)} out={l(2, 0)}>
        <div style={{ position: 'absolute', left: 190, top: 500, width: 1560, height: 140, borderRadius: 36, border: `6px solid ${C.green}`, boxSizing: 'border-box' }} />
      </Vis>
      <Tag x={960} y={680} c color={C.green} size={56} start={l(1, 0.8)} out={l(2, 0)}>1 way</Tag>
      <Eq x={960} y={560} c tex={`${tc(RED, 15)} + ${tc(RED, 15)} + 30`} size={80} start={l(2, 0.3)} />
      <Tag x={960} y={700} c color={RED} size={52} start={l(2, 0.6)}>two numbers match</Tag>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={120} size={46} />
    <Countdown scene={scene} seconds={5} x={960} y={605} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard y={120} size={52} />
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </Bg>
);

// ---------- sol1-one ----------
const LX = 200;
const Sol1One: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const grey = 1 - 0.7 * ease(f, l(1, 0.55), 10);
  const rows: [string, string, string, number][] = [['1', '2', '57', 0], ['1', '3', '56', 1], ['1', '4', '55', 2], ['1', '29', '30', 4]];
  const ry = [330, 410, 490, 0, 630];
  return (
    <Bg>
      <Eq x={960} y={125} c size={72} start={l(0, 0.3)} tex={`${tc(SM, '\\text{smallest}')} < ${tc(MD, '\\text{middle}')} < ${tc(BG, '\\text{biggest}')}`} />
      <Eq x={560} y={230} c size={72} start={l(1, 0.05)} out={l(2, 0)} tex={`${tc(SM, 10)} < ${tc(MD, 20)} < ${tc(BG, 30)}`} />
      <Vis a={l(1, 0.1)} out={l(2, 0)}>
        <div style={{ position: 'absolute', left: 290, top: 212, width: 540, height: 116, borderRadius: 30, border: `6px solid ${C.green}`, boxSizing: 'border-box' }} />
      </Vis>
      <Eq x={1380} y={245} c size={56} start={l(1, 0.1)} out={l(2, 0)} o={grey} tex={`${tc(BG, 30)} + ${tc(SM, 10)} + ${tc(MD, 20)}`} />
      <Eq x={1380} y={325} c size={56} start={l(1, 0.1)} out={l(2, 0)} o={grey} tex={`${tc(MD, 20)} + ${tc(BG, 30)} + ${tc(SM, 10)}`} />
      <Lbl x={1380} y={395} c size={44} color={C.muted} start={l(1, 0.6)} out={l(2, 0)} w={600}>same sum, other orders</Lbl>
      <SumRow x={LX} y={250} parts={[1, '?', '?']} start={l(2, 0.1)} />
      <Eq x={900} y={248} size={60} start={l(2, 0.45)} tex="? + ? = 59" />
      {rows.slice(0, 3).map((r, i) => (
        <SumRow key={i} x={LX} y={ry[i]} parts={[r[0], r[1], r[2]]} start={l(3, 0.1 + 0.2 * i)} />
      ))}
      <Lbl x={LX + 255} y={540} c size={60} color={C.muted} start={l(3, 0.7)} w={300}>⋮</Lbl>
      <SumRow x={LX} y={ry[4]} parts={['1', '29', '30']} start={l(3, 0.85)} />
      <SumRow x={LX} y={730} parts={['1', '30', '29']} start={l(4, 0.4)} strike hot={[1, 2]} />
      <Tag x={LX + 580} y={738} color={RED} size={52} start={l(4, 0.65)}>30 &gt; 29</Tag>
      <Vis a={l(5, 0.1)}>
        <div style={{ position: 'absolute', left: LX + 190, top: 322, width: 130, height: 392, borderRadius: 24, border: `6px solid ${MD}`, boxSizing: 'border-box' }} />
      </Vis>
      <Lbl x={1150} y={360} size={56} color={MD} start={l(5, 0.2)}>middle: 2 to 29</Lbl>
      <Eq x={1150} y={450} size={72} start={l(5, 0.45)} tex="29 - 2 + 1 = 28" />
      <Tag x={1150} y={590} color={C.green} size={60} start={l(5, 0.75)}>28 sums</Tag>
    </Bg>
  );
};

// ---------- sol1-more ----------
const R4: TRow[] = [[1, 59, 2, 29, 28], [2, 58, 3, 28, 26], [3, 57, 4, 28, 25], [4, 56, 5, 27, 23]];
const Sol1More: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Tbl rows={R4} at={[-99, l(0, 0.2), l(2, 0.2), l(3, 0.2)]} cntAt={[-99, l(1, 0.1), l(2, 0.55), l(3, 0.55)]} colX={[280, 620, 980, 1300]} y0={230} pitch={105} />
      <Eq x={1560} y={337} c size={56} start={l(1, 0.35)} tex={`2 + ${tc(RED, 29)} + ${tc(RED, 29)}`} />
      <Cross x={1770} y={335} w={60} h={70} start={l(1, 0.6)} />
    </Bg>
  );
};

// ---------- sol1-pattern ----------
const Sol1Pattern: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const colX = [140, 440, 720, 1090];
  const rc = (i: number) => 230 + i * 105;
  const dn = (i: number, t: string, s: number, x: number, color = C.ink) => (
    <Lbl key={`${x}-${i}`} x={x} y={rc(i) + 55} size={48} color={color} start={s} out={l(3, 0)} w={200}>{t}</Lbl>
  );
  return (
    <Bg>
      <Tbl rows={R4} at={[-99, -99, -99, -99]} colX={colX} y0={230} pitch={105} size={52} out={l(3, 0)} hl={{ lo: l(1, 0.25), hi: l(2, 0.2), add: l(2, 0.2) }} />
      {dn(0, '↓ −2', l(0, 0.3), 1160, RED)}
      {dn(1, '↓ −1', l(0, 0.55), 1160, RED)}
      {dn(2, '↓ −2', l(0, 0.8), 1160, RED)}
      {['+1', '+1', '+1'].map((t, i) => dn(i, t, l(1, 0.4 + 0.15 * i), 540, C.green))}
      {['−1', 'same', '−1'].map((t, i) => dn(i, t, l(2, 0.45 + 0.15 * i), 830, i === 1 ? C.muted : RED))}
      <Vis a={l(3, 0.05)}>
        <Chart base={760} per={18} start={l(3, 0.05)} step={2} />
        <div style={{ position: 'absolute', left: 420, top: 135, display: 'flex', gap: 24, fontSize: 40, fontWeight: 800 }}>
          <span style={{ background: SM, color: '#fff', borderRadius: 999, padding: '4px 22px' }}>odd start</span>
          <span style={{ background: MD, color: '#fff', borderRadius: 999, padding: '4px 22px' }}>even start</span>
        </div>
      </Vis>
      <Vis a={l(3, 0.55)}>
        <div style={{ position: 'absolute', left: 1604, top: 636, width: 80, height: 206, borderRadius: 20, border: `6px solid ${RED}`, boxSizing: 'border-box' }} />
      </Vis>
      <Eq x={1100} y={170} size={64} start={l(3, 0.6)} tex={`19 + 20 + 21 = 60`} />
      <Eq x={1100} y={280} size={56} start={l(4, 0.3)} tex={`20 + 21 + 22 = 63 > 60`} color={RED} />
      <Cross x={1810} y={285} w={60} h={70} start={l(4, 0.7)} />
    </Bg>
  );
};

// ---------- sol1-add ----------
const Pairs: React.FC<{ n: number; y: number; start: number; x0: number; pitch: number; label: string; lone?: boolean; color: string }> = ({ n, y, start, x0, pitch, label, lone, color }) => {
  const f = useCurrentFrame();
  const pairs = Math.floor(n / 2);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(pairs).map((k) => {
        const xa = x0 + k * pitch;
        const xb = x0 + (n - 1 - k) * pitch;
        const depth = 30 + (pairs - 1 - k) * 26;
        const p = ease(f, start + k * 6, 14);
        if (p <= 0) return null;
        return (
          <g key={k} opacity={p}>
            <path d={`M${xa} ${y + 70} C${xa} ${y + 70 + depth} ${xb} ${y + 70 + depth} ${xb} ${y + 70}`} stroke={color} strokeWidth={5} fill="none" />
            {label && <text x={(xa + xb) / 2} y={y + 70 + depth * 0.75 + 22} textAnchor="middle" fontSize={44} fontWeight={900} fill={color} style={{ paintOrder: 'stroke' }} stroke="#f6f7fb" strokeWidth={8}>{label}</text>}
          </g>
        );
      })}
      {lone && n % 2 === 1 && ease(f, start + pairs * 6, 10) > 0 && <circle cx={x0 + pairs * pitch} cy={y + 35} r={52} fill="none" stroke={color} strokeWidth={5} />}
    </svg>
  );
};
const NumRow: React.FC<{ vals: number[]; y: number; start: number; color: string; x0: number; pitch: number }> = ({ vals, y, start, color, x0, pitch }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: x0 + i * pitch - 50, width: 100, top: y, textAlign: 'center', fontSize: 64, fontWeight: 900, color, ...fadeUp(f, start + i * 3, 10) }}>{v}</div>
      ))}
    </>
  );
};
const Sol1Add: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const G = [28, 25, 22, 19, 16, 13, 10, 7, 4, 1];
  const P = [26, 23, 20, 17, 14, 11, 8, 5, 2];
  return (
    <Bg>
      <NumRow vals={G} y={140} start={l(0, 0.35)} color={SM} x0={280} pitch={100} />
      <Pairs n={10} y={140} start={l(1, 0.1)} x0={280} pitch={100} label="" color={SM} />
      <Lbl x={1370} y={215} size={44} color={C.muted} start={l(1, 0.4)}>5 pairs, 29 each</Lbl>
      <Eq x={1370} y={145} size={56} start={l(1, 0.55)} tex="5 \times 29 = 145" />
      <NumRow vals={P} y={410} start={l(2, 0.3)} color={MD} x0={280} pitch={100} />
      <Pairs n={9} y={410} start={l(3, 0.15)} x0={280} pitch={100} label="" color={MD} lone />
      <Lbl x={1370} y={485} size={44} color={C.muted} start={l(3, 0.4)}>4 pairs, 28 each</Lbl>
      <Eq x={1370} y={415} size={52} start={l(3, 0.6)} tex="4 \times 28 + 14 = 126" />
      <Eq x={960} y={690} c size={96} start={l(4, 0.45)} tex="145 + 126 = 271" color={C.green} />
      <Badge x={1560} y={690} value="B" start={l(4, 0.8)} />
      <Chime at={l(4, 0.92)} />
      <Confetti x={1560} y={690} start={l(4, 0.85)} seed={5} />
    </Bg>
  );
};

// ---------- sol2-cuts ----------
const ORD: [number, number, number][] = [[10, 20, 30], [10, 30, 20], [20, 10, 30], [20, 30, 10], [30, 10, 20], [30, 20, 10]];
const vcol = (v: number) => (v === 10 ? SM : v === 20 ? MD : BG);
const OrderTex: React.FC<{ o: number[]; x: number; y: number; start: number; size?: number; out?: number; op?: number }> = ({ o, x, y, start, size = 56, out, op }) => (
  <Eq x={x} y={y} c start={start} out={out} o={op} size={size} tex={o.map((v) => tc(vcol(v), v)).join(' + ')} />
);
const Sol2Cuts: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Strip y={300} cuts={[480, 960]} cutAt={[l(0, 0.45), l(0, 0.6)]} ticks={l(1, 0.15)} out={l(3, 0)} />
      <Tag x={960} y={500} c color={C.violet} size={56} start={l(0, 0.8)} out={l(1, 0)}>3 piles</Tag>
      <Lbl x={480} y={170} c size={48} w={200} color={C.muted} start={l(1, 0.2)} out={l(2, 0)}>1st</Lbl>
      <Lbl x={960} y={170} c size={48} w={200} color={C.muted} start={l(1, 0.2)} out={l(2, 0)}>2nd</Lbl>
      <Lbl x={480} y={170} c size={48} w={200} color={C.violet} start={l(2, 0.1)} out={l(3, 0)}>2nd</Lbl>
      <Lbl x={960} y={170} c size={48} w={200} color={C.violet} start={l(2, 0.1)} out={l(3, 0)}>1st</Lbl>
      <Tag x={960} y={500} c color={C.violet} size={56} start={l(1, 0.2)} out={l(2, 0)}>59 gaps</Tag>
      <Eq x={960} y={600} c size={96} start={l(1, 0.6)} out={l(2, 0.1)} tex="59 \times 58" />
      <Eq x={620} y={570} size={88} start={l(2, 0.4)} out={l(3, 0)} tex="\dfrac{59 \times 58}{2}" />
      <Eq x={1060} y={570} size={88} start={l(2, 0.66)} out={l(3, 0)} tex="= 1711" />
      {ORD.map((o, i) => (
        <OrderTex key={i} o={o} x={620 + (i % 2) * 680} y={120 + Math.floor(i / 2) * 100} start={l(3, 0.1 + 0.08 * i)} />
      ))}
      <Eq x={960} y={470} c size={88} start={l(3, 0.55)} tex={`${tc(SM, 3)} \\times ${tc(MD, 2)} \\times ${tc(BG, 1)} = 6`} />
      <Tag x={420} y={620} c color={SM} size={44} start={l(3, 0.6)}>spots for 10</Tag>
      <Tag x={960} y={620} c color={MD} size={44} start={l(3, 0.75)}>spots for 20</Tag>
      <Tag x={1500} y={620} c color={BG} size={44} start={l(3, 0.9)}>spot for 30</Tag>
    </Bg>
  );
};

// ---------- sol2-clean ----------
const Sol2Clean: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const bx = (n: number) => 360 + ((n - 1) % 10) * 120;
  const by = (n: number) => 150 + Math.floor((n - 1) / 10) * 110;
  const lift = ease(f, l(3, 0.1), 20);
  return (
    <Bg>
      <Eq x={960} y={200} c size={120} start={l(0, 0.35)} out={l(1, 0)} tex="1711 \div 6" />
      <Tag x={960} y={420} c color={RED} size={64} start={l(0, 0.75)} out={l(1, 0)}>not yet</Tag>
      {[[15, 15, 30], [15, 30, 15], [30, 15, 15]].map((o, i) => (
        <Eq key={i} x={800} y={170 + i * 110} c size={72} start={l(1, 0.35 + 0.15 * i)} out={l(2, 0)} tex={o.map((v) => (v === 15 ? tc(RED, 15) : v)).join(' + ')} />
      ))}
      <Tag x={1350} y={290} c color={C.violet} size={60} start={l(1, 0.85)} out={l(2, 0)}>3 orders</Tag>
      <Vis a={l(2, 0.1)}>
        {range(29).map((k) => {
          const n = k + 1;
          const off = n === 20;
          return (
            <div key={n} style={{ position: 'absolute', left: bx(n) - 50, top: by(n), width: 100, height: 90, boxSizing: 'border-box', borderRadius: 16, background: C.card, border: `4px solid ${off && lift > 0 ? C.line : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: off && lift > 0 ? '#d3d8e4' : MD }}>{n}</div>
          );
        })}
      </Vis>
      <Tag x={360} y={500} c={false} color={MD} size={44} start={l(2, 0.2)} out={l(3, 0)}>matching number</Tag>
      <Eq x={1250} y={490} c size={64} start={l(2, 0.5)} out={l(3, 0)} tex={`2 \\times 29 = 58 < 60`} />
      <Vis a={l(3, 0.1)}>
        <div style={{ position: 'absolute', left: bx(20) - 50 + (1700 - bx(20)) * lift, top: by(20) - 70 * lift, width: 100, height: 90, borderRadius: 16, background: MD, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>20</div>
      </Vis>
      <Eq x={960} y={500} c size={80} start={l(3, 0.5)} out={l(4, 0)} tex={`${tc(MD, 20)} + ${tc(MD, 20)} + ${tc(MD, 20)} = 60`} />
      <Tag x={1500} y={510} c={false} color={C.green} size={48} start={l(3, 0.75)} out={l(4, 0)}>1 order</Tag>
      <Strip y={720} cuts={[720, 1200]} cutAt={[l(3, 0.4), l(3, 0.5)]} colors={[MD, MD, MD]} a={l(3, 0.35)} out={l(4, 0)} />
      <Eq x={960} y={500} c size={84} start={l(4, 0.1)} tex="29 - 1 = 28" />
      <Eq x={960} y={650} c size={84} start={l(4, 0.6)} tex="28 \times 3 = 84" color={C.green} />
    </Bg>
  );
};

// ---------- sol2-divide ----------
const Sol2Divide: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const shrink = ease(f, l(1, 0.35), 30);
  const t = (i: number) => {
    const x0 = 520 + (i % 2) * 880;
    const y0 = 290 + Math.floor(i / 2) * 90;
    return [x0 + (960 - x0) * shrink, y0 + (330 - y0) * shrink] as const;
  };
  return (
    <Bg>
      <Eq x={300} y={110} size={92} start={-99} tex="1711" />
      <Eq x={560} y={110} size={92} start={l(0, 0.1)} tex="- 84" />
      <Eq x={830} y={110} size={92} start={l(0, 0.25)} tex="- 1" />
      <Eq x={1060} y={110} size={92} start={l(0, 0.83)} tex="= 1626" />
      {ORD.map((o, i) => {
        const [x, y] = t(i);
        return <OrderTex key={i} o={o} x={x} y={y} start={l(1, 0.05 + 0.04 * i)} out={i === 0 ? l(1, 0.6) : undefined} op={i === 0 ? undefined : 1 - ease(f, l(1, 0.35), 21)} size={54} />;
      })}
      <Eq x={960} y={330} c size={80} start={l(1, 0.6)} tex={sumTex(10, 20, 30)} />
      <Tag x={960} y={440} c color={C.violet} size={56} start={l(1, 0.75)}>× 6 each</Tag>
      <Eq x={960} y={560} c size={104} start={l(2, 0.3)} tex="1626 \div 6 = 271" color={C.green} />
      <Chime at={l(2, 0.92)} />
      <Confetti x={1720} y={600} start={l(2, 0.9)} seed={9} />
      <Tag x={520} y={760} c color={C.violet} size={52} start={l(3, 0.45)}>big total → cuts</Tag>
      <Tag x={1400} y={760} c color={C.primary} size={52} start={l(3, 0.75)}>small total → list</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ chip: string; a: number; out?: number; children: React.ReactNode }> = ({ chip, a, out, children }) => (
  <Vis a={a} out={out}>
    <div style={{ position: 'absolute', left: 140, top: 120, width: 1640, height: 680, boxSizing: 'border-box', borderRadius: 30, background: C.card, border: `6px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.09)' }}>
      <div style={{ position: 'absolute', left: 24, top: 20, width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{chip}</div>
    </div>
    {children}
  </Vis>
);
const Part: React.FC<{ n: string; lab: string; w?: number; color?: string }> = ({ n, lab, w = 380, color = C.ink }) => (
  <div style={{ width: w, textAlign: 'center' }}>
    <div style={{ fontSize: 100, fontWeight: 900, color }}>{n}</div>
    <div style={{ fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{lab}</div>
  </div>
);
const Op: React.FC<{ c: string }> = ({ c }) => <div style={{ width: 70, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.muted, paddingBottom: 60 }}>{c}</div>;
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  return (
    <Bg>
      <TrapCard chip="D" a={l(0, 0.05)} out={l(1, 0)}>
        <div style={{ position: 'absolute', left: 140, width: 1640, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
          <Part n="271" lab="all different" w={340} />
          <Op c="+" />
          <Part n="28" lab="two match" w={320} />
          <Op c="+" />
          <Part n="1" lab="20 + 20 + 20" w={420} />
          <Op c="=" />
          <div style={{ width: 240, textAlign: 'center', fontSize: 100, fontWeight: 900, color: RED, paddingBottom: 60 }}>300</div>
        </div>
      </TrapCard>
      <TrapCard chip="E" a={l(1, 0.05)} out={l(2, 0)}>
        <Eq x={960} y={250} c size={96} start={l(1, 0.2)} tex="1711 - 84 - 1 = 1626" />
        <Vis a={l(1, 0.55)}>
          <div style={{ position: 'absolute', left: 660, top: 450, width: 600, height: 150, border: `8px dashed ${RED}`, borderRadius: 26, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontSize: 56, fontWeight: 900, color: RED }}>
            <Tex tex="\div 6" size={84} color={RED} /> missing
          </div>
        </Vis>
      </TrapCard>
      <TrapCard chip="C" a={l(2, 0.05)} out={l(4, 0)}>
        <Eq x={960} y={190} c size={84} start={l(2, 0.2)} tex="1711 - 28 - 1 = 1682" o={1 - 0.6 * ease(f, l(3, 0.1), 10)} />
        <Eq x={960} y={310} c size={84} start={l(2, 0.6)} tex="1682 \div 6 \approx 280.3" o={1 - 0.6 * ease(f, l(3, 0.1), 10)} />
        <Eq x={960} y={450} c size={84} start={l(3, 0.15)} tex={`1711 - ${tc(C.green, '28 \\times 3')} - 1 = 1626`} />
        {[[15, 15, 30], [15, 30, 15], [30, 15, 15]].map((o, i) => (
          <Eq key={i} x={480 + i * 480} y={620} c size={60} start={l(3, 0.5 + 0.12 * i)} tex={o.map((v) => (v === 15 ? tc(RED, 15) : v)).join(' + ')} />
        ))}
      </TrapCard>
      <TrapCard chip="A" a={l(4, 0.05)}>
        <Chart base={600} per={11} start={l(4, 0.1)} step={1} missing={19} labels={false} numY={620} size={40} o={0.95} />
        <Eq x={1060} y={150} size={72} start={l(4, 0.55)} tex="271 - 1 = 270" />
        <Tag x={1380} y={700} c color={RED} size={48} start={l(4, 0.4)}>19 + 20 + 21</Tag>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <VCard start={l(0, 0.1)} />
      {range(20).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 960 + (i - 9.5) * 56 - 20, top: 480, width: 40, height: 40, borderRadius: '50%', background: '#b7bfd0' }} />
      ))}
      <Lbl x={960} y={560} c size={56} color={C.muted} start={l(0, 0.6)} w={800}>20 candies, uncut</Lbl>
    </Bg>
  );
};

// ---------- variant-answer ----------
const VR: TRow[] = [[1, 19, 2, 9, 8], [2, 18, 3, 8, 6], [3, 17, 4, 8, 5], [4, 16, 5, 7, 3], [5, 15, 6, 7, 2]];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Tbl rows={VR} at={[l(0, 0.4), l(1, 0.1), l(1, 0.3), l(1, 0.5), l(1, 0.65)]} colX={[130, 400, 650, 860]} y0={190} pitch={95} size={52} hdr={l(0, 0.1)} />
      <Eq x={80} y={680} size={52} start={l(1, 0.8)} tex={`6 + 7 + 8 = 21 > 20`} color={RED} />
      <Cross x={650} y={680} w={60} h={70} start={l(1, 0.95)} />
      <Eq x={80} y={770} size={60} start={l(2, 0.3)} tex="8 + 6 + 5 + 3 + 2 = 24" color={C.green} />
      <Chime at={l(2, 0.85)} />
      <Eq x={1020} y={150} size={60} start={l(3, 0.4)} tex="\dfrac{19 \times 18}{2} = 171" />
      <Eq x={1020} y={315} size={60} start={l(4, 0.25)} tex="9 \times 3 = 27" />
      <Lbl x={1020} y={390} size={44} color={MD} start={l(4, 0.3)}>matching number: 1 to 9</Lbl>
      <Eq x={1020} y={445} size={52} start={l(4, 0.6)} tex="2 \times 9 = 18 < 20" />
      <Eq x={1020} y={530} size={52} start={l(4, 0.8)} tex="20 \div 3 \text{ is not whole}" />
      <Eq x={1020} y={635} size={60} start={l(5, 0.1)} tex="171 - 27 = 144" />
      <Eq x={1020} y={725} size={60} start={l(5, 0.45)} tex="144 \div 6 = 24" color={C.green} />
      <Tick x={1700} y={725} start={l(5, 0.8)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const pills = [['count orders', MD], ['remove matches', RED], ['÷ 6', C.green]] as const;
  return (
    <Bg>
      <Eq x={960} y={200} c size={92} start={l(0, 0.2)} tex={`${tc(SM, '\\text{smallest}')} < ${tc(MD, '\\text{middle}')} < ${tc(BG, '\\text{biggest}')}`} />
      {pills.map(([t, c], i) => (
        <Tag key={i} x={400 + i * 560} y={520} c color={c} size={56} start={l(1, 0.2 + 0.25 * i)}>{t}</Tag>
      ))}
      <Lbl x={655} y={525} c size={56} color={C.muted} start={l(1, 0.45)} w={100}>→</Lbl>
      <Lbl x={1329} y={525} c size={56} color={C.muted} start={l(1, 0.7)} w={100}>→</Lbl>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': Sol1One,
  'sol1-more': Sol1More,
  'sol1-pattern': Sol1Pattern,
  'sol1-add': Sol1Add,
  'sol2-cuts': Sol2Cuts,
  'sol2-clean': Sol2Clean,
  'sol2-divide': Sol2Divide,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">No</span>, <span key="b" style={{ color: RED }}>Twins</span>, <span key="c">Allowed</span>]}>
    <div style={{ position: 'relative', width: 616, height: 440 }}>
      <div style={{ position: 'absolute', left: 0, top: 60, display: 'flex', gap: 8 }}>
        {[[150, RED], [150, RED], [300, BG]].map(([w, c], i) => (
          <div key={i} style={{ width: w as number, height: 170, boxSizing: 'border-box', borderRadius: 22, background: i < 2 ? '#fff' : BG, border: i < 2 ? `8px solid ${RED}` : undefined, color: i < 2 ? RED : '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i === 2 ? 30 : 15}</div>
        ))}
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 20 }} width={308} height={250} viewBox="0 0 308 250">
        <line x1={10} y1={20} x2={298} y2={230} stroke={RED} strokeWidth={16} strokeLinecap="round" />
        <line x1={298} y1={20} x2={10} y2={230} stroke={RED} strokeWidth={16} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 616, top: 270, textAlign: 'center', fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap' }}>= 60</div>
    </div>
  </ThumbFrame>
);
