import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BIG, BITS, BW, Bx, DIG, GRN, GREYT, PS, PUR, PW, PairBrackets, Row2, Row4, SwitchRow, X0, bx, dx, sx } from './boxes';
import { BLU, Card, Chime, Fx, LTable, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK, tR, type TRow } from './parts';
import WORDS from './words.json';

export { SLUG };

const OKG = C.green;
const GRY = '#9aa0ad';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase (its first word + skip) in line i; the nth occurrence; a miss throws. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    let found = false;
    for (let k = 0; k + tk.length <= ws.length && !found; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; found = true; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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
const W = (s: Scene) => (i: number, phrase: string, nth = 0, off = 0) => wf(s, i, phrase, nth, off);

// ---------- small building blocks ----------
const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 10) }}>{children}</span>;
};
/** One baseline of parts; each fades in at its own frame (layout is reserved). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; center?: boolean; out?: number }> = ({ x, y, parts, size = 80, center = true, out }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: 'flex', justifyContent: center ? 'center' : undefined, alignItems: 'center', whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([p, a], i) => (
        <span key={i} style={{ opacity: ease(f, a, 10), fontSize: size, fontWeight: 900, color: C.ink }}>
          {typeof p === 'string' ? <Tex tex={`{}${p}{}`} size={size} /> : p}
        </span>
      ))}
    </div>
  );
};
const Card2: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string; title: string; text: string; tc?: string }> = ({ x, y, w, h, start, out, color, title, text, tc = C.ink }) => (
  <Card x={x} y={y} w={w} h={h} start={start} out={out} color={color}>
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: 64, fontWeight: 900, color: tc }}>{title}</div>
      <div style={{ fontSize: 48, fontWeight: 800 }}>{text}</div>
    </div>
  </Card>
);
const Slide: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateX(${(1 - ease(f, start, 16)) * -150}px)` }}>{children}</div>;
};
const BigBadge: React.FC<{ x: number; y: number; text: string; start: number; out?: number; chimeAt?: number; d?: number; size?: number }> = ({ x, y, text, start, out, chimeAt, d = 150, size = 72 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <>
      {chimeAt !== undefined && <Chime at={chimeAt} />}
      {s > 0 && o > 0.01 && (
        <div style={{ position: 'absolute', left: x - 260, top: y - d / 2, width: 520, height: d, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: o }}>
          <div style={{ background: OKG, color: '#fff', borderRadius: 60, padding: '8px 50px', fontSize: size, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>
        </div>
      )}
    </>
  );
};
const Ring: React.FC<{ cx: number; cy: number; d: number; color: string; start: number; out?: number; dashed?: boolean; text?: string; size?: number }> = ({ cx, cy, d, color, start, out, dashed, text, size = 48 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', border: `8px ${dashed ? 'dashed' : 'solid'} ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${p})`, opacity: o }}>{text}</div>
  );
};
const Bar: React.FC<{ x1: number; x2: number; y: number; start: number; out?: number; color?: string }> = ({ x1, x2, y, start, out, color = GRN }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const p = ease(f, start, 18);
  if (p <= 0 || o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x1, top: y, width: (x2 - x1) * p, height: 24, borderRadius: 12, background: color, opacity: o }} />;
};
const OnePair = ({ b }: { b: string }) => <span style={{ color: GRN }}>{b}</span>;

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' });
const QP: React.FC<{ size?: number; m1?: number; u1?: number; m2?: number }> = ({ size = 54, m1 = NEVER, u1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  const u = ease(f, u1, 12);
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      For how many integers <i>n</i> with{' '}
      <span style={hl(ease(f, m1, 18))}>
        1 ≤ <i>n</i>{' '}
        <span style={{ textDecoration: 'underline', textDecorationThickness: 6, textUnderlineOffset: 8, textDecorationColor: u > 0 ? RED : 'transparent' }}>≤ 1024</span>
      </span>{' '}
      is <span style={hl(ease(f, m2, 18))}>the sum of the base-2 digits of <i>n</i> equal to the sum of its base-4 digits</span>?
    </div>
  );
};
const CH = ['16', '31', '32', '33', '64'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number; litAt?: (i: number) => number }> = ({ x, y, start, size = 60, w = 290, gap = 28, litAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, border: `5px solid ${litAt && f >= litAt(i) ? BLU : 'transparent'}`, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.62), marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};
const Eq932: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <Say x={260} y={y} w={400} start={start} size={72} weight={900} color={C.ink} align="center">932 =</Say>
);

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const mx = Array.from({ length: 5 }, (_, i) => 147 + i * 144);
  const lx = Array.from({ length: 10 }, (_, i) => 1073 + i * 70);
  const qAt = 226; // the full question and the choices are up by frame 240
  return (
    <>
      <Fx out={qAt - 8}>
      <Card x={100} y={120} w={800} h={470} start={2} />
      <Say x={140} y={140} w={400} start={4} size={64} weight={900} color={PUR}>Maya</Say>
      <Pl cx={730} y={150} start={4} color={PUR}>base 4</Pl>
      <Row4 y={260} h={140} size={72} w={130} xs={mx} texts={DIG} start={(k) => 6 + k * 3} />
      <Say x={500} y={440} w={800} start={w(0, 'four', 0, 6)} size={76} weight={900} color={PUR} align="center">sum = ?</Say>
      <Card x={1020} y={120} w={800} h={470} start={2} />
      <Say x={1060} y={140} w={400} start={4} size={64} weight={900} color={GRN}>Leo</Say>
      <Pl cx={1650} y={150} start={4} color={GRN}>binary</Pl>
      <Row2 y={280} h={110} size={50} w={64} xs={lx} vals={BITS} start={(j) => 6 + j * 2} />
      <Say x={1420} y={440} w={800} start={w(0, 'binary', 0, 6)} size={76} weight={900} color={GRN} align="center">sum = ?</Say>
      <Pl cx={960} y={625} start={w(1, 'match')} color={BLU} size={64}>Maya = Leo?</Pl>
      <Pl cx={960} y={745} start={w(1, 'how', 0, -14)} color={PUR} size={64}>How often?</Pl>
      </Fx>
      <Card x={100} y={130} w={1720} start={qAt}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={56} />
        </div>
      </Card>
      <Chips x={150} y={520} start={() => qAt} />
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const w = W(scene);
  return (
    <>
      <Card x={100} y={130} w={1720}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={56} m1={w(0, 'one', 0, -4)} u1={w(0, 'including', 0, -6)} m2={w(1, 'sum')} />
        </div>
      </Card>
      <Chips x={150} y={520} start={() => -100} litAt={(i) => w(2, 'abcde'[i], 0, -4)} />
      <Say x={960} y={700} w={1000} start={w(3, 'hi')} size={72} weight={900} color={BLU} align="center">Hi, I'm Vantee.</Say>
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const dc = sq(scene, 0, 'three two two one zero', "it's");
  const bc = sq(scene, 1, 'one one one zero one zero zero one zero zero', "it's");
  const ones = BITS.map((b, j) => (b ? j : -1)).filter((j) => j >= 0);
  const lit = (j: number) => {
    const n = ones.indexOf(j);
    return n < 0 ? NEVER : w(1, "that's", 0, 4 + n * 7);
  };
  const o2 = scene.lines[2].from;
  return (
    <>
      <Eq932 y={140} start={w(0, 'nine')} />
      <Row4 y={130} texts={DIG} start={(k) => Math.max(dc[k], k ? dc[k - 1] + 8 : 0)} />
      <Pl cx={1700} y={160} start={dc[0]} color={PUR}>base 4</Pl>
      <Parts x={X0} y={258} center={false} size={64} parts={[['3+2+2+1+0', w(0, 'digit')], ['=8', w(0, 'eight', 0, -6)]]} />
      <Eq932 y={387} start={bc[0] - 4} />
      <Row2 y={370} vals={BITS} start={(j) => bc[j]} litAt={lit} />
      <Pl cx={1700} y={380} start={bc[0]} color={GRN}>binary</Pl>
      <Pl cx={1700} y={455} start={w(1, 'five')} out={o2} color={GRN}>5 ones</Pl>
      <Parts x={X0} y={490} center={false} size={64} parts={[['1+1+1+1+1', w(2, 'sum')], ['=5', w(2, 'five', 0, -4)]]} />
      <Pl cx={1500} y={500} start={w(2, 'binary')} color={GRN}>sum = number of 1s</Pl>
      <Row x={960} y={585} center tex={'8\\neq5'} size={100} start={w(2, 'eight', 0, -4)} />
      <Cross cx={410} cy={185} start={w(2, 'does')} />
      <Pl cx={960} y={742} start={w(2, 'count', 0, -10)} color={BLU}>count n where the two sums are equal</Pl>
    </>
  );
};
const Cross: React.FC<{ cx: number; cy: number; start: number }> = ({ cx, cy, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: cx - 36, top: cy - 36, width: 72, height: 72, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${p})` }}>✗</div>;
};

// ============================== try ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={135} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={48} />
      </div>
    </Card>
    <Chips x={80} y={560} start={() => -100} size={48} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-pairs ==============================
const KEYS: [string, string][] = [['11', '3'], ['10', '2'], ['01', '1'], ['00', '0']];
const Pairs: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const pc = [w(2, 'one'), w(2, 'one', 2), w(2, 'zero', 1), w(2, 'and')];
  const rc = [w(2, 'three'), w(2, 'two'), w(2, 'one', 4), w(2, 'zero', 4)];
  const dg = sq(scene, 3, 'three two two one zero');
  return (
    <>
      <Parts x={960} y={290} size={150} parts={[['4', w(0, 'four', 0, 0)], ['=2', w(0, 'two')], ['\\times2', w(0, 'two', 1, -10)]]} out={scene.lines[1].from} />
      <Eq932 y={277} start={w(1, 'binary')} />
      <Row2 y={270} vals={BITS} start={(j) => w(1, 'binary', 0, 4 + j * 3)} />
      <PairBrackets y={382} n={10} x0={X0} start={(p) => w(1, 'pair', 0, (4 - p) * 10)} />
      {KEYS.map(([b, d], i) => (
        <Card key={b} x={190 + i * 390} y={470} w={340} h={130} start={pc[i]}>
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ color: GRN }}>{b}</span>
            <span style={{ opacity: ease(f, rc[i], 10), display: 'inline-flex' }}>
              <span style={{ margin: '0 22px', color: SLATE }}>→</span>
              <span style={{ color: PUR }}>{d}</span>
            </span>
          </div>
        </Card>
      ))}
      <Row4 y={130} texts={DIG} start={(k) => Math.max(dg[k], k ? dg[k - 1] + 8 : 0)} />
      <Pl cx={960} y={650} start={w(3, 'those')} color={OKG} size={52}>✓ same base-4 digits!</Pl>
    </>
  );
};

// ============================== sol1-gap ==============================
const Gap: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const g0 = <span style={{ color: GRY }}>0</span>;
  const g1 = <span style={{ color: BIG }}>1</span>;
  const d = (s: string, big = false) => <span style={{ color: big ? BIG : GREYT }}>{s}</span>;
  const p = (s: string) => <OnePair b={s} />;
  const dimAt = w(5, 'only');
  const rows: TRow[] = [
    { cells: [d('0'), p('00'), '0', g0], start: w(1, 'digit'), midAt: w(1, 'ones'), cellAt: w(1, 'both') },
    { cells: [d('1'), p('01'), '1', g0], start: w(1, 'digit', 1), midAt: w(1, 'one', 1), cellAt: w(1, 'both') },
    { cells: [d('2', true), p('10'), '1', g1], start: w(2, 'digit'), midAt: w(2, 'single'), cellAt: w(2, 'gap', 0, 10), dimAt },
    { cells: [d('3', true), p('11'), '2', g1], start: w(3, 'digit'), midAt: w(3, 'two'), cellAt: w(3, 'gap', 0, 10), dimAt },
  ];
  const o5 = scene.lines[5].from;
  return (
    <>
      <LTable x={440} y={128} widths={[200, 240, 340, 260]} heads={['digit', 'pair', 'ones in pair', 'gap']} rows={rows} rowH={90} size={54} headStart={w(0, 'compare')} />
      <div style={{ position: 'absolute', left: 1214, top: 122, width: 272, height: 432, boxSizing: 'border-box', borderRadius: 18, border: `7px solid ${BIG}`, opacity: ease(f, w(4, 'no'), 12) * (1 - ease(f, o5, 10)) }} />
      <Pl cx={960} y={610} start={w(0, 'ones')} out={w(4, 'below', 0, -10)} color={SLATE}>gap = digit − ones in pair</Pl>
      <Pl cx={960} y={610} start={w(4, 'below')} out={o5} color={BIG}>gap: 0 or 1, never negative</Pl>
      <Cross cx={1580} cy={405} start={dimAt} />
      <Cross cx={1580} cy={495} start={dimAt} />
      <Pl cx={960} y={640} start={w(5, 'every')} color={BLU} size={56}>
        match = every base-4 digit is <Late at={w(5, 'zero')}>0 or 1</Late>
      </Pl>
    </>
  );
};

// ============================== sol1-count ==============================
const Count: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const o3 = scene.lines[3].from;
  const nl = 240;
  return (
    <>
      <Row x={960} y={112} center tex="1024=2^{10}" size={90} start={w(0, 'thousand')} out={o3} />
      <Pl cx={520} y={240} start={w(0, 'at')} out={o3} color={BLU}>at most 10 binary digits</Pl>
      <Say x={890} y={235} w={120} start={w(0, 'five')} out={o3} size={64} weight={900} color={SLATE} align="center">=</Say>
      <Pl cx={1048} y={240} start={w(0, 'pairs', 0, -10)} out={o3} color={BLU}>5 pairs</Pl>
      <Say x={1206} y={235} w={120} start={w(0, 'so')} out={o3} size={64} weight={900} color={SLATE} align="center">=</Say>
      <Pl cx={1458} y={240} start={w(0, 'five', 1)} out={o3} color={PUR}>5 base-4 digits</Pl>
      <Row4 y={350} texts={['', '', '', '', '']} dashed start={(k) => w(0, 'five', 1, k * 4)} out={o3} />
      <Row4 y={350} texts={['0|1', '0|1', '0|1', '0|1', '0|1']} kinds={['small', 'small', 'small', 'small', 'small']} start={(k) => w(1, 'zero', 0, k * 5)} out={o3} swap={(k) => [w(2, 'zeros'), '0']} redAt={() => w(2, 'number')} />
      <Parts x={960} y={500} size={80} parts={[['2\\times2\\times2\\times2\\times2', w(1, 'two')], ['=2^{5}=', w(1, 'two', 1)], [<span key="p" style={{ color: SLATE, marginLeft: 22 }}>32 patterns</span>, w(1, 'thirty')]]} out={o3} />
      <Pl cx={960} y={650} start={w(2, 'number')} out={o3} color={RED}>the number 0</Pl>
      <Pl cx={960} y={745} start={w(2, 'starts')} out={o3} color={BLU}>n starts at 1</Pl>

      <Parts x={960} y={130} size={100} parts={[['32-1', w(3, 'so', 0, 4)], ['=31', w(3, 'thirty')]]} />
      <Bar x1={nl} x2={1560} y={420} start={w(3, 'numbers')} />
      <Say x={nl} y={460} w={120} start={w(3, 'numbers')} size={48} weight={900} color={SLATE} align="center">1</Say>
      <Pl cx={900} y={320} start={w(3, 'work')} color={OKG} size={56}>31 found</Pl>
      <Say x={1670} y={500} w={240} start={w(3, 'one', 1)} size={48} weight={900} color={SLATE} align="center">1024</Say>
      <Ring cx={1670} cy={432} d={110} color={RED} dashed text="?" size={64} start={w(3, 'done')} />
    </>
  );
};

// ============================== sol1-end ==============================
const X6 = 372;
const Hdr: React.FC<{ x: number; text: string; start: number }> = ({ x, text, start }) => (
  <Say x={x + PW / 2} y={240} w={PW} start={start} size={56} weight={900} color={SLATE} align="center">{text}</Say>
);
const End: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const o1 = scene.lines[1].from;
  const hc = sq(scene, 1, 'one four sixteen sixty two', 'worth');
  const place = ['1', '4', '16', '64', '256'];
  const q = (k: number) => X6 + k * PS;
  const zc = sq(scene, 2, 'five zeros', 'a');
  const bits11 = Array.from({ length: 11 }, (_, j) => sx(10 - j, X6, 6)); // each pair under its base-4 digit
  const onec = w(3, 'one');
  const zr = w(3, 'ten');
  return (
    <>
      <Row x={960} y={100} center tex={'n\\le1024'} size={110} start={w(0, 'thousand')} out={o1} />
      <Ring cx={960} cy={420} d={250} color={GRN} dashed text="1024" size={72} start={w(0, 'itself')} out={o1} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Hdr key={i} x={q(5 - i)} text={place[i]} start={hc[i]} />
      ))}
      <Row4 y={350} xs={[1, 2, 3, 4, 5].map(q)} texts={['', '', '', '', '']} dashed start={(k) => o1 + 4 + k * 4} />
      <Pl cx={190} y={365} start={o1 + 8} color={PUR}>base 4</Pl>
      <Slide start={w(2, 'next')}>
        <Hdr x={q(0)} text="1024" start={w(2, 'one')} />
        <Bx x={q(0)} y={350} w={PW} h={120} text="" border={PUR} dashed start={w(2, 'next')} />
      </Slide>
      <Bx x={q(0)} y={350} w={PW} h={120} text="1" border={PUR} size={64} start={w(2, 'one', 1)} />
      <Row4 y={350} xs={[1, 2, 3, 4, 5].map(q)} texts={['0', '0', '0', '0', '0']} kinds={['small', 'small', 'small', 'small', 'small']} start={(k) => zc[0] + k * 4} />
      <Pl cx={1700} y={365} start={w(2, 'digit')} color={PUR}>sum 1</Pl>
      <Pl cx={190} y={590} start={w(3, 'binary')} color={GRN}>binary</Pl>
      <Row2 y={575} h={100} size={56} w={BW} xs={bits11} vals={[1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]} start={(j) => (j === 0 ? onec : zr + j * 3)} />
      <Pl cx={1700} y={590} start={w(3, 'digit')} color={GRN}>sum 1</Pl>
      <Tick cx={1700} cy={518} start={w(3, 'counts')} />
      <Parts x={600} y={700} size={100} parts={[['31+1', w(4, 'thirty')], ['=32', w(4, 'thirty', 1)]]} />
      <BigBadge x={1500} y={760} text="C · 32" start={w(4, 'c')} chimeAt={lineEnd(scene, 4)} />
    </>
  );
};
const Tick: React.FC<{ cx: number; cy: number; start: number; d?: number; out?: number }> = ({ cx, cy, start, d = 84, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0 || (out !== undefined && f >= out)) return null;
  return <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', background: OKG, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.66, fontWeight: 900, transform: `scale(${p})` }}>✓</div>;
};

// ============================== sol2 ==============================
const ON = [9, 8, 7, 5, 2];
const S10 = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const Sol2: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const o5 = scene.lines[5].from;
  const offAt = (s: number) => w(5, 'must') + (9 - s) * 3;
  const lab = (s: number) => (s < 3 ? w(1, ['zero', 'one', 'two'][s]) : w(1, 'two') + Math.round(((s - 2) / 7) * (w(1, 'nine') - w(1, 'two'))));
  return (
    <>
      <SwitchRow y={160} spots={S10} xb={X0} pairs={5} on={(s) => ON.includes(s) && !(s % 2 === 1 && f >= offAt(s))} start={(s) => w(0, 'switches', 0, -40) + (9 - s) * 4} labelAt={lab} tintAt={(s) => (s % 2 === 0 ? [w(2, 'even'), GRN] : [w(3, 'odd'), PUR])} ringAt={(s) => (s % 2 === 1 ? w(5, 'off', 0, 4) : NEVER)} />
      <PairBrackets y={410} n={10} x0={X0} start={(p) => w(0, 'switches', 0, p * 4)} color="#c9cedb" thick={4} />
      <Pl cx={1290} y={470} start={w(2, 'right')} out={o5} color={GRN}>right half: +1</Pl>
      <Pl cx={650} y={470} start={w(3, 'left')} out={o5} color={PUR}>left half: +2</Pl>
      <Card2 x={140} y={570} w={780} h={210} start={w(4, 'leo')} out={o5} color={GRN} tc={GRN} title="Leo" text="+1 for every ON switch" />
      <Card2 x={1000} y={570} w={780} h={210} start={w(4, 'maya', 0, -20)} out={o5} color={PUR} tc={PUR} title="Maya" text="+1 on even, +2 on odd" />
      <Pl cx={960} y={600} start={w(5, 'every')} color={BLU} size={56}>
        match = odd spots all <Late at={w(5, 'off')}>off</Late>
      </Pl>
    </>
  );
};

// ============================== sol2-count ==============================
const S11 = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
const Sol2Count: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const l1 = w(1, 'number', 0, -10); // keep 32 and 31 up for 2 s
  const l2 = w(2, 'switch', 0, -10);
  const l3 = scene.lines[3].from;
  const l4 = scene.lines[4].from;
  const flipFrom = w(0, 'five');
  const allOff = w(1, 'off');
  const on = (s: number): boolean | null => {
    if (s === 10) return f >= w(2, 'ten', 1);
    if (s % 2 === 1) return false;
    if (f < allOff && f >= flipFrom) return (Math.floor((f - flipFrom) / 12) + s / 2) % 2 === 0;
    return false;
  };
  return (
    <>
      <SwitchRow y={145} spots={S11} xb={X6} pairs={6} on={on} start={(s) => (s === 10 ? w(2, 'switch') : 6)} labelAt={(s) => (s === 10 ? w(2, 'ten') : 8)} slide={(s) => (s === 10 ? w(2, 'switch') : -100)} tintAt={(s) => (s % 2 === 1 ? [4, PUR] : [w(0, 'five'), GRN])} ringAt={(s) => (s % 2 === 1 ? w(0, 'even') : NEVER)} />
      <PairBrackets y={410} n={10} x0={X6 + PS} start={() => 12} color="#c9cedb" thick={4} />
      <PairBrackets y={410} n={2} x0={X6} start={() => w(2, 'switch')} color="#c9cedb" thick={4} />
      <Pl cx={960} y={450} start={w(0, 'five')} out={l1} color={GRN}>5 even spots: any pattern</Pl>
      <Parts x={960} y={540} size={100} parts={[['2^{5}', w(0, 'two')], ['=32', w(0, 'thirty')]]} out={l1} />
      <Pl cx={960} y={450} start={w(1, 'zero')} out={l2} color={RED}>all off = the number 0</Pl>
      <Parts x={960} y={540} size={100} parts={[['32-1', w(1, 'drop')], ['=31', w(1, 'thirty')]]} out={l2} />
      <Pl cx={960} y={450} start={w(2, 'switch')} out={l3} color={BLU}>one more switch: spot 10</Pl>
      <Pl cx={960} y={550} start={w(2, 'ten', 1, 6)} out={l3} color={OKG}>all others off = 1024</Pl>
      <Parts x={960} y={540} size={100} parts={[['31+1', w(3, 'thirty')], ['=32', w(3, 'thirty', 1)]]} out={l4} />
      <Pl cx={960} y={680} start={w(3, 'same')} out={l4} color={OKG}>same answer</Pl>
      <Card x={240} y={470} w={1440} h={270} start={w(4, 'when')} color={BLU}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 60, fontWeight: 900, textAlign: 'center' }}>
          <div>One base is a power of the other (4 = 2²)?</div>
          <div style={{ color: BLU }}>
            Think in <Late at={w(4, 'think', 0, 0)}>switches.</Late>
          </div>
        </div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const TrapChip: React.FC<{ letter: string; num: string; start: number; out?: number; strikeAt: number }> = ({ letter, num, start, out, strikeAt }) => {
  const f = useCurrentFrame();
  const o = (fadeUp(f, start, 10).opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const s = ease(f, strikeAt, 10);
  return (
    <div style={{ position: 'absolute', left: 700, top: 120, width: 520, height: 130, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `6px solid ${s > 0 ? RED : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, opacity: o }}>
      <span style={{ color: C.muted, fontSize: 56, marginRight: 22 }}>{letter}</span>
      <span style={{ position: 'relative', color: C.ink }}>
        {num}
        <span style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc(${s} * (100% + 16px))`, background: RED, borderRadius: 4, transform: 'rotate(-8deg)' }} />
      </span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const t = (i: number) => scene.lines[i].from;
  const four = [592, 792, 992, 1192];
  const six = Array.from({ length: 6 }, (_, k) => X6 + k * PS);
  const small = (n: number) => Array.from({ length: n }, () => 'small' as const);
  return (
    <>
      {/* B: 1024 left out */}
      <TrapChip letter="B" num="31" start={w(0, 'b', 0, -4)} out={t(1)} strikeAt={w(0, 'thirty')} />
      <Bar x1={300} x2={1420} y={400} start={w(0, 'thirty')} out={t(1)} />
      <Pl cx={860} y={300} start={w(0, 'thirty')} out={t(1)} color={OKG} size={52}>31 numbers</Pl>
      <Ring cx={1560} cy={412} d={150} color={RED} dashed text="1024" start={w(0, 'one', 0)} out={t(1)} />
      <Pl cx={960} y={560} start={w(0, 'leaves')} out={t(1)} color={RED} size={56}>1024 left out</Pl>
      <Pl cx={960} y={675} start={w(0, 'question')} out={t(1)} color={BLU} size={52}>but the question includes it</Pl>
      {/* D: zero kept */}
      <TrapChip letter="D" num="33" start={w(1, 'd', 0, -4)} out={t(2)} strikeAt={w(1, 'thirty')} />
      <Parts x={960} y={340} size={100} parts={[['31+1', w(1, 'adds')], [tR('{}+1'), w(1, 'keeps')], ['=33', w(1, 'zero')]]} out={t(2)} />
      <Pl cx={960} y={500} start={w(1, 'zero')} out={t(2)} color={RED} size={56}>0 kept</Pl>
      <Pl cx={960} y={600} start={w(1, 'starts')} out={t(2)} color={BLU} size={52}>n starts at 1</Pl>
      {/* A: only four digits */}
      <TrapChip letter="A" num="16" start={w(2, 'a', 0, -4)} out={t(3)} strikeAt={w(2, 'sixteen')} />
      <Row4 y={300} xs={four} texts={['0|1', '0|1', '0|1', '0|1']} kinds={small(4)} start={(k) => w(2, 'four', 1, k * 4)} out={t(3)} />
      <Parts x={960} y={460} size={100} parts={[['2^{4}', w(2, 'two')], ['=16', w(2, 'fourth', 0, 6)]]} out={t(3)} />
      <Pl cx={960} y={620} start={w(2, 'only')} out={t(3)} color={RED} size={56}>only 4 digits</Pl>
      {/* 256 needs five digits */}
      <Say x={260} y={320} w={400} start={w(3, 'two')} out={t(4)} size={72} weight={900} color={C.ink} align="center">256 =</Say>
      <Row4 y={300} texts={['1', '0', '0', '0', '0']} kinds={small(5)} start={(k) => w(3, 'five', 0, k * 5)} out={t(4)} />
      <Pl cx={960} y={470} start={w(3, 'needs')} out={t(4)} color={BLU} size={52}>needs 5 digits</Pl>
      <Tick cx={1650} cy={360} start={w(3, 'counts')} d={100} out={t(4)} />
      {/* E: sixth digit free */}
      <TrapChip letter="E" num="64" start={w(4, 'e', 0, -4)} out={t(5)} strikeAt={w(4, 'is')} />
      <Row4 y={300} xs={six} texts={['0|1', '0|1', '0|1', '0|1', '0|1', '0|1']} kinds={small(6)} start={(k) => w(4, 'sixth', 0, k * 3)} out={t(5)} />
      <Parts x={960} y={460} size={100} parts={[['2^{6}', w(4, 'zero')], ['=64', w(4, 'one')]]} out={t(5)} />
      <Pl cx={960} y={620} start={w(4, 'sixth')} out={t(5)} color={RED} size={56}>a free 6th digit ✗</Pl>
      {/* the sixth place */}
      <Pl cx={X6 + PW / 2} y={203} start={w(5, 'sixth')} color={BLU}>worth 1024</Pl>
      <Row4 y={300} xs={six} texts={['1', '0', '0', '0', '0', '0']} kinds={small(6)} start={(k) => (k === 0 ? w(5, 'one') : w(5, 'only', 0, k * 5))} />
      <Parts x={960} y={470} size={100} parts={[['n=1024', w(5, 'thousand')]]} />
      <Pl cx={960} y={640} start={w(5, 'itself')} color={BLU} size={52}>only 1024 itself fits</Pl>
    </>
  );
};

// ============================== variant ==============================
const VQ: React.FC<{ size: number; m1?: number; m2?: number }> = ({ size, m1 = NEVER, m2 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      For how many integers <i>n</i> with 1 ≤ <i>n</i> <span style={hl(ease(f, m1, 18))}>≤ 300</span> is <span style={hl(ease(f, m2, 18))}>the base-2 digit sum equal to the base-4 digit sum</span>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = W(scene);
  return (
    <Card x={210} y={300} w={1500} start={4} color={BLU}>
      <div style={{ padding: '24px 44px', textAlign: 'center' }}>
        <VQ size={58} m1={w(0, 'three')} m2={w(1, 'equal')} />
      </div>
    </Card>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={135} w={1130} color={BLU}>
      <div style={{ padding: '20px 36px' }}>
        <VQ size={52} />
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const w = W(scene);
  const f = useCurrentFrame();
  const l = (i: number) => scene.lines[i].from;
  const vx4 = [0, 1, 2, 3].map((k) => 570 + k * PS);
  const slotText = (k: number): string => {
    if (f >= w(4, 'biggest')) return ['1', '0', '1', '1', '1'][k];
    if (f >= w(4, 'free') && k >= 2) return '0|1';
    if (f >= w(3, 'zero') && k === 1) return '0';
    if (f >= w(2, 'one') && k === 0) return '1';
    return '?';
  };
  const sm = (n: number) => Array.from({ length: n }, () => 'small' as const);
  return (
    <>
      <Pl cx={960} y={300} start={w(0, 'every')} out={l(1)} color={BLU} size={56}>every base-4 digit is 0 or 1</Pl>
      <Row4 y={220} xs={vx4} texts={['0|1', '0|1', '0|1', '0|1']} kinds={sm(4)} start={(k) => w(1, 'four', 0, k * 4)} out={l(2)} />
      <Parts x={960} y={380} size={90} parts={[['2^{4}', w(1, 'two')], ['=16', w(1, 'sixteen')]]} out={l(2)} />
      <Parts x={960} y={500} size={90} parts={[['16-1', w(1, 'drop')], ['=15', w(1, 'fifteen')]]} out={l(2)} />

      {['256', '64', '16', '4', '1'].map((h, k) => (
        <Say key={h} x={dx(k) + PW / 2} y={110} w={PW} start={w(2, 'digits')} out={l(5)} size={52} weight={900} color={SLATE} align="center">{h}</Say>
      ))}
      <Row4 y={190} texts={[0, 1, 2, 3, 4].map(slotText)} kinds={sm(5)} start={(k) => w(2, 'digits', 0, k * 3)} out={l(5)} />
      <Parts x={960} y={340} size={90} parts={[['300-256', w(2, 'that')], ['=44', w(2, 'forty')]]} out={l(3)} />
      <Parts x={960} y={340} size={90} parts={[['64>44', w(3, 'too')]]} out={l(4)} />
      <Parts x={960} y={340} size={90} parts={[['2\\times2\\times2', w(4, 'two')], ['=8', w(4, 'eight')]]} out={l(5)} />
      <Parts x={960} y={470} size={72} parts={[['256+16+4+1=277\\le300', w(4, 'biggest', 0, 24)]]} out={l(5)} />
      <Card x={200} y={700} w={700} h={110} start={w(0, 'number')} out={l(5)} color={GRN}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>up to 4 digits: {f >= w(1, 'fifteen') ? 15 : '?'}</div>
      </Card>
      <Card x={1020} y={700} w={700} h={110} start={w(0, 'number', 0, 14)} out={l(5)} color={PUR}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>5 digits: {f >= w(4, 'eight') ? 8 : '?'}</div>
      </Card>
      <Parts x={700} y={500} size={120} parts={[['15+8', w(5, 'fifteen')], ['=23', w(5, 'twenty')]]} />
      <BigBadge x={1500} y={555} text="23" start={w(5, 'twenty')} chimeAt={lineEnd(scene, 5)} size={90} d={170} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const w = W(scene);
  return (
    <>
      <Card x={210} y={128} w={1500} h={132} start={w(0, 'big')} color={PUR}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900 }}>1 base-4 digit = 2 binary digits</div>
      </Card>
      <Bx x={685} y={280} w={200} h={130} text="3" border={PUR} size={84} start={w(0, 'one')} />
      <Say x={955} y={285} w={140} start={w(0, 'pair')} size={100} weight={900} color={SLATE} align="center">↔</Say>
      <Bx x={1025} y={280} w={100} h={130} text="1" border={GRN} size={72} start={w(0, 'binary')} />
      <Bx x={1135} y={280} w={100} h={130} text="1" border={GRN} size={72} start={w(0, 'binary', 0, 6)} />
      <Pl cx={785} y={425} start={w(0, 'one')} color={PUR}>base 4</Pl>
      <Pl cx={1130} y={425} start={w(0, 'binary')} color={GRN}>binary</Pl>
      <Card x={210} y={518} w={1500} h={126} start={w(1, 'only')} color={BLU}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>
          match = every base-4 digit is <Late at={w(1, 'zero')}>&nbsp;0 or 1</Late>
        </div>
      </Card>
      <Bar x1={400} x2={1520} y={730} start={w(1, 'then')} />
      <Ring cx={400} cy={742} d={96} color={BLU} start={w(1, 'both')} text="1" />
      <Ring cx={1520} cy={742} d={150} color={BLU} start={w(1, 'both', 0, 8)} text="1024" />
      <SignOff start={w(2, 'now')} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Pairs,
  'sol1-gap': Gap,
  'sol1-count': Count,
  'sol1-end': End,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ============================== thumbnail ==============================
// 27 = 123 in base 4 = 011011 in binary (sums 6 and 4: a non-example, no answer given away).
export const Thumb: React.FC = () => {
  const st = 200;
  const x0 = 32;
  const b4 = ['1', '2', '3'];
  const b2 = ['01', '10', '11'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Do They', <span key="m" style={{ color: RED }}>Match?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 560 }}>
        <div style={{ position: 'absolute', left: 0, width: 640, top: 10, textAlign: 'center', fontSize: 56, fontWeight: 900, color: PUR }}>base 4 · sum ?</div>
        {b4.map((d, k) => (
          <Bx key={k} x={x0 + k * st} y={90} w={PW} h={120} text={d} border={PUR} size={80} />
        ))}
        {b2.map((p, k) =>
          p.split('').map((b, j) => (
            <Bx key={`${k}${j}`} x={x0 + k * st + j * (BW + 8)} y={250} w={BW} h={110} text={b} border={GRN} size={60} color={b === '1' ? C.ink : '#b0b6c3'} />
          )),
        )}
        <div style={{ position: 'absolute', left: 0, width: 640, top: 385, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GRN }}>binary · sum ?</div>
      </div>
    </ThumbFrame>
  );
};
void bx;
void PS;
