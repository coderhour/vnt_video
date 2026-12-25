import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-hundred-fractions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const STOP = C.green;
const GREYC = '#e6e8ec';
const RED = C.red;
const TWO5 = C.primary;
const LEFT = C.violet;
const PALE = '#c4ecd3';
const REP = '#f27a7a';
const NEVER = 1e9;

// ---------- the maths (same rule as verify.py) ----------
const lo = (n: number) => {
  let k = n;
  while (k % 2 === 0) k /= 2;
  while (k % 5 === 0) k /= 5;
  return k;
};
const OK = (n: number, m: number) => m % lo(n) === 0;
type G = 'one' | 'three' | 'seven' | 'nine' | 'rest';
const GOF = (n: number): G => {
  const l = lo(n);
  return l === 1 ? 'one' : l === 3 ? 'three' : l === 7 ? 'seven' : l === 9 ? 'nine' : 'rest';
};
const COLS = (g: G, N = 20) => range(N).map((i) => i + 1).filter((n) => GOF(n) === g);

// ---------- grid geometry ----------
type Geo = { N: number; pitch: number; ox: number; oy: number; num: number };
const G20: Geo = { N: 20, pitch: 34, ox: 110, oy: 125, num: 24 };
const G12: Geo = { N: 12, pitch: 56, ox: 110, oy: 125, num: 28 };
const gx = (g: Geo, n: number) => g.ox + g.pitch * (n - 1);
const gy = (g: Geo, m: number) => g.oy + g.pitch * (g.N - m);

type CS = { fill: string; stroke: string; sw?: number; o?: number };
const WHITE: CS = { fill: '#fff', stroke: '#c9cedb', sw: 2 };
const GREENC: CS = { fill: STOP, stroke: STOP };
const GREYS: CS = { fill: GREYC, stroke: GREYC };

type Times = Partial<Record<G, number>>;
const stCount = (f: number, times: Times, early: [number, number, number][] = []) => (n: number, m: number): CS => {
  for (const [en, em, et] of early) if (en === n && em === m && f >= et) return GREYS;
  const t = times[GOF(n)];
  if (t === undefined || f < t + (m - 1) * 1.5) return WHITE;
  return OK(n, m) ? GREENC : GREYS;
};
const ALL0: Times = { one: -99, three: -99, seven: -99, nine: -99, rest: -99 };

const Grid: React.FC<{ g: Geo; st: (n: number, m: number) => CS; o?: number; nums?: boolean; names?: boolean }> = ({ g, st, o = 1, nums = true, names = true }) => {
  const cell = g.pitch - 3;
  const bot = g.oy + g.pitch * g.N;
  return (
    <Stage>
      <g opacity={o}>
        {range(g.N).flatMap((i) =>
          range(g.N).map((j) => {
            const n = i + 1;
            const m = j + 1;
            const s = st(n, m);
            return <rect key={`${n}-${m}`} x={gx(g, n)} y={gy(g, m)} width={cell} height={cell} rx={5} fill={s.fill} stroke={s.stroke} strokeWidth={s.sw ?? 2} opacity={s.o ?? 1} />;
          }),
        )}
        {nums &&
          range(g.N).map((i) => (
            <g key={i} fontFamily={NUNITO} fontWeight={800} fill={C.muted} fontSize={g.num} textAnchor="middle" dominantBaseline="central">
              <text x={gx(g, i + 1) + cell / 2} y={bot + 18}>{i + 1}</text>
              <text x={g.ox - 18} y={gy(g, i + 1) + cell / 2}>{i + 1}</text>
            </g>
          ))}
        {nums && names && (
          <g fontFamily={NUNITO} fontWeight={800} fill={C.muted} fontSize={26}>
            <text x={g.ox + g.pitch * g.N - 3} y={g.oy - 16} textAnchor="end" dominantBaseline="central">n (bottom)</text>
            <text transform={`translate(${g.ox - 62} ${g.oy + (g.pitch * g.N) / 2}) rotate(-90)`} textAnchor="middle" dominantBaseline="central">m (top)</text>
          </g>
        )}
      </g>
    </Stage>
  );
};

const ColBox: React.FC<{ g: Geo; n: number; color: string; o: number; sw?: number }> = ({ g, n, color, o, sw = 5 }) =>
  o <= 0 ? null : <rect x={gx(g, n) - 3} y={g.oy - 3} width={g.pitch + 3} height={g.pitch * g.N + 3} rx={8} fill="none" stroke={color} strokeWidth={sw} opacity={o} />;
const CellBox: React.FC<{ g: Geo; n: number; m: number; color: string; o: number; grow?: number }> = ({ g, n, m, color, o, grow = 0 }) =>
  o <= 0 ? null : <rect x={gx(g, n) - 3 - grow} y={gy(g, m) - 3 - grow} width={g.pitch + 3 + 2 * grow} height={g.pitch + 3 + 2 * grow} rx={8} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
const RowRing: React.FC<{ g: Geo; m: number; color: string; o: number }> = ({ g, m, color, o }) =>
  o <= 0 ? null : <circle cx={g.ox - 18} cy={gy(g, m) + (g.pitch - 3) / 2} r={g.num * 0.8} fill="none" stroke={color} strokeWidth={4} opacity={o} />;
const Cols: React.FC<{ g: Geo; cols: number[]; color?: string; a: number; b?: number; sw?: number }> = ({ g, cols, color = LEFT, a, b = NEVER, sw }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 10));
  return <Stage>{cols.map((n) => <ColBox key={n} g={g} n={n} color={color} o={o} sw={sw} />)}</Stage>;
};

// ---------- panel pieces ----------
const W: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, out = NEVER, w, children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 22}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const Eq: React.FC<{ x: number; y: number; start: number; out?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, out, tex, size = 56, color }) => (
  <W x={x} y={y} start={start} out={out}><Tex tex={tex} size={size} color={color} /></W>
);
const Lbl: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, out, size = 40, color = C.ink, children }) => (
  <W x={x} y={y} start={start} out={out}><div style={{ fontSize: size, fontWeight: 800, color }}>{children}</div></W>
);
const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 44, children }) => (
  <W x={x} y={y} start={start} out={out}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </W>
);
const gt = (s: string) => `\\textcolor{${TWO5}}{${s}}`;
const pt = (s: string) => `\\textcolor{${LEFT}}{${s}}`;

/** A row of white chips (one per item, optional small factor line under each). */
const Chips: React.FC<{ x: number; y: number; start: number; out?: number; items: string[]; sub?: string[]; border?: string; size?: number; gap?: number }> = ({ x, y, start, out, items, sub, border = LEFT, size = 48, gap = 14 }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, out ?? NEVER, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o, whiteSpace: 'nowrap' }}>
      {items.map((t, i) => (
        <div key={i} style={{ ...fadeUp(f, start + 4 * i, 10), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ background: '#fff', border: `4px solid ${border}`, borderRadius: 18, padding: '2px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <Tex tex={t} size={size} />
          </div>
          {sub && <div style={{ fontSize: 28, fontWeight: 800, color: C.muted }}>{sub[i]}</div>}
        </div>
      ))}
    </div>
  );
};

// the pairs table (x 940–1850, y 400–830)
const TX = 940;
const TY = 420;
const TW = [290, 150, 270, 200];
const TROWS = [
  ['none', '8', '20', '160'],
  ['3', '4', '6', '24'],
  ['7', '2', '2', '4'],
  ['9', '2', '2', '4'],
  ['11, 13, 17, 19', '4', '1', '4'],
];
const Table: React.FC<{ start: number; rows: (number | null)[]; total?: number }> = ({ start, rows, total }) => {
  const f = useCurrentFrame();
  const heads = ['leftover', 'bottoms', 'tops that work', 'pairs'];
  let hx = TX;
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: 910, height: 322, borderRadius: 20, background: '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, start, 12) }} />
      {heads.map((h, i) => {
        const x = hx;
        hx += TW[i];
        return (
          <div key={h} style={{ position: 'absolute', left: x + 20, top: TY + 10, fontSize: 28, fontWeight: 800, color: C.muted, opacity: ease(f, start, 12), whiteSpace: 'nowrap' }}>{h}</div>
        );
      })}
      {TROWS.map((r, ri) => {
        const t = rows[ri];
        if (t === null || t === undefined) return null;
        let x = TX;
        return r.map((cell, ci) => {
          const left = x;
          x += TW[ci];
          return (
            <div key={`${ri}-${ci}`} style={{ position: 'absolute', left: left + 20, top: TY + 56 + 52 * ri, fontSize: ri === 4 && ci === 0 ? 34 : 48, lineHeight: '52px', fontWeight: 900, color: ci === 3 ? STOP : C.ink, whiteSpace: 'nowrap', ...fadeUp(f, t, 10) }}>{cell}</div>
          );
        });
      })}
      {total !== undefined && (
        <W x={TX + 20} y={TY + 336} start={total}>
          <Tex tex={'8+4+2+2+4=20\\ \\checkmark'} size={56} color={STOP} />
        </W>
      )}
    </>
  );
};

const pulse = (f: number, a: number, b: number) => Math.sin(Math.PI * Math.max(0, Math.min(1, (f - a) / (b - a))));

// ---------- question card (reused) ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m: (i: number) => number }> = ({ x, y, w, size, m }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 24, padding: '22px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, -20, 10) }}>
      Pick whole numbers <span style={{ whiteSpace: 'nowrap' }}><Mark on={m(0)}><Tex tex="1\le m\le 20" size={size + 4} /></Mark></span> and <span style={{ whiteSpace: 'nowrap' }}><Mark on={m(0)}><Tex tex="1\le n\le 20" size={size + 4} /></Mark></span>. How many <Mark on={m(1)}>ordered pairs <Tex tex="(m,n)" size={size + 4} /></Mark> make <Tex tex="\dfrac{m}{n}" size={size + 8} /> a <Mark on={m(1)}>terminating decimal</Mark>? <Mark on={m(2)}>Count whole numbers as terminating decimals.</Mark>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number }> = ({ x, y }) => <Choices x={x} y={y} start={() => -20} items={['160', '184', '188', '196', '200']} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const p = ease(f, c(1, 0), 22);
  const card = (cx0: number, cx1: number, tex: string, tag: string, tc: string, pl: number) => {
    const cx = cx0 + (cx1 - cx0) * p;
    const cy = 470 + (250 - 470) * p;
    const s = (1 - 0.45 * p) * (1 + 0.05 * pulse(f, pl, pl + 30));
    return (
      <div style={{ position: 'absolute', left: cx - 400, top: cy - 170, width: 800, height: 340, transform: `scale(${s})`, background: '#fff', borderRadius: 32, boxShadow: '0 10px 36px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={84} />
        <div style={{ background: tc, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 50, fontWeight: 900 }}>{tag}</div>
      </div>
    );
  };
  return (
    <>
      <Grid g={G20} st={() => WHITE} o={0.2 + 0.8 * p} nums={p > 0.5} />
      {card(500, 1130, '\\dfrac{3}{6}=0.5', 'stops', STOP, c(0, 0.15))}
      {card(1420, 1630, '\\dfrac{3}{9}=0.333\\ldots', 'repeats', RED, c(0, 0.55))}
      <Lbl x={940} y={430} start={c(1, 0.1)} size={84}>400 fractions</Lbl>
      <Tag x={940} y={580} start={c(1, 0.5)} color={STOP}>stoppers?</Tag>
      <Tag x={1330} y={580} start={c(1, 0.65)} color={RED}>repeaters?</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const bot = G20.oy + G20.pitch * 20;
  const sw1 = ease(f, c(1, 0.1), 40);
  return (
    <>
      <Grid g={G20} st={() => WHITE} />
      <Stage>
        <g opacity={sw1 > 0 ? 1 : 0}>
          <line x1={gx(G20, 1)} y1={bot + 3} x2={gx(G20, 1) + (gx(G20, 20) + 31 - gx(G20, 1)) * sw1} y2={bot + 3} stroke={LEFT} strokeWidth={6} strokeLinecap="round" />
          <line x1={G20.ox - 42} y1={bot - 3} x2={G20.ox - 42} y2={bot - 3 - (G20.pitch * 20 - 3) * sw1} stroke={LEFT} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      <QCard x={920} y={115} w={960} size={42} m={(i) => c(i + 1, 0.2)} />
      <Eq x={960} y={600} start={c(3, 0.5)} tex={'\\dfrac{1}{4}=0.25'} size={60} />
      <Eq x={1400} y={600} start={c(3, 0.7)} tex={'\\dfrac{6}{3}=2'} size={60} />
      <ChoiceRow x={920} y={760} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, c(0, 0.05), 20);
  const k = ease(f, 0, 14); // the grid shrinks down, so the top bracket clears the chapter chip
  const g: Geo = { ...G20, pitch: G20.pitch - 3 * k, oy: G20.oy + 50 * k, num: 24 - 2 * k };
  const right = gx(g, 20) + g.pitch - 3;
  const topY = g.oy - 12;
  const xr = right + 22;
  const bot = g.oy + g.pitch * 20 - 3;
  return (
    <>
      <Grid g={g} st={() => WHITE} names={false} />
      <Stage>
        <path d={`M ${gx(g, 1)} ${topY} q 0 -12 12 -12 H ${right - 12} q 12 0 12 12`} fill="none" stroke={LEFT} strokeWidth={6} strokeLinecap="round" opacity={a} />
        <path d={`M ${xr} ${g.oy} q 12 0 12 12 V ${bot - 12} q 0 12 -12 12`} fill="none" stroke={LEFT} strokeWidth={6} strokeLinecap="round" opacity={a} />
        <text x={right} y={topY - 24} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={34} fill={LEFT} opacity={a}>20 bottoms</text>
        <text transform={`translate(${xr + 58} ${g.oy + g.pitch * 10}) rotate(90)`} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={34} fill={LEFT} opacity={a}>20 tops</text>
        <CellBox g={g} n={2} m={1} color={LEFT} o={ease(f, c(1, 0.25), 10)} grow={ease(f, c(1, 0.25), 20) * 2} />
        <CellBox g={g} n={4} m={2} color={LEFT} o={ease(f, c(1, 0.55), 10)} grow={ease(f, c(1, 0.55), 20) * 2} />
      </Stage>
      <Eq x={960} y={250} start={c(0, 0.35)} tex={'20\\times20=400\\text{ pairs}'} size={84} />
      <Eq x={960} y={470} start={c(1, 0.25)} tex={'\\dfrac{1}{2}\\to(1,2)'} size={64} color={LEFT} />
      <Eq x={1400} y={470} start={c(1, 0.55)} tex={'\\dfrac{2}{4}\\to(2,4)'} size={64} color={LEFT} />
      <Tag x={960} y={640} start={c(1, 0.8)} color={LEFT}>same value, 2 pairs</Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Countdown scene={scene} seconds={5} x={430} y={540} tick={TICK} />
    <QCard x={790} y={115} w={1090} size={42} m={() => -50} />
    <ChoiceRow x={790} y={640} />
  </>
);

const Rule: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={160} y={130} start={c(0, 0.1)} tex={'\\text{stops}=\\dfrac{\\text{whole number}}{10,\\ 100,\\ 1000,\\ \\dots}'} size={56} />
      <Eq x={160} y={310} start={c(1, 0.15)} tex={`10=${gt('2\\times5')}`} size={52} />
      <Eq x={160} y={385} start={c(1, 0.4)} tex={`100=${gt('2\\times2\\times5\\times5')}`} size={52} />
      <Eq x={160} y={460} start={c(1, 0.65)} tex={`1000=${gt('2\\times2\\times2\\times5\\times5\\times5')}`} size={52} />
      <Eq x={1060} y={255} start={c(2, 0.1)} tex={`\\dfrac{3}{8},\\quad 8=${gt('2\\times2\\times2')}`} size={60} />
      <Eq x={1060} y={420} start={c(3, 0.15)} tex={'\\dfrac{3\\times125}{8\\times125}=\\dfrac{375}{1000}=0.375'} size={52} />
      <Tag x={1060} y={560} start={c(3, 0.8)} color={STOP}>stops!</Tag>
      <W x={160} y={590} start={c(4, 0.2)}>
        <div style={{ background: TWO5, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 42, fontWeight: 900 }}>only 2s and 5s on the bottom → it stops</div>
      </W>
      <Lbl x={160} y={690} start={c(5, 0.1)} size={40}>10, 100, 1000, … are never multiples of 7</Lbl>
      <Eq x={1060} y={670} start={c(5, 0.45)} tex={'\\dfrac{1}{7}=0.142857142857\\ldots'} size={52} />
      <Tag x={160} y={760} start={c(5, 0.75)} color={RED}>repeats</Tag>
    </>
  );
};

const LeftoverS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const out = c(4, 0);
  const gr = ease(f, c(4, 0.05), 16);
  return (
    <>
      <Eq x={300} y={125} start={c(0, 0.2)} out={out} tex={`n=(${gt('2\\text{s and }5\\text{s}')})\\times${pt('\\text{leftover}')}`} size={60} />
      <Eq x={300} y={270} start={c(1, 0.1)} out={out} tex={`14=${gt('2')}\\times${pt('7')}`} size={72} />
      <Tag x={760} y={290} start={c(1, 0.3)} out={out} color={LEFT}>leftover 7</Tag>
      <Eq x={1150} y={245} start={c(1, 0.5)} out={out} tex={`\\dfrac{?}{2\\times${pt('7')}}`} size={72} />
      <Lbl x={1150} y={430} start={c(1, 0.7)} out={out} size={40} color={LEFT}>the top must cancel the 7</Lbl>
      <Eq x={300} y={440} start={c(2, 0.15)} out={out} tex={'\\dfrac{7}{14}=\\dfrac{\\cancel{7}}{2\\times\\cancel{7}}=\\dfrac{1}{2}=0.5'} size={60} />
      <Tag x={1080} y={500} start={c(2, 0.7)} out={out} color={STOP}>stops</Tag>
      <Eq x={300} y={640} start={c(3, 0.15)} out={out} tex={`\\dfrac{6}{14}=\\dfrac{3}{${pt('7')}}`} size={60} />
      <Tag x={760} y={665} start={c(3, 0.6)} out={out} color={RED}>repeats</Tag>
      <Grid g={G20} st={() => WHITE} o={gr} />
      <Table start={c(4, 0.2)} rows={[null, null, null, null, null]} />
    </>
  );
};

const Ones: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cols = COLS('one');
  const times: Times = { one: c(1, 0.1) };
  return (
    <>
      <Grid g={G20} st={stCount(f, times)} />
      <Cols g={G20} cols={cols} a={c(0, 0.25)} b={c(1, 0.1)} />
      <Chips x={940} y={115} start={c(0, 0.2)} items={cols.map(String)} sub={['1', '2', '2·2', '5', '2·2·2', '2·5', '2·2·2·2', '2·2·5']} border={TWO5} gap={10} />
      <Eq x={940} y={260} start={c(1, 0.45)} tex={'8\\times20=160'} size={64} />
      <Table start={0} rows={[c(1, 0.7), null, null, null, null]} />
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const times: Times = { one: -99, three: c(1, 0.4) };
  const tops = [3, 6, 9, 12, 15, 18];
  return (
    <>
      <Grid g={G20} st={stCount(f, times)} />
      <Cols g={G20} cols={COLS('three')} a={c(0, 0.25)} b={c(1, 0.4)} />
      <Stage>{tops.map((m, i) => <RowRing key={m} g={G20} m={m} color={LEFT} o={ease(f, c(1, 0.05 + 0.05 * i), 8) * (1 - ease(f, c(2, 0.6), 10))} />)}</Stage>
      <Chips x={930} y={110} size={42} gap={10} start={c(0, 0.2)} items={['3', `6=2\\times${pt('3')}`, `12=4\\times${pt('3')}`, `15=5\\times${pt('3')}`]} />
      <Eq x={940} y={215} start={c(1, 0.1)} tex={'\\text{tops: }3,\\ 6,\\ 9,\\ 12,\\ 15,\\ 18'} size={56} color={LEFT} />
      <Eq x={940} y={300} start={c(2, 0.3)} tex={'4\\times6=24'} size={60} />
      <Table start={0} rows={[-99, c(2, 0.6), null, null, null]} />
    </>
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const times: Times = { one: -99, three: -99, seven: c(0, 0.6), nine: c(3, 0.2), rest: c(5, 0.6) };
  const flash = pulse(f, c(2, 0.35), c(2, 0.6));
  return (
    <>
      <Grid g={G20} st={stCount(f, times, [[9, 3, c(2, 0.7)]])} />
      <Cols g={G20} cols={COLS('seven')} a={c(0, 0.15)} b={c(0, 0.6)} />
      <Cols g={G20} cols={COLS('nine')} a={c(1, 0.15)} b={c(3, 0.2)} />
      <Cols g={G20} cols={COLS('rest')} a={c(4, 0.2)} b={c(5, 0.6)} />
      <Stage>
        <CellBox g={G20} n={9} m={3} color={RED} o={flash} grow={flash * 3} />
      </Stage>
      <Chips x={940} y={115} start={c(0, 0.2)} out={c(1, 0.1)} items={['7', `14=${gt('2')}\\times${pt('7')}`]} />
      <Eq x={940} y={255} start={c(0, 0.8)} out={c(1, 0.1)} tex={'2\\times2=4'} size={64} />
      <Chips x={940} y={115} start={c(1, 0.2)} out={c(4, 0)} items={[`9=${pt('3\\times3')}`, `18=2\\times${pt('3\\times3')}`]} />
      <Eq x={940} y={235} start={c(2, 0.15)} out={c(3, 0)} tex={`\\dfrac{3}{9}=\\dfrac{\\cancel{3}}{\\cancel{3}\\times${pt('3')}}=\\dfrac{1}{3}=0.333\\ldots`} size={50} />
      <Tag x={1670} y={265} size={36} start={c(2, 0.7)} out={c(3, 0)} color={RED}>repeats</Tag>
      <Eq x={940} y={255} start={c(3, 0.3)} out={c(4, 0)} tex={'\\text{tops: }9,\\ 18\\quad 2\\times2=4'} size={60} />
      <Chips x={940} y={115} start={c(4, 0.15)} items={['11', '13', '17', '19']} />
      <Eq x={940} y={225} start={c(5, 0.1)} tex={'2\\times11=22>20'} size={60} color={RED} />
      <Eq x={940} y={310} start={c(5, 0.7)} tex={'4\\times1=4'} size={60} />
      <Table start={0} rows={[-99, -99, c(0, 0.8), c(3, 0.4), c(5, 0.85)]} />
    </>
  );
};

const AnswerS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const terms = ['160', '+', '24', '+', '4', '+', '4', '+', '4', '=', '196'];
  const ts = [0.05, 0.17, 0.2, 0.32, 0.35, 0.45, 0.48, 0.58, 0.61, 0.72, 0.76];
  return (
    <>
      <Grid g={G20} st={stCount(f, ALL0)} />
      <div style={{ position: 'absolute', left: 940, top: 125, display: 'flex', gap: 12, alignItems: 'center' }}>
        {terms.map((t, i) => (
          <div key={i} style={{ ...fadeUp(f, c(1, ts[i]), 8), fontSize: 56, fontWeight: 900, color: i === 10 ? STOP : C.ink }}>{t}</div>
        ))}
      </div>
      <Answer x={1765} y={290} value="D" start={c(1, 0.86)} chime={CHIME} />
      <Table start={-30} rows={[-30, -30, -30, -30, -30]} total={c(0, 0.5)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const re = f >= c(0, 0.4);
  const full = COLS('one');
  const st = (n: number, m: number): CS => {
    const ok = OK(n, m);
    const base: CS = !re ? (ok ? GREENC : GREYS) : ok ? { fill: PALE, stroke: PALE } : { fill: REP, stroke: REP };
    if (f >= c(1, 0.1) && f < c(2, 0) && full.includes(n)) return { ...base, o: 0.3 };
    return base;
  };
  const rowsOut = c(7, 0);
  const bar = (y: number, v: number, color: string, label: string, t: number) => (
    <W x={940} y={y} start={t} w={v * 4}>
      <div style={{ width: v * 4, height: 70, borderRadius: 16, background: color, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', padding: '0 24px', boxSizing: 'border-box' }}>{label}</div>
    </W>
  );
  return (
    <>
      <Grid g={G20} st={st} />
      <Cols g={G20} cols={COLS('three')} a={c(2, 0.1)} b={c(3, 0)} />
      <Cols g={G20} cols={[...COLS('seven'), ...COLS('nine')]} a={c(3, 0.1)} b={c(4, 0)} />
      <Cols g={G20} cols={COLS('rest')} a={c(4, 0.1)} b={c(5, 0)} />
      <Eq x={940} y={125} start={c(1, 0.25)} out={rowsOut} tex={'20-8=12\\ \\text{bottoms left}'} size={56} />
      <Lbl x={940} y={235} start={c(2, 0.1)} out={rowsOut} size={36} color={LEFT}>leftover 3: 4 bottoms</Lbl>
      <Eq x={940} y={280} start={c(2, 0.5)} out={rowsOut} tex={'20-6=14\\ \\to\\ 4\\times14=56'} size={56} />
      <Lbl x={940} y={385} start={c(3, 0.1)} out={rowsOut} size={36} color={LEFT}>leftover 7 or 9: 4 bottoms</Lbl>
      <Eq x={940} y={430} start={c(3, 0.5)} out={rowsOut} tex={'20-2=18\\ \\to\\ 4\\times18=72'} size={56} />
      <Lbl x={940} y={535} start={c(4, 0.1)} out={rowsOut} size={36} color={LEFT}>last four bottoms: 4 bottoms</Lbl>
      <Eq x={940} y={580} start={c(4, 0.5)} out={rowsOut} tex={'20-1=19\\ \\to\\ 4\\times19=76'} size={56} />
      <Eq x={940} y={690} start={c(5, 0.3)} out={rowsOut} tex={'56+72+76=204'} size={60} color={RED} />
      <Eq x={940} y={765} start={c(6, 0.3)} out={rowsOut} tex={'400-204=196\\ \\checkmark'} size={60} color={STOP} />
      {bar(135, 204, RED, 'repeaters 204', c(7, 0.15))}
      {bar(225, 196, STOP, 'stoppers 196', c(7, 0.3))}
      <Eq x={940} y={330} start={c(7, 0.55)} tex={'204-196=8'} size={72} />
      <Tag x={940} y={480} start={c(7, 0.7)} color={STOP}>stoppers?</Tag>
      <Tag x={1330} y={480} start={c(7, 0.75)} color={RED}>repeaters!</Tag>
      <W x={940} y={600} start={c(8, 0.15)}><div style={{ background: STOP, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 40, fontWeight: 900 }}>count stoppers → smaller numbers</div></W>
      <W x={940} y={690} start={c(8, 0.55)}><div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 40, fontWeight: 900 }}>count repeaters → check</div></W>
    </>
  );
};

const TCard: React.FC<{ letter: string; start: number; out: number; children: React.ReactNode }> = ({ letter, start, out, children }) => (
  <W x={940} y={140} start={start} out={out}>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 24 }}>
      <div style={{ width: 84, height: 84, borderRadius: 24, background: RED, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
    </div>
  </W>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const st = stCount(f, ALL0);
  const missing = (cols: number[], a: number, b: number) => {
    const o = ease(f, a, 10) * (1 - ease(f, b, 10));
    return (
      <Stage>
        {cols.flatMap((n) => range(20).map((j) => j + 1).filter((m) => OK(n, m)).map((m) => <CellBox key={`${n}-${m}`} g={G20} n={n} m={m} color={RED} o={o} />))}
      </Stage>
    );
  };
  const pc = pulse(f, c(1, 0.5), c(1, 0.9));
  return (
    <>
      <Grid g={G20} st={st} />
      {missing([...COLS('three'), ...COLS('seven'), ...COLS('nine'), ...COLS('rest')], c(0, 0.3), c(1, 0))}
      <Stage><CellBox g={G20} n={6} m={3} color={RED} o={pc} grow={pc * 4} /></Stage>
      {missing([...COLS('seven'), ...COLS('nine'), ...COLS('rest')], c(2, 0.3), c(3, 0))}
      {missing([...COLS('nine'), ...COLS('rest')], c(3, 0.3), c(4, 0))}
      <Cols g={G20} cols={COLS('rest')} color={RED} a={c(4, 0.3)} />
      <TCard letter="A" start={c(0, 0.1)} out={c(1, 0)}>
        <Tex tex="8\times20=160" size={72} />
        <div style={{ fontSize: 40, fontWeight: 800 }}>only the bottoms with no leftover</div>
      </TCard>
      <Eq x={940} y={150} start={c(1, 0.1)} out={c(2, 0)} tex={'\\dfrac{3}{6}=\\dfrac{\\cancel{3}}{\\cancel{3}\\times2}=\\dfrac{1}{2}=0.5'} size={64} />
      <Tag x={940} y={330} start={c(1, 0.6)} out={c(2, 0)} color={STOP}>stops!</Tag>
      <TCard letter="B" start={c(2, 0.1)} out={c(3, 0)}>
        <Tex tex="160+24=184" size={72} />
        <div style={{ fontSize: 40, fontWeight: 800 }}>missing 7, 9, 11, 13, 17, 19</div>
      </TCard>
      <TCard letter="C" start={c(3, 0.1)} out={c(4, 0)}>
        <Tex tex="160+24+4=188" size={72} />
        <div style={{ fontSize: 40, fontWeight: 800 }}>missing 9, 11, 13, 17, 19</div>
      </TCard>
      <TCard letter="E" start={c(4, 0.1)} out={NEVER}>
        <Tex tex="160+24+4+4+8=200" size={54} />
      </TCard>
      <Eq x={1560} y={235} start={c(4, 0.3)} tex={'8=4\\times2'} size={52} color={RED} />
      <Chips x={1040} y={340} start={c(4, 0.4)} items={['11', '13', '17', '19']} border={RED} />
      <Eq x={1040} y={470} start={c(4, 0.7)} tex={'2\\times11=22>20'} size={64} />
      <Lbl x={1040} y={570} start={c(4, 0.8)} color={RED}>too big: only 1 top each</Lbl>
    </>
  );
};

const VCard: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 960, boxSizing: 'border-box', background: '#fff', borderRadius: 24, padding: '20px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, -20, 10) }}>
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex="1\le m\le 12,\ \ 1\le n\le 12" size={size + 6} /></span>: how many ordered pairs <Tex tex="(m,n)" size={size + 6} /> make <Tex tex="\dfrac{m}{n}" size={size + 8} /> a terminating decimal?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid g={G12} st={() => WHITE} />
      <VCard x={920} y={120} size={44} />
      <Lbl x={920} y={440} start={c(1, 0.3)} size={44} color={LEFT}>Group the bottoms by leftover.</Lbl>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Grid g={G12} st={() => WHITE} />
    <VCard x={920} y={100} size={40} />
    <Countdown scene={scene} seconds={5} x={1400} y={645} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const times: Times = { one: c(0, 0.6), three: c(1, 0.4), seven: c(2, 0.6), nine: c(2, 0.6), rest: c(2, 0.6) };
  const st = (n: number, m: number): CS => {
    const t = times[GOF(n)];
    if (t === undefined || f < t + (m - 1) * 2) return WHITE;
    return OK(n, m) ? GREENC : GREYS;
  };
  const one12 = [1, 2, 4, 5, 8, 10];
  return (
    <>
      <Grid g={G12} st={st} />
      <Cols g={G12} cols={one12} a={c(0, 0.2)} b={c(0, 0.6)} />
      <Cols g={G12} cols={[3, 6, 12]} a={c(1, 0.15)} b={c(1, 0.4)} />
      <Stage>{[7, 9, 11].map((n) => <CellBox key={n} g={G12} n={n} m={n} color={LEFT} o={ease(f, c(2, 0.15), 10)} grow={2} />)}</Stage>
      <Eq x={940} y={125} start={c(0, 0.45)} tex={'\\text{no leftover: }6\\times12=72'} size={56} />
      <Eq x={940} y={235} start={c(1, 0.3)} tex={'\\text{leftover 3: }3\\times4=12'} size={56} />
      <Eq x={940} y={345} start={c(2, 0.4)} tex={'\\text{7, 9, 11: }1+1+1=3'} size={56} />
      <W x={940} y={500} start={c(3, 0.2)}>
        <Tex tex="72+12+3" size={80} color={STOP} />
        <span style={{ opacity: ease(f, c(3, 0.75), 8) }}><Tex tex="{}=87" size={80} color={STOP} /></span>
      </W>
      <Answer x={1700} y={725} value="87" start={c(3, 0.98)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={300} y={150} start={c(0, 0.2)} tex={`n=(${gt('2\\text{s and }5\\text{s}')})\\times${pt('\\text{leftover}')}`} size={72} />
      <Eq x={300} y={290} start={c(0, 0.6)} tex={`14=${gt('2')}\\times${pt('7')}`} size={72} />
      <W x={300} y={430} start={c(1, 0.15)}>
        <div style={{ background: STOP, color: '#fff', borderRadius: 999, padding: '8px 40px' }}>
          <Tex tex={'\\text{stops}\\iff\\text{top is a multiple of the leftover}'} size={52} />
        </div>
      </W>
      <Eq x={300} y={545} start={c(1, 0.55)} tex={'\\dfrac{7}{14}\\ \\checkmark'} size={72} color={STOP} />
      <Eq x={760} y={545} start={c(1, 0.7)} tex={'\\dfrac{6}{14}\\ \\times'} size={72} color={RED} />
      <Lbl x={300} y={775} start={c(1, 0.85)} size={38} color={C.muted}>No leftover (leftover 1)? Every top is a multiple of 1.</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Rule,
  'sol1-leftover': LeftoverS,
  'sol1-ones': Ones,
  'sol1-threes': Threes,
  'sol1-rest': Rest,
  'sol1-answer': AnswerS,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Which Ones End?", a neutral white 20×20 grid with one big 3/6 "?" cell. No answer.
export const Thumb: React.FC = () => {
  const P = 30;
  const cx = 5 * P;
  const cy = (20 - 3) * P;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Ones', <span key="e" style={{ color: RED }}>End?</span>]}>
      <svg viewBox="-10 -10 620 620" style={{ width: '100%', height: '100%' }}>
        {range(20).flatMap((i) =>
          range(20).map((j) => (
            <rect key={`${i}-${j}`} x={i * P} y={(19 - j) * P} width={P - 3} height={P - 3} rx={4} fill="#fff" stroke="#c9cedb" strokeWidth={2} />
          )),
        )}
        <rect x={cx - 62} y={cy - 56} width={150} height={150} rx={18} fill="#fff" stroke={RED} strokeWidth={9} />
        <foreignObject x={cx - 62} y={cy - 56} width={150} height={150}>
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex="\dfrac{3}{6}" size={46} />
          </div>
        </foreignObject>
        <circle cx={cx + 88} cy={cy - 56} r={32} fill={RED} />
        <text x={cx + 88} y={cy - 54} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
