import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import {
  Badge, Card, Fade, ChoiceChip, ChoiceRow, Chime, DOTS, Dot, ERR, Eq, EqRev, GRN, LT, type Key, Lock, MarkIcon, MiniRow, Pick, Race, SLUG, Say, Slot, Strike, TICK, Tag, VIO, posAt, range, win,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const WORD = 'AARDVARK';
const CH = ['420', '840', '1,120', '1,680', '3,360'];
const rowX = (i: number, n: number, size: number, gap: number, cx = 960) => cx - (n * (size + gap) - gap) / 2 + i * (size + gap);
const Abs: React.FC<{ x: number; y: number; o?: number; children: React.ReactNode }> = ({ x, y, o = 1, children }) =>
  o < 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>{children}</div>;

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: number }> = ({ x, y, w, size, start, mark }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    How many arrangements of the letters in the word AARDVARK have {mark !== undefined ? <Mark on={mark}>all three A&apos;s to the left of the K</Mark> : <>all three A&apos;s to the left of the K</>}?
  </Card>
);
const QCardB: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    How many arrangements of the letters in BANANA put every A to the left of the B?
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const q = ease(f, t(0.85), 10);
  return (
    <Bg>
      {[...WORD].map((ch, i) => <LT key={i} ch={ch} x={rowX(i, 8, 120, 16)} y={190} size={120} o={win(f, -12)} />)}
      <Card x={150} y={470} w={700} start={t(0.42)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <Race items={['A', 'A', 'A', '…', 'K']} size={84} />
        <div style={{ fontSize: 46, fontWeight: 800 }}>K after every A</div>
      </Card>
      <Card x={1070} y={470} w={700} start={t(0.74)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <Race items={['D', '…', 'V']} size={84} />
        <div style={{ fontSize: 46, fontWeight: 800 }}>D before V</div>
      </Card>
      <div style={{ position: 'absolute', left: 960, top: 480, transform: `translateX(-50%) scale(${0.7 + 0.3 * q})`, opacity: q, fontSize: 150, fontWeight: 900, color: VIO }}>?</div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={150} w={1680} size={54} start={0} mark={at(scene, 1, 0.45)} />
      {[...WORD].map((ch, i) => <LT key={i} ch={ch} x={rowX(i, 8, 100, 14)} y={420} size={100} o={win(f, -12)} />)}
      <Say x={960} y={540} center start={at(scene, 0, 0.7)} size={46} color={C.muted}>8 letters</Say>
      <ChoiceRow x={250} y={660} items={CH} size={56} start={() => 4} pulse={(i) => at(scene, 2, 0.1 + 0.14 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const SZ_A = 100;
const PO = [0, 1, 5, 2, 6, 3, 4, 7]; // word index -> pile order for AARDVARK
const GROUP = [0, 0, 0, 1, 1, 2, 3, 4];
const pileX = (slot: number, x0: number, size: number, extra: number) => x0 + slot * (size + 8) + GROUP[slot] * extra;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const WY = 430;
  const x0 = 420;
  const t1 = at(scene, 1, 0.1), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0);
  const rdv = new Set([2, 3, 4, 6]);
  const wig = ease(f, t2 + 10, 8) * (1 - ease(f, t3, 8));
  const groupCx = [0, 3, 5, 6, 7].map((s, g) => {
    const n = [3, 2, 1, 1, 1][g];
    return (pileX(s, x0, SZ_A, 56) + pileX(s + n - 1, x0, SZ_A, 56) + SZ_A) / 2;
  });
  const lab = ['×3', '×2', '×1', '×1', '×1'];
  const pile = ease(f, t1, 16) * (1 - ease(f, t3 + 4, 16));
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={34} start={-10} />
      <ChoiceRow x={470} y={285} items={CH} size={40} start={() => -10} />
      {[...WORD].map((ch, i) => {
        const wx = rowX(i, 8, SZ_A, 12);
        const px = pileX(PO.indexOf(i), x0, SZ_A, 56);
        const keys: Key[] = [[0, wx, WY], [t1, wx, WY], [t1 + 18, px, WY], [t3, px, WY], [t3 + 20, wx, WY]];
        const p = posAt(f, keys);
        return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ_A} o={win(f, -12)} rot={rdv.has(i) ? Math.sin((f - t2) * 0.45) * 7 * wig : 0} glow={i === 7 ? ease(f, t3 + 14, 12) : 0} />;
      })}
      {groupCx.map((cx, g) => <Say key={g} x={cx} y={WY + SZ_A + 8} center start={at(scene, 1, 0.2 + 0.12 * g)} end={t2} size={50} color={g === 0 ? GRN : g === 4 ? VIO : C.muted}>{lab[g]}</Say>)}
      <Tag x={(pileX(3, x0, SZ_A, 56) + pileX(6, x0, SZ_A, 56) + SZ_A) / 2} y={WY + SZ_A + 20} center start={at(scene, 2, 0.5)} end={t3} color={C.muted} size={40}>anywhere</Tag>
      <Card x={470} y={690} w={980} start={at(scene, 2, 0.08)} end={t3} color={GRN} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, padding: '10px 28px' }}>
        <span style={{ fontSize: 46, fontWeight: 800 }}>every</span><LT inline ch="A" size={76} /><span style={{ fontSize: 46, fontWeight: 800 }}>sits before the</span><LT inline ch="K" size={76} />
      </Card>
      <Check x={620} y={640} start={at(scene, 3, 0.2)}>AARDVARK counts</Check>
      <Say x={rowX(7, 8, SZ_A, 12) + SZ_A / 2} y={WY + SZ_A + 12} center start={at(scene, 3, 0.55)} size={46} color={VIO}>last</Say>
      <div style={{ opacity: 0 * pile }} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={170} w={1060} size={46} start={0} />
      <ChoiceRow x={130} y={470} items={CH} size={44} start={() => 4} />
      {[...WORD].map((ch, i) => <LT key={i} ch={ch} x={130 + i * 112} y={650} size={100} o={win(f, 4)} />)}
      <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- sol1-total ----------
const S1T: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 96, G = 12, X0 = 110, Y = 250;
  const px = (i: number) => X0 + i * (SZ + G);
  const t1 = at(scene, 1, 0), t3 = at(scene, 3, 0.15), t5 = at(scene, 5, 0.2);
  const dotsFor: Record<number, string> = { 0: DOTS[0], 1: DOTS[1], 5: DOTS[2], 2: DOTS[0], 6: DOTS[1] };
  const aTo: Record<number, number> = { 0: 1, 1: 5, 5: 0 };
  const aLift: Record<number, number> = { 0: 46, 1: -46, 5: 80 };
  const rTo: Record<number, number> = { 2: 6, 6: 2 };
  const RX = 1240;
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.2)} size={40}>count ALL, then keep a share</Tag>
      {[...WORD].map((ch, i) => {
        let keys: Key[] = [[0, px(i), Y]];
        if (aTo[i] !== undefined) keys = [[0, px(i), Y], [t3, px(i), Y], [t3 + 26, px(aTo[i]), Y, aLift[i]]];
        else if (rTo[i] !== undefined) keys = [[0, px(i), Y], [t5, px(i), Y], [t5 + 22, px(rTo[i]), Y, i === 2 ? 50 : -50]];
        const p = posAt(f, keys);
        const dot = f >= t1 && f < at(scene, 6, 0.0) && dotsFor[i] !== undefined ? dotsFor[i] : undefined;
        return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ} dot={dot} o={win(f, -12)} />;
      })}
      {[8, 7, 6].map((n, k) => <Pick key={k} x={px(k) + SZ / 2} y={Y + SZ + 16} n={n} color={VIO} start={at(scene, 1, [0.38, 0.62, 0.82][k])} end={at(scene, 2, 0)} />)}
      <Say x={110} y={Y + SZ + 100} start={at(scene, 1, 0.38)} end={at(scene, 2, 0)} size={34} color={C.muted}>choices for each spot</Say>
      <EqRev x={110} y={470} size={50} start={at(scene, 2, 0.1)} revAt={at(scene, 2, 0.62)} pre="8\times7\times6\times5\times4\times3\times2\times1 =" post="40{,}320" />
      <Eq x={RX} y={170} size={56} start={at(scene, 4, 0.3)} tex="3\times2\times1 = 6" />
      <Tag x={RX + 430} y={177} start={at(scene, 4, 0.72)} size={42}>÷ 6</Tag>
      <Say x={RX} y={240} start={at(scene, 4, 0.3)} size={34} color={C.muted}>orders of the A&apos;s</Say>
      <Eq x={RX} y={310} size={56} start={at(scene, 5, 0.3)} tex="2\times1 = 2" />
      <Tag x={RX + 430} y={317} start={at(scene, 5, 0.6)} size={42}>÷ 2</Tag>
      <Say x={RX} y={380} start={at(scene, 5, 0.3)} size={34} color={C.muted}>orders of the R&apos;s</Say>
      <Eq x={RX} y={450} size={56} start={at(scene, 6, 0.0)} tex="6\times2 = 12" />
      <Card x={RX - 20} y={540} w={660} start={at(scene, 7, 0.05)} color={VIO} style={{ height: 190 }} />
      <EqRev x={RX + 10} y={565} size={64} start={at(scene, 7, 0.08)} revAt={at(scene, 7, 0.62)} pre="\dfrac{40{,}320}{12} =" post="3{,}360" />
      {PERMS.map((p, k) => (
        <Abs key={k} x={110 + (k % 3) * 260} y={580 + Math.floor(k / 3) * 110} o={win(f, at(scene, 4, 0.3 + 0.1 * k), at(scene, 5, 0))}>
          <div style={{ display: 'flex', gap: 6 }}>{p.map((d, j) => <LT key={j} inline ch="A" size={60} dot={DOTS[d]} />)}</div>
        </Abs>
      ))}
      {[[0, 1], [1, 0]].map((p, k) => (
        <Abs key={k} x={110 + k * 260} y={580} o={win(f, at(scene, 5, 0.25 + 0.15 * k), at(scene, 6, 0))}>
          <div style={{ display: 'flex', gap: 6 }}>{p.map((d, j) => <LT key={j} inline ch="R" size={60} dot={DOTS[d]} />)}</div>
        </Abs>
      ))}
    </Bg>
  );
};

// ---------- sol1-share ----------
const CASES = ['KAAA', 'AKAA', 'AAKA', 'AAAK'];
const S1S: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const EX = 'RAKDAVAR';
  const SZ = 110, Y = 210;
  const t5 = at(scene, 5, 0);
  const ak = new Set([1, 2, 4, 6]);
  const dimRDV = ease(f, at(scene, 0, 0.15), 12);
  const x0 = 174, step = 422, RY = 545;
  const rowO = (k: number) => win(f, at(scene, 1, 0.15 + 0.2 * k), at(scene, 4, 0));
  const act = (k: number) => {
    const a = at(scene, 2, 0.12 + 0.17 * k);
    return ease(f, a, 6) * (1 - ease(f, a + at(scene, 2, 0.17) - at(scene, 2, 0), 8));
  };
  const l3 = ease(f, at(scene, 3, 0.1), 12);
  return (
    <Bg>
      {[...EX].map((ch, i) => {
        const isAK = ak.has(i);
        const dim = f < t5 ? (isAK ? 0 : dimRDV) : isAK || ch === 'R' ? ease(f, t5, 12) : 1 - ease(f, t5, 12) + (ch === 'R' ? 1 : 0);
        const dimF = ch === 'D' || ch === 'V' ? (f < t5 ? dimRDV : 1 - ease(f, t5, 12)) : f < t5 ? (ch === 'R' ? dimRDV : 0) : ease(f, t5, 12);
        void dim;
        return <LT key={i} ch={ch} x={rowX(i, 8, SZ, 16)} y={Y} size={SZ} dim={dimF} o={win(f, -12)} />;
      })}
      <Tag x={960} y={395} center start={at(scene, 0, 0.45)} end={at(scene, 1, 0.1)} size={40}>3 A&apos;s + K: 4 spots</Tag>
      {[1, 2, 4, 6].map((i, k) => (
        <Say key={i} x={rowX(i, 8, SZ, 16) + SZ / 2} y={Y + SZ + 8} center start={at(scene, 1, 0.1 + 0.15 * k)} end={at(scene, 4, 0)} size={38} color={C.muted}>{['1st', '2nd', '3rd', '4th'][k]}</Say>
      ))}
      {CASES.map((c, k) => {
        const hi = k === 3 ? l3 : 0;
        const fade = k === 3 ? 1 : 1 - 0.7 * l3;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: x0 + k * step - 14, top: RY - 14, width: 334, height: 100, borderRadius: 24, background: `rgba(33,196,93,${0.16 * hi})`, border: hi > 0.05 ? `5px solid rgba(33,196,93,${hi})` : `5px solid rgba(123,97,255,${0.5 * act(k)})`, opacity: rowO(k) }} />
            <div style={{ opacity: fade }}>
              <MiniRow x={x0 + k * step} y={RY} letters={c} size={72} start={at(scene, 1, 0.15 + 0.2 * k)} end={at(scene, 4, 0)} />
            </div>
            <Say x={x0 + k * step + 153} y={RY + 100} center start={at(scene, 1, 0.2 + 0.2 * k)} end={at(scene, 4, 0)} size={40} color={k === 3 ? C.green : C.muted}>{['1st', '2nd', '3rd', '4th'][k]}</Say>
          </div>
        );
      })}
      {range(3).map((k) => <Say key={k} x={x0 + k * step + 306 + 58 + 4} y={RY - 4} center start={at(scene, 2, 0.45 + 0.1 * k)} end={at(scene, 4, 0)} size={64} color={VIO}>=</Say>)}
      <Say x={960} y={440} center start={at(scene, 2, 0.1)} end={at(scene, 3, 0)} size={46} color={VIO}>swap K ⇄ A</Say>
      <Say x={960} y={730} center start={at(scene, 2, 0.72)} end={at(scene, 3, 0)} size={42} color={C.muted}>all four cases are the same size</Say>
      <Eq x={760} y={392} center size={56} start={at(scene, 3, 0.3)} end={at(scene, 4, 0)} tex="\dfrac{1}{4}" />
      <Say x={850} y={425} start={at(scene, 3, 0.4)} end={at(scene, 4, 0)} size={46}>one case out of four</Say>
      <EqRev x={250} y={470} size={100} start={at(scene, 4, 0.0)} revAt={at(scene, 4, 0.58)} end={t5} pre="\dfrac{3{,}360}{4} =" post="840" />
      <Confetti x={1500} y={620} start={at(scene, 4, 0.8)} seed={7} />
      <Badge x={1500} y={620} start={at(scene, 4, 0.8)} text="B · 840" />
      <Chime at={at(scene, 4, 0.86)} />
      <Tag x={1500} y={440} center start={at(scene, 7, 0.55)} size={38}>K after every A</Tag>
      {/* D before V */}
      <Abs x={150} y={520} o={win(f, at(scene, 5, 0.25), at(scene, 6, 0))}><Race items={['D', '…', 'V']} size={84} o={1} /></Abs>
      <Abs x={560} y={520} o={win(f, at(scene, 5, 0.4), at(scene, 6, 0))}><Race items={['V', '…', 'D']} size={84} /></Abs>
      <Say x={470} y={510} center start={at(scene, 5, 0.4)} end={at(scene, 6, 0)} size={70} color={VIO}>⇄</Say>
      <Eq x={150} y={650} size={64} start={at(scene, 5, 0.62)} end={at(scene, 6, 0)} tex="\dfrac{1}{2}" />
      <Say x={260} y={690} start={at(scene, 5, 0.7)} end={at(scene, 6, 0)} size={44}>one case out of two</Say>
      <Say x={980} y={420} center start={at(scene, 5, 0.1)} end={at(scene, 6, 0.0)} size={150} color={VIO}>?</Say>
      <Eq x={130} y={480} size={80} start={at(scene, 6, 0.1)} tex="\dfrac{3{,}360}{2} = 1{,}680" />
      <Say x={980} y={410} center start={at(scene, 7, 0.05)} size={150} color={VIO}>&gt;</Say>
      <Say x={980} y={600} center start={at(scene, 7, 0.4)} size={46}>twice</Say>
      <Tag x={130} y={695} start={at(scene, 7, 0.2)} size={38}>D before V</Tag>
    </Bg>
  );
};

// ---------- sol2-spots ----------
const SP = (i: number) => 463 + i * 126;
const PICKED = [1, 2, 4, 6];
const S2S: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 112, Y = 240;
  const t3 = at(scene, 3, 0);
  const PICK_ORDER = [4, 1, 6, 2]; // spot index per pick
  const PERMS = [[0, 1, 2, 3], [2, 0, 3, 1], [3, 2, 1, 0]];
  const permAt = [0.04, 0.22, 0.4].map((t) => at(scene, 4, t));
  const perm = f >= permAt[2] ? 2 : f >= permAt[1] ? 1 : f >= permAt[0] ? 0 : -1;
  return (
    <Bg>
      {range(8).map((i) => {
        const picked = PICKED.includes(i);
        const ring = picked && f >= at(scene, 1, 0.3 + 0.15 * PICKED.indexOf(i)) ? GRN : undefined;
        return <Slot key={i} x={SP(i)} y={Y} size={SZ} o={ease(f, at(scene, 0, 0.3 + 0.07 * i), 8)} ring={ring} />;
      })}
      {['A', 'A', 'A', 'K'].map((ch, k) => <LT key={k} ch={ch} x={SP(PICKED[k])} y={Y} size={SZ} o={win(f, at(scene, 2, 0.15 + 0.15 * k), t3)} s={0.7 + 0.3 * ease(f, at(scene, 2, 0.15 + 0.15 * k), 10)} />)}
      <Tag x={960} y={400} center start={at(scene, 1, 0.3)} end={at(scene, 2, 0.3)} size={42}>choose 4 spots</Tag>
      <Fade a={at(scene, 2, 0.6)} b={at(scene, 3, 0)}><Check x={700} y={400} start={at(scene, 2, 0.6)}>only 1 way</Check></Fade>
      {PICK_ORDER.map((sp, k) => <Pick key={k} x={SP(sp) + SZ / 2} y={Y + SZ + 16} n={8 - k} color={DOTS[k]} start={at(scene, 3, 0.25 + 0.14 * k)} end={at(scene, 4, 0)} />)}
      <Eq x={960} y={520} center size={80} start={at(scene, 3, 0.8)} end={at(scene, 4, 0.1)} tex="8\times7\times6\times5" />
      {perm >= 0 &&
        PICKED.map((sp, j) => <Dot key={j} x={SP(sp) + SZ / 2} y={Y + SZ + 24} color={DOTS[PERMS[perm][j]]} size={44} />)}
      <Say x={SP(7) + SZ + 40} y={Y + SZ + 8} start={permAt[2] + 20} size={60} color={C.muted}>…</Say>
      <EqRev x={960} y={470} center size={78} start={at(scene, 5, 0.1)} revAt={at(scene, 5, 0.7)} pre="\dfrac{8\times7\times6\times5}{4\times3\times2\times1} =" post="70" />
      <Say x={960} y={680} center start={at(scene, 5, 0.75)} size={44} color={C.muted}>ways to choose 4 spots</Say>
    </Bg>
  );
};

// ---------- sol2-fill ----------
const S2F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 112, Y = 230;
  const FILL: [number, string][] = [[0, 'R'], [3, 'R'], [5, 'D'], [7, 'V']];
  const t1 = at(scene, 2, 0.15);
  return (
    <Bg>
      {range(8).map((i) => <Slot key={i} x={SP(i)} y={Y} size={SZ} />)}
      {['A', 'A', 'A', 'K'].map((ch, k) => <LT key={k} ch={ch} x={SP(PICKED[k])} y={Y} size={SZ} />)}
      {FILL.map(([sp, ch], k) => {
        let keys: Key[] = [[0, SP(sp), Y]];
        if (k === 0) keys = [[0, SP(0), Y], [t1, SP(0), Y], [t1 + 22, SP(3), Y, 60]];
        if (k === 1) keys = [[0, SP(3), Y], [t1, SP(3), Y], [t1 + 22, SP(0), Y, -60]];
        const p = posAt(f, keys);
        const o = win(f, at(scene, 0, 0.05 + 0.07 * k));
        return <LT key={k} ch={ch} x={p.x} y={p.y} size={SZ} o={o} s={0.7 + 0.3 * o} />;
      })}
      {FILL.map(([sp], k) => <Pick key={k} x={SP(sp) + SZ / 2} y={Y + SZ + 14} n={4 - k} color={VIO} start={at(scene, 0, 0.4 + 0.1 * k)} end={at(scene, 1, 0)} />)}
      <EqRev x={150} y={440} size={64} start={at(scene, 1, 0.05)} revAt={at(scene, 1, 0.6)} pre="4\times3\times2\times1 =" post="24" />
      <EqRev x={150} y={560} size={64} start={at(scene, 2, 0.05)} revAt={at(scene, 2, 0.6)} pre="\dfrac{24}{2} =" post="12" />
      <EqRev x={1000} y={450} size={88} start={at(scene, 3, 0.0)} revAt={at(scene, 3, 0.62)} pre="70 \times 12 =" post="840" postColor={C.green} />
      <Check x={1000} y={600} start={at(scene, 3, 0.7)}>same as Solution 1</Check>
      <Chime at={at(scene, 3, 0.88)} />
      <Card x={260} y={725} w={1400} start={at(scene, 4, 0.3)} color={VIO} style={{ textAlign: 'center', fontSize: 46, fontWeight: 800, padding: '12px 24px' }}>
        Letters in a set order? Choose their spots first.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = at(scene, 3, 0);
  const SZ = 84;
  const TX = 480;
  const ex = 'RADAAKVR';
  const aO = 1 - ease(f, t3 - 4, 10);
  return (
    <Bg>
      {/* card A */}
      <div style={{ opacity: aO }}>
        <ChoiceChip x={130} y={180} letter="A" value="420" start={at(scene, 0, 0.05)} />
        {range(8).map((i) => <Slot key={i} x={TX + i * (SZ + 10)} y={170} size={SZ} o={win(f, at(scene, 0, 0.3 + 0.04 * i), at(scene, 2, 0))} />)}
        <LT ch="K" x={TX + 7 * (SZ + 10)} y={170} size={SZ} o={win(f, at(scene, 0, 0.5), at(scene, 2, 0))} />
        <Lock x={TX + 7 * (SZ + 10) + 44} y={126} start={at(scene, 0, 0.62)} end={at(scene, 2, 0)} size={56} />
        <EqRev x={TX} y={340} size={60} start={at(scene, 1, 0.1)} revAt={at(scene, 1, 0.88)} pre="\dfrac{7\times6\times5\times4\times3\times2\times1}{6\times2} =" post="420" />
        {[...ex].map((ch, i) => <LT key={i} ch={ch} x={TX + i * (SZ + 10)} y={170} size={SZ} o={win(f, at(scene, 2, 0.1 + 0.03 * i))} />)}
        <Say x={TX + 5 * (SZ + 10) + SZ / 2} y={170 + SZ + 6} center start={at(scene, 2, 0.4)} size={38} color={VIO}>6th</Say>
        <MarkIcon ok size={60} x={TX + 8 * (SZ + 10) + 20} y={182} start={at(scene, 2, 0.5)} />
        <Strike x={TX - 10} y={414} w={1050} start={at(scene, 2, 0.75)} />
      </div>
      {/* card C */}
      <Card x={110} y={150} w={1700} start={t3} color={ERR} style={{ height: 160 }} />
      <ChoiceChip x={150} y={192} letter="C" value="1,120" start={t3 + 4} />
      <Abs x={540} y={196} o={win(f, at(scene, 3, 0.45))}><Race items={['K', 'A', 'A']} size={76} /></Abs>
      <Eq x={880} y={160} size={54} start={at(scene, 3, 0.55)} tex="\dfrac{3{,}360}{3} = 1{,}120" />
      <Say x={1500} y={200} start={at(scene, 3, 0.85)} size={44} color={C.muted}>a third</Say>
      <Strike x={870} y={234} w={650} start={at(scene, 5, 0.12)} />
      {/* card D */}
      <Card x={110} y={330} w={1700} start={at(scene, 4, 0)} color={ERR} style={{ height: 160 }} />
      <ChoiceChip x={150} y={372} letter="D" value="1,680" start={at(scene, 4, 0.04)} />
      <Abs x={540} y={376} o={win(f, at(scene, 4, 0.5))}><Race items={['K', 'A']} size={76} /></Abs>
      <Eq x={880} y={340} size={54} start={at(scene, 4, 0.6)} tex="\dfrac{3{,}360}{2} = 1{,}680" />
      <Strike x={870} y={414} w={650} start={at(scene, 5, 0.2)} />
      {/* race of four */}
      <Abs x={150} y={525} o={win(f, at(scene, 5, 0.3))}><Race items={['A', 'A', 'A', 'K']} size={80} /></Abs>
      <Say x={540} y={538} start={at(scene, 5, 0.42)} size={44}>4 letters in the race</Say>
      <Eq x={1060} y={505} size={60} start={at(scene, 5, 0.72)} tex="\Rightarrow\ \dfrac{1}{4}" />
      {/* card E */}
      <Card x={110} y={660} w={1700} start={at(scene, 6, 0)} color={ERR} style={{ height: 120, padding: 0 }} />
      <ChoiceChip x={150} y={680} letter="E" value="3,360" start={at(scene, 6, 0.04)} />
      <Say x={620} y={686} start={at(scene, 6, 0.45)} size={46}>every arrangement, rule or not</Say>
      <Strike x={610} y={718} w={820} start={at(scene, 6, 0.8)} />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCardB x={140} y={180} w={1640} size={56} start={0} />
      {[...'BANANA'].map((ch, i) => <LT key={i} ch={ch} x={rowX(i, 6, 120, 16)} y={470} size={120} o={win(f, at(scene, 0, 0.3 + 0.06 * i))} />)}
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCardB x={120} y={170} w={1060} size={46} start={0} />
      {[...'BANANA'].map((ch, i) => <LT key={i} ch={ch} x={130 + i * 116} y={520} size={104} o={win(f, 4)} />)}
      <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const WY = 190, SZ = 90;
  const W = 'BANANA';
  const PO2 = [1, 3, 5, 2, 4, 0];
  const G2 = [0, 0, 0, 1, 1, 2];
  const x0 = 622;
  const t0 = at(scene, 0, 0.4);
  const out = at(scene, 2, 0);
  const pileX2 = (s: number) => x0 + s * (SZ + 8) + G2[s] * 56;
  const gcx = [[0, 2], [3, 4], [5, 5]].map(([a, b]) => (pileX2(a) + pileX2(b) + SZ) / 2);
  const SPX = (i: number) => rowX(i, 6, 100, 12);
  const chosen = [1, 2, 4, 5];
  const l4 = at(scene, 4, 0), l5 = at(scene, 5, 0);
  return (
    <Bg>
      {[...W].map((ch, i) => {
        const wx = rowX(i, 6, SZ, 12);
        const p = posAt(f, [[0, wx, WY], [t0, wx, WY], [t0 + 18, pileX2(PO2.indexOf(i)), WY]]);
        return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ} o={win(f, -12, out)} />;
      })}
      <Tag x={130} y={205} start={0} end={out} size={40}>6 letters</Tag>
      {gcx.map((cx, g) => <Say key={g} x={cx} y={WY + SZ + 6} center start={at(scene, 0, 0.55 + 0.1 * g)} end={out} size={46} color={g === 0 ? GRN : g === 2 ? VIO : C.muted}>{['×3', '×2', '×1'][g]}</Say>)}
      <EqRev x={420} y={395} size={66} start={at(scene, 1, 0.0)} revAt={at(scene, 1, 0.38)} end={out} pre="6\times5\times4\times3\times2\times1 =" post="720" />
      <EqRev x={420} y={525} size={66} start={at(scene, 1, 0.5)} revAt={at(scene, 1, 0.9)} end={out} pre="\dfrac{720}{6\times2} =" post="60" />
      {['BAAA', 'ABAA', 'AABA', 'AAAB'].map((c, k) => {
        const x = 117 + k * 444;
        const l3 = ease(f, at(scene, 2, 0.62), 12);
        const hi = k === 3 ? l3 : 0;
        return (
          <div key={k} style={{ opacity: win(f, -1, at(scene, 3, 0)) }}>
            <div style={{ position: 'absolute', left: x - 14, top: 286, width: 382, height: 112, borderRadius: 24, background: `rgba(33,196,93,${0.16 * hi})`, border: hi > 0.05 ? `5px solid rgba(33,196,93,${hi})` : '5px solid transparent', opacity: win(f, at(scene, 2, 0.1 + 0.12 * k)) }} />
            <div style={{ opacity: k === 3 ? 1 : 1 - 0.7 * l3 }}>
              <MiniRow x={x} y={300} letters={c} size={84} start={at(scene, 2, 0.1 + 0.12 * k)} end={at(scene, 3, 0)} />
            </div>
          </div>
        );
      })}
      <Eq x={800} y={470} center size={80} start={at(scene, 2, 0.7)} end={at(scene, 3, 0)} tex="\dfrac{1}{4}" />
      <Say x={900} y={515} start={at(scene, 2, 0.78)} end={at(scene, 3, 0)} size={46}>one case out of four</Say>
      <EqRev x={300} y={380} size={100} start={at(scene, 3, 0.05)} revAt={at(scene, 3, 0.6)} end={l4} pre="\dfrac{60}{4} =" post="15" />
      <Confetti x={1450} y={520} start={at(scene, 3, 0.86)} seed={11} />
      <Badge x={1450} y={520} start={at(scene, 3, 0.86)} end={l4} text="15" />
      <Chime at={at(scene, 3, 0.9)} />
      {range(6).map((i) => <Slot key={i} x={SPX(i)} y={190} size={100} o={win(f, l4)} ring={chosen.includes(i) && f >= at(scene, 4, 0.15 + 0.04 * chosen.indexOf(i)) ? GRN : undefined} />)}
      {['A', 'A', 'A', 'B'].map((ch, k) => <LT key={k} ch={ch} x={SPX(chosen[k])} y={190} size={100} o={win(f, l5 + 4 + 5 * k)} s={0.7 + 0.3 * win(f, l5 + 4 + 5 * k)} />)}
      {[0, 3].map((sp, k) => <LT key={k} ch="N" x={SPX(sp)} y={190} size={100} o={win(f, at(scene, 6, 0.35 + 0.1 * k))} s={0.7 + 0.3 * win(f, at(scene, 6, 0.35 + 0.1 * k))} />)}
      <EqRev x={960} y={440} center size={78} start={at(scene, 5, 0.1)} revAt={at(scene, 5, 0.85)} pre="\dfrac{6\times5\times4\times3}{4\times3\times2\times1} =" post="15" />
      <Tag x={960} y={330} center start={at(scene, 6, 0.55)} size={42}>1 way</Tag>
      <Check x={760} y={680} start={at(scene, 6, 0.8)}>15 again</Check>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={260} y={160} w={1400} start={at(scene, 0, 0.1)} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.35, padding: '22px 40px', textAlign: 'center' }}>
        Count every arrangement, divide out repeats, then keep the share that fits.
      </Card>
      {[...WORD].map((ch, i) => <LT key={i} ch={ch} x={rowX(i, 8, 100, 14)} y={390} size={100} o={win(f, at(scene, 0, 0.4 + 0.04 * i))} />)}
      <Abs x={330} y={590} o={win(f, at(scene, 1, 0.25))}><Race items={['A', 'A', 'A', 'K']} size={88} /></Abs>
      <Say x={760} y={605} start={at(scene, 1, 0.5)} size={46}>last of 4</Say>
      <Eq x={1080} y={575} size={76} start={at(scene, 1, 0.65)} tex="\Rightarrow\ \dfrac{1}{4}" />
      <SignOff start={at(scene, 2, 0.1)} text="Try BANANA again without me!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': S1T,
  'sol1-share': S1S,
  'sol2-spots': S2S,
  'sol2-fill': S2F,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the word, an arrow from the A tiles to the K, and a big question mark ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">K After</span>, <span key="b">Every <span style={{ color: VIO }}>A?</span></span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      {[...WORD].map((ch, i) => {
        const solid = ch === 'A' || ch === 'K';
        return (
          <g key={i}>
            <rect x={14 + i * 82} y={330} width={74} height={74} rx={15} fill={ch === 'A' ? GRN : ch === 'K' ? VIO : '#fff'} stroke={solid ? 'none' : '#c4cad6'} strokeWidth={4} />
            <text x={51 + i * 82} y={384} textAnchor="middle" fontSize={50} fontWeight={900} fill={solid ? '#fff' : C.ink}>{ch}</text>
          </g>
        );
      })}
      <path d="M 70 310 Q 330 120 590 296" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" />
      <path d="M 566 262 L 598 306 L 546 312 Z" fill={VIO} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      <text x={600} y={200} textAnchor="middle" fontSize={170} fontWeight={900} fill={VIO}>?</text>
    </svg>
  </ThumbFrame>
);
