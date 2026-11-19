import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  AMB, BLUE, Bar, Big, Candy, Card, Chime, ChoiceRow, DARK, DT, ERR, Fx, GREY, GRN, Kid, MarkIcon, OK, Rw, SLUG, Strike, TICK, Tag, TileRow, VIO, Vis, W, X,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const b = (s: string | number) => tc(BLUE, s);
const g = (s: string | number) => tc(GRN, s);
const am = (s: string | number) => tc(AMB, s);
const vi = (s: string | number) => tc(VIO, s);

/** Figure A: tile centres. */
const TX = (i: number) => 699 + 174 * i;
const TY = 600;

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number; c?: number; br?: boolean }> = ({ a = 1e9, b: bb = 1e9, c = 1e9, br }) => (
  <>
    How many <Mark on={a}>four-digit</Mark> <Mark on={bb}>multiples of 9</Mark>
    {br ? <br /> : ' '}have <Mark on={c}>only odd digits</Mark>?
  </>
);

const QCard: React.FC<{ start?: number; marks?: { a?: number; b?: number; c?: number } }> = ({ start = 2, marks = {} }) => (
  <Card x={120} y={140} w={1680} start={start} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 54, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt {...marks} />
  </Card>
);

const FigA: React.FC<{ qAt?: number; sumAt?: number }> = ({ qAt, sumAt = -99 }) => {
  const digs = ['9', '7', '1', '1'];
  return (
    <>
      {['1', '3', '5', '7', '9'].map((d, i) => (
        <DT key={d} x={960 + (i - 2) * 98} y={470} w={80} h={70} size={54} t={d} start={sumAt} />
      ))}
      {digs.map((d, i) => (
        <DT key={i} x={TX(i)} y={TY} t={d} start={sumAt} />
      ))}
      {qAt !== undefined && <DT x={1407} y={TY} t="?" color={AMB} dashed border={AMB} o={0.6} start={qAt} />}
      <Rw x={960} y={765} c gap={30}>
        <X tex={`${b(9)} + ${b(7)} + ${b(1)} + ${b(1)} = ${g(18)}`} size={54} start={sumAt} />
        <Fx start={sumAt}>
          <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 40, fontWeight: 800 }}>multiple of 9 ✓</span>
        </Fx>
      </Rw>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QCard start={-99} />
      <ChoiceRow cx={960} y={262} size={52} hot={{ i: 1, at: l(0, 0.1), end: l(0, 0.62) }} tagText="tempting" />
      <FigA qAt={l(0, 0.65)} sumAt={-99} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QCard start={-99} marks={{ a: l(1, 0.25), b: l(1, 0.5), c: l(1, 0.72) }} />
      <ChoiceRow cx={960} y={262} size={52} pulse={[l(2, 0.1), l(2, 0.3), l(2, 0.45), l(2, 0.62), l(2, 0.8)]} />
      <FigA />
    </Bg>
  );
};

const QStrip: React.FC = () => (
  <Card x={260} y={140} w={1400} start={-99} style={{ padding: '14px 36px', textAlign: 'center', fontSize: 46, fontWeight: 600 }}>
    <Prompt />
  </Card>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QStrip />
      {['1', '3', '5', '7', '9'].map((d, i) => (
        <DT key={d} x={960 + (i - 2) * 170} y={350} w={130} h={140} size={90} t={d} start={l(0, 0.3 + 0.07 * i)} />
      ))}
      <TileRow x={657} y={520} d={['0', '2', '4', '6', '8']} w={110} h={110} size={72} gap={14} color={GREY} start={l(0, 0.78)} strike={l(0, 0.92)} />
      <Card x={160} y={620} w={1600} start={l(1, 0.1)} color={GRN} style={{ textAlign: 'center', fontSize: 44, fontWeight: 800, padding: '14px 24px' }}>
        digits add up to a multiple of 9 → the number is a multiple of 9
      </Card>
      <Tag x={960} y={740} c start={l(1, 0.62)} size={50}>Which sums can we make?</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px', fontSize: 50, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt br />
    </Card>
    <ChoiceRow cx={660} y={400} size={46} starts={4} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- number lines ----------
const NumLine: React.FC<{ lo: number; hi: number; tickVals: number[]; y: number; start: number }> = ({ lo, hi, tickVals, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const xv = (v: number) => 260 + ((v - lo) / (hi - lo)) * 1400;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <line x1={230} x2={1690} y1={y} y2={y} stroke="#c9cfdb" strokeWidth={6} strokeLinecap="round" />
      {tickVals.map((v) => (
        <line key={v} x1={xv(v)} x2={xv(v)} y1={y - 14} y2={y + 14} stroke="#aeb6c4" strokeWidth={5} />
      ))}
    </svg>
  );
};

const Marker: React.FC<{ x: number; y: number; v: string; at: number; kind: 'ok' | 'amb' | 'bad'; struck?: number; label?: string }> = ({ x, y, v, at: a, kind, struck, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  const s = struck === undefined ? 0 : ease(f, struck, 12);
  const bg = kind === 'ok' ? GRN : kind === 'amb' ? AMB : '#fff';
  const col = kind === 'bad' ? GREY : '#fff';
  return (
    <>
      <div style={{ position: 'absolute', left: x - 3, top: y + 40, width: 6, height: y > 0 ? 38 : 0, background: '#c9cfdb', opacity: p }} />
      <div style={{ position: 'absolute', left: x - 44, top: y - 44 - (1 - p) * 70, width: 88, height: 88, borderRadius: '50%', background: bg, border: kind === 'bad' ? `5px solid ${GREY}` : undefined, boxSizing: 'border-box', color: col, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
        {v}
        {s > 0 && <div style={{ position: 'absolute', left: -8, top: 41, height: 6, width: 104 * s, background: ERR, borderRadius: 3, transform: 'rotate(-18deg)', transformOrigin: 'left center' }} />}
      </div>
      {label && struck !== undefined && (
        <div style={{ position: 'absolute', left: x - 90, top: y + 142, width: 180, textAlign: 'center', fontSize: 42, fontWeight: 800, color: ERR, opacity: s }}>{label}</div>
      )}
    </>
  );
};

// ---------- sums ----------
const SX = (v: number) => 260 + ((v - 4) / 32) * 1400;
const SY = 520;
const Sums: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const evens = Array.from({ length: 17 }, (_, i) => 4 + 2 * i);
  return (
    <Bg>
      <Vis b={l(4, 0)}>
        <Rw x={120} y={200}><W size={52} start={l(1, 0.15)}><span style={{ color: BLUE }}>odd</span> + <span style={{ color: BLUE }}>odd</span> = even</W></Rw>
        <Rw x={120} y={285}><W size={52} start={l(1, 0.6)}><span style={{ color: BLUE }}>odd</span> + <span style={{ color: BLUE }}>odd</span> + <span style={{ color: BLUE }}>odd</span> + <span style={{ color: BLUE }}>odd</span> = even</W></Rw>
      </Vis>
      <NumLine lo={4} hi={36} tickVals={evens} y={SY} start={l(0, 0.55)} />
      <Rw x={330} y={735} c><X tex={`${b(1)} + ${b(1)} + ${b(1)} + ${b(1)} = 4`} size={52} start={l(2, 0.3)} /></Rw>
      <Rw x={1560} y={735} c><X tex={`${b(9)} + ${b(9)} + ${b(9)} + ${b(9)} = ${am(36)}`} size={52} start={l(2, 0.72)} /></Rw>
      <Marker x={SX(9)} y={440} v="9" at={l(3, 0.18)} kind="bad" struck={l(3, 0.62)} label="odd" />
      <Marker x={SX(18)} y={440} v="18" at={l(3, 0.32)} kind="ok" />
      <Marker x={SX(27)} y={440} v="27" at={l(3, 0.46)} kind="bad" struck={l(3, 0.76)} label="odd" />
      <Marker x={SX(36)} y={440} v="36" at={l(3, 0.58)} kind="amb" />
      <Vis a={l(4, 0.02)}>
        {[0, 1, 2, 3].map((i) => (
          <DT key={i} x={960 + (i - 1.5) * 120} y={245} w={100} h={110} size={70} color={AMB} border={AMB} t="9" start={l(4, 0.2 + 0.08 * i)} />
        ))}
        <Rw x={960} y={335} c><W size={48} color={AMB} start={l(4, 0.55)}>just 1 number: 9999</W></Rw>
      </Vis>
      <Big x={1630} y={210} s="9999" start={l(4, 0.85)} size={60} />
    </Bg>
  );
};

// ---------- list ----------
const ROWS = [
  ['9', '7', '1', '1'],
  ['9', '5', '3', '1'],
  ['9', '3', '3', '3'],
  ['7', '7', '3', '1'],
  ['7', '5', '5', '1'],
  ['7', '5', '3', '3'],
  ['5', '5', '5', '3'],
];
const RY = (i: number) => 250 + 78 * i;
const RX = 140;

const Brace: React.FC<{ x: number; y1: number; y2: number; start: number }> = ({ x, y1, y2, start }) => {
  const f = useCurrentFrame();
  const ym = (y1 + y2) / 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) }}>
      <path d={`M ${x} ${y1} Q ${x + 30} ${y1} ${x + 30} ${y1 + 30} L ${x + 30} ${ym - 30} Q ${x + 30} ${ym} ${x + 60} ${ym} Q ${x + 30} ${ym} ${x + 30} ${ym + 30} L ${x + 30} ${y2 - 30} Q ${x + 30} ${y2} ${x} ${y2}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const List: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const rowAt = [l(1, 0.5), l(1, 0.68), l(1, 0.85), l(3, 0.35), l(3, 0.6), l(3, 0.85), l(4, 0.12)];
  const eqs = ['7 + 1 + 1 = 9', '5 + 3 + 1 = 9', '3 + 3 + 3 = 9'];
  return (
    <Bg>
      <Rw x={RX} y={185}><W size={46} start={l(0, 0.35)}>sum = <span style={{ color: GRN }}>18</span>, biggest digit first</W></Rw>
      {ROWS.map((r, i) => (
        <TileRow key={i} x={RX} y={RY(i)} d={r} start={rowAt[i]} />
      ))}
      {eqs.map((e, i) => (
        <Rw key={e} x={470} y={RY(i)}><X tex={e} size={42} color={GREY} start={rowAt[i] + 8} /></Rw>
      ))}
      <Big x={1630} y={210} s="9999" size={60} />
      {/* group header (scratch area, right) */}
      <Vis a={l(1, 0.1)} b={l(3, 0)}>
        <Rw x={1000} y={340}><W size={58} start={l(1, 0.12)}><span style={{ color: BLUE }}>9</span> + ? + ? + ?</W></Rw>
        <Rw x={1000} y={415}><W size={44} start={l(1, 0.25)}>the other 3 add to 9</W></Rw>
      </Vis>
      {/* two nines: impossible */}
      <Vis a={l(2, 0.05)} b={l(3, 0)}>
        <TileRow x={1000} y={520} d={['9', '9', '_', '_']} start={l(2, 0.12)} strike={l(2, 0.78)} />
        <Rw x={1330} y={520}><X tex={`${b(9)} + ${b(9)} = ${g(18)}`} size={46} start={l(2, 0.3)} /></Rw>
        <Rw x={1000} y={610}><W size={44} color={ERR} start={l(2, 0.55)}>0 left for 2 odd digits</W></Rw>
      </Vis>
      {/* five fives, four threes */}
      <Vis a={l(4, 0.3)} b={l(5, 0)}>
        <Rw x={1000} y={650}><X tex={`${b(3)} + ${b(3)} + ${b(3)} + ${b(3)} = 12`} size={50} color={GREY} start={l(4, 0.72)} /></Rw>
        <Rw x={1000} y={730}><W size={44} color={GREY} start={l(4, 0.86)}>can't reach 18</W></Rw>
      </Vis>
      <Brace x={860} y1={212} y2={756} start={l(5, 0.1)} />
      <Rw x={950} y={484}><W size={56} color={GRN} start={l(5, 0.25)}>7 groups</W></Rw>
    </Bg>
  );
};

// ---------- orders ----------
const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const hl = (rows: number[], a: number, e: number) => {
    const o = ease(f, a, 8) * (1 - ease(f, e, 8));
    return rows.map((i) => (
      <div key={i} style={{ position: 'absolute', left: 120, top: RY(i) - 42, width: 650, height: 84, borderRadius: 20, background: C.violetSoft, border: `4px solid ${VIO}`, opacity: o, boxSizing: 'border-box' }} />
    ));
  };
  const num = (i: number, s: string, a: number) => (
    <Rw key={i} x={810} y={RY(i)}><W size={56} weight={900} color={VIO} start={a}>{s}</W></Rw>
  );
  const bubble = (x: number, s: string, a: number) => (
    <Fx start={a} style={{ position: 'absolute', left: x - 30, top: 240, width: 60, height: 60, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 40, fontWeight: 900, textAlign: 'center', lineHeight: '60px' }}>{s}</Fx>
  );
  const PX = (i: number) => 1120 + 120 * i;
  const doneAt = l(4, 0.97);
  return (
    <Bg>
      {hl([1], l(0, 0.05), l(1, 0))}
      {hl([0, 3, 4, 5], l(1, 0.05), l(2, 0))}
      {hl([2, 6], l(2, 0.05), l(3, 0))}
      {ROWS.map((r, i) => (
        <TileRow key={i} x={RX} y={RY(i)} d={r} />
      ))}
      {num(1, '24', l(0, 0.85))}
      {[0, 3, 4, 5].map((i) => num(i, '12', l(1, 0.85)))}
      {num(2, '4', l(2, 0.5))}
      {num(6, '4', l(2, 0.88))}
      <Big x={1630} y={210} s="9999" size={60} o={1 - ease(f, l(4, 0.05), 8)} />
      <Vis b={l(1, 0)}>
        {[0, 1, 2, 3].map((i) => (
          <DT key={i} x={PX(i)} y={340} w={100} h={110} size={64} t={['4', '3', '2', '1'][i]} color={VIO} dashed border={VIO} start={l(0, 0.2 + 0.16 * i)} />
        ))}
        <Rw x={1400} y={500} c><X tex={`4 \\times 3 \\times 2 \\times 1 = ${vi(24)}`} size={60} start={l(0, 0.78)} /></Rw>
      </Vis>
      <Vis a={l(1, 0.02)} b={l(2, 0)}>
        {['9', '7', '1', '1'].map((d, i) => (
          <DT key={i} x={PX(i)} y={340} w={100} h={110} size={64} t={d} start={l(1, 0.08)} />
        ))}
        {bubble(PX(0), '4', l(1, 0.4))}
        {bubble(PX(1), '3', l(1, 0.58))}
        <Rw x={1400} y={500} c><X tex={`4 \\times 3 = ${vi(12)}`} size={60} start={l(1, 0.78)} /></Rw>
      </Vis>
      <Vis a={l(2, 0.02)} b={l(3, 0)}>
        {['9', '3', '3', '3'].map((d, i) => (
          <DT key={i} x={PX(i)} y={340} w={100} h={110} size={64} t={d} start={l(2, 0.08)} />
        ))}
        {bubble(PX(0), '4', l(2, 0.4))}
        <Rw x={1400} y={500} c><W size={60} weight={900} color={VIO} start={l(2, 0.5)}>4 orders</W></Rw>
      </Vis>
      <Vis a={l(3, 0.02)} b={l(4, 0)}>
        <Rw x={1400} y={360} c><X tex={`4 \\times ${vi(12)} = 48`} size={64} start={l(3, 0.1)} /></Rw>
        <Rw x={1400} y={490} c><X tex={`48 + ${vi(24)} + ${vi(4)} + ${vi(4)} = ${g(80)}`} size={64} start={l(3, 0.5)} /></Rw>
      </Vis>
      {f >= l(4, 0.5) && <Confetti x={1400} y={600} start={l(4, 0.6)} seed={11} />}
      <Vis a={l(4, 0.02)}>
        <Rw x={1400} y={580} c gap={32}>
          <X tex={`${g(80)} +`} size={72} start={l(4, 0.1)} />
          <Fx start={l(4, 0.12)} style={{ marginLeft: 20 }}><Big inline s="9999" size={52} start={undefined} /></Fx>
          <X tex={`= ${tc(OK, 81)}`} size={72} start={l(4, 0.55)} />
        </Rw>
        <ChoiceRow cx={1370} y={730} size={40} lit={2} litAt={doneAt} />
      </Vis>
      <Chime at={doneAt} />
    </Bg>
  );
};

// ---------- shift ----------
const SXT = (i: number) => 675 + 190 * i;
const EV = ['8', '6', '0', '0'];
const HALF = ['4', '3', '0', '0'];
const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const split = ease(f, l(0, 0.5), 10);
  const slide = ease(f, l(2, 0.12), 22);
  const halved = f >= l(3, 0.15);
  const gone = l(4, 0);
  const tbl = ['1', '3', '5', '7', '9'];
  const hiLo = ease(f, l(1, 0.62), 10);
  return (
    <Bg>
      <Vis b={gone}>
        {['9', '7', '1', '1'].map((d, i) => (
          <div key={i}>
            <DT x={SXT(i)} y={250} w={170} h={130} size={80} t={d} start={l(0, 0.05)} end={l(0, 0.5)} />
            {split > 0 && (
              <div style={{ position: 'absolute', left: SXT(i) - 85, top: 185, width: 170, height: 130, borderRadius: 26, background: '#fff', boxShadow: '0 4px 16px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, opacity: split, whiteSpace: 'nowrap' }}>
                <span style={{ display: 'inline-flex', overflow: 'hidden', width: (1 - slide) * 104, opacity: 1 - slide }}>
                  <span style={{ color: BLUE }}>1</span>
                  <span style={{ color: C.ink, margin: '0 10px' }}>+</span>
                </span>
                <span style={{ color: VIO }}>{halved ? HALF[i] : EV[i]}</span>
              </div>
            )}
            {slide > 0 && slide < 1 && (
              <DT x={SXT(i) - 40 + (1130 + 100 * i - (SXT(i) - 40)) * slide} y={250 + (400 - 250) * slide} w={70} h={70} size={48} t="1" color={BLUE} />
            )}
            {slide >= 1 && <DT x={1130 + 100 * i} y={400} w={70} h={70} size={48} t="1" color={BLUE} />}
          </div>
        ))}
        <Vis a={l(1, 0.05)}>
          {tbl.map((d, i) => (
            <Rw key={d} x={300} y={440 + 72 * i}>
              <Fx start={l(1, 0.05 + 0.04 * i)} style={{ fontSize: 56, fontWeight: 900, display: 'inline-flex', alignItems: 'center' }}>
                <span style={{ width: 80, textAlign: 'center', color: BLUE }}>{d}</span>
                <span style={{ width: 60, textAlign: 'center', color: C.ink }}>=</span>
                <span style={{ width: 70, textAlign: 'center', color: BLUE }}>1</span>
                <span style={{ width: 60, textAlign: 'center', color: C.ink }}>+</span>
                <span style={{ width: 80, textAlign: 'center', color: VIO }}>{2 * i}</span>
              </Fx>
            </Rw>
          ))}
          <div style={{ position: 'absolute', left: 560, top: 392, width: 100, height: 72 * 4 + 90, borderRadius: 22, border: `5px solid ${VIO}`, background: C.violetSoft, boxSizing: 'border-box', opacity: hiLo }} />
        </Vis>
        <Vis a={l(2, 0.45)}>
          <Rw x={1380} y={540} c><X tex={`${g(18)} - ${b(4)} = 14`} size={64} start={l(2, 0.5)} /></Rw>
        </Vis>
        <Vis a={l(3, 0.3)}>
          <Rw x={1380} y={640} c><X tex={`14 \\div 2 = 7`} size={64} start={l(3, 0.35)} /></Rw>
          <Rw x={1380} y={750} c><X tex={`${vi('0\\;2\\;4\\;6\\;8')} \\to 0\\;1\\;2\\;3\\;4`} size={50} start={l(3, 0.62)} /></Rw>
        </Vis>
      </Vis>
      <Vis a={gone}>
        {[0, 1, 2, 3].map((i) => (
          <Kid key={i} x={SXT(i)} y={400} r={56} o={ease(f, l(4, 0.2 + 0.05 * i), 10)} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <Candy key={k} x={960 + (k - 3) * 84} y={610} o={ease(f, l(4, 0.4 + 0.04 * k), 8)} />
        ))}
        <Rw x={960} y={700} c><W size={46} start={l(4, 0.55)}>7 candies</W></Rw>
        <Tag x={960} y={760} c start={l(4, 0.8)} size={46}>at most 4 each</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- dividers ----------
const DX = (i: number) => 300 + 140 * i;
const ARR = ['c', 'c', 'd', 'c', 'c', 'c', 'c', 'd', 'c', 'd'];
const cSlots = ARR.map((t, i) => (t === 'c' ? i : -1)).filter((i) => i >= 0);
const dSlots = ARR.map((t, i) => (t === 'd' ? i : -1)).filter((i) => i >= 0);

const Dividers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const mv = ease(f, l(0, 0.68), 26);
  const lerp = (a: number, bb: number) => a + (bb - a) * mv;
  const RYY = 400;
  const mainEnd = l(3, 0);
  const kidX = [(DX(0) + DX(1)) / 2, (DX(3) + DX(6)) / 2, DX(8), DX(9) + 110];
  const doneAt = l(6, 0.97);
  return (
    <Bg>
      <Vis b={mainEnd}>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: DX(i) - 34, top: RYY - 34, width: 68, height: 68, borderRadius: '50%', border: '4px dashed #d6dbe5', boxSizing: 'border-box', opacity: ease(f, l(0, 0.1), 10) }} />
        ))}
        {cSlots.map((s, k) => (
          <Candy key={k} x={lerp(DX(k), DX(s))} y={RYY} o={ease(f, l(0, 0.12 + 0.02 * k), 8)} />
        ))}
        {dSlots.map((s, k) => (
          <Bar key={k} x={lerp(DX(7 + k), DX(s))} y={RYY} o={ease(f, l(0, 0.25 + 0.03 * k), 8)} />
        ))}
        {kidX.map((x, i) => (
          <Kid key={i} x={x} y={510} r={38} o={ease(f, l(0, 0.82 + 0.03 * i), 10)} />
        ))}
        <Rw x={960} y={590} c><W size={46} start={l(0, 0.4)}>7 candies + 3 dividers = 10 spots</W></Rw>
      </Vis>
      <Vis b={l(2, 0)}>
        <Rw x={960} y={738} c><X tex={`\\dfrac{10 \\times 9 \\times 8}{3 \\times 2 \\times 1} = 120`} size={56} start={l(1, 0.4)} /></Rw>
      </Vis>
      <Vis a={l(2, 0.05)} b={mainEnd}>
        <Kid x={470} y={725} r={40} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Candy key={k} x={570 + 56 * k} y={725} r={22} o={ease(f, l(2, 0.3 + 0.04 * k), 8)} />
        ))}
        <Rw x={1280} y={725} c><X tex={`1 + 2 \\times 5 = 11`} size={62} start={l(2, 0.5)} /></Rw>
        <Fx start={l(2, 0.8)} style={{ position: 'absolute', left: 1580, top: 695 }}><MarkIcon ok={false} size={60} start={l(2, 0.8)} /></Fx>
        <Rw x={1280} y={800} c><W size={42} color={ERR} start={l(2, 0.82)}>too big</W></Rw>
      </Vis>
      <Vis a={l(3, 0.05)} b={l(6, 0)}>
        <div style={{ position: 'absolute', left: 230, top: 340, width: 430, height: 120, borderRadius: 26, border: `6px solid ${ERR}`, boxSizing: 'border-box', background: 'rgba(239,67,67,0.06)' }} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Candy key={k} x={300 + 80 * k} y={400} o={ease(f, l(3, 0.15 + 0.03 * k), 8)} />
        ))}
        <Rw x={445} y={500} c><W size={42} color={ERR} start={l(3, 0.2)}>greedy kid</W></Rw>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 880 + 130 * i - 34, top: 366, width: 68, height: 68, borderRadius: '50%', border: '4px dashed #d6dbe5', boxSizing: 'border-box', opacity: ease(f, l(3, 0.5), 10) }} />
        ))}
        {[0, 1].map((k) => (
          <Candy key={k} x={880 + 130 * k} y={400} o={ease(f, l(3, 0.52 + 0.04 * k), 8)} />
        ))}
        {[2, 3, 4].map((k) => (
          <Bar key={k} x={880 + 130 * k} y={400} o={ease(f, l(3, 0.58 + 0.04 * k), 8)} />
        ))}
        <Rw x={1140} y={500} c><W size={44} start={l(3, 0.72)}>2 candies + 3 dividers = 5 spots</W></Rw>
      </Vis>
      <Vis a={l(4, 0.05)} b={l(5, 0)}>
        <Rw x={960} y={700} c><X tex={`\\dfrac{5 \\times 4 \\times 3}{3 \\times 2 \\times 1} = 10`} size={62} start={l(4, 0.4)} /></Rw>
      </Vis>
      <Vis a={l(5, 0.05)} b={l(6, 0)}>
        <Rw x={620} y={700} c><X tex={`4 \\times 10 = 40`} size={64} start={l(5, 0.2)} /></Rw>
        <Rw x={1340} y={700} c gap={20}>
          <X tex={`5 + 5 = 10`} size={64} start={l(5, 0.58)} />
          <Fx start={l(5, 0.82)}><MarkIcon ok={false} size={58} start={l(5, 0.82)} /></Fx>
        </Rw>
        <Rw x={1340} y={780} c><W size={42} color={ERR} start={l(5, 0.84)}>only 7 candies</W></Rw>
      </Vis>
      <Vis a={l(6, 0.05)} b={l(7, 0)}>
        <Rw x={960} y={330} c><X tex={`120 - 40 = 80`} size={76} start={l(6, 0.1)} /></Rw>
        <Rw x={960} y={500} c gap={34}>
          <X tex={`${g(80)} +`} size={76} start={l(6, 0.3)} />
          <Fx start={l(6, 0.34)} style={{ marginLeft: 20 }}><Big inline s="9999" size={56} start={undefined} /></Fx>
          <X tex={`= ${tc(OK, 81)}`} size={76} start={l(6, 0.6)} />
        </Rw>
      </Vis>
      <Chime at={doneAt} />
      <Card x={310} y={330} w={1300} start={l(7, 0.1)} color={VIO} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, padding: '26px 30px' }}>
        Pick it when the list gets long: <span style={{ color: VIO }}>5 or 6 digits</span>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const gone = (n: number) => l(n, 0);
  return (
    <Bg>
      <ChoiceRow cx={960} y={150} size={44} bad={[{ i: 1, at: l(0, 0.05) }, { i: 4, at: l(1, 0.05) }, { i: 0, at: l(3, 0.05) }, { i: 3, at: l(4, 0.05) }]} />
      <Vis a={l(0, 0.05)} b={gone(1)}>
        <Rw x={960} y={420} c gap={40}>
          <W size={110} weight={900} color={ERR} start={l(0, 0.1)}>80</W>
          <W size={80} weight={900} color={GREY} start={l(0, 0.3)}>+</W>
          <Fx start={l(0, 0.45)}><Big inline s="9999" size={84} start={undefined} ring={ERR} /></Fx>
        </Rw>
        <Tag x={960} y={560} c start={l(0, 0.6)} color={ERR} size={48}>forgot sum 36</Tag>
      </Vis>
      <Vis a={l(1, 0.05)} b={gone(2)}>
        {[0, 1, 2].map((i) => (
          <DT key={i} x={760 + 150 * i} y={390} w={120} h={130} size={70} t="5" dashed border={BLUE} start={l(1, 0.2 + 0.08 * i)} />
        ))}
        <DT x={1210} y={390} w={120} h={130} size={70} t="?" color={GREY} dashed border={GREY} start={l(1, 0.5)} />
        <Rw x={960} y={560} c><X tex={`5 \\times 5 \\times 5 = 125`} size={72} start={l(1, 0.35)} /></Rw>
        <Tag x={960} y={650} c start={l(1, 0.7)} size={46}>hoping it fixes the sum</Tag>
      </Vis>
      <Vis a={l(2, 0.05)} b={gone(3)}>
        {['1', '1', '1', '?'].map((d, i) => (
          <DT key={i} x={760 + 150 * i} y={320} w={120} h={130} size={70} t={d} color={d === '?' ? GREY : BLUE} dashed={d === '?'} border={d === '?' ? GREY : undefined} start={l(2, 0.05)} />
        ))}
        <Rw x={540} y={500} c>
          <Strike at={l(2, 0.52)}><X tex={`${b(1)} + ${b(1)} + ${b(1)} + 6 = 9`} size={54} start={l(2, 0.3)} /></Strike>
        </Rw>
        <Rw x={1380} y={500} c>
          <Strike at={l(2, 0.86)}><X tex={`${b(1)} + ${b(1)} + ${b(1)} + 15 = ${g(18)}`} size={54} start={l(2, 0.6)} /></Strike>
        </Rw>
        <Rw x={540} y={590} c><W size={42} color={ERR} start={l(2, 0.55)}>6 is even</W></Rw>
        <Rw x={1380} y={590} c><W size={42} color={ERR} start={l(2, 0.88)}>15 is not a digit</W></Rw>
      </Vis>
      <Vis a={l(3, 0.05)} b={gone(4)}>
        <Card x={300} y={330} w={560} start={l(3, 0.3)} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>groups with a 9</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: GRN, lineHeight: 1.2 }}>40</div>
        </Card>
        <Rw x={960} y={440} c><W size={90} weight={900} color={GREY} start={l(3, 0.5)}>+</W></Rw>
        <Card x={1060} y={330} w={560} start={l(3, 0.6)} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>groups without a 9</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: GRN, lineHeight: 1.2 }}>40</div>
        </Card>
        <Tag x={960} y={600} c start={l(3, 0.8)} color={ERR} size={46}>45 is too few</Tag>
      </Vis>
      <Vis a={l(4, 0.05)}>
        <Rw x={960} y={420} c gap={36}>
          <W size={100} weight={900} color={GRN} start={l(4, 0.2)}>80</W>
          <W size={80} weight={900} color={GREY} start={l(4, 0.4)}>+</W>
          <Fx start={l(4, 0.5)}><Big inline s="9999" size={76} start={undefined} /></Fx>
        </Rw>
        <Tag x={960} y={550} c start={l(4, 0.6)} color={AMB} size={46}>sum 36 adds just 1</Tag>
        <Tag x={960} y={640} c start={l(4, 0.1)} color={ERR} size={46}>90 is too many</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VPrompt: React.FC<{ br?: boolean }> = ({ br }) => (
  <>
    How many <span style={{ color: VIO }}>three-digit</span> multiples of 9{br ? <br /> : ' '}have only odd digits?
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={210} y={190} w={1500} start={4} style={{ textAlign: 'center', fontSize: 62, fontWeight: 700, lineHeight: 1.3, padding: '26px 40px' }}>
        <VPrompt br />
      </Card>
      {[0, 1, 2].map((i) => (
        <DT key={i} x={810 + 150 * i} y={520} w={130} h={160} size={90} t="" dashed border={BLUE} start={l(0, 0.35 + 0.07 * i)} />
      ))}
      <Tag x={960} y={680} c start={l(0, 0.78)} size={50}>Check the sums first!</Tag>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '24px 36px' }}>
      <VPrompt br />
    </Card>
    {[0, 1, 2].map((i) => (
      <DT key={i} x={300 + 150 * i} y={470} w={120} h={140} size={80} t="" dashed border={BLUE} start={6} />
    ))}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VX = (v: number) => 260 + ((v - 3) / 24) * 1400;
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const odds = Array.from({ length: 13 }, (_, i) => 3 + 2 * i);
  const doneAt = l(4, 0.95);
  const gone3 = l(3, 0);
  return (
    <Bg>
      <Vis b={gone3}>
        <Rw x={120} y={200}><W size={52} start={l(0, 0.1)}><span style={{ color: BLUE }}>odd</span> + <span style={{ color: BLUE }}>odd</span> + <span style={{ color: BLUE }}>odd</span> = <span style={{ color: BLUE }}>odd</span></W></Rw>
        <NumLine lo={3} hi={27} tickVals={odds} y={520} start={l(0, 0.3)} />
        <Vis b={l(2, 0)}>
          <Rw x={330} y={735} c><X tex={`${b(1)} + ${b(1)} + ${b(1)} = 3`} size={52} start={l(0, 0.45)} /></Rw>
          <Rw x={1520} y={735} c><X tex={`${b(9)} + ${b(9)} + ${b(9)} = ${am(27)}`} size={52} start={l(0, 0.8)} /></Rw>
        </Vis>
        <Marker x={VX(9)} y={440} v="9" at={l(1, 0.25)} kind="ok" />
        <Marker x={VX(18)} y={440} v="18" at={l(1, 0.4)} kind="bad" struck={l(1, 0.8)} label="even" />
        <Marker x={VX(27)} y={440} v="27" at={l(1, 0.56)} kind="amb" />
        <Vis a={l(2, 0.02)}>
          <Rw x={1560} y={330} c><Fx start={l(2, 0.05)}><Big inline s="999" size={60} start={undefined} /></Fx></Rw>
          <Rw x={480} y={735} c><X tex={`9 - 3 = 6`} size={58} start={l(2, 0.4)} /></Rw>
          <Rw x={1000} y={735} c><X tex={`6 \\div 2 = 3`} size={58} start={l(2, 0.62)} /></Rw>
          <Rw x={1500} y={735} c><W size={44} color={VIO} start={l(2, 0.82)}>3 candies, 3 kids</W></Rw>
        </Vis>
      </Vis>
      <Vis a={gone3}>
        <Tag x={960} y={205} c start={l(3, 0.1)} size={46}>3 candies: nobody goes over 4</Tag>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 660 + 150 * i - 34, top: 306, width: 68, height: 68, borderRadius: '50%', border: '4px dashed #d6dbe5', boxSizing: 'border-box', opacity: ease(f, l(3, 0.4), 10) }} />
        ))}
        {[0, 1, 2].map((k) => (
          <Candy key={k} x={660 + 150 * k} y={340} o={ease(f, l(3, 0.45 + 0.04 * k), 8)} />
        ))}
        {[3, 4].map((k) => (
          <Bar key={k} x={660 + 150 * k} y={340} o={ease(f, l(3, 0.55 + 0.04 * k), 8)} />
        ))}
        <Rw x={960} y={455} c><W size={52} start={l(3, 0.72)}>3 + 2 = 5 spots</W></Rw>
        <Rw x={560} y={650} c><X tex={`\\dfrac{5 \\times 4}{2 \\times 1} = 10`} size={60} start={l(4, 0.1)} /></Rw>
        {f >= l(4, 0.55) && <Confetti x={1400} y={760} start={l(4, 0.6)} seed={5} />}
        <Rw x={1380} y={650} c gap={16}>
          <X tex={`10 +`} size={64} start={l(4, 0.5)} />
          <Fx start={l(4, 0.55)}><Big inline s="999" size={48} start={undefined} /></Fx>
          <X tex={`= ${tc(OK, 11)}`} size={64} start={l(4, 0.78)} />
        </Rw>
      </Vis>
      <Chime at={doneAt} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={140} y={170} w={1640} start={l(0, 0.1)} style={{ textAlign: 'center', padding: '28px 40px' }}>
        <div style={{ fontSize: 56, fontWeight: 800, color: C.ink }}>odd digit = <span style={{ color: BLUE }}>1</span> + 2 × (small number)</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.ink, marginTop: 16 }}>
          the digit sum becomes <span style={{ color: AMB }}>candies to share</span>
        </div>
      </Card>
      <Card x={140} y={470} w={1640} start={l(1, 0.1)} color={GRN} style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, padding: '30px 40px' }}>
        First find which sums can happen.
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sums: Sums,
  list: List,
  orders: Orders,
  shift: Shift,
  dividers: Dividers,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think</span>, <span key="b">it's <span style={{ color: ERR }}>80</span>?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {['1', '3', '5', '7', '9'].map((d, i) => (
        <DT key={d} x={320 + (i - 2) * 100} y={70} w={86} h={86} size={60} t={d} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <DT key={i} x={320 + (i - 1.5) * 145} y={265} w={130} h={160} size={96} t="?" color={BLUE} border={BLUE} dashed />
      ))}
      <div style={{ position: 'absolute', left: 320, top: 470, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 44px', fontSize: 84, fontWeight: 900, lineHeight: '104px', whiteSpace: 'nowrap' }}>÷ 9</div>
    </div>
  </ThumbFrame>
);
