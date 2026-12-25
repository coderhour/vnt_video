import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { CHIME, Card, Chip, GRN, INK, Lbl, M, Pills, RED, Show, Strike, Svg, T, Tile, VIO } from './parts';
import { ArithChip, RuleCard } from './scenes1';

// ============================================================ s1-list
type Row = { q: number; ratios: string; big: string; sets: string[]; n: number; y: number; line: number };
const ROWS: Row[] = [
  { q: 2, ratios: '1/2', big: '4, 8, …, 24', sets: ['{1, 2, 4}', '{2, 4, 8}', '{3, 6, 12}', '{4, 8, 16}', '{5, 10, 20}', '{6, 12, 24}'], n: 6, y: 335, line: 1 },
  { q: 3, ratios: '1/3, 2/3', big: '9, 18', sets: ['{1, 3, 9}', '{4, 6, 9}', '{2, 6, 18}', '{8, 12, 18}'], n: 4, y: 460, line: 2 },
  { q: 4, ratios: '1/4, 3/4', big: '16', sets: ['{1, 4, 16}', '{9, 12, 16}'], n: 2, y: 520, line: 3 },
  { q: 5, ratios: '1/5, 2/5, 3/5, 4/5', big: '25', sets: ['{1, 5, 25}', '{4, 10, 25}', '{9, 15, 25}', '{16, 20, 25}'], n: 4, y: 630, line: 5 },
];
const SETX = 850;
export const List: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <RuleCard a={-20} />
      <ArithChip />
      <Lbl x={60} y={285} a={l(0, 0.1)} size={34} color={C.muted}>bottom q</Lbl>
      <Lbl x={225} y={285} a={l(0, 0.1)} size={34} color={C.muted}>q × q</Lbl>
      <Lbl x={330} y={285} a={l(0, 0.1)} size={34} color={C.muted}>ratios</Lbl>
      <Lbl x={640} y={285} a={l(0, 0.1)} size={34} color={C.muted}>biggest</Lbl>
      <Lbl x={SETX} y={285} a={l(0, 0.1)} size={34} color={C.muted}>sets</Lbl>
      <Lbl x={1760} y={285} a={l(0, 0.1)} size={34} color={C.muted}>count</Lbl>
      {ROWS.map((r) => (
        <div key={r.q}>
          <Lbl x={110} y={r.y} a={l(0, 0.2 + 0.1 * r.q)} size={44} weight={900} color={VIO}>{r.q}</Lbl>
          <Lbl x={235} y={r.y} a={l(0, 0.25 + 0.1 * r.q)} size={40} color={INK}>{r.q * r.q}</Lbl>
          <Lbl x={330} y={r.y} a={l(r.line, 0.1)} size={36} color={INK}>{r.ratios}</Lbl>
          <Lbl x={640} y={r.y} a={l(r.line, 0.2)} size={36} color={INK}>{r.big}</Lbl>
          {r.sets.map((s, k) => (
            <Lbl key={k} x={SETX + (k % (r.q === 2 ? 3 : 4)) * 215} y={r.y + Math.floor(k / 3) * (r.q === 2 ? 55 : 0)} a={l(r.line, 0.3 + 0.1 * k)} size={36} color={VIO}>{s}</Lbl>
          ))}
          <Lbl x={1790} y={r.y} a={l(r.line, 0.85)} size={44} weight={900} color={GRN}>{r.n}</Lbl>
        </div>
      ))}
      <Lbl x={110} y={710} a={l(0, 0.55)} size={44} color={RED}><Strike>6</Strike></Lbl>
      <Lbl x={235} y={710} a={l(0, 0.6)} size={40} color={RED}><Strike>36</Strike></Lbl>
      <Lbl x={330} y={710} a={l(0, 0.65)} size={36} color={RED}>36 &gt; 25, too big</Lbl>
      <Lbl x={330} y={565} a={l(4, 0.1)} size={36} color={RED}><Strike>2/4</Strike> = 1/2</Lbl>
      <Show a={l(4, 0.4)}>
        <Svg>
          <path d="M700 575 Q 830 575 835 420" stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
          <polygon points="0,0 -22,-10 -22,10" fill={RED} transform="translate(835 405) rotate(-90)" />
        </Svg>
      </Show>
      <M center x={760} y={760} a={l(6, 0.2)} tex={T`6+4+2+4=16`} size={60} />
      <Chip x={1440} y={175} a={l(6, 0.55)} color={VIO} size={38}>Geometric: 16</Chip>
    </>
  );
};

// ============================================================ s1-overlap
const Circ: React.FC<{ x: number; y: number; r: number; c: string; t: string }> = ({ x, y, r, c, t }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, opacity: 0.85, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900 }}>{t}</div>
);
export const Overlap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const drift = ease(f, l(0, 0.35), 40);
  return (
    <>
      <ArithChip />
      <Chip x={1440} y={175} color={VIO} size={38}>Geometric: 16</Chip>
      <Show a={-20} b={l(1)}>
        <Circ x={720 + 80 * drift} y={430} r={170} c={GRN} t="144" />
        <Circ x={1200 - 80 * drift} y={430} r={120} c={VIO} t="16" />
        <Lbl center x={960} y={400} a={l(0, 0.6)} b={l(1)} size={90} weight={900} color={INK}>?</Lbl>
      </Show>
      <Show a={l(1, 0.05)}>
        {[1220, 1500, 1780].map((x, i) => <Tile key={i} x={x} y={340} s={120} c={VIO} n={['x÷r', 'x', 'x×r'][i]} fs={i === 1 ? 54 : 40} />)}
        <Lbl center x={1500} y={405} size={36} color={VIO}>geometric</Lbl>
      </Show>
      <M x={1000} y={490} a={l(1, 0.45)} tex={T`\dfrac{x}{r}\times xr=x^2`} size={56} />
      <Lbl x={1000} y={615} a={l(1, 0.7)} size={40} color={VIO}>the r’s cancel</Lbl>
      <Show a={l(2, 0.05)}>
        {[190, 470, 750].map((x, i) => <Tile key={i} x={x} y={340} s={120} c={GRN} n={['x−d', 'x', 'x+d'][i]} fs={i === 1 ? 54 : 38} />)}
        <Lbl center x={470} y={405} size={36} color={GRN}>arithmetic</Lbl>
      </Show>
      <M x={80} y={480} a={l(2, 0.45)} tex={T`(x-d)(x+d)=x^2-d^2`} size={52} />
      <M x={80} y={570} a={l(2, 0.75)} tex={T`x=6,\ d=2:\ 4\times8=32=36-4`} size={46} />
      <M center x={960} y={690} a={l(3, 0.1)} tex={T`x^2-d^2<x^2`} size={60} />
      <Show a={l(3, 0.3)}>
        <Circ x={700} y={800} r={38} c={GRN} t="" />
        <Circ x={1220} y={800} r={30} c={VIO} t="" />
        <Lbl center x={960} y={775} size={44} color={INK}>overlap = 0</Lbl>
      </Show>
    </>
  );
};

// ============================================================ s1-answer
export const AnswerScene: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const end0 = at(scene, 0, 1) - 8;
  const f = useCurrentFrame();
  const g = ease(f, end0, 10);
  const bar = (v: number) => 8 * v;
  return (
    <>
      <Show a={0} b={l(1, 0.45)}>
        <M x={520} y={160} a={0} tex={T`144+16`} size={110} />
      </Show>
      <Show a={l(0, 0.55)} b={l(1, 0.45)}><M x={520} y={160} tex={T`\phantom{144+16}=160`} size={110} /></Show>
      <Show a={0} b={l(1, 0.45)}>
        {['144', '154', '160', '166', '288'].map((v, i) => {
          const on = i === 2 && g > 0;
          return (
            <div key={i} style={{ position: 'absolute', left: 70 + i * 360, top: 400, width: 340, height: 82, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', background: on ? C.green : '#fff', color: on ? '#fff' : INK, borderRadius: 22, fontWeight: 900, border: `4px solid ${on ? C.green : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
              <span style={{ fontSize: 37, color: on ? '#fff' : C.muted }}>{'ABCDE'[i]}</span><span style={{ fontSize: 46 }}>{v}</span>
            </div>
          );
        })}
        <Answer x={960} y={650} value="C" start={end0} chime={CHIME} />
      </Show>
      <Show a={l(1, 0.5)}>
        <Lbl x={120} y={250} size={46} color={GRN}>arithmetic</Lbl>
        <div style={{ position: 'absolute', left: 120, top: 310, width: bar(144), height: 90, background: GRN, borderRadius: 16, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', paddingLeft: 24 }}>144</div>
        <Lbl x={120} y={440} size={46} color={VIO}>geometric</Lbl>
        <div style={{ position: 'absolute', left: 120, top: 500, width: bar(16), height: 90, background: VIO, borderRadius: 16, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>16</div>
      </Show>
      <M x={620} y={640} a={l(1, 0.7)} tex={T`144=9\times16`} size={72} />
    </>
  );
};

// ============================================================ s2-arith
const BX = (m: number) => 120 + 70 * (m - 2);
const BH = (m: number) => Math.min(m - 1, 25 - m);
export const Arith: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const base = 730;
  const ms = Array.from({ length: 23 }, (_, i) => i + 2);
  const rise = (m: number) => {
    if (m === 2) return ease(f, l(1, 0.2), 14);
    if (m === 3) return ease(f, l(1, 0.55), 14);
    return ease(f, l(2, 0.05 + 0.65 * (m <= 13 ? (m - 4) / 9 : (m - 4) / 20 * 0.5 + 0.35)), 14);
  };
  return (
    <>
      <Show a={l(0, 0.3)}><Svg><line x1={90} y1={base} x2={1790} y2={base} stroke={C.muted} strokeWidth={5} /></Svg>
        {ms.map((m) => <Lbl key={m} center x={BX(m)} y={base + 10} size={32} color={C.muted} weight={700}>{m}</Lbl>)}
        <Lbl x={90} y={base + 55} size={34} color={C.muted}>middle number</Lbl></Show>
      {ms.map((m) => {
        const h = BH(m) * 35 * rise(m);
        const gold = m === 13 && f >= l(3, 0.3);
        return <div key={m} style={{ position: 'absolute', left: BX(m) - 30, top: base - h, width: 60, height: h, background: gold ? '#f59f0a' : GRN, borderRadius: '8px 8px 0 0' }} />;
      })}
      <Show a={l(1, 0.15)} b={l(2)}>
        <Card x={110} y={130} w={1000} size={42} color={GRN}>middle 2: <b>{'{1, 2, 3}'}</b></Card>
      </Show>
      <Show a={l(1, 0.5)} b={l(2)}>
        <Card x={110} y={250} w={1000} size={42} color={GRN}>middle 3: <b>{'{2, 3, 4}'}</b> and <b>{'{1, 3, 5}'}</b></Card>
      </Show>
      <Lbl center x={BX(13)} y={255} a={l(2, 0.8)} b={l(3)} size={44} color={GRN} weight={900}>12</Lbl>
      <Show a={l(3, 0.15)}>
        <Svg>
          <path d={`M${BX(2) - 30} 340 L${BX(2) - 30} 320 L${BX(12) + 30} 320 L${BX(12) + 30} 340`} stroke={GRN} strokeWidth={6} fill="none" strokeLinejoin="round" />
          <path d={`M${BX(14) - 30} 340 L${BX(14) - 30} 320 L${BX(24) + 30} 320 L${BX(24) + 30} 340`} stroke={GRN} strokeWidth={6} fill="none" strokeLinejoin="round" />
        </Svg>
        <Lbl center x={(BX(2) + BX(12)) / 2} y={245} size={60} weight={900} color={GRN}>66</Lbl>
        <Lbl center x={(BX(14) + BX(24)) / 2} y={245} size={60} weight={900} color={GRN}>66</Lbl>
        <Lbl center x={BX(13)} y={255} size={52} weight={900} color={'#d98200'}>12</Lbl>
        <M center x={960} y={115} tex={T`66+12+66=144`} size={60} />
      </Show>
    </>
  );
};

// ============================================================ s2-geo
export const Geo: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const L4 = [
    ['2', '1×4', 1], ['3', '1×9', 1], ['4', '2×8, 1×16', 2], ['5', '1×25', 1], ['6', '4×9, 3×12, 2×18', 3],
    ['8', '4×16', 1], ['10', '5×20, 4×25', 2], ['12', '9×16, 8×18, 6×24', 3], ['15', '9×25', 1], ['20', '16×25', 1],
  ] as const;
  return (
    <>
      <Show a={l(0, 0.05)} b={l(1)}>
        <M center x={960} y={150} tex={T`\text{end}\times\text{end}=\text{middle}^2`} size={66} />
        {[560, 960, 1360].map((x, i) => <Tile key={i} x={x} y={520} s={150} c={VIO} n={[2, 4, 8][i]} solid={i === 1} />)}
      </Show>
      <M center x={960} y={290} a={l(0, 0.55)} b={l(1)} tex={T`2\times8=4^2`} size={72} />
      <Show a={l(1, 0.05)} b={l(3)}>
        <M center x={960} y={140} tex={T`6^2=36=4\times9=3\times12=2\times18`} size={56} />
        {[[4, 9, 360], [3, 12, 960], [2, 18, 1560]].map(([e1, e2, cx]) => (
          <div key={cx}>
            <Tile x={cx - 150} y={420} s={110} c={VIO} n={e1} /><Tile x={cx} y={420} s={110} c={VIO} n={6} solid /><Tile x={cx + 150} y={420} s={110} c={VIO} n={e2} />
          </div>
        ))}
      </Show>
      <Show a={l(2, 0.05)} b={l(3)}>
        <Lbl center x={960} y={590} size={64} weight={900} color={RED}><Strike>1 × 36</Strike>{':  '}36 &gt; 25</Lbl>
      </Show>
      <Show a={l(3, 0.05)} b={l(4)}>
        <M center x={960} y={230} tex={T`7^2=49`} size={80} />
      </Show>
      <Show a={l(3, 0.05)} b={l(4)}>
        <Lbl center x={960} y={380} size={54} weight={900} color={RED}><Strike>1 × 49</Strike>: 49 &gt; 25</Lbl>
        <Lbl center x={960} y={470} size={54} weight={900} color={RED}><Strike>7 × 7</Strike>: need 3 different numbers</Lbl>
      </Show>
      <Show a={l(4, 0.03)}>
        {L4.map(([m, pairs, n], i) => {
          const col = i < 5 ? 0 : 1, r = i % 5;
          return (
            <div key={m}>
              <Lbl x={90 + col * 920} y={140 + r * 105} a={l(4, 0.03 + 0.07 * i)} size={42} weight={900} color={VIO}>{m}:</Lbl>
              <Lbl x={190 + col * 920} y={140 + r * 105} a={l(4, 0.03 + 0.07 * i)} size={40}>{pairs}</Lbl>
              <Lbl x={800 + col * 920} y={140 + r * 105} a={l(4, 0.03 + 0.07 * i)} size={44} weight={900} color={GRN}>{n}</Lbl>
            </div>
          );
        })}
      </Show>
      <M center x={960} y={690} a={l(4, 0.75)} tex={T`1+1+2+1+3+1+2+3+1+1=16`} size={60} />
    </>
  );
};

// ============================================================ s2-when
export const When: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={260} y={250} w={1400} a={l(0, 0.1)} color={GRN} size={60}>From the ends: <span style={{ color: GRN }}>faster</span></Card>
      <Card x={260} y={460} w={1400} a={l(0, 0.5)} color={VIO} size={60}>From the middle: <span style={{ color: VIO }}>a great double-check</span></Card>
    </>
  );
};
void [INK, Chip, Pills];
