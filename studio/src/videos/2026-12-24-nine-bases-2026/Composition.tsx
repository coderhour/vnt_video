import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { ACC, Arrow, Brace, Card, ChoiceRow, Chime, ERR, Fx, MarkIcon, OK, PTile, Rw, SLUG, Slot, Spot, Tag, TICK, Vis, W, X, type SlotSpec } from './parts';
import WORDS from './words.json';

export { SLUG };

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws if it is not there). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length && !found; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; found = true; }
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

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const ChipsStarts = (s: number) => [s, s, s, s, s];
const TERM = (n: number, e = 2026) => `${n}^{${e}}`;

// ---------- shared pieces ----------
/** The question's sum, terms 1, 2 and 9 can be marked. */
const QSum: React.FC<{ size?: number; a?: number; b?: number; c?: number }> = ({ size = 64, a = 1e9, b = 1e9, c = 1e9 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
    <Mark on={a}><Tex tex={TERM(1)} size={size} /></Mark>
    <Tex tex="+" size={size} />
    <Mark on={b}><Tex tex={TERM(2)} size={size} /></Mark>
    <Tex tex="+" size={size} />
    <Tex tex={TERM(3)} size={size} />
    <Tex tex="+" size={size} />
    <Tex tex="\cdots" size={size} />
    <Tex tex="+" size={size} />
    <Mark on={c}><Tex tex={TERM(9)} size={size} /></Mark>
    <Tex tex="?" size={size} />
  </span>
);

const DashBox: React.FC<{ size?: number }> = ({ size = 80 }) => (
  <div style={{ width: size, height: size * 1.1, borderRadius: 18, border: `5px dashed ${ACC}`, color: ACC, fontSize: size * 0.72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(123,97,255,0.08)' }}>?</div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pour = wf(scene, 0, 'sum');
  const what = wf(scene, 0, 'what');
  return (
    <Bg>
      {range(9).map((i) => {
        const e = ease(f, pour + 3 * i, 20);
        return (
          <div key={i} style={{ transform: `scale(${pop(f, 3 * i)})` }}>
            <PTile x={150 + 200 * i} y={290 + 200 * e} tex={TERM(i + 1)} size={58} w={184} h={104} o={1 - 0.9 * e} />
          </div>
        );
      })}
      <Vis a={pour + 6}>
        <Rw x={960} y={620} c gap={24}>
          {range(3).map((i) => (
            <div key={i} style={{ width: 96, height: 106, borderRadius: 20, background: '#fff', border: '5px solid #d3d8e0', boxSizing: 'border-box' }} />
          ))}
          <div style={{ boxShadow: f >= what ? `0 0 0 10px rgba(123,97,255,0.22)` : undefined, borderRadius: 18 }}><DashBox size={96} /></div>
        </Rw>
      </Vis>
      <Vis a={what}>
        <Rw x={960} y={760} c><W size={56} color={ACC} start={what}>the last digit</W></Rw>
      </Vis>
    </Bg>
  );
};

// ---------- question ----------
const QCard: React.FC<{ y?: number; start: number; marks?: { u?: number; a?: number; b?: number; c?: number }; size?: number }> = ({ y = 150, start, marks = {}, size = 52 }) => (
  <Card x={120} y={y} w={1680} start={start} style={{ padding: '26px 40px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      What is the <Mark on={marks.u ?? 1e9}>units digit</Mark> of
    </div>
    <div style={{ marginTop: 16, textAlign: 'center' }}>
      <QSum size={70} a={marks.a} b={marks.b} c={marks.c} />
    </div>
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const pulse = ['zero', 'one', 'four', 'five', 'nine'].map((w) => wf(scene, 3, w));
  return (
    <Bg>
      <QCard start={2} marks={{ a: wf(scene, 1, 'one'), b: wf(scene, 2, 'two'), c: wf(scene, 2, 'nine'), u: wf(scene, 3, 'units digit') }} />
      <ChoiceRow x={190} y={560} size={60} starts={ChipsStarts(l(1, 0.5))} pulse={pulse} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const bx = [250, 370, 490, 610];
  const lit = wf(scene, 0, 'units');
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={-99} style={{ padding: '14px 40px', textAlign: 'center' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 28, fontSize: 52, fontWeight: 600, whiteSpace: 'nowrap' }}>Units digit of <QSum size={60} /></span>
      </Card>
      <Vis a={l(0, 0.05)}>
        {bx.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x - 50, top: 300, width: 100, height: 110, borderRadius: 20, background: '#fff', border: `5px solid #d3d8e0`, boxSizing: 'border-box' }}>
            {i === 3 && <LitBox from={lit} />}
          </div>
        ))}
        <Rw x={430} y={480} c><W size={48} start={lit} color={ACC}>units digit = ones place</W></Rw>
      </Vis>
      <Vis a={l(1, 0.05)}>
        <Rw x={1330} y={330} c gap={14}>
          <X tex="9^{2026} =" size={58} start={l(1, 0.05)} />
          <W size={56} color={C.ink} start={l(1, 0.1)}>197389…</W>
          <div style={{ width: 62, height: 74, borderRadius: 14, border: `5px dashed ${ACC}`, boxSizing: 'border-box' }} />
        </Rw>
        <Brace x1={1010} x2={1650} y={380} start={wf(scene, 1, 'more')} />
        <Rw x={1330} y={446} c><W size={48} start={wf(scene, 1, 'more')} color={ACC}>more than 1,900 digits</W></Rw>
        <Tag x={1330} y={484} c start={wf(scene, 1, 'way')} color={C.amber} size={48}>too big to write out!</Tag>
      </Vis>
      <Card x={300} y={592} w={1320} start={wf(scene, 2, 'find')} color={OK} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '16px 30px' }}>
        last digit of the total = ?
      </Card>
      <ChoiceRow x={190} y={735} size={48} starts={ChipsStarts(-99)} />
    </Bg>
  );
};
const LitBox: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 10);
  return <div style={{ position: 'absolute', inset: -5, borderRadius: 20, border: `5px solid ${ACC}`, boxShadow: `0 0 0 ${8 * p}px rgba(123,97,255,0.2)`, opacity: p }} />;
};

// ---------- pause scenes ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1180} start={0} style={{ padding: '24px 36px' }}>
      <div style={{ fontSize: 48, fontWeight: 600 }}>What is the units digit of</div>
      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <Tex tex={`${TERM(1)} + ${TERM(2)} + \\cdots + ${TERM(9)}\\,?`} size={58} />
      </div>
    </Card>
    <ChoiceRow x={130} y={520} size={52} starts={ChipsStarts(4)} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- lap tracks ----------
const ROWY = (n: number) => 292 + 60 * (n - 1);
const SEATX = (k: number) => 275 + 112 * k;
const Header: React.FC<{ a: number; b?: number }> = ({ a, b }) => (
  <Vis a={a} b={b}>
    <Rw x={132} y={228} c><W size={48} color={C.muted}>number</W></Rw>
    <Rw x={(SEATX(0) + SEATX(3)) / 2} y={168} c><W size={48} color={C.muted}>power</W></Rw>
    {range(4).map((k) => (
      <Rw key={k} x={SEATX(k)} y={228} c><W size={48} color={C.muted}>{String(k + 1)}</W></Rw>
    ))}
  </Vis>
);
const LoopIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={46} height={46} viewBox="0 0 46 46" style={{ position: 'absolute', left: x, top: y - 23, opacity: ease(f, start, 10) }}>
      <path d="M36 14 A15 15 0 1 0 38 28" fill="none" stroke="#9aa3b5" strokeWidth={5} strokeLinecap="round" />
      <polygon points="41,3 41,19 26,14" fill="#9aa3b5" />
    </svg>
  );
};
type RowP = { n: number; digits: string[]; t: number[]; ret?: number; lap?: { text: string; at: number }; gl?: { k: number; a: number; b: number }; end?: number };
const SeatRow: React.FC<RowP> = ({ n, digits, t, ret, lap, gl, end }) => {
  const f = useCurrentFrame();
  const y = ROWY(n);
  const o = (end === undefined ? 1 : 1 - ease(f, end, 8)) * ease(f, t[0] - 8, 8);
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Rw x={132} y={y} c><W size={48} color={C.ink}>{String(n)}</W></Rw>
      {digits.map((d, k) => {
        const p = ease(f, t[k], 9);
        const g = gl && gl.k === k && f >= gl.a && f < gl.b;
        return (
          <div key={k} style={{ position: 'absolute', left: SEATX(k) - 50, top: y - 27, width: 100, height: 54, boxSizing: 'border-box', borderRadius: 14, background: g ? 'rgba(123,97,255,0.2)' : '#fff', border: `4px solid ${g ? ACC : '#d3d8e0'}`, boxShadow: g ? `0 0 0 6px rgba(123,97,255,0.22)` : undefined, color: g ? ACC : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
            <span style={{ opacity: p, transform: `translateY(${(1 - p) * -14}px)` }}>{d}</span>
          </div>
        );
      })}
      {ret !== undefined && <LoopIcon x={SEATX(3) + 62} y={y} start={ret} />}
      {lap && (
        <Rw x={SEATX(3) + 126} y={y}><W size={48} color={ACC} start={lap.at}>{lap.text}</W></Rw>
      )}
    </div>
  );
};

// ---------- sol1-cycle ----------
const Sol1Cycle: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const gone = l(1, 0);
  const s2 = sq(scene, 1, 'two four eight six', 'go');
  const sp = sq(scene, 1, 'two four eight sixteen thirty', 'powers of two');
  const ringAt = [...s2, wf(scene, 1, 'start')];
  const t3 = sq(scene, 2, 'three nine seven one', 'three goes');
  const t7 = sq(scene, 2, 'seven nine three one', 'seven goes');
  const t8 = sq(scene, 2, 'eight four two six', 'eight goes');
  const a4 = wf(scene, 3, 'four');
  const a9 = wf(scene, 3, 'nine');
  const a1 = wf(scene, 3, 'one');
  const a5 = wf(scene, 3, 'five');
  const a6 = wf(scene, 3, 'six');
  const st = (a: number) => [a, a + 6, a + 12, a + 18];
  const never = wf(scene, 3, 'never');
  const oneLap = wf(scene, 4, 'full lap');
  const fewLaps = wf(scene, 4, 'few');
  const g = wf(scene, 6, 'ends');
  const GL = { k: 1, a: g, b: 1e9 };
  const rows: RowP[] = [
    { n: 1, digits: ['1', '1', '1', '1'], t: st(a1), ret: never, lap: { text: '4 laps', at: fewLaps }, gl: GL },
    { n: 2, digits: ['2', '4', '8', '6'], t: s2, ret: wf(scene, 1, 'over'), lap: { text: '1 lap', at: oneLap }, gl: GL },
    { n: 3, digits: ['3', '9', '7', '1'], t: t3, ret: t3[3] + 12, lap: { text: '1 lap', at: oneLap }, gl: GL },
    { n: 4, digits: ['4', '6', '4', '6'], t: st(a4), ret: wf(scene, 3, 'start over'), lap: { text: '2 laps', at: fewLaps }, gl: GL },
    { n: 5, digits: ['5', '5', '5', '5'], t: st(a5), ret: never, lap: { text: '4 laps', at: fewLaps }, gl: GL },
    { n: 6, digits: ['6', '6', '6', '6'], t: st(a6), ret: never, lap: { text: '4 laps', at: fewLaps }, gl: GL },
    { n: 7, digits: ['7', '9', '3', '1'], t: t7, ret: t7[3] + 12, lap: { text: '1 lap', at: oneLap }, gl: GL },
    { n: 8, digits: ['8', '4', '2', '6'], t: t8, ret: t8[3] + 12, lap: { text: '1 lap', at: oneLap }, gl: GL },
    { n: 9, digits: ['9', '1', '9', '1'], t: st(a9), ret: wf(scene, 3, 'start over'), lap: { text: '2 laps', at: fewLaps }, gl: GL },
  ];
  return (
    <Bg>
      <Vis b={gone}>
        <Card x={290} y={320} w={1340} start={l(0, 0.1)} style={{ textAlign: 'center', fontSize: 72, fontWeight: 800, lineHeight: 1.4, padding: '40px 30px' }}>
          Add or multiply:<br /><span style={{ color: ACC }}>only the last digits matter</span>
        </Card>
      </Vis>
      <Header a={wf(scene, 1, 'powers')} />
      {rows.map((r) => <SeatRow key={r.n} {...r} />)}
      {/* L2: the powers of 2 */}
      <Vis a={wf(scene, 1, 'watch')} b={l(2, 0)}>
        <Rw x={1000} y={330}><W size={48} color={C.muted} start={wf(scene, 1, 'powers')}>powers of 2</W></Rw>
        <Rw x={1000} y={440} gap={30}>
          {['2', '4', '8', '16', '32'].map((s, i) => (
            <Fx key={s} start={sp[i]}><Spot s={s} size={72} at={ringAt[i]} /></Fx>
          ))}
        </Rw>
      </Vis>
      {/* L5 */}
      <Vis a={l(4, 0)} b={l(5, 0)}>
        <Tag x={1420} y={470} c start={wf(scene, 4, 'four')} size={52}>4 steps = full laps</Tag>
      </Vis>
      {/* L6 */}
      <Vis a={l(5, 0)} b={l(6, 0)}>
        <Rw x={1420} y={420} c gap={20}>
          <X tex="2026 =" size={64} start={l(5, 0.02)} />
          <X tex="4\:{\times}" size={64} start={wf(scene, 5, 'four')} />
          <X tex="506" size={64} start={wf(scene, 5, 'five hundred')} />
          <X tex="+ 2" size={64} start={wf(scene, 5, 'plus')} />
        </Rw>
        <Tag x={1420} y={540} c start={wf(scene, 5, 'two steps')} size={52}>2 steps left</Tag>
      </Vis>
      {/* L7 */}
      <Vis a={l(6, 0)}>
        <Rw x={1420} y={420} c gap={22}>
          <X tex="n^{2026}" size={72} start={wf(scene, 6, 'each')} />
          <W size={52} color={C.muted} start={g}>ends like</W>
          <X tex="n^{2}" size={72} start={wf(scene, 6, 'squared', 0, -12)} />
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-add ----------
const BX = (i: number) => 150 + 200 * i;
const SQ = [1, 4, 9, 16, 25, 36, 49, 64, 81];
const LD = ['1', '4', '9', '6', '5', '6', '9', '4', '1'];
const Sol1Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const sqAt = [...sq(scene, 0, 'one four nine sixteen twenty'), ...sq(scene, 1, 'thirty forty sixty eighty')];
  const ldAt = [...sq(scene, 0, 'one four nine six five', 'end in'), ...sq(scene, 1, 'six nine four one', 'end in')];
  const sumAt = range(9).map((i) => wf(scene, 2, 'add') + 5 * i);
  const t45 = wf(scene, 4, 'forty');
  const ans = wf(scene, 3, 'five');
  const chime = lineEnd(scene, 3);
  return (
    <Bg>
      {range(9).map((i) => (
        <Rw key={i} x={BX(i)} y={235} c><X tex={TERM(i + 1, 2)} size={58} color={C.muted} start={wf(scene, 0, 'square') + i} /></Rw>
      ))}
      {range(9).map((i) => (
        <div key={i}>
          <div style={{ opacity: ease(f, sqAt[i], 10) }}>
            <div style={{ position: 'absolute', left: BX(i) - 88, top: 278, width: 176, height: 104, borderRadius: 22, background: C.card, boxShadow: '0 4px 16px rgba(30,40,80,0.09)' }} />
            <Rw x={BX(i)} y={330} c><Spot s={String(SQ[i])} size={64} at={ldAt[i]} /></Rw>
          </div>
          <Slot x={BX(i)} y={452} size={76} spec={{ d: LD[i], at: ldAt[i] } as SlotSpec} o={ease(f, sqAt[i], 10)} />
        </div>
      ))}
      <Vis a={sumAt[0]}>
        <Rw x={960} y={565} c gap={16}>
          {range(9).map((i) => (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
              {i > 0 && <X tex="+" size={56} start={sumAt[i]} />}
              <X tex={LD[i]} size={60} start={sumAt[i]} />
            </span>
          ))}
          {f < t45 ? <span style={{ minWidth: 200 }}><X tex="= \,?" size={60} start={wf(scene, 2, 'total')} /></span> : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, minWidth: 200 }}>
              <X tex="=" size={60} start={t45} />
              <Fx start={t45}><Spot s="45" size={72} at={wf(scene, 4, 'five', 1)} /></Fx>
            </span>
          )}
        </Rw>
      </Vis>
      <Vis a={wf(scene, 2, 'look')}>
        <Rw x={960} y={655} c gap={22}>
          <W size={56} color={C.ink}>units digit =</W>
          {f < ans ? <DashBox size={80} /> : <Answer5 at={ans} />}
        </Rw>
      </Vis>
      <ChoiceRow x={190} y={735} size={48} starts={ChipsStarts(-99)} lit={3} litAt={wf(scene, 3, 'd')} />
      <Chime at={chime} />
    </Bg>
  );
};
const Answer5: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: 80, height: 88, borderRadius: 18, background: OK, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, a)})` }}>5</div>
  );
};

// ---------- sol2 ----------
const DY = 560; // y of the digit row
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const dAt = sq(scene, 0, 'one four nine six five six nine four one', 'backwards');
  const row = (i: number): SlotSpec => ({ d: LD[i], at: dAt[i] });
  const back = wf(scene, 0, 'backwards');
  const pairAt = [wf(scene, 1, 'add'), wf(scene, 1, 'add', 0, 6), wf(scene, 1, 'add', 0, 12), wf(scene, 1, 'three')];
  const arc = (a: number, b: number, depth: number, start: number, bright: boolean) => {
    const x1 = BX(a), x2 = BX(b);
    const p = ease(f, start, 16);
    return <path key={a} d={`M${x1},300 Q${(x1 + x2) / 2},${300 + depth * 2} ${x2},300`} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} fill="none" stroke={bright ? ACC : '#9aa3b5'} strokeWidth={bright ? 10 : 6} strokeLinecap="round" />;
  };
  return (
    <Bg>
      <Vis a={l(0, 0.04)} b={l(2, 0)}>
        {range(9).map((i) => <Slot key={i} x={BX(i)} y={DY} size={90} spec={row(i)} />)}
      </Vis>
      <Vis a={back} b={l(1, 0)}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
          <line x1={BX(4)} y1={440} x2={BX(4)} y2={508} stroke={ACC} strokeWidth={8} strokeDasharray="14 10" />
          <line x1={BX(4)} y1={612} x2={BX(4)} y2={680} stroke={ACC} strokeWidth={8} strokeDasharray="14 10" />
        </svg>
        <Tag x={BX(4)} y={705} c start={back} size={52}>mirror</Tag>
      </Vis>
      <Vis a={wf(scene, 1, 'numbers')} b={l(2, 0)}>
        {range(9).map((i) => <Rw key={i} x={BX(i)} y={250} c><W size={56} color={C.muted}>{String(i + 1)}</W></Rw>)}
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
          {arc(0, 8, 90, pairAt[0], false)}
          {arc(1, 7, 70, pairAt[1], false)}
          {arc(3, 5, 22, pairAt[2], false)}
          {arc(2, 6, 46, pairAt[3], true)}
        </svg>
        <Tag x={960} y={690} c start={wf(scene, 1, 'ten')} size={52}>each pair adds to 10</Tag>
      </Vis>
      {/* L3 */}
      <Vis a={l(2, 0)} b={l(3, 0) + 30}>
        <Rw x={960} y={290} c gap={20}>
          <X tex="7 =" size={64} start={wf(scene, 2, 'seven')} />
          <X tex="10" size={64} start={wf(scene, 2, 'ten')} />
          <X tex="- 3" size={64} start={wf(scene, 2, 'minus')} />
        </Rw>
        <Rw x={960} y={440} c gap={20}>
          <X tex="7^{2} =" size={64} start={wf(scene, 2, 'square')} />
          <X tex="(10 - 3)^{2} =" size={64} start={wf(scene, 2, 'square', 0, 8)} />
          <X tex="100" size={64} start={wf(scene, 2, 'one hundred')} />
          <X tex="- 60" size={64} start={wf(scene, 2, 'sixty', 0, -6)} />
          <X tex="+ 9" size={64} start={wf(scene, 2, 'plus')} />
          <X tex="=" size={64} start={wf(scene, 2, 'ends')} />
          <Fx start={wf(scene, 2, 'ends')}><Spot s="49" size={76} at={wf(scene, 2, 'nine', 1)} /></Fx>
        </Rw>
        <Rw x={960} y={600} c gap={20}>
          <X tex="3^{2} =" size={64} start={wf(scene, 2, 'three squared')} />
          <Fx start={wf(scene, 2, 'three squared')}><Spot s="9" size={76} at={wf(scene, 2, 'squared')} /></Fx>
        </Rw>
      </Vis>
      {/* L4 */}
      <Vis a={l(3, 0)} b={l(4, 0) + 6}>
        <Rw x={960} y={300} c gap={18}>
          {['1', '+ 4', '+ 9', '+ 6'].map((t, i) => <X key={i} tex={t} size={64} start={sq(scene, 3, 'one four nine six', 'give')[i]} />)}
          <X tex="= 20" size={64} start={wf(scene, 3, 'twenty')} />
        </Rw>
        <Rw x={960} y={430} c gap={18}>
          {['6', '+ 9', '+ 4', '+ 1'].map((t, i) => <X key={i} tex={t} size={64} start={wf(scene, 3, 'twice') + 4 * i} />)}
          <X tex="= 20" size={64} start={wf(scene, 3, 'twenty')} />
        </Rw>
        <Rw x={960} y={580} c gap={22}>
          <X tex="20 + 20 =" size={68} start={wf(scene, 3, 'twice', 1)} />
          <Fx start={wf(scene, 3, 'forty')}><Spot s="40" size={80} at={wf(scene, 3, 'zero')} /></Fx>
        </Rw>
      </Vis>
      {/* L5 */}
      <Vis a={l(4, 0)} b={l(5, 0) + 20}>
        <Rw x={960} y={330} c gap={26}>
          <X tex="5^{2026}" size={80} start={wf(scene, 4, 'middle')} />
          <W size={52} color={C.muted} start={wf(scene, 4, 'always')}>always ends in</W>
          <Fx start={wf(scene, 4, 'five', 1)}><Spot s="5" size={84} at={wf(scene, 4, 'five', 1)} /></Fx>
        </Rw>
        <Rw x={960} y={490} c><X tex="0 + 5 = 5" size={68} start={wf(scene, 4, 'five', 1, 8)} /></Rw>
        <Tag x={960} y={590} c start={wf(scene, 4, 'same')} size={56} color={OK}>same answer!</Tag>
      </Vis>
      {/* L6 */}
      <Vis a={l(5, 0)}>
        <Card x={260} y={300} w={1400} start={l(5, 0.05)} color={ACC} style={{ fontSize: 52, fontWeight: 800, padding: '26px 40px' }}>
          <div style={{ color: C.muted }}>Pick this method when</div>
          <div style={{ marginTop: 14, opacity: ease(f, wf(scene, 5, 'even'), 10) }}>the power is <span style={{ color: ACC }}>even</span></div>
          <div style={{ marginTop: 10, opacity: ease(f, wf(scene, 5, 'pair'), 10) }}>and the bases <span style={{ color: ACC }}>pair up to 10</span></div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const forgot = wf(scene, 0, 'forgot');
  const only = l(1, 0.02);
  const stopped = wf(scene, 2, 'stopped');
  const skipped = wf(scene, 3, 'skipped');
  const o = (i: number) => {
    let v = 1;
    if (i === 4 && f >= forgot && f < l(1, 0)) v = 0.22;
    if (f >= only && f < l(2, 0) && i !== 8) v = 0.22;
    if (f >= stopped && f < l(3, 0) && i === 8) v = 0.22;
    if (f >= skipped && f < l(4, 0) && i === 3) v = 0.22;
    return v;
  };
  const luck = wf(scene, 4, 'luck');
  return (
    <Bg>
      <Vis b={l(4, 0)}>
        {range(9).map((i) => <Slot key={i} x={BX(i)} y={280} size={90} spec={{ d: LD[i], at: -99 }} o={o(i)} />)}
      </Vis>
      <Vis a={wf(scene, 0, 'added')} b={l(1, 0)}>
        <Rw x={960} y={470} c gap={22}>
          <X tex="20 + 20 =" size={68} start={wf(scene, 0, 'added')} />
          <Fx start={wf(scene, 0, 'four')}><Spot s="40" size={80} at={wf(scene, 0, 'pairs')} /></Fx>
        </Rw>
      </Vis>
      <Vis a={wf(scene, 1, 'nine squared')} b={l(2, 0)}>
        <Rw x={960} y={470} c gap={22}>
          <X tex="9^{2} =" size={68} start={wf(scene, 1, 'nine squared')} />
          <Fx start={wf(scene, 1, 'eighty')}><Spot s="81" size={80} at={wf(scene, 1, 'ends')} /></Fx>
        </Rw>
      </Vis>
      <Vis a={wf(scene, 2, 'first')} b={l(3, 0) + 40}>
        <Rw x={960} y={470} c gap={22}>
          <X tex="1 + 4 + 9 + 6 + 5 + 6 + 9 + 4 =" size={60} start={wf(scene, 2, 'first')} />
          <Fx start={wf(scene, 2, 'forty')}><Spot s="44" size={80} at={wf(scene, 2, 'forty')} /></Fx>
        </Rw>
      </Vis>
      <Vis a={wf(scene, 3, 'forty')} b={l(4, 0) + 40}>
        <Rw x={960} y={470} c gap={22}>
          <X tex="45 - 6 =" size={68} start={wf(scene, 3, 'forty')} />
          <Fx start={wf(scene, 3, 'thirty')}><Spot s="39" size={80} at={wf(scene, 3, 'thirty')} /></Fx>
        </Rw>
      </Vis>
      <Vis a={l(4, 0)}>
        <Rw x={960} y={310} c gap={22}>
          <X tex="1 + 2 + 3 + \cdots + 9 =" size={64} start={wf(scene, 4, 'adding')} />
          <Fx start={wf(scene, 4, 'forty')}><Spot s="45" size={80} at={wf(scene, 4, 'forty')} /></Fx>
        </Rw>
        <Rw x={960} y={480} c gap={26}>
          <Clover start={luck} />
          <W size={64} color={OK} start={luck}>luck</W>
          </Rw>
        <Rw x={960} y={620} c gap={26}>
          <MarkIcon ok={false} size={70} start={wf(scene, 5, 'wrong')} />
          <W size={64} color={ERR} start={wf(scene, 5, 'wrong')}>not a rule</W>
        </Rw>
      </Vis>
      <ChoiceRow
        x={190}
        y={715}
        size={48}
        starts={ChipsStarts(-99)}
        lit={3}
        litAt={-99}
        bad={[
          { i: 0, at: forgot },
          { i: 1, at: wf(scene, 1, 'ends') },
          { i: 2, at: wf(scene, 2, 'forty') },
          { i: 4, at: wf(scene, 3, 'thirty') },
        ]}
      />
    </Bg>
  );
};
const Clover: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <svg width={90} height={90} viewBox="0 0 90 90" style={{ opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      {[[45, 24], [66, 45], [45, 66], [24, 45]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={19} fill={OK} />)}
      <path d="M45 50 L52 84" stroke="#168a3f" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={200} w={1680} start={4} style={{ padding: '30px 40px', textAlign: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <X tex={TERM(1, 2028)} size={70} start={wf(scene, 0, 'one')} />
        <X tex={`+ ${TERM(2, 2028)}`} size={70} start={wf(scene, 0, 'two')} />
        <X tex="+ \cdots" size={70} start={wf(scene, 1, 'all')} />
        <X tex={`+ ${TERM(8, 2028)}`} size={70} start={wf(scene, 1, 'eight')} />
      </div>
    </Card>
    <Rw x={960} y={520} c gap={22}>
      <W size={64} start={wf(scene, 1, 'units digit')}>units digit =</W>
      <Fx start={wf(scene, 1, 'units digit')}><DashBox size={84} /></Fx>
    </Rw>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={200} w={1180} start={0} style={{ padding: '24px 36px' }}>
      <div style={{ fontSize: 48, fontWeight: 600 }}>What is the units digit of</div>
      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <Tex tex={`${TERM(1, 2028)} + ${TERM(2, 2028)} + \\cdots + ${TERM(8, 2028)}\\,?`} size={58} />
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={420} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const TX = (i: number) => 960 + 215 * (i - 3.5);
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const dg = ['1', '6', '1', '6', '5', '6', '1', '6'];
  const sixAt = wf(scene, 2, 'six');
  const oneAt = wf(scene, 2, 'one', 1);
  const fiveAt = wf(scene, 2, 'stays');
  const dAt = dg.map((d, i) => (d === '6' ? sixAt + 3 * (i >> 1) : d === '1' ? oneAt + 3 * (i >> 1) : fiveAt));
  const name = (idx: number, a: number) => ({ i: idx, a });
  const glows = [name(1, wf(scene, 2, 'even')), name(3, wf(scene, 2, 'even')), name(5, wf(scene, 2, 'even')), name(7, wf(scene, 2, 'even')), name(0, wf(scene, 2, 'one')), name(2, wf(scene, 2, 'three')), name(6, wf(scene, 2, 'seven')), name(4, wf(scene, 2, 'and', 1))];
  const g4 = wf(scene, 1, 'fourth');
  const GL = { k: 3, a: g4, b: 1e9 };
  const rt = (n: number, d: string[]): RowP => ({ n, digits: d, t: [l(1, 0.05), l(1, 0.05), l(1, 0.05), l(1, 0.05)], gl: GL, end: l(2, 0) });
  const th = wf(scene, 5, 'thirty');
  const two = l(4, 0);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Rw x={960} y={310} c gap={22}>
          <X tex="2028 =" size={72} start={wf(scene, 0, 'thousand')} />
          <X tex="4\:{\times}" size={72} start={wf(scene, 0, 'four')} />
          <X tex="507" size={72} start={wf(scene, 0, 'five hundred')} />
        </Rw>
        <Tag x={960} y={470} c start={wf(scene, 0, 'nothing')} size={52}>no steps left over</Tag>
      </Vis>
      <Vis a={l(1, 0)} b={l(2, 0)}>
        <Header a={l(1, 0)} />
        {[[1, '1111'], [2, '2486'], [3, '3971'], [4, '4646'], [5, '5555'], [6, '6666'], [7, '7931'], [8, '8426']].map(([n, d]) => (
          <SeatRow key={n as number} {...rt(n as number, (d as string).split(''))} />
        ))}
        <Rw x={1420} y={420} c gap={22}>
          <X tex="n^{2028}" size={72} start={wf(scene, 1, 'each')} />
          <W size={52} color={C.muted} start={wf(scene, 1, 'ends')}>ends like</W>
          <X tex="n^{4}" size={72} start={g4} />
        </Rw>
        <Tag x={1420} y={540} c start={wf(scene, 1, 'lap')} size={52}>end of a lap</Tag>
      </Vis>
      <Vis a={l(2, 0)}>
        {range(8).map((i) => {
          const gl = glows.find((g) => g.i === i)!;
          const on = f >= gl.a && f < gl.a + 40;
          return (
            <div key={i}>
              <PTile x={TX(i)} y={290} tex={TERM(i + 1, 2028)} size={58} w={196} h={104} glow={on ? ACC : undefined} o={ease(f, l(2, 0.02), 10)} />
              <Slot x={TX(i)} y={430} size={76} spec={{ d: dg[i], at: dAt[i] }} />
            </div>
          );
        })}
        <Vis a={wf(scene, 3, 'sixes')}>
          <Rw x={960} y={590} c gap={20}>
            <X tex="6 + 6 + 6 + 6" size={60} start={wf(scene, 3, 'sixes')} />
            <X tex="+ 1 + 1 + 1" size={60} start={wf(scene, 3, 'ones')} />
            <X tex="+ 5" size={60} start={wf(scene, 3, 'five')} />
            {f < th ? <span style={{ minWidth: 200 }}><X tex="= \,?" size={60} start={wf(scene, 3, 'add')} /></span> : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, minWidth: 200 }}>
                <X tex="=" size={60} start={th} />
                <Fx start={th}><Spot s="32" size={72} at={wf(scene, 5, 'thirty', 0, 10)} /></Fx>
              </span>
            )}
          </Rw>
        </Vis>
        <Vis a={wf(scene, 3, 'total')}>
          <Rw x={960} y={730} c gap={22}>
            <W size={56}>units digit =</W>
            {f < two ? <DashBox size={80} /> : <div style={{ width: 80, height: 88, borderRadius: 18, background: OK, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, two)})` }}>2</div>}
          </Rw>
        </Vis>
      </Vis>
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; children: React.ReactNode; extra: React.ReactNode }> = ({ y, start, children, extra }) => (
  <Card x={140} y={y} w={1640} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36, padding: '24px 40px' }}>
    <div style={{ flex: 1, fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>{children}</div>
    <div style={{ minWidth: 460, display: 'flex', justifyContent: 'center' }}>{extra}</div>
  </Card>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <RecapRow y={150} start={l(0, 0.05)} extra={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
          <X tex="9^{2026}" size={60} start={l(0, 0.05)} />
          <Arrow start={wf(scene, 0, 'swap')} w={90} />
          <X tex="9^{2}" size={60} start={wf(scene, 0, 'small')} />
        </span>
      }>
        Find where the power lands in the lap. Swap the giant power for a small one.
      </RecapRow>
      <RecapRow y={430} start={l(1, 0.05)} extra={<Fx start={wf(scene, 1, 'last')}><Spot s="45" size={68} at={wf(scene, 1, 'last')} /></Fx>}>
        Then add up just the last digits.
      </RecapRow>
      <SignOff start={l(2, 0.1)} text="See you next time!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cycle': Sol1Cycle,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">How Does</span>, <span key="b">It <span style={{ color: ERR }}>End?</span></span>]}
  >
    <div style={{ position: 'relative', width: 640, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <Tex tex={`${TERM(1)} + ${TERM(2)}`} size={58} />
      <Tex tex="+ \cdots +" size={58} />
      <Tex tex={TERM(9)} size={100} />
      <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 14 }}>
        <Tex tex="=" size={70} />
        {range(3).map((i) => <div key={i} style={{ width: 84, height: 100, borderRadius: 18, background: '#fff', border: '5px solid #cfd5e2', boxSizing: 'border-box' }} />)}
        <div style={{ boxShadow: '0 0 0 10px rgba(123,97,255,0.25)', borderRadius: 18 }}><DashBox size={92} /></div>
      </div>
    </div>
  </ThumbFrame>
);
