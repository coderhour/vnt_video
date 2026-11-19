import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import {
  Arrow, Badge, Block, Bracket, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, EqSeq, GRN, type Key, LT, MarkIcon, Pick, SLUG, Say, Stamp, Strike, TICK, Tag, VIO, Venn, posAt, vennGeom, win,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const WORD = 'ADDRESS';
const VWORD = 'COFFEE';
const VP: [string, string] = ['F', 'E'];
const CH = ['540', '600', '660', '900', '1,260'];
const AMBER = '#f59f0a';
const OKc = C.green;
const rowX = (i: number, n: number, size: number, gap: number, cx = 960) => cx - (n * (size + gap) - gap) / 2 + i * (size + gap);
const Abs: React.FC<{ x: number; y: number; o?: number; children: React.ReactNode }> = ({ x, y, o = 1, children }) =>
  o < 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>{children}</div>;
const Box: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) =>
  o < 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 28, background: '#efe3c8', border: '6px solid #c9b48a', boxShadow: '0 8px 22px rgba(30,40,80,0.12)', opacity: o, boxSizing: 'border-box' }} />;

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: number }> = ({ x, y, w, size, start, mark }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px', textWrap: 'balance' }}>
    How many arrangements of the letters in the word ADDRESS have {mark !== undefined ? <Mark on={mark}>the two D&apos;s apart and the two S&apos;s apart</Mark> : <>the two D&apos;s apart and the two S&apos;s apart</>}?
  </Card>
);
const QCardB: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    How many arrangements of the letters in COFFEE keep the two F&apos;s apart and the two E&apos;s apart?
  </Card>
);

const Mailbox: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg width={300} height={320} viewBox="0 0 300 320" style={{ position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible' }}>
    <rect x={105} y={180} width={30} height={140} rx={6} fill="#b08a5a" />
    <rect x={200} y={20} width={14} height={90} rx={4} fill="#8a91a0" />
    <rect x={200} y={20} width={64} height={38} rx={6} fill={ERR} />
    <path d="M20 180 V100 a100 80 0 0 1 200 0 V180 Z" fill="#cfd6e4" stroke="#9aa5bb" strokeWidth={6} />
    <rect x={60} y={112} width={120} height={16} rx={8} fill="#8a91a0" />
  </svg>
);

const Shuffle: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <svg width={240} height={130} viewBox="0 0 240 130" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
    <path d="M24 56 C 70 0, 160 0, 204 46" stroke={VIO} strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M208 18 L212 62 L170 52 Z" fill={VIO} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
    <path d="M216 76 C 170 130, 80 130, 36 84" stroke={GRN} strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M32 112 L28 68 L70 78 Z" fill={GRN} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const SZ = 120, G = 16, X0 = rowX(0, 7, SZ, G), Y = 215;
  const q = ease(f, t(0.85), 10);
  const br = ease(f, t(0.78), 12);
  return (
    <Bg>
      <Mailbox x={110} y={150} />
      <Box x={X0 - 40} y={Y - 25} w={7 * SZ + 6 * G + 80} h={SZ + 50} />
      {[...WORD].map((ch, i) => <LT key={i} ch={ch} x={X0 + i * (SZ + G)} y={Y} size={SZ} o={win(f, -12)} />)}
      <Bracket x0={X0 + 1 * (SZ + G)} x1={X0 + 2 * (SZ + G) + SZ} y={Y + SZ + 40} o={br} />
      <Bracket x0={X0 + 5 * (SZ + G)} x1={X0 + 6 * (SZ + G) + SZ} y={Y + SZ + 40} o={br} />
      <Tag x={960} y={Y + SZ + 110} center start={t(0.06)} size={46}>7 tiles</Tag>
      <Abs x={1520} y={200} o={ease(f, t(0.5), 10)}><Shuffle x={0} y={0} /></Abs>
      <div style={{ position: 'absolute', left: 1640, top: 300, transform: `scale(${0.7 + 0.3 * q})`, opacity: q, fontSize: 160, fontWeight: 900, color: VIO }}>?</div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={150} w={1680} size={54} start={0} mark={at(scene, 1, 0.3)} />
      {[...WORD].map((ch, i) => <LT key={i} ch={ch} x={rowX(i, 7, 100, 14)} y={400} size={100} o={win(f, -12)} />)}
      <Say x={960} y={530} center start={at(scene, 0, 0.55)} size={46} color={C.muted}>7 tiles</Say>
      <ChoiceRow x={410} y={650} items={CH} size={56} start={() => 4} pulse={(i) => at(scene, 2, 0.1 + 0.14 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const GROUP = [0, 1, 1, 2, 3, 4, 4];
const SZ_A = 100;
const pileX = (slot: number, x0: number, extra: number) => x0 + slot * (SZ_A + 8) + GROUP[slot] * extra;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const WY = 430;
  const x0 = 470;
  const t1 = at(scene, 1, 0.04), t2 = at(scene, 2, 0);
  const lab = ['×1', '×2', '×1', '×1', '×2'];
  const gs = [[0, 0], [1, 2], [3, 3], [4, 4], [5, 6]];
  const wx = (i: number) => rowX(i, 7, SZ_A, 12);
  const PT = [0.56, 0.86];
  const pulse = (k: number) => ease(f, at(scene, 2, PT[k]), 6) * (1 - ease(f, at(scene, 2, PT[k]) + 8, 14));
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={34} start={-10} />
      <ChoiceRow x={470} y={285} items={CH} size={40} start={() => -10} />
      {[...WORD].map((ch, i) => {
        const px = pileX(i, x0, 56);
        const keys: Key[] = [[0, wx(i), WY], [t1, wx(i), WY], [t1 + 18, px, WY], [t2, px, WY], [t2 + 20, wx(i), WY]];
        const p = posAt(f, keys);
        return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ_A} o={win(f, -12)} />;
      })}
      {gs.map(([a, b], g) => (
        <Say key={g} x={(pileX(a, x0, 56) + pileX(b, x0, 56) + SZ_A) / 2} y={WY + SZ_A + 8} center start={at(scene, 1, [0.1, 0.3, 0.5, 0.6, 0.85][g])} end={t2} size={50} color={g === 1 ? GRN : g === 4 ? VIO : C.muted}>{lab[g]}</Say>
      ))}
      <Bracket x0={wx(1)} x1={wx(2) + SZ_A} y={WY + SZ_A + 16} o={ease(f, at(scene, 2, 0.5), 10)} pulse={pulse(0)} />
      <Bracket x0={wx(5)} x1={wx(6) + SZ_A} y={WY + SZ_A + 16} o={ease(f, at(scene, 2, 0.5), 10)} pulse={pulse(1)} />
      <MarkIcon ok={false} size={78} x={wx(6) + SZ_A + 40} y={WY + 11} start={at(scene, 2, 0.66)} />
      <Say x={wx(6) + SZ_A + 140} y={WY + 22} start={at(scene, 2, 0.66)} size={58} color={ERR}>fails</Say>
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
  const tD = at(scene, 2, 0.12), tS = at(scene, 2, 0.66), tSub = at(scene, 2, 0.92);
  const sub = (i: number) => (f >= at(scene, 1, 0.05) && f < tSub ? ([1, 2, 5, 6].includes(i) ? (i < 3 ? i : i - 4) : undefined) : undefined);
  const swapTo: Record<number, number> = { 1: 2, 2: 1, 5: 6, 6: 5 };
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.2)} size={40}>count ALL, then take away the touching ones</Tag>
      {[...WORD].map((ch, i) => {
        let keys: Key[] = [[0, px(i), Y]];
        if (swapTo[i] !== undefined) {
          const t = i < 3 ? tD : tS;
          keys = [[0, px(i), Y], [t, px(i), Y], [t + 26, px(swapTo[i]), Y, i === 1 || i === 5 ? 46 : -46]];
        }
        const p = posAt(f, keys);
        return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ} sub={sub(i)} o={win(f, -12)} />;
      })}
      <Check x={940} y={272} start={tSub}>same word</Check>
      <EqRev x={110} y={410} size={56} start={at(scene, 1, 0.26)} revAt={at(scene, 1, 0.8)} pre="7\times6\times5\times4\times3\times2\times1 =" post="5{,}040" />
      <Card x={110} y={535} w={940} start={at(scene, 3, 0.05)} color={VIO} style={{ height: 260 }} />
      <Say x={140} y={548} start={at(scene, 3, 0.05)} size={38} color={C.muted}>all arrangements</Say>
      <EqSeq x={140} y={625} size={60} segs={[{ tex: '\\dfrac{5{,}040}{2\\times2}', a: at(scene, 3, 0.12) }, { tex: '\\ =\\ \\dfrac{5{,}040}{4}', a: at(scene, 3, 0.5) }, { tex: '\\ =\\ 1{,}260', a: at(scene, 3, 0.8) }]} />
    </Bg>
  );
};

// ---------- sol1-glue ----------
const S1G: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 100, X0 = 110, Y = 250;
  const ix = (i: number) => X0 + i * 140; // spread, 7 tiles
  const fx = [X0, X0 + 140, X0 + 240, X0 + 380, X0 + 520, X0 + 660, X0 + 800]; // D glued
  const gx = [X0, X0 + 140, X0 + 280, X0 + 420, X0 + 560, X0 + 700, X0 + 800]; // S glued
  const t0 = at(scene, 0, 0.35), t3 = at(scene, 3, 0.05);
  const gD = ease(f, t0 + 22, 10) * (1 - ease(f, t3, 10));
  const gS = ease(f, t3 + 24, 10);
  const pieceCx = [X0 + 50, X0 + 240, X0 + 430, X0 + 570, X0 + 710, X0 + 850];
  return (
    <Bg>
      {[...WORD].map((ch, i) => {
        const keys: Key[] = [[0, ix(i), Y], [t0, ix(i), Y], [t0 + 22, fx[i], Y], [t3, fx[i], Y], [t3 + 24, gx[i], Y]];
        const p = posAt(f, keys);
        return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ} o={win(f, -12)} />;
      })}
      <Block ch="D" x={fx[1]} y={Y} size={SZ} g={gD} tiles={false} />
      <Block ch="S" x={gx[5]} y={Y} size={SZ} g={gS} tiles={false} />
      <Tag x={fx[1] + SZ} y={168} center color={ERR} start={at(scene, 0, 0.8)} end={t3} size={42}>D&apos;s touch</Tag>
      <Tag x={gx[5] + SZ} y={168} center color={ERR} start={t3 + 26} size={42}>S&apos;s touch</Tag>
      {pieceCx.map((cx, k) => <Pick key={k} x={cx} y={Y + SZ + 22} n={k + 1} color={VIO} start={at(scene, 1, 0.2 + 0.12 * k)} end={at(scene, 2, 0)} />)}
      <EqRev x={110} y={440} size={60} start={at(scene, 2, 0.05)} revAt={at(scene, 2, 0.45)} end={t3} pre="6\times5\times4\times3\times2\times1 =" post="720" />
      <EqRev x={110} y={560} size={66} start={at(scene, 2, 0.56)} revAt={at(scene, 2, 0.86)} end={t3} pre="\dfrac{720}{2} =" post="360" />
      <Tag x={520} y={605} color={ERR} start={at(scene, 2, 0.88)} end={t3} size={42}>D&apos;s touch</Tag>
      <Card x={110} y={450} w={640} start={at(scene, 3, 0.75)} style={{ display: 'flex', alignItems: 'center', gap: 28, height: 160 }}>
        <div style={{ fontSize: 100, fontWeight: 900, color: ERR }}>360</div>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>S&apos;s touch</div>
      </Card>
    </Bg>
  );
};

// ---------- sol1-overlap ----------
const VX = { x: 110, y: 160, w: 830, h: 600, r: 245, d: 240 };
const S1O: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy } = vennGeom(VX);
  const l5 = at(scene, 5, 0), l6 = at(scene, 6, 0);
  const rev = at(scene, 6, 0.25);
  const lens = ease(f, at(scene, 0, 0.7), 14) * 0.6 + ease(f, at(scene, 4, 0.7), 14) * 0.4;
  const RP = 990;
  const wordO = ease(f, at(scene, 1, 0.12), 12);
  const wy = cy - 122 + (1 - wordO) * -40;
  return (
    <Bg>
      <Confetti x={1400} y={560} start={at(scene, 6, 0.7)} seed={7} />
      <Venn id="s1o" {...VX} lens={lens} />
      <Eq x={cx} y={165} center size={56} start={0} tex="1{,}260" />
      <Say x={cx - 245} y={cy - 125} center start={at(scene, 0, 0.12)} size={44} color={GRN}>D&apos;s</Say>
      <Say x={cx - 245} y={cy - 80} center start={at(scene, 0, 0.12)} size={44} color={GRN}>touch</Say>
      <Say x={cx - 245} y={cy - 20} center start={at(scene, 0, 0.3)} size={84} color={GRN} weight={900}>360</Say>
      <Say x={cx + 245} y={cy - 125} center start={at(scene, 0, 0.14)} size={44} color={VIO}>S&apos;s</Say>
      <Say x={cx + 245} y={cy - 80} center start={at(scene, 0, 0.14)} size={44} color={VIO}>touch</Say>
      <Say x={cx + 245} y={cy - 20} center start={at(scene, 0, 0.36)} size={84} color={VIO} weight={900}>360</Say>
      <Say x={cx} y={wy + 4} center start={at(scene, 1, 0.12)} size={38} color={C.ink} weight={900}>ADDRESS</Say>
      <Stamp x={cx - 52} y={cy - 38} sign="-" start={at(scene, 1, 0.45)} end={l5} size={64} />
      <Stamp x={cx + 52} y={cy - 38} sign="-" start={at(scene, 1, 0.8)} end={l5} size={64} />
      <Say x={cx} y={cy + 20} center start={at(scene, 3, 0.86)} size={84} color={C.ink} weight={900}>120</Say>
      <Stamp x={cx} y={cy + 150} sign="+" start={at(scene, 4, 0.72)} size={84} />

      <EqSeq x={RP} y={185} size={54} segs={[{ tex: '1{,}260 - 360 - 360', a: at(scene, 0, 0.45) }, { tex: '\\ +\\ 120', a: at(scene, 5, 0.78) }]} />
      <Abs x={RP} y={290} o={win(f, at(scene, 2, 0.5), l5)}>
        <div style={{ position: 'relative', height: 90, width: 700 }}>
          <Block ch="D" x={0} y={0} size={80} g={ease(f, at(scene, 2, 0.55), 12)} />
          <Block ch="S" x={184} y={0} size={80} g={ease(f, at(scene, 2, 0.72), 12)} />
          {['A', 'R', 'E'].map((ch, i) => <LT key={ch} ch={ch} x={368 + i * 104} y={0} size={80} />)}
        </div>
      </Abs>
      <Tag x={RP} y={398} start={at(scene, 2, 0.58)} end={l5} size={40}>5 pieces</Tag>
      <EqRev x={RP} y={470} size={56} start={at(scene, 3, 0.26)} revAt={at(scene, 3, 0.86)} end={l5} pre="5\times4\times3\times2\times1 =" post="120" />
      <Tag x={RP} y={590} color={OKc} start={at(scene, 4, 0.7)} end={l5} size={40}>taken away twice → add back once</Tag>
      <EqRev x={RP} y={290} size={96} start={at(scene, 6, 0.05)} revAt={rev} pre="=" post="660" />
      <Badge x={1400} y={600} start={at(scene, 6, 0.7)} text="C · 660" />
      <Chime at={at(scene, 6, 0.9)} />
    </Bg>
  );
};

// ---------- sol2-gaps ----------
const S2G: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 100, Y = 300;
  const cx7 = (i: number) => 110 + i * 112; // word
  const cc = (k: number) => 110 + k * 112; // five tiles, compact
  const sx = (k: number) => 180 + k * 170; // five tiles with gaps
  const fx = (j: number) => 110 + j * 114; // D A R E D S S
  const t0 = at(scene, 0, 0.32), t2 = at(scene, 2, 0.1), t3a = at(scene, 3, 0.5), t3b = at(scene, 3, 0.67), t4 = at(scene, 4, 0.05);
  const idxFive: Record<number, number> = { 0: 0, 3: 1, 4: 2, 5: 3, 6: 4 };
  const finalJ = [1, 2, 3, 5, 6];
  const gapsO = (k: number) => ease(f, at(scene, 2, 0.12 + 0.07 * k), 8) * (1 - ease(f, t3a, 8));
  const dsub = f >= t4 ? 1 : 0;
  const dSide = [{ x: 1100, y: Y }, { x: 1230, y: Y }];
  return (
    <Bg>
      <Tag x={110} y={215} start={at(scene, 0, 0.5)} end={t2} size={40}>5 tiles</Tag>
      {[...WORD].map((ch, i) => {
        if (i === 1 || i === 2) {
          const k = i - 1;
          const tl = k === 0 ? t3a : t3b;
          const keys: Key[] = [[0, cx7(i), Y], [t0, cx7(i), Y], [t0 + 24, dSide[k].x, dSide[k].y, 70], [tl, dSide[k].x, dSide[k].y], [tl + 26, fx(k === 0 ? 0 : 4), Y, 60]];
          const p = posAt(f, keys);
          return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ} sub={dsub ? k + 1 : undefined} o={win(f, -12)} />;
        }
        const k = idxFive[i];
        const keys: Key[] = [[0, cx7(i), Y], [t0, cx7(i), Y], [t0 + 24, cc(k), Y], [t2, cc(k), Y], [t2 + 24, sx(k), Y], [t3a, sx(k), Y], [t3a + 24, fx(finalJ[k]), Y]];
        const p = posAt(f, keys);
        return <LT key={i} ch={ch} x={p.x} y={p.y} size={SZ} o={win(f, -12)} />;
      })}
      {[0, 1, 2, 3, 4, 5].map((k) => <Arrow key={k} x={145 + k * 170} y={222} color={k === 0 || k === 5 ? AMBER : VIO} o={gapsO(k)} />)}
      <Tag x={110} y={150} start={at(scene, 2, 0.3)} end={t3a} size={40}>6 gaps</Tag>
      <Say x={570} y={420} center start={at(scene, 2, 0.7)} end={t3a} size={44} color={C.muted}>4 in between</Say>
      <Tag x={fx(0) + 50} y={215} center start={t3a + 20} end={t3b} size={40}>6 choices</Tag>
      <Tag x={fx(4) + 50} y={215} center start={t3b + 20} end={at(scene, 4, 0)} size={40}>5 choices</Tag>
      <Eq x={1000} y={290} size={70} start={at(scene, 3, 0.84)} end={at(scene, 4, 0.66)} tex="6\times5" />
      <EqRev x={1000} y={270} size={70} start={at(scene, 4, 0.68)} revAt={at(scene, 4, 0.87)} pre="\dfrac{6\times5}{2} =" post="15" />
      <EqRev x={110} y={600} size={56} start={at(scene, 1, 0.06)} revAt={at(scene, 1, 0.3)} pre="5\times4\times3\times2\times1 =" post="120" />
      <EqRev x={110} y={690} size={56} start={at(scene, 1, 0.58)} revAt={at(scene, 1, 0.92)} pre="\dfrac{120}{2} =" post="60" />
      {/* L4: the same two gaps, filled in the other order */}
      <Say x={480} y={402} center start={t4 + 6} size={56} color={C.muted}>=</Say>
      {[...'DAREDSS'].map((ch, j) => {
        const tone = ch === 'D' ? (j === 0 ? 2 : 1) : undefined;
        return <LT key={j} ch={ch} x={fx(j)} y={470} size={SZ} sub={tone} o={win(f, t4 + 6)} />;
      })}
      <EqRev x={1000} y={540} size={70} start={at(scene, 5, 0.05)} revAt={at(scene, 5, 0.56)} pre="60\times15 =" post="900" />
      <Check x={1000} y={680} start={at(scene, 5, 0.74)}>D&apos;s apart</Check>
    </Bg>
  );
};

// ---------- sol2-fix ----------
const S2F: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 100, Y = 300;
  const fx = (j: number) => 110 + j * 114; // D A R E D S S
  const nx = [110, 224, 338, 452]; // A R E, SS (glued) compact: 4th = first S
  const sx = [180, 350, 520, 690]; // A R E SS, spread
  const tG = at(scene, 0, 0.5), tR = at(scene, 0, 0.64), t2 = at(scene, 2, 0.08);
  const gS = ease(f, tG + 10, 10);
  const keyed = (i: number): Key[] => {
    // i: 0 D, 1 A, 2 R, 3 E, 4 D, 5 S, 6 S
    if (i === 0 || i === 4) return [[0, fx(i), Y], [tR, fx(i), Y]];
    const k = i === 5 ? 3 : i === 6 ? 3 : i - 1;
    const compact = i === 6 ? nx[3] + SZ : nx[k];
    const spread = i === 6 ? sx[3] + SZ : sx[k];
    return [[0, fx(i), Y], [tG, fx(i), Y], [tG + 10, i === 6 ? fx(5) + SZ : fx(i), Y], [tR, i === 6 ? fx(5) + SZ : fx(i), Y], [tR + 24, compact, Y], [t2, compact, Y], [t2 + 24, spread, Y]];
  };
  const dO = 1 - ease(f, tR, 14);
  return (
    <Bg>
      {[...'DAREDSS'].map((ch, i) => {
        const p = posAt(f, keyed(i));
        const isD = i === 0 || i === 4;
        return <LT key={i} ch={ch} x={p.x} y={p.y - (isD ? 60 * (1 - dO) : 0)} size={SZ} o={win(f, -12) * (isD ? dO : 1)} />;
      })}
      <Bracket x0={fx(5)} x1={fx(6) + SZ} y={Y + SZ + 12} o={ease(f, at(scene, 0, 0.25), 10) * (1 - ease(f, tG, 8))} />
      {/* glue outline / clip follow the S pair */}
      {(() => {
        const x = f < tR ? fx(5) : f < t2 ? nx[3] : sx[3];
        const p = f < tR ? x : posAt(f, [[tR, fx(5), Y], [tR + 24, nx[3], Y], [t2, nx[3], Y], [t2 + 24, sx[3], Y]]).x;
        return <Block ch="S" x={p} y={Y} size={SZ} g={gS} tiles={false} />;
      })()}
      {[0, 1, 2, 3, 4].map((k) => {
        const ax = k < 4 ? sx[k] - 35 : sx[3] + 2 * SZ + 35;
        return <Arrow key={k} x={ax} y={222} color={k === 0 || k === 4 ? AMBER : VIO} o={ease(f, at(scene, 2, 0.1 + 0.08 * k), 8)} />;
      })}
      <EqRev x={110} y={480} size={60} start={at(scene, 1, 0.2)} revAt={at(scene, 1, 0.76)} pre="4\times3\times2\times1 =" post="24" />
      <EqRev x={110} y={595} size={64} start={at(scene, 2, 0.57)} revAt={at(scene, 2, 0.9)} pre="\dfrac{5\times4}{2} =" post="10" />
      <EqRev x={1000} y={300} size={70} start={at(scene, 3, 0.06)} revAt={at(scene, 3, 0.3)} pre="24\times10 =" post="240" />
      <EqRev x={1000} y={420} size={70} start={at(scene, 3, 0.47)} revAt={at(scene, 3, 0.81)} pre="900 - 240 =" post="660" postColor={OKc} />
      <Check x={1000} y={560} start={at(scene, 3, 0.9)}>same as Solution 1</Check>
      <Chime at={at(scene, 3, 0.95)} />
      <Tag x={1000} y={650} start={at(scene, 4, 0.55)} size={40}>must stay apart? use the gaps</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const CARDS = { A: { x: 100, y: 150, h: 330 }, B: { x: 1010, y: 150, h: 330 }, D: { x: 100, y: 520, h: 290 }, E: { x: 1010, y: 520, h: 290 } };
const CW = 880;
const MiniVenn: React.FC<{ x: number; y: number; id: string; o?: number; union?: number; outside?: number; lens?: number }> = ({ x, y, id, o = 1, union = 0, outside = 0, lens = 0 }) => (
  <Venn id={id} x={x} y={y} w={290} h={150} r={56} d={72} o={o} union={union} outside={outside} lens={lens} />
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = CARDS.A, B = CARDS.B, D = CARDS.D, E = CARDS.E;
  const vA = vennGeom({ x: A.x + 30, y: A.y + 150, w: 290, h: 150, r: 56, d: 72 });
  const vB = vennGeom({ x: B.x + 30, y: B.y + 150, w: 290, h: 150, r: 56, d: 72 });
  const l3 = ease(f, at(scene, 3, 0.6), 14);
  return (
    <Bg>
      {/* A */}
      <Card x={A.x} y={A.y} w={CW} start={at(scene, 0, 0)} color={ERR} style={{ height: A.h }} />
      <ChoiceChip x={A.x + 24} y={A.y + 28} letter="A" value="540" start={at(scene, 0, 0.08)} size={56} />
      <Eq x={A.x + 245} y={A.y + 36} size={46} start={at(scene, 0, 0.4)} tex="1{,}260 - 360 - 360 = 540" />
      <MiniVenn x={A.x + 30} y={A.y + 150} id="tva" o={win(f, at(scene, 1, 0.12))} />
      <Stamp x={vA.cx - 18} y={vA.cy - 4} sign="-" start={at(scene, 1, 0.3)} size={42} />
      <Stamp x={vA.cx + 18} y={vA.cy + 28} sign="-" start={at(scene, 1, 0.45)} size={42} />
      <Eq x={A.x + 400} y={A.y + 175} size={84} color={OKc} start={at(scene, 1, 0.72)} tex="+120" />
      <Strike x={A.x + 240} y={A.y + 62} w={600} start={at(scene, 1, 0.86)} />
      {/* B */}
      <Card x={B.x} y={B.y} w={CW} start={at(scene, 2, 0)} color={ERR} style={{ height: B.h }} />
      <ChoiceChip x={B.x + 24} y={B.y + 28} letter="B" value="600" start={at(scene, 2, 0.06)} size={56} />
      <Eq x={B.x + 245} y={B.y + 36} size={46} start={at(scene, 2, 0.34)} tex="360 + 360 - 120 = 600" />
      <MiniVenn x={B.x + 30} y={B.y + 150} id="tvb" o={win(f, at(scene, 2, 0.35))} union={ease(f, at(scene, 2, 0.6), 14)} outside={l3} />
      <Say x={B.x + 350} y={B.y + 190} start={at(scene, 2, 0.78)} end={at(scene, 3, 0)} size={44} color={ERR}>some twins touch</Say>
      <Tag x={B.x + 350} y={B.y + 165} color={ERR} start={at(scene, 3, 0.3)} size={40}>BAD pile</Tag>
      <Say x={B.x + 350} y={B.y + 240} start={at(scene, 3, 0.62)} size={50} color={OKc}>good</Say>
      <Strike x={B.x + 240} y={B.y + 62} w={600} start={at(scene, 3, 0.82)} />
      <div style={{ display: 'none' }}>{vB.cx}</div>
      {/* D */}
      <Card x={D.x} y={D.y} w={CW} start={at(scene, 4, 0)} color={ERR} style={{ height: D.h }} />
      <ChoiceChip x={D.x + 24} y={D.y + 28} letter="D" value="900" start={at(scene, 4, 0.1)} size={56} />
      {[...'DAREDSS'].map((ch, j) => <LT key={j} ch={ch} x={D.x + 240 + j * 68} y={D.y + 30} size={60} o={win(f, at(scene, 4, 0.55 + 0.02 * j))} />)}
      <Bracket x0={D.x + 240 + 5 * 68} x1={D.x + 240 + 6 * 68 + 60} y={D.y + 100} o={ease(f, at(scene, 4, 0.66), 10)} />
      <Say x={D.x + 24} y={D.y + 170} start={at(scene, 4, 0.66)} size={44} color={ERR}>S&apos;s still touch?</Say>
      <Eq x={D.x + 400} y={D.y + 168} size={44} start={at(scene, 4, 0.8)} tex="1{,}260 - 360 = 900" />
      <Strike color={C.ink} x={D.x + 18} y={D.y + 73} w={200} start={at(scene, 4, 0.88)} />
      {/* E */}
      <Card x={E.x} y={E.y} w={CW} start={at(scene, 5, 0)} color={ERR} style={{ height: E.h }} />
      <ChoiceChip x={E.x + 24} y={E.y + 28} letter="E" value="1,260" start={at(scene, 5, 0.08)} size={56} />
      <Say x={E.x + 24} y={E.y + 150} start={at(scene, 5, 0.55)} size={44} color={C.ink}>every arrangement, rule ignored</Say>
      <Strike color={C.ink} x={E.x + 18} y={E.y + 73} w={300} start={at(scene, 5, 0.84)} />
      <Strike x={E.x + 18} y={E.y + 183} w={760} start={at(scene, 5, 0.9)} />
    </Bg>
  );
};

// ---------- variant ----------
const VTiles: React.FC<{ y: number; size: number; o?: number; gap?: number; x?: number }> = ({ y, size, o = 1, gap = 16, x }) => (
  <>
    {[...VWORD].map((ch, i) => <LT key={i} ch={ch} pair={VP} x={(x ?? rowX(0, 6, size, gap)) + i * (size + gap)} y={y} size={size} o={o} />)}
  </>
);
const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCardB x={120} y={170} w={1680} size={54} start={0} />
      <Box x={540} y={445} w={840} h={170} />
      <VTiles y={470} size={120} o={win(f, 8)} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCardB x={120} y={170} w={1060} size={46} start={0} />
      <VTiles y={560} size={110} gap={14} x={130} o={win(f, 4)} />
      <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VV = { x: 1000, y: 160, w: 760, h: 560, r: 190, d: 220 };
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 90, Y = 200;
  const { cx, cy } = vennGeom(VV);
  const px = (i: number) => 110 + i * 100;
  const GR = [0, 1, 2, 2, 3, 3];
  const tg = at(scene, 0, 0.3), tw = at(scene, 1, 0);
  const t2 = at(scene, 2, 0.08), t3 = at(scene, 3, 0.5), t4 = at(scene, 4, 0.06), t5 = at(scene, 5, 0);
  // layouts: word / piles / FF glued / EE glued / both glued
  const pile = (i: number) => px(i) + GR[i] * 44;
  const ff = [330, 430, 110, 200, 560, 660]; // C O F F E E with FF glued at the left
  const ee = [110, 210, 330, 430, 560, 650]; // C O F F then EE glued (touching)
  const bb = [560, 660, 110, 200, 330, 420]; // [FF] [EE] C O
  const keys = (i: number): Key[] => [
    [0, px(i), Y], [tg, px(i), Y], [tg + 18, pile(i), Y], [tw, pile(i), Y], [tw + 18, px(i), Y],
    [t2, px(i), Y], [t2 + 24, ff[i], Y], [t3, ff[i], Y], [t3 + 24, ee[i], Y], [t4, ee[i], Y], [t4 + 24, bb[i], Y],
  ];
  const gF = ease(f, t2 + 24, 10) * (1 - ease(f, t3, 10)) + ease(f, t4 + 24, 10);
  const gE = ease(f, t3 + 24, 10) * (1 - ease(f, t4, 10)) + ease(f, t4 + 24, 10);
  const lab = ['×1', '×1', '×2', '×2'];
  const gcx = [0, 1, 2, 4].map((a, g) => (pile(a) + pile(g < 2 ? a : a + 1) + SZ) / 2);
  const rev = at(scene, 5, 0.86);
  const ring = (a: number) => ease(f, a, 12);
  return (
    <Bg>
      <Confetti x={450} y={640} start={rev + 6} seed={11} />
      {[...VWORD].map((ch, i) => {
        const p = posAt(f, keys(i));
        return <LT key={i} ch={ch} pair={VP} x={p.x} y={p.y} size={SZ} o={win(f, -12)} />;
      })}
      <Block ch="F" pair={VP} x={110} y={Y} size={SZ} g={gF} tiles={false} />
      <Block ch="E" pair={VP} x={posAt(f, [[t3 + 24, 560, 0], [t4, 560, 0], [t4 + 24, 330, 0]] as Key[]).x} y={Y} size={SZ} g={gE} tiles={false} />
      <Tag x={110} y={132} start={at(scene, 0, 0.12)} end={tw} size={40}>6 tiles</Tag>
      {gcx.map((c, g) => <Say key={g} x={c} y={Y + SZ + 8} center start={at(scene, 0, [0.35, 0.5, 0.7, 0.9][g])} end={tw} size={46} color={g === 2 ? GRN : g === 3 ? VIO : C.muted}>{lab[g]}</Say>)}
      <Card x={90} y={330} w={850} start={at(scene, 1, 0.05)} end={t5} color={VIO} style={{ height: 190 }} />
      <EqRev x={120} y={360} size={52} start={at(scene, 1, 0.06)} revAt={at(scene, 1, 0.78)} end={t5} pre="\dfrac{6\times5\times4\times3\times2\times1}{2\times2} =" post="180" />
      <EqRev x={110} y={560} size={56} start={at(scene, 2, 0.37)} revAt={at(scene, 2, 0.86)} end={t4} pre="5\times4\times3\times2\times1 =" post="120" />
      <EqRev x={110} y={650} size={60} start={at(scene, 3, 0.03)} revAt={at(scene, 3, 0.37)} end={t4} pre="\dfrac{120}{2} =" post="60" />
      <Tag x={480} y={695} color={ERR} start={at(scene, 3, 0.4)} end={t3} size={40}>F&apos;s touch</Tag>
      <Tag x={480} y={695} color={ERR} start={t3 + 6} end={t4} size={40}>E&apos;s touch</Tag>
      <EqRev x={110} y={560} size={56} start={at(scene, 4, 0.4)} revAt={at(scene, 4, 0.86)} end={t5} pre="4\times3\times2\times1 =" post="24" />
      {/* rings */}
      <Venn id="va" {...VV} o={win(f, at(scene, 3, 0.35))} lens={ring(at(scene, 4, 0.2))} />
      <Eq x={cx} y={172} center size={56} start={at(scene, 3, 0.35)} tex="180" />
      <Say x={cx - 220} y={cy - 125} center start={at(scene, 3, 0.4)} size={44} color={GRN}>F&apos;s</Say>
      <Say x={cx - 220} y={cy - 80} center start={at(scene, 3, 0.4)} size={44} color={GRN}>touch</Say>
      <Say x={cx - 220} y={cy - 20} center start={at(scene, 3, 0.42)} size={84} color={GRN} weight={900}>60</Say>
      <Say x={cx + 220} y={cy - 125} center start={t3} size={44} color={VIO}>E&apos;s</Say>
      <Say x={cx + 220} y={cy - 80} center start={t3} size={44} color={VIO}>touch</Say>
      <Say x={cx + 220} y={cy - 20} center start={at(scene, 3, 0.8)} size={84} color={VIO} weight={900}>60</Say>
      <Say x={cx} y={cy + 20} center start={at(scene, 4, 0.88)} size={70} color={C.ink} weight={900}>24</Say>
      <EqSeq x={110} y={345} size={56} segs={[{ tex: '180', a: at(scene, 5, 0.05) }, { tex: '\\ -\\ 60\\ -\\ 60', a: at(scene, 5, 0.24) }, { tex: '\\ +\\ 24', a: at(scene, 5, 0.66) }, { tex: '\\ =', a: at(scene, 5, 0.8) }, { tex: '\\ 84', a: rev, color: OKc }]} />
      <Badge x={450} y={650} start={rev + 6} text="84" />
      <Chime at={at(scene, 5, 0.95)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 100, Y = 420;
  const l1 = at(scene, 1, 0);
  // A [DD] R E [SS]
  const xs = { A: 0, D: 130, R: 130 + 200 + 30, E: 130 + 200 + 30 + 130, S: 130 + 200 + 30 + 260 };
  const X0 = 960 - (xs.S + 200) / 2;
  const o0 = win(f, at(scene, 0, 0.4), l1);
  const vv = { x: 560, y: 370, w: 800, h: 470, r: 170, d: 190 };
  const { cx, cy } = vennGeom(vv);
  return (
    <Bg>
      <Card x={260} y={160} w={1400} start={at(scene, 0, 0.1)} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.35, padding: '22px 40px', textAlign: 'center' }}>
        Keep twins apart: count everything, then glue each pair to count the bad ones.
      </Card>
      <Abs x={0} y={0} o={o0}>
        <LT ch="A" x={X0 + xs.A} y={Y} size={SZ} />
        <Block ch="D" x={X0 + xs.D} y={Y} size={SZ} />
        <LT ch="R" x={X0 + xs.R} y={Y} size={SZ} />
        <LT ch="E" x={X0 + xs.E} y={Y} size={SZ} />
        <Block ch="S" x={X0 + xs.S} y={Y} size={SZ} />
      </Abs>
      <Venn id="rc" {...vv} o={win(f, at(scene, 1, 0.05))} lens={ease(f, at(scene, 1, 0.3), 14)} />
      <Say x={cx - 180} y={cy - 28} center start={at(scene, 1, 0.12)} size={64} color={GRN} weight={900}>D&apos;s</Say>
      <Say x={cx + 180} y={cy - 28} center start={at(scene, 1, 0.12)} size={64} color={VIO} weight={900}>S&apos;s</Say>
      <Say x={cx} y={cy - 28} center start={at(scene, 1, 0.3)} size={50} color={C.ink}>twice</Say>
      <Tag x={960} y={385} center color={OKc} start={at(scene, 1, 0.74)} size={40}>taken away twice → add back once</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Keep shuffling!" />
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
  'sol1-glue': S1G,
  'sol1-overlap': S1O,
  'sol2-gaps': S2G,
  'sol2-fix': S2F,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);
export type { Scene };

// ---------- thumbnail: the word on a mailbox plate, red brackets under the twins, shuffle arrows ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Breaks the</span>, <span key="b" style={{ color: ERR }}>Rule</span>, <span key="c">Twice?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <rect x={4} y={190} width={672} height={150} rx={30} fill="#efe3c8" stroke="#c9b48a" strokeWidth={8} />
      {[...WORD].map((ch, i) => {
        const solid = ch === 'D' || ch === 'S';
        return (
          <g key={i}>
            <rect x={22 + i * 91} y={215} width={82} height={100} rx={17} fill={ch === 'D' ? GRN : ch === 'S' ? VIO : '#fff'} stroke={solid ? 'none' : '#c4cad6'} strokeWidth={4} />
            <text x={63 + i * 91} y={290} textAnchor="middle" fontSize={68} fontWeight={900} fill={solid ? '#fff' : C.ink}>{ch}</text>
          </g>
        );
      })}
      {[[1, 2], [5, 6]].map(([a, b], k) => (
        <path key={k} d={`M ${30 + a * 91} 372 V 392 H ${96 + b * 91} V 372`} stroke={ERR} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
      <path d="M 90 150 C 190 40, 480 40, 590 140" stroke={VIO} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 560 98 L 600 150 L 540 160 Z" fill={VIO} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 590 470 C 480 570, 190 570, 90 480" stroke={GRN} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 120 440 L 80 490 L 140 500 Z" fill={GRN} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
      <text x={340} y={510} textAnchor="middle" fontSize={130} fontWeight={900} fill={VIO}>?</text>
    </svg>
  </ThumbFrame>
);
