import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import {
  Chime, EVEN, F, FlipTok, Frog, Gate, Lbl, Lock, Mk, NumI, ODD, OK, QCard, RED, RuleEq, SEAT, Say, Tag, Tok, TokI, VIO, circPt, flip, par, win, wordsOf,
} from './parts';

// ---------------------------------------------------------------- intro
const CX = 960;
const CY = 480;
const CR = 300;
// slots are filled in this order (seeded shuffle), the seating itself is SEAT
const DROP_ORDER = (() => {
  const r = mulberry32(11);
  const a = range(11);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
})();
const shuffled = (seed: number) => {
  const r = mulberry32(seed * 977 + 5);
  const a = SEAT.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tAdd = wf(0, 'add');
  const tOdd = wf(0, 'odd');
  const tAlm = wf(1, 'almost');
  const tIdea = wf(1, 'one idea');
  const tHi = wf(2, 'hi');
  const tTitle = wf(3, 'parity');
  const circO = 1 - ease(f, tHi, 8);
  const reshuffle = f >= tAlm && f < tIdea;
  const seat = reshuffle ? shuffled(Math.floor((f - tAlm) / 3)) : SEAT;
  const bub = ease(f, tOdd, 10) * (1 - ease(f, tAlm, 8));
  const titleO = F(f, tTitle, 14);
  const flipSx = (t: number) => Math.max(0.06, Math.abs(Math.cos((f - t) * 0.1)));
  return (
    <>
      <div style={{ opacity: circO }}>
        <Stage>
          {range(11).map((k) => {
            const [x, y] = circPt(CX, CY, CR, k);
            return <circle key={k} cx={x} cy={y} r={46} fill="none" stroke="#c5cad6" strokeWidth={5} strokeDasharray="10 9" />;
          })}
        </Stage>
        {range(11).map((k) => {
          const [x, y] = circPt(CX, CY, CR, k);
          const t = 6 + DROP_ORDER.indexOf(k) * 8;
          const p = reshuffle ? 1 : ease(f, t, 10);
          if (p <= 0) return null;
          return (
            <div key={k} style={{ position: 'absolute', left: x - 45, top: y - 45 - (1 - p) * 70, opacity: p }}>
              <NumI n={seat[k]} size={90} />
            </div>
          );
        })}
        {range(11).map((k) => {
          const [mx, my] = circPt(CX, CY, CR, k, 11, 0.5);
          const [bx, by] = circPt(CX, CY, 214, k, 11, 0.5);
          const o = ease(f, tAdd + k * 2, 8);
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: mx - 30, top: my - 36, width: 60, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: o }}>+</div>
              <div style={{ position: 'absolute', left: bx - 58, top: by - 30, width: 116, height: 60, letterSpacing: -2, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `4px solid ${C.violet}`, color: VIO, fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '50px', opacity: bub, transform: `scale(${0.8 + 0.2 * bub})` }}>odd?</div>
            </div>
          );
        })}
      </div>
      {f >= tAlm && circO > 0 && (
        <div style={{ position: 'absolute', left: 1390, top: 380, width: 470, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 30px', fontSize: 64, fontWeight: 900, lineHeight: 1.15, color: C.ink, opacity: ease(f, tAlm, 8) * circO, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
          <span style={{ color: VIO }}>almost 40 million</span> ways
        </div>
      )}
      {/* Hi, I'm Vantee. */}
      <Say x={960} y={190} w={1200} align="center" start={tHi} out={tTitle} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, tHi + 2, 12) * (1 - ease(f, tTitle, 10)), transform: `scale(${pop(f, tHi + 2)})` }}>
        <BrandMark size={150} />
      </div>
      {/* title card */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 210, textAlign: 'center', opacity: titleO, transform: `translateY(${(1 - titleO) * 30}px)` }}>
        <div style={{ fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>Parity</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.ink, marginTop: 20 }}>odd or even?</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 120, marginTop: 50 }}>
          <TokI p="O" size={170} sx={flipSx(tTitle)} />
          <TokI p="E" size={170} sx={flipSx(tTitle + 15)} />
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
type Snip = { pre: string; mark: string; post: string };
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const st = [wf(0, 'signal one'), wf(1, 'signal two'), wf(2, 'signal three')];
  const ys = [130, 300, 540];
  const hs = [150, 230, 240];
  const snip = (s: Snip, mk: number) => (
    <div style={{ fontSize: 56, fontWeight: 600, whiteSpace: 'nowrap', lineHeight: 1.3 }}>
      {s.pre}
      <Mark on={mk}>{s.mark}</Mark>
      {s.post}
    </div>
  );
  const lt = Math.max(0, f - st[2]);
  const hp = Math.min(1, (lt % 40) / 12);
  const dotX = 170 + 120 * (Math.floor((lt % 160) / 40) + hp);
  const dotY = 150 - 36 * Math.sin(Math.PI * hp);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const p = ease(f, st[i], 14);
        return (
          <div key={i} style={{ position: 'absolute', left: 100, top: ys[i], width: 1720, height: hs[i], opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 28, top: hs[i] / 2 - 50, width: 100, height: 100, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 26 }}>
              {i === 0 && snip({ pre: '…and ', mark: 'the sum is odd', post: '…' }, wf(0, 'the sum is odd'))}
              {i === 1 && (
                <>
                  {snip({ pre: '', mark: 'Which of these could be', post: ' where it ends?' }, wf(1, 'could happen'))}
                  {snip({ pre: '', mark: 'Is it possible', post: '…' }, wf(1, 'possible'))}
                </>
              )}
              {i === 2 && snip({ pre: 'Each jump moves it 1 unit ', mark: 'left or right', post: '' }, wf(2, 'jumps'))}
            </div>
            {i === 2 && (
              <>
                <div style={{ position: 'absolute', left: 170, top: 168, width: 600, height: 10, borderRadius: 5, background: '#d9dce4', opacity: ease(f, wf(2, 'jumps'), 10) }} />
                <div style={{ position: 'absolute', left: dotX, top: dotY, width: 40, height: 40, borderRadius: '50%', background: ACCENT, opacity: ease(f, wf(2, 'jumps'), 10) }} />
                <div style={{ position: 'absolute', left: 1000, top: 140, display: 'flex', gap: 34, opacity: ease(f, wf(2, 'flipping'), 10) }}>
                  {range(4).map((k) => {
                    const plus = Math.floor((f - st[2] + k * 7) / 14) % 2 === 0;
                    return <span key={k} style={{ fontSize: 76, fontWeight: 900, width: 70, textAlign: 'center', lineHeight: 1, color: plus ? C.ink : VIO }}>{plus ? '+' : '−'}</span>;
                  })}
                </div>
              </>
            )}
          </div>
        );
      })}
    </>
  );
};
const ACCENT = C.primary;

// ---------------------------------------------------------------- steps
const STEP_TXT = ['Write O or E', 'Use the rules', 'Find the parity the answer must have', 'Cross out the wrong parity, then check'];
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const starts = [wf(0, 'step one'), wf(1, 'step two'), wf(2, 'step three'), wf(2, 'step four')];
  const [tOdd, tEven] = [wf(0, 'odd'), wf(0, 'even')];
  const tSwap = wf(0, 'swap');
  const tOO = wf(1, 'odd plus odd');
  const tOE = wf(1, 'odd plus even');
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1230, boxSizing: 'border-box', background: C.card, borderRadius: 40, padding: '24px 40px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)', opacity: F(f, 0, 12) }}>
        {STEP_TXT.map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: 28, minHeight: 138 }}>
            <div style={{ flex: 'none', width: 90, height: 90, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
          </div>
        ))}
      </div>
      {[7, 12, 3].map((n, i) => (
        <FlipTok key={n} cx={1430 + i * 175} cy={250} n={n} size={110} show={tSwap + i * 6} flipAt={[tOdd, tEven, tEven + 20][i]} />
      ))}
      <RuleEq cx={1600} y={430} a="O" b="O" r="E" start={tOO} size={84} />
      <RuleEq cx={1600} y={570} a="O" b="E" r="O" start={tOE} size={84} />
      <RuleEq cx={1600} y={710} a="E" b="E" r="E" start={tOE + 40} size={84} />
    </>
  );
};

// ---------------------------------------------------------------- demo
export const NX0 = 160;
export const NSTEP = 1600 / 26;
export const nx = (n: number) => NX0 + n * NSTEP;
const LY = 770;
const FY = LY - 38;
const hopPos = (from: number, to: number, p: number): [number, number] => [nx(from + (to - from) * p), FY - 52 * Math.sin(Math.PI * p)];

export const NumLine: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <line x1={nx(0) - 20} y1={LY} x2={nx(26) + 20} y2={LY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    {range(27).map((n) => (
      <g key={n}>
        <line x1={nx(n)} y1={LY - 12} x2={nx(n)} y2={LY + 12} stroke={C.ink} strokeWidth={4} />
        {n % 2 === 0 && <Lbl p={[nx(n), LY + 52]} text={String(n)} size={48} color={C.muted} />}
      </g>
    ))}
  </g>
);

const CHOICES = [0, 12, 20, 23, 26];
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf, sq } = wordsOf(scene);
  const qO = win(f, 0, wf(2, 'each jump'), 10);
  // choices, in the order spoken
  const t12 = [wf(1, 'zero'), wf(1, 'twelve'), wf(1, 'twenty', 0, 0, 0), wf(1, 'twenty three'), wf(1, 'twenty six')];
  const tCross = wf(5, 'cross');
  const crossT = [sq(5, 'zero')[0], sq(5, 'twelve')[0], sq(5, 'twenty')[0], 0, sq(5, 'twenty six')[1]];
  const tWorks = wf(6, 'it works');
  // hops of line 2 and 3
  const h2 = wf(2, 'each jump');
  const hopsL2 = [h2 + 8, h2 + 36, h2 + 64]; // 0→1→0→1
  const tZero = wf(3, 'starts');
  const tOne = wf(3, 'after one');
  const tTwo = wf(3, 'after two');
  const HD = 16;
  // frog position over time
  let fx = nx(0);
  let fy = FY;
  let face: 1 | -1 = 1;
  let hops = 0; // parity token above the frog
  const seq: [number, number, number][] = [
    [hopsL2[0], 0, 1], [hopsL2[1], 1, 0], [hopsL2[2], 0, 1],
  ];
  let frogO = 1;
  if (f < tZero) {
    seq.forEach(([t, a, b]) => {
      if (f >= t) {
        const p = Math.min(1, (f - t) / HD);
        [fx, fy] = hopPos(a, b, p);
        face = b > a ? 1 : -1;
        hops = b; // token shows the parity of the spot being landed on
      }
    });
  } else if (f < tOne) {
    fx = nx(0);
  } else if (f < tTwo) {
    const p = Math.min(1, (f - tOne) / HD);
    [fx, fy] = hopPos(0, 1, p);
    hops = 1;
  } else if (f < wf(6, 'twenty four')) {
    const p = Math.min(1, (f - tTwo) / HD);
    [fx, fy] = hopPos(1, 0, p);
    face = -1;
    hops = 0;
  }
  if (f >= tZero - 6 && f < tZero + 2) frogO = ease(f, tZero, 4);
  // token parity: flips at each landing
    const lastHop = f < tZero ? hopsL2.filter((t) => f >= t).pop() : f < tTwo ? (f >= tOne ? tOne : undefined) : tTwo;
  const fl = lastHop === undefined ? { after: true, sx: 1 } : flip(f, lastHop + HD - 5, 8);
  const tokP = par(fl.after ? hops : 1 - hops); // the old parity until it lands
  const tokO = F(f, h2, 8) * (1 - ease(f, wf(4, 'twenty five') - 8, 8));
  // line 6: 24 hops right, 1 left
  const tR = wf(6, 'twenty four');
  const tL = wf(6, 'one jump left');
  const dur = Math.max(40, Math.min(70, tL - tR - 8));
  let run = 0; // hops done (0..24)
  if (f >= tR) {
    const q = Math.min(24, ((f - tR) / dur) * 24);
    const k = Math.min(23, Math.floor(q));
    const p = q >= 24 ? 1 : q - k;
    [fx, fy] = hopPos(k, k + 1, p);
    face = 1;
    run = Math.floor(q);
    if (f >= tL) {
      const pl = Math.min(1, (f - tL) / 16);
      [fx, fy] = hopPos(24, 23, pl);
      face = -1;
    }
  }
  const gateO = win(f, wf(5, 'zero'), tR - 6, 8);
  const bigO = win(f, wf(4, 'twenty five'), wf(5, 'zero') - 4, 8);
  const rowO = win(f, wf(3, 'even'), wf(4, 'twenty five') - 8, 8);
  const runO = win(f, tR, undefined, 8);
  return (
    <>
      <QCard x={100} y={130} w={1700} size={52} o={qO}>A frog starts at <b>0</b> and makes <b>25</b> jumps. Each jump is 1 unit left or right. Where could it end?</QCard>
      {/* choices */}
      {CHOICES.map((c, i) => {
        const p = ease(f, t12[i], 10);
        const red = c === 23 ? 0 : ease(f, tCross, 8);
        const green = c === 23 ? ease(f, tWorks, 8) : 0;
        if (p <= 0) return null;
        return (
          <div key={c}>
            <div style={{ position: 'absolute', left: nx(c) - 3, top: 520, width: 6, height: LY - 520 - 20, background: C.line, opacity: p * 0.9, borderRadius: 3 }} />
            <div style={{ position: 'absolute', left: nx(c), top: 430 + (1 - p) * 20, transform: 'translateX(-50%)', opacity: p, background: green > 0.5 ? OK : red > 0.5 ? '#fde8e8' : C.card, color: green > 0.5 ? '#fff' : red > 0.5 ? RED : C.ink, border: `5px solid ${red > 0.5 ? RED : 'transparent'}`, textDecoration: red > 0.5 ? 'line-through' : undefined, borderRadius: 18, padding: '0 24px', fontSize: 60, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>{c}</div>
          </div>
        );
      })}
      <Stage>
        <NumLine o={F(f, 0, 12)} />
      </Stage>
      <Frog x={fx} y={fy} sc={0.8} face={face} o={frogO} />
      {/* parity token above the frog */}
      <Tok cx={fx} cy={LY - 190} p={tokP} size={92} o={tokO * (f >= tR ? 0 : 1)} sx={Math.max(0.02, fl.sx)} />
      {/* line 3: three tokens */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 170, display: 'flex', justifyContent: 'center', gap: 70, opacity: rowO }}>
        {([['0:', 'E', wf(3, 'even')], ['1 jump:', 'O', tOne], ['2 jumps:', 'E', tTwo]] as [string, 'O' | 'E', number][]).map(([t, p, s], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, s, 8), transform: `scale(${0.85 + 0.15 * pop(f, s)})` }}>
            <span style={{ fontSize: 62, fontWeight: 900 }}>{t}</span>
            <TokI p={p} size={90} />
          </div>
        ))}
      </div>
      {/* line 4 */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, opacity: bigO }}>
        <span style={{ fontSize: 92, fontWeight: 900 }}>25 jumps →</span>
        <TokI p="O" size={140} sx={flip(f, wf(4, 'is odd'), 10).after ? flip(f, wf(4, 'is odd'), 10).sx : 0.0001} />
      </div>
      {/* line 5: the gate */}
      <Gate x={160} y={140} w={780} h={230} gap={80} o={gateO} items={[
        { label: '0', bin: 'E', drop: crossT[0] }, { label: '12', bin: 'E', drop: crossT[1] }, { label: '20', bin: 'E', drop: crossT[2] }, { label: '26', bin: 'E', drop: crossT[4] },
      ]} stamps={[{ bin: 'E', text: 'impossible', t: tCross + 4, color: RED, bad: true }]} />
      {/* line 6 */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center', fontSize: 80, fontWeight: 900, opacity: runO * (1 - ease(f, tL, 8)) }}>
        <span style={{ color: VIO }}>{run}</span> jumps right
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center', fontSize: 80, fontWeight: 900, opacity: ease(f, tL, 8) }}>
        <span style={{ color: VIO }}>24</span> right, <span style={{ color: RED }}>1</span> left
      </div>
      <Eq2 start={tWorks} />
      <Chime at={tWorks} />
    </>
  );
};
const Eq2: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 270, transform: 'translateX(-50%)', opacity: o, whiteSpace: 'nowrap' }}>
        <Tex tex="24-1=23" size={92} color={OK} />
      </div>
      <Mk x={1290} y={292} ok start={start} size={76} />
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { wf } = wordsOf(scene);
  const tEvery = wf(0, 'every jump');
  const tFlip = wf(0, 'flips');
  const t25 = wf(1, 'twenty five');
  const tEv = wf(1, 'even number');
  const ly = 700;
  const xs = [560, 960, 1360];
  const arc = (x: number) => `M ${960 + (x < 960 ? -60 : 60)} ${ly - 110} Q ${(960 + x) / 2} ${ly - 250} ${x + (x < 960 ? 50 : -50)} ${ly - 130}`;
  return (
    <>
      <Stage>
        <line x1={420} y1={ly} x2={1500} y2={ly} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {xs.map((x) => <line key={x} x1={x} y1={ly - 12} x2={x} y2={ly + 12} stroke={C.ink} strokeWidth={4} />)}
        {[560, 1360].map((x) => {
          const p = ease(f, tFlip, 18);
          return (
            <g key={x}>
              <path d={arc(x)} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
              <Lbl p={[(960 + x) / 2, ly - 275]} text="flip" size={56} color={VIO} o={p} />
            </g>
          );
        })}
      </Stage>
      <Frog x={960} y={ly - 38} sc={0.9} o={F(f, 0, 10)} />
      <Tok cx={960} cy={ly - 250} p="E" size={100} o={F(f, tEvery, 10)} />
      {[560, 1360].map((x, i) => {
        const fl = flip(f, tFlip + 16 + i * 4, 10);
        return <Tok key={x} cx={x} cy={ly - 90} p={fl.after ? 'O' : 'E'} size={100} sx={Math.max(0.02, fl.sx)} o={ease(f, tFlip + 14, 6)} />;
      })}
      <Tag x={960} y={150} center start={tEvery} out={t25} color={VIO} size={56} outline>every jump: odd ↔ even</Tag>
      <Say x={100} y={160} w={1300} start={t25} size={84} weight={900} color={C.ink}>25 flips → always <span style={{ color: ODD }}>odd</span></Say>
      <div style={{ position: 'absolute', left: 1330, top: 330, width: 460, height: 170, boxSizing: 'border-box', background: `${EVEN}1f`, border: `6px solid ${EVEN}`, borderRadius: 28, padding: '10px 22px', opacity: ease(f, tEv, 10) }}>
        <div style={{ fontSize: 54, fontWeight: 900, color: EVEN, letterSpacing: 3 }}>EVEN</div>
        <Lock x={300} y={30} o={ease(f, tEv + 8, 8)} size={90} />
      </div>
    </>
  );
};
