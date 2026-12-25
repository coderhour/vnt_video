import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Stage } from '../../lib/grid';
import { staticFile } from 'remotion';
import { BAD, Eq, Lbl, Note, Pillx, QCard } from './parts';

export const SLUG = '2026-12-25-treasure-map-two-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

const PX = C.violet; // x, p, east leg
const PY = C.primary; // y, q, north leg
const GOAL = C.amber; // dashed distance line, goal
const PARCH = '#f6ecd2';
const cx_ = (s: string) => T`{\color{#7b61ff}${s}}`;
const cy_ = (s: string) => T`{\color{#0cc281}${s}}`;
const cg_ = (s: string) => T`{\color{#f59f0a}${s}}`;

const EQ1 = T`x^3-3xy^2=2`;
const EQ2 = T`3x^2y-y^3=11`;

// ---------- the sketch map (not to scale, no grid) ----------
const SP: [number, number] = [250, 700];
const CO: [number, number] = [690, 700];
const TR: [number, number] = [690, 350];

const Draw: React.FC<{ d: string; p: number; color: string; width?: number; dash?: string }> = ({ d, p, color, width = 14, dash }) =>
  p <= 0 ? null : dash ? <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={p} /> : <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;

const SketchMap: React.FC<{ legE?: number; legN?: number; tri?: number; dash?: number; pulse?: number; labels?: boolean; dlabel?: number; sx?: number; w?: number }> = ({ legE = 0, legN = 0, tri = 0, dash = 0, pulse = 0, labels = true, dlabel = 0 }) => (
  <>
    <rect x={110} y={225} width={720} height={590} rx={36} fill={PARCH} stroke="#d9c28f" strokeWidth={8} />
    <polygon points={`${SP} ${CO} ${TR}`.replace(/,/g, ' ')} fill={PY} opacity={0.14 * tri} />
    {/* compass */}
    <g transform="translate(200 345)">
      <circle r={40} fill="none" stroke="#b79d62" strokeWidth={5} />
      <polygon points="0,-34 11,6 -11,6" fill="#b79d62" />
      <text y={-52} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={34} fill="#8a7440">N</text>
    </g>
    {labels && <Lbl p={[560, 268]} size={40} color="#8a7440">not to scale</Lbl>}
    <Draw d={`M ${SP[0]} ${SP[1]} L ${CO[0]} ${CO[1]}`} p={legE} color={PX} />
    <Draw d={`M ${CO[0]} ${CO[1]} L ${TR[0]} ${TR[1]}`} p={legN} color={PY} />
    <Draw d={`M ${SP[0]} ${SP[1]} L ${TR[0]} ${TR[1]}`} p={dash} color={GOAL} width={12} dash="26 18" />
    {legN > 0.9 && <path d={`M ${CO[0] - 34} ${CO[1]} L ${CO[0] - 34} ${CO[1] - 34} L ${CO[0]} ${CO[1] - 34}`} fill="none" stroke={C.ink} strokeWidth={6} transform={`rotate(${Math.sin(pulse * 6) * 6 * (pulse > 0 && pulse < 1 ? 1 : 0)} ${CO[0]} ${CO[1]})`} />}
    {/* start flag */}
    <line x1={SP[0]} y1={SP[1]} x2={SP[0]} y2={SP[1] - 70} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
    <polygon points={`${SP[0]},${SP[1] - 70} ${SP[0] + 52},${SP[1] - 52} ${SP[0]},${SP[1] - 34}`} fill={C.blue} />
    {/* treasure X */}
    <g stroke={BAD} strokeWidth={16} strokeLinecap="round">
      <line x1={TR[0] - 24} y1={TR[1] - 24} x2={TR[0] + 24} y2={TR[1] + 24} />
      <line x1={TR[0] + 24} y1={TR[1] - 24} x2={TR[0] - 24} y2={TR[1] + 24} />
    </g>
    {labels && <Lbl p={[470, 762]} size={48} color={PX} opacity={legE}>x steps</Lbl>}
    {labels && <Lbl p={[665, 560]} size={48} color={PY} opacity={legN} anchor="end">y steps</Lbl>}
    {labels && <Lbl p={[400, 465]} size={48} color={GOAL} opacity={dlabel}>distance</Lbl>}
  </>
);

const Sketch: React.FC<{ legE?: number; legN?: number; tri?: number; dash?: number; pulse?: number; dlabel?: number }> = (p) => (
  <Stage>
    <SketchMap {...p} />
  </Stage>
);

// ---------- the true map (square grid, 125 px per step) ----------
const O: [number, number] = [520, 440];
const U = 125;
const PT = (x: number, y: number): [number, number] => [O[0] + U * x, O[1] - U * y];
const R3 = Math.sqrt(3);
const SA = PT(2, 1);
const SB = PT(-1 - R3 / 2, R3 - 0.5);
const SC = PT(R3 / 2 - 1, -R3 - 0.5);

const Spot: React.FC<{ p: [number, number]; s: number; label?: string; color?: string }> = ({ p, s, label, color = BAD }) =>
  s <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <g stroke={color} strokeWidth={13} strokeLinecap="round">
        <line x1={-18} y1={-18} x2={18} y2={18} />
        <line x1={18} y1={-18} x2={-18} y2={18} />
      </g>
      {label && <text x={36} y={-14} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={52} fill={C.ink} paintOrder="stroke" stroke={C.card} strokeWidth={9}>{label}</text>}
    </g>
  );

const TrueMap: React.FC<{ show?: number; walk?: number; spotA?: number; spotB?: number; spotC?: number; circle?: number; ticks?: number; qmark?: number; labelA?: boolean }> = ({ show = 1, walk = 0, spotA = 0, spotB = 0, spotC = 0, circle = 0, ticks = 0, qmark = 0, labelA = false }) => {
  const L = [-2, -1, 0, 1, 2];
  const r = U * Math.sqrt(5);
  const circ = 2 * Math.PI * r;
  return (
    <Stage>
      <g opacity={show}>
        <rect x={190} y={110} width={660} height={660} rx={32} fill={C.card} style={{ filter: 'drop-shadow(0 8px 24px rgba(30,40,80,0.08))' }} />
        {L.map((n) => (
          <g key={n} stroke={n === 0 ? '#b6bccb' : C.line} strokeWidth={n === 0 ? 4 : 3}>
            <line x1={O[0] + n * U} y1={190} x2={O[0] + n * U} y2={690} />
            <line x1={270} y1={O[1] - n * U} x2={770} y2={O[1] - n * U} />
          </g>
        ))}
        {circle > 0 && <circle cx={O[0]} cy={O[1]} r={r} fill="none" stroke={C.blue} strokeWidth={8} strokeDasharray={circ} strokeDashoffset={circ * (1 - circle)} transform={`rotate(-20 ${O[0]} ${O[1]})`} />}
        {ticks > 0 && [SA, SB, SC].map((p, i) => <line key={i} x1={O[0]} y1={O[1]} x2={O[0] + (p[0] - O[0]) * ticks} y2={O[1] + (p[1] - O[1]) * ticks} stroke={GOAL} strokeWidth={7} strokeDasharray="20 14" />)}
        {walk > 0 && (
          <>
            <Draw d={`M ${O[0]} ${O[1]} L ${PT(2, 0)[0]} ${PT(2, 0)[1]}`} p={Math.min(1, walk * 2)} color={PX} width={13} />
            <Draw d={`M ${PT(2, 0)[0]} ${PT(2, 0)[1]} L ${SA[0]} ${SA[1]}`} p={Math.max(0, walk * 2 - 1)} color={PY} width={13} />
          </>
        )}
        <g transform={`translate(${O[0]} ${O[1]})`}>
          <line y1={0} y2={-46} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <polygon points="0,-46 38,-32 0,-18" fill={C.blue} />
        </g>
        <Spot p={SA} s={spotA} label={labelA ? 'A' : undefined} />
        <Spot p={SB} s={spotB} />
        <Spot p={SC} s={spotC} />
        {qmark > 0 && <text x={700} y={270} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={110} fill={C.muted} opacity={qmark} transform={`translate(0 ${-50 * qmark})`}>?</text>}
      </g>
    </Stage>
  );
};

// ---------- shared pieces ----------
const ChoiceRow: React.FC<{ y: number; x?: number; lit?: (i: number) => number; green?: boolean }> = ({ y, x = 110, lit = () => 0, green = false }) => {
  const f = useCurrentFrame();
  const items = ['2', '5', '13', '25', '125'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {items.map((c, i) => {
        const l = ease(f, lit(i), 8);
        const win = green && i === 1;
        return (
          <div key={i} style={{ background: win ? 'rgba(33,196,93,0.18)' : C.card, borderRadius: 20, padding: '12px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${win ? C.green : `rgba(123,97,255,${l})`}`, transform: `scale(${1 + 0.06 * l})`, opacity: win ? 1 : 0.6 + 0.4 * l }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

const Scroll: React.FC<{ x: number; y: number; label: string; tex: string; start: number }> = ({ x, y, label, tex, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  const o = ease(f, start + 6, 16);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 190, boxSizing: 'border-box', background: PARCH, border: '8px solid #d9c28f', borderRadius: 40, transform: `scale(${s})`, transformOrigin: 'left center', padding: '14px 40px' }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: '#8a7440' }}>{label}</div>
      <div style={{ opacity: o, marginTop: 6 }}><Tex tex={tex} size={68} /></div>
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', padding: '18px 36px', ...s }}>{children}</div>;
};

const Cell: React.FC<{ cx: number; y: number; tex: string; start: number; size?: number; color?: string; hl?: number; end?: number }> = ({ cx, y, tex, start, size = 54, color = C.ink, hl = 0, end }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 125, top: y, width: 250, textAlign: 'center', whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <span style={{ display: 'inline-block', padding: '0 14px', borderRadius: 16, background: `rgba(245,159,10,${0.3 * hl})` }}>
        <Tex tex={tex} size={size} color={color} />
      </span>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sketch legE={ease(f, at(scene, 0, 0.45), 22)} legN={ease(f, at(scene, 0, 0.75), 22)} />
      <Scroll x={920} y={250} label="Clue 1" tex={EQ1.replace('=2', `=${cg_('2')}`)} start={at(scene, 1, 0.2)} />
      <Scroll x={920} y={490} label="Clue 2" tex={EQ2.replace('=11', `=${cg_('11')}`)} start={at(scene, 1, 0.5)} />
      <Eq x={920} y={730} tex={T`x^2+y^2=?`} start={at(scene, 1, 0.1)} size={72} color={GOAL} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={140} w={1700} size={52}>
      <div><Mark on={at(scene, 0, 0.55)}>Real numbers</Mark> <Tex tex="x" size={54} /> and <Tex tex="y" size={54} /> satisfy</div>
      <div style={{ marginTop: 6 }}><Mark on={at(scene, 1, 0.5)}><Tex tex={EQ1} size={62} /></Mark></div>
      <div style={{ marginTop: 6 }}><Mark on={at(scene, 2, 0.5)}><Tex tex={EQ2} size={62} /></Mark></div>
      <div style={{ marginTop: 6 }}>What is <Mark on={at(scene, 3, 0.2)}><Tex tex={T`x^2+y^2`} size={58} /></Mark>?</div>
    </QCard>
    <ChoiceRow y={650} lit={(i) => at(scene, 4, 0.04 + i * 0.18)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sketch legE={1} legN={1} tri={ease(f, at(scene, 0, 0.2), 20)} pulse={ease(f, at(scene, 0, 0.5), 30)} dash={ease(f, at(scene, 1, 0.1), 24)} dlabel={ease(f, at(scene, 1, 0.3), 14)} />
      <Pillx x={920} y={250} start={at(scene, 1, 0.5)} color={GOAL} size={56}>distance² = x² + y² = ?</Pillx>
      <Note x={920} y={470} w={880} start={at(scene, 2, 0.2)} size={52} color={PX}>x negative → west</Note>
      <Note x={920} y={570} w={880} start={at(scene, 2, 0.55)} size={52} color={PY}>y negative → south</Note>
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1160} size={50}>
      <div style={{ marginBottom: 6 }}><Tex tex={EQ1} size={60} /></div>
      <div style={{ marginBottom: 6 }}><Tex tex={EQ2} size={60} /></div>
      <div>What is <Tex tex={T`x^2+y^2`} size={56} />?</div>
    </QCard>
    <ChoiceRow x={90} y={560} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const Chip: React.FC<{ x: number; y: number; t: string; start: number; lit?: number }> = ({ x, y, t, start, lit = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: lit > 0 ? C.primary : C.card, color: lit > 0 ? '#fff' : C.ink, border: `5px solid ${lit > 0 ? C.primary : C.line}`, borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, ...s, transform: `${s.transform ?? ''} scale(${1 + 0.1 * lit})` }}>
      {t}
    </div>
  );
};

const Hunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = ease(f, at(scene, 3, 0.05), 10);
  return (
    <>
      <Eq x={110} y={130} tex={EQ1} start={0} size={56} />
      <Eq x={110} y={215} tex={EQ2} start={0} size={56} />
      <Pillx x={1060} y={140} start={at(scene, 0, 0.5)} color={C.violet} size={44}>guess and check · whole numbers</Pillx>
      <Eq x={110} y={320} tex={T`3x^2y-y^3=y(3x^2-y^2)=11`} start={at(scene, 1, 0.5)} size={56} />
      <Eq x={110} y={410} tex={T`11=1\times 11`} start={at(scene, 2, 0.35)} size={56} />
      {['y = 1', 'y = 11', 'y = −1', 'y = −11'].map((t, i) => (
        <Chip key={t} x={[700, 930, 1230, 1500][i]} y={410} t={t} start={at(scene, 2, 0.55 + i * 0.08)} lit={i === 0 ? lit : 0} />
      ))}
      <Eq x={110} y={500} tex={T`3x^2-1=11`} start={at(scene, 3, 0.45)} size={56} />
      <Eq x={110} y={590} tex={T`3x^2=12\;\to\;x^2=4\;\to\;x=2\text{ or }x=-2`} start={at(scene, 4, 0.4)} size={56} />
      <Eq x={110} y={680} tex={T`2^3-3\cdot 2\cdot 1^2=8-6=2\;{\color{#21c45d}\checkmark}`} start={at(scene, 5, 0.45)} size={56} />
      <Eq x={110} y={770} tex={T`(-2)^3-3(-2)\cdot 1^2=-8+6=-2\;{\color{#ef4343}\ne 2}`} start={at(scene, 6, 0.3)} size={56} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 0, 1);
  const lk = ease(f, at(scene, 2, 0.25), 14);
  return (
    <>
      <TrueMap walk={ease(f, at(scene, 0, 0.1), 40)} spotA={pop(f, at(scene, 0, 0.45), 30)} qmark={ease(f, at(scene, 2, 0.6), 26)} />
      <Eq x={950} y={250} tex={T`x^2+y^2=4+1=5`} start={at(scene, 0, 0.55)} size={64} />
      <Pillx x={1430} y={700} start={chime} color={C.green} size={56}>choice B</Pillx>
      <Answer x={1550} y={550} value="5" start={chime} chime={CHIME} />
      <Confetti x={1550} y={540} start={chime} seed={5} />
      <div style={{ position: 'absolute', left: 950, top: 400, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', opacity: fadeUp(f, at(scene, 2, 0.1)).opacity }}>
        <span style={{ background: `rgba(123,97,255,${0.3 * lk})`, borderRadius: 14, padding: '2px 14px' }}>REAL numbers</span>
      </div>
      <Note x={950} y={720} w={800} start={at(scene, 2, 0.6)} size={50} color={C.muted}>another pair?</Note>
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.2);
  const odd = (n: number) => `${cg_(n === 1 ? 'x^3' : 'y^3')}`;
  return (
    <>
      {/* before line 1: plain clues; line 1: odd powers lit; line 2: squared */}
      <Eq x={110} y={140} tex={EQ1} start={0} end={l1} size={60} />
      <Eq x={110} y={240} tex={EQ2} start={0} end={l1} size={60} />
      <Eq x={110} y={140} tex={T`${odd(1)}-3xy^2=2`} start={l1} end={l2} size={60} />
      <Eq x={110} y={240} tex={T`3x^2y-${odd(2)}=11`} start={l1} end={l2} size={60} />
      <Eq x={110} y={140} tex={T`(x^3-3xy^2)^2=2^2`} start={l2} size={60} />
      <Eq x={110} y={240} tex={T`(3x^2y-y^3)^2=11^2`} start={l2} size={60} />
      {/* line 0: x and y are not needed */}
      <div style={{ position: 'absolute', left: 1180, top: 130, display: 'flex', gap: 40, alignItems: 'center', opacity: fadeTo(f, l1, 0, 10) * (fadeUp(f, at(scene, 0, 0.1)).opacity as number) }}>
        <span style={{ fontSize: 130, fontWeight: 900, color: PX, opacity: 1 - 0.7 * ease(f, at(scene, 0, 0.5), 16) }}>x</span>
        <span style={{ fontSize: 130, fontWeight: 900, color: PY, opacity: 1 - 0.7 * ease(f, at(scene, 0, 0.5), 16) }}>y</span>
      </div>
      <div style={{ opacity: fadeTo(f, l1, 0, 10) }}><Pillx x={1180} y={300} start={at(scene, 0, 0.55)} color={C.muted} size={46}>not needed</Pillx></div>
      <Eq x={110} y={420} tex={T`x^2+y^2=?`} start={at(scene, 1, 0.0)} end={at(scene, 3, 0.1)} size={72} />
      <div style={{ opacity: fadeTo(f, at(scene, 3, 0), 0, 10) }}>
        <Pillx x={560} y={436} start={at(scene, 1, 0.3)} color={GOAL} size={46}>even powers</Pillx>
        <Pillx x={560} y={540} start={at(scene, 1, 0.55)} color={GOAL} size={46}>odd powers</Pillx>
      </div>
      <Pillx x={1000} y={170} start={at(scene, 2, 0.5)} color={C.blue} size={46}>even powers only</Pillx>
      <Eq x={110} y={420} tex={T`${cx_('p')}=x^2,\quad ${cy_('q')}=y^2`} start={at(scene, 3, 0.2)} size={64} />
      <Eq x={110} y={540} tex={T`${cx_('p')}+${cy_('q')}=?`} start={at(scene, 3, 0.6)} size={72} />
    </>
  );
};

const ROW = (y: number) => y;
const Expand: SceneComponent = ({ scene }) => (
  <>
    <Eq x={110} y={ROW(130)} tex={T`x^3-3xy^2=x(x^2-3y^2)=x(${cx_('p')}-3${cy_('q')})=2`} start={at(scene, 0, 0.5)} size={54} />
    <Eq x={110} y={ROW(220)} tex={T`x^2(p-3q)^2=2^2\;\to\;p(p-3q)^2=4`} start={at(scene, 1, 0.5)} size={54} />
    <Eq x={110} y={ROW(310)} tex={T`p(p^2-6pq+9q^2)=4`} start={at(scene, 2, 0.15)} size={54} />
    <Eq x={110} y={ROW(400)} tex={T`p^3-6p^2q+9pq^2=4`} start={at(scene, 2, 0.6)} size={54} />
    <Eq x={110} y={ROW(510)} tex={T`3x^2y-y^3=y(3x^2-y^2)=y(3p-q)=11`} start={at(scene, 3, 0.5)} size={54} />
    <Eq x={110} y={ROW(600)} tex={T`y^2(3p-q)^2=11^2\;\to\;q(3p-q)^2=121`} start={at(scene, 4, 0.5)} size={54} />
    <Eq x={110} y={ROW(690)} tex={T`q(9p^2-6pq+q^2)=121`} start={at(scene, 5, 0.15)} size={54} />
    <Eq x={110} y={ROW(780)} tex={T`9p^2q-6pq^2+q^3=121`} start={at(scene, 5, 0.6)} size={54} />
  </>
);

const CC = [640, 900, 1160, 1420, 1690];
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 4, 1);
  const mid = ease(f, at(scene, 0, 0.3), 14);
  const snap = at(scene, 2, 0.65);
  const hd = ['p^3', 'p^2q', 'pq^2', 'q^3', '='];
  const r1 = ['p^3', '-6p^2q', '9pq^2', '', '4'];
  const r2 = ['', '9p^2q', '-6pq^2', 'q^3', '121'];
  const big = ease(f, at(scene, 1, 0.3), 14);
  return (
    <>
      {hd.map((h, i) => <Cell key={i} cx={CC[i]} y={130} tex={h} start={0} size={52} color={C.muted} />)}
      <Note x={60} y={250} w={330} start={0} size={44} color={PX}>clue 1 squared</Note>
      <Note x={60} y={370} w={330} start={0} size={44} color={PY}>clue 2 squared</Note>
      {r1.map((t, i) => t && <Cell key={i} cx={CC[i]} y={250} tex={t} start={at(scene, 0, 0.05)} hl={i === 2 ? mid : 0} color={PX} />)}
      {r2.map((t, i) => t && <Cell key={i} cx={CC[i]} y={370} tex={t} start={at(scene, 0, 0.05)} hl={i === 1 ? mid : 0} color={PY} />)}
      <div style={{ position: 'absolute', left: 60, top: 476, width: 1740, height: 6, background: C.line }} />
      <Note x={60} y={500} w={330} start={at(scene, 0, 0.55)} size={44}>sum</Note>
      <Cell cx={CC[1]} y={500} tex="3p^2q" start={at(scene, 0, 0.6)} hl={mid} size={54 + 12 * big} />
      <Cell cx={CC[2]} y={500} tex="3pq^2" start={at(scene, 0, 0.7)} hl={mid} size={54 + 12 * big} />
      <Cell cx={CC[0]} y={500} tex="p^3" start={at(scene, 1, 0.2)} hl={big} size={54 + 12 * big} />
      <Cell cx={CC[3]} y={500} tex="q^3" start={at(scene, 1, 0.3)} hl={big} size={54 + 12 * big} />
      <Cell cx={CC[4]} y={500} tex={T`?`} start={at(scene, 0, 0.75)} end={at(scene, 3, 0.4)} size={54} />
      <Cell cx={CC[4]} y={500} tex="125" start={at(scene, 3, 0.4)} size={58} color={GOAL} />
      <Eq x={110} y={620} tex={T`1,\;3,\;3,\;1`} start={at(scene, 1, 0.5)} end={at(scene, 2, 0.2)} size={72} color={GOAL} />
      <Eq x={110} y={620} tex={T`(p+q)(p+q)(p+q)`} start={at(scene, 2, 0.3)} end={snap} size={62} />
      <Eq x={110} y={620} tex={T`(p+q)^3=?`} start={snap} end={at(scene, 3, 0.4)} size={72} />
      <Eq x={110} y={620} tex={T`(p+q)^3=4+121=125`} start={at(scene, 3, 0.4)} size={66} />
      <Eq x={110} y={730} tex={T`5^3=125\;\to\;p+q=5\;\to\;x^2+y^2=5`} start={at(scene, 4, 0.35)} size={62} />
      <Answer x={1690} y={730} value="5" start={chime} chime={CHIME} />
    </>
  );
};

const MapAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TrueMap spotA={1} spotB={pop(f, at(scene, 0, 0.45), 30)} spotC={pop(f, at(scene, 0, 0.6), 30)} circle={ease(f, at(scene, 1, 0.1), 40)} ticks={ease(f, at(scene, 1, 0.45), 26)} />
      <Pillx x={950} y={170} start={at(scene, 0, 0.7)} color={C.blue} size={52}>every real pair</Pillx>
      <Eq x={950} y={300} tex={T`x^2+y^2=5\;\text{ for all three}`} start={at(scene, 1, 0.6)} size={58} />
      <Card x={920} y={420} w={900} h={210} start={at(scene, 2, 0.1)}>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.primary }}>Quick tip</div>
        <div style={{ fontSize: 46, fontWeight: 800, marginTop: 6 }}>Want only x² + y²? Square and add.</div>
      </Card>
      <Eq x={950} y={660} tex={EQ1} start={at(scene, 2, 0.4)} size={56} />
      <Eq x={950} y={750} tex={EQ2} start={at(scene, 2, 0.5)} size={56} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const defs: { l: string; tex: string }[] = [
    { l: 'A', tex: T`x=2\text{ and stop:}\;2^2+1^2=5` },
    { l: 'C', tex: T`2+11=13\;\;\;2^2+11^2=125=(x^2+y^2)^3` },
    { l: 'D', tex: T`5^2=25\;\;\;x^2+y^2=5\text{ already}` },
    { l: 'E', tex: T`(x^2+y^2)^3=125\;\;\;\sqrt[3]{125}=5` },
  ];
  const f = useCurrentFrame();
  return (
    <>
      <ChoiceRow y={125} green />
      {defs.map((d, i) => (
        <div key={d.l} style={{ position: 'absolute', left: 110, top: 290 + i * 135, width: 1700, height: 112, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 36px', gap: 30, ...fadeUp(f, at(scene, i, 0.15)) }}>
          <span style={{ fontSize: 60, fontWeight: 900, color: BAD, width: 70 }}>{d.l}</span>
          <Tex tex={d.tex} size={52} />
        </div>
      ))}
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sketch legE={1} legN={1} />
      <Scroll x={920} y={200} label="Clue 1" tex={EQ1.replace('=2', `=${cg_('18')}`)} start={at(scene, 0, 0.35)} />
      <Scroll x={920} y={430} label="Clue 2" tex={EQ2.replace('=11', `=${cg_('26')}`)} start={at(scene, 0, 0.6)} />
      <Pillx x={920} y={680} start={at(scene, 1, 0.1)} color={C.violet} size={50}>x, y real</Pillx>
      <Eq x={1260} y={672} tex={T`x^2+y^2=?`} start={at(scene, 1, 0.4)} size={66} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={140} w={1160} size={50}>
      <div style={{ marginBottom: 6 }}><Tex tex={T`x^3-3xy^2=18`} size={60} /></div>
      <div style={{ marginBottom: 6 }}><Tex tex={T`3x^2y-y^3=26`} size={60} /></div>
      <div>What is <Tex tex={T`x^2+y^2`} size={56} />?</div>
    </QCard>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const chime = at(scene, 2, 1);
  return (
    <>
      <Eq x={110} y={140} tex={T`(x^2+y^2)^3=18^2+26^2`} start={at(scene, 0, 0.5)} size={64} />
      <Eq x={110} y={250} tex={T`18^2=324\qquad 26^2=676`} start={at(scene, 1, 0.5)} size={64} />
      <Eq x={110} y={360} tex={T`324+676=1000=10^3`} start={at(scene, 2, 0.3)} size={64} />
      <Eq x={110} y={470} tex={T`x^2+y^2=10`} start={at(scene, 2, 0.6)} size={64} />
      <Answer x={1600} y={380} value="10" start={chime} chime={CHIME} />
      <Confetti x={1600} y={370} start={chime} seed={9} />
      <Eq x={110} y={590} tex={T`x=3,\;y=1:\;27-9=18\;{\color{#21c45d}\checkmark}`} start={at(scene, 3, 0.15)} size={56} />
      <Eq x={110} y={680} tex={T`27-1=26\;{\color{#21c45d}\checkmark}`} start={at(scene, 3, 0.4)} size={56} />
      <Eq x={110} y={770} tex={T`3^2+1^2=10`} start={at(scene, 3, 0.65)} size={56} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.02), 0, 10);
  return (
    <div style={{ opacity: out }}>
      <TrueMap show={ease(f, at(scene, 1, 0.05), 16)} spotA={1} spotB={1} spotC={1} circle={1} />
      <Card x={920} y={130} w={900} h={400} start={at(scene, 0, 0.1)}>
        <Tex tex={T`(\text{clue 1})^2+(\text{clue 2})^2`} size={54} />
        <div><Tex tex={T`=(x^2+y^2)^3`} size={60} /></div>
        <div style={{ marginTop: 26, ...fadeUp(f, at(scene, 0, 0.7)) }}><Tex tex={T`1,\;3,\;3,\;1`} size={84} color={GOAL} /></div>
      </Card>
      <Eq x={950} y={590} tex={T`\sqrt[3]{125}=5`} start={at(scene, 1, 0.1)} size={80} />
      <Note x={950} y={730} w={860} start={at(scene, 1, 0.6)} size={48} color={C.muted}>no x or y needed</Note>
    </div>
  );
};
const RecapEnd: SceneComponent = ({ scene }) => (
  <>
    <Recap scene={scene} />
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-hunt': Hunt,
  'sol1-answer': Answer1,
  'sol2-why': Why,
  'sol2-expand': Expand,
  'sol2-add': Add,
  'sol2-map': MapAll,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VAns,
  recap: RecapEnd,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sketch map (flag, legs, dashed line, red X) with two clue scrolls. No x/y values, no circle, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Where&apos;s</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>the X?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 680 }}>
      <svg viewBox="100 215 740 610" style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 527 }}>
        <SketchMap legE={1} legN={1} dash={1} labels={false} />
      </svg>
      {[{ l: 'Clue 1', n: '2', x: 0 }, { l: 'Clue 2', n: '11', x: 330 }].map((s) => (
        <div key={s.l} style={{ position: 'absolute', left: s.x, top: 530, width: 310, height: 150, boxSizing: 'border-box', background: PARCH, border: '7px solid #d9c28f', borderRadius: 34, padding: '8px 28px', fontWeight: 900 }}>
          <div style={{ fontSize: 36, color: '#8a7440' }}>{s.l}</div>
          <div style={{ fontSize: 84, color: C.amber, lineHeight: 1 }}>= {s.n}</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);
