import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { Arrow, BV, type Cell, CurveArrow, Die, EqSteps, G, GA, GRAY, Grid, INK2, Sv, Token, W, XMark, endV, segAt } from './kit';
import { Card, ChoiceRow, Chime, ERR, Fade, MarkIcon, OK, SLUG, Say, Strike, Tag, TICK, CHIME } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const pulse = (f: number, t: number, hold = 30) => ease(f, t, 8) * (1 - ease(f, t + hold, 12));
const tex = (s: string, size = 56, color?: string) => <Tex tex={s} size={size} color={color} />;

const CHOICES = ['\\dfrac{1}{2}', '\\dfrac{2}{3}', '\\dfrac{3}{4}', '\\dfrac{4}{5}', '\\dfrac{5}{6}'];
const CH = (size: number) => CHOICES.map((c, i) => <Tex key={i} tex={c} size={size} />);

/** The question card; `marks` highlight sentences as the voice reads them. */
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks }) => {
  const M = ({ k, children }: { k: number; children: React.ReactNode }) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      <M k={0}>Ana and Ben take turns rolling a fair six-sided die, and Ana goes first.</M> <M k={1}>If Ana rolls a 5 or a 6, she wins. If Ben rolls a 6, he wins.</M>{' '}
      <M k={2}>They keep taking turns until someone wins. What is the probability that Ana wins?</M>
    </Card>
  );
};

// ---------- people + dice rows ----------
const Who: React.FC<{ x: number; y: number; who: 'Ana' | 'Ben'; start: number; end?: number; size?: number; glow?: number }> = ({ x, y, who, start, end, size = 54, glow = 0 }) => (
  <div style={glow > 0 ? { position: 'absolute', left: 0, top: 0, filter: `drop-shadow(0 0 ${22 * glow}px rgba(12,194,129,${0.9 * glow}))` } : { position: 'absolute', left: 0, top: 0 }}>
    <Tag x={x} y={y} start={start} end={end} color={who === 'Ana' ? GA : BV} size={size}>{who}</Tag>
  </div>
);

/** Winning faces for a player: dice with a coloured ring, fading in on `start`. */
const Faces: React.FC<{ x: number; y: number; faces: number[]; color: string; s?: number; start: number | number[]; end?: number; gap?: number; dim?: number }> = ({ x, y, faces, color, s = 100, start, end, gap = 18, dim = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {faces.map((v, k) => {
        const st = Array.isArray(start) ? start[k] : start;
        const o = ease(f, st, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (1 - 0.6 * dim);
        return <Die key={k} x={x + k * (s + gap)} y={y + (1 - o) * 14} s={s} v={v} ring={color} o={o} />;
      })}
    </g>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const sg = ease(f, -14, 12);
  const bounce = Math.abs(Math.sin(f / 8)) * 120;
  const face = (Math.floor(f / 9) % 6) + 1;
  return (
    <Bg>
      <Sv>
        <g opacity={sg}>
          <rect x={540} y={150} width={840} height={440} rx={40} fill="#2b2f3a" />
          <rect x={570} y={180} width={780} height={380} rx={24} fill="#3b4152" />
          {[0, 1].map((k) => (
            <g key={k}>
              <rect x={620 + k * 360} y={215} width={310} height={310} rx={22} fill="#fff" />
              <text x={775 + k * 360} y={420} textAnchor="middle" fontSize={190} fontWeight={900} fill={k === 0 ? GA : BV}>
                ?
              </text>
            </g>
          ))}
          <rect x={900} y={590} width={120} height={30} fill="#2b2f3a" />
          <rect x={800} y={620} width={320} height={26} rx={13} fill="#2b2f3a" />
          <rect x={260} y={820} width={1400} height={26} rx={13} fill="#c9ceda" />
          {/* popcorn bowl */}
          <path d="M1350 700 L1550 700 L1520 810 L1380 810 Z" fill={C.amber} />
          {[1385, 1420, 1455, 1490].map((px, k) => (
            <circle key={k} cx={px + 10} cy={690 - (k % 2) * 16} r={34} fill="#fff6dc" stroke="#f1dca0" strokeWidth={4} />
          ))}
        </g>
        <Die x={900} y={700 - bounce} s={120} v={face} rot={Math.sin(f / 8) * 14} o={sg} />
      </Sv>
      <Who x={260} y={690} who="Ana" start={-14} size={64} />
      <Who x={1620} y={690} who="Ben" start={-14} size={64} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tAna = W(scene, 0, 'Ana goes first');
  const glow = pulse(f, tAna, 70);
  const t56 = W(scene, 1, 'five or a six');
  const tBen = W(scene, 1, 'If Ben');
  const tLoop = W(scene, 2, 'keep taking turns');
  return (
    <Bg>
      <QCard x={100} y={150} w={1100} size={44} marks={[at(scene, 0, 0.05), at(scene, 1, 0.05), at(scene, 2, 0.05)]} />
      <ChoiceRow x={110} y={600} items={CH(56)} size={52} start={() => -5} />
      <Who x={1240} y={170} who="Ana" start={W(scene, 0, 'take turns')} glow={glow} />
      <Who x={1240} y={400} who="Ben" start={W(scene, 0, 'take turns')} />
      <Tag x={1240} y={262} start={tAna} color={GA} size={40}>goes first</Tag>
      <Sv>
        <Faces x={1420} y={150} faces={[5, 6]} color={GA} s={92} start={[t56, t56 + 10]} />
        <Faces x={1420} y={385} faces={[6]} color={BV} s={92} start={tBen} />
        <Arrow x1={1500} y1={272} x2={1500} y2={362} color={C.muted} o={ease(f, tLoop, 12)} w={8} />
        <Arrow x1={1640} y1={362} x2={1640} y2={272} color={C.muted} o={ease(f, tLoop + 12, 12)} w={8} />
      </Sv>
      <Tag x={1640} y={170} start={t56 + 14} color={GA} size={38}>Ana wins</Tag>
      <Tag x={1540} y={408} start={tBen + 14} color={BV} size={38}>Ben wins</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = W(scene, 0, 'Ana has');
  const t2 = W(scene, 0, 'two winning');
  const t56 = W(scene, 0, 'five and six');
  const tB = W(scene, 0, 'Ben has');
  const t1 = W(scene, 0, 'just one');
  const t6 = W(scene, 0, 'the six');
  const tMany = W(scene, 1, 'many turns');
  const tJob = W(scene, 1, 'Our job');
  const strip = range(8);
  return (
    <Bg>
      <Who x={170} y={190} who="Ana" start={tA} />
      <Who x={170} y={380} who="Ben" start={tB} />
      <Sv>
        <Faces x={380} y={170} faces={[5, 6]} color={GA} s={100} start={[t56, t56 + 10]} />
        <Faces x={380} y={360} faces={[6]} color={BV} s={100} start={t6} />
        {strip.map((k) => {
          const o = ease(f, tMany + k * 3, 10) * (1 - k * 0.1);
          return <Token key={k} x={170 + k * 112} y={620} who={k % 2 === 0 ? 'A' : 'B'} s={92} o={o} />;
        })}
      </Sv>
      <Say x={650} y={196} start={t2} size={52} color={GA}>2 winning numbers</Say>
      <Say x={540} y={386} start={t1} size={52} color={BV}>1 winning number</Say>
      <Say x={1085} y={640} start={tMany + 28} size={80} color={C.muted}>…</Say>
      <Card x={1220} y={170} w={640} start={tJob} color={GA} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        Ana&apos;s chance of winning the whole game
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={150} w={1100} size={44} />
    <ChoiceRow x={110} y={600} items={CH(56)} size={52} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1570} y={610} tick={TICK} />
  </Bg>
);

// ---------- Solution 1 ----------
const Rounds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tG = W(scene, 0, 'group');
  const tO = W(scene, 1, 'A round');
  const tAna = W(scene, 1, 'Ana wins');
  const tBen = W(scene, 1, 'Ben wins,');
  const tNo = W(scene, 1, 'nobody');
  const x0 = 330, gp = 300;
  const dimOthers = 1 - 0.65 * ease(f, tO, 10);
  const pairs = [0, 1, 2];
  return (
    <Bg>
      <Sv>
        {range(6).map((k) => {
          const pair = Math.floor(k / 2);
          const shift = ease(f, tG, 18) * 22 * pair;
          return <Token key={k} x={x0 + pair * gp + (k % 2) * 112 + shift} y={290} who={k % 2 === 0 ? 'A' : 'B'} s={100} o={ease(f, -6 + k * 3, 8) * (pair === 0 ? 1 : dimOthers)} />;
        })}
        {pairs.map((p) => {
          const bx = x0 + p * gp + ease(f, tG, 18) * 22 * p;
          const o = ease(f, tG + 8 + p * 8, 12) * (p === 0 ? 1 : dimOthers);
          return (
            <g key={p} opacity={o}>
              <path d={`M${bx} 420 L${bx} 440 L${bx + 212} 440 L${bx + 212} 420`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
        <Arrow x1={400} y1={505} x2={300} y2={598} color={C.muted} o={ease(f, tAna - 6, 10)} w={7} />
        <Arrow x1={440} y1={505} x2={700} y2={598} color={C.muted} o={ease(f, tBen - 6, 10)} w={7} />
        <Arrow x1={480} y1={505} x2={1180} y2={598} color={C.muted} o={ease(f, tNo - 6, 10)} w={7} />
      </Sv>
      {pairs.map((p) => (
        <Say key={p} x={x0 + p * gp + 60 + ease(f, tG, 18) * 22 * p} y={450} start={tG + 14 + p * 8} size={40} color={C.muted}>round</Say>
      ))}
      <Tag x={290} y={610} start={tAna} color={GA} size={50}>Ana wins</Tag>
      <Tag x={640} y={610} start={tBen} color={BV} size={50}>Ben wins</Tag>
      <Tag x={1070} y={610} start={tNo} color={INK2} size={50}>nobody wins: go again</Tag>
    </Bg>
  );
};

const OX = 270, OY = 260, CELL = 80;
const TXT = 900;
const EQX = 1220;

/** Cell state for the main grid, driven by one set of times. */
const mainCells = (f: number, t: { pop: number; ana: number; ben: number; none: number; strike?: number; dim?: number }) => (r: number, c: number): Cell => {
  const show = ease(f, t.pop + r * 5 + c * 0.6, 8);
  const k: Cell = { show };
  if (r >= 4) k.ana = ease(f, t.ana + (r - 4) * 4 + c, 8);
  else if (c === 5) k.ben = ease(f, t.ben + r * 4, 8);
  else {
    k.none = ease(f, t.none + r * 2 + c, 8);
    if (t.strike !== undefined) k.strike = ease(f, t.strike + r * 3 + c * 2, 10);
    if (t.dim !== undefined) k.dim = ease(f, t.dim, 14);
  }
  return k;
};

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tHdr = W(scene, 0, 'Ana\'s roll');
  const tPop = W(scene, 1, 'Six times six');
  const tAna = W(scene, 3, 'Ana wins');
  const tBen = W(scene, 4, 'Ben wins');
  const tNone = W(scene, 5, 'Everything else');
  const fn = mainCells(f, { pop: tPop, ana: tAna, ben: tBen, none: tNone });
  const tGhost = W(scene, 2, 'pretend');
  const gp = ease(f, tGhost, 70);
  const gO = ease(f, tGhost, 8) * (1 - ease(f, tGhost + 80, 10));
  const hlAna = ease(f, tAna, 8);
  const brk = ease(f, W(scene, 4, 'one to four'), 12);
  return (
    <Bg>
      <Sv>
        <Grid ox={OX} oy={OY} cell={CELL} fn={fn} hdr={ease(f, tHdr, 14)} rowHl={f >= tAna ? [4, 5] : []} hlO={hlAna} />
        {/* Ben rolls anyway: a ghost die sweeps along the row for 5 */}
        <Die x={OX + 10 + gp * 5 * CELL} y={OY + 4 * CELL + 14} s={52} v={6} ring={BV} o={0.55 * gO} />
        {/* rows 1 to 4 bracket */}
        <g opacity={brk * (1 - ease(f, tNone, 10))}>
          <path d={`M${OX + 6 * CELL + 14} ${OY + 6} L${OX + 6 * CELL + 30} ${OY + 6} L${OX + 6 * CELL + 30} ${OY + 4 * CELL - 6} L${OX + 6 * CELL + 14} ${OY + 4 * CELL - 6}`} fill="none" stroke={BV} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Sv>
      <Say x={TXT} y={560} start={tGhost + 20} end={tAna - 6} size={44} color={C.muted}>Ben rolls anyway: it changes nothing</Say>
      <EqSteps x={EQX} y={150} size={64} pieces={[{ tex: '6', at: W(scene, 1, 'Six times') }, { tex: '\\times 6', at: W(scene, 1, 'six is') }, { tex: '\\;=\\; 36', at: W(scene, 1, 'thirty-six') }]} />
      <Tag x={TXT} y={262} start={tAna + 6} color={GA} size={42}>Ana</Tag>
      <EqSteps x={EQX} y={250} size={64} pieces={[{ tex: '2', at: W(scene, 3, 'two rows') }, { tex: '\\times 6', at: W(scene, 3, 'of six') }, { tex: '\\;=\\; 12', at: W(scene, 3, 'twelve'), color: GA }]} />
      <Tag x={TXT} y={352} start={tBen + 6} color={BV} size={42}>Ben</Tag>
      <EqSteps x={EQX} y={340} size={64} pieces={[{ tex: '4', at: W(scene, 4, 'That\'s four'), color: BV }]} />
      <Say x={EQX + 80} y={362} start={W(scene, 4, 'one to four')} size={42} color={BV}>Ana 1–4, then Ben 6</Say>
      <Tag x={TXT} y={442} start={tNone + 6} color={INK2} size={42}>no winner</Tag>
      <EqSteps x={EQX} y={430} size={64} pieces={[{ tex: '4', at: W(scene, 5, 'four misses') }, { tex: '\\times 5', at: W(scene, 5, 'times five') }, { tex: '\\;=\\; 20', at: W(scene, 5, 'Twenty'), color: INK2 }]} />
    </Bg>
  );
};

const CrossScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'Here\'s');
  const tFly = W(scene, 0, 'starts the game over');
  const tCross = W(scene, 1, 'cross');
  const tSum = W(scene, 2, 'Twelve plus');
  const tAnaO = W(scene, 2, 'Ana owns');
  const tBenO = W(scene, 2, 'Ben owns');
  const tFrac = W(scene, 3, 'twelve over sixteen');
  const tEnd = endV(scene, 3);
  const tThree = segAt(scene, 3, -2);
  const fn = (r: number, c: number): Cell => {
    const k = mainCells(f, { pop: -40, ana: -40, ben: -40, none: -40, strike: tCross, dim: tCross + 22 })(r, c);
    const anaP = pulse(f, tAnaO, 40), benP = pulse(f, tBenO, 40);
    if (r >= 4 && anaP > 0.02) { k.ring = '#0a7a52'; k.ringO = anaP; }
    if (r < 4 && c === 5 && benP > 0.02) { k.ring = '#4a35b8'; k.ringO = benP; }
    return k;
  };
  // a gray cell flies back to START
  const fp = ease(f, tFly, 36);
  const fx = OX + 2 * CELL + 40 + (1530 - (OX + 2 * CELL + 40)) * fp;
  const fy = OY + 2 * CELL + 40 + (185 - (OY + 2 * CELL + 40)) * fp - 120 * 4 * fp * (1 - fp);
  const fo = ease(f, tFly, 6) * (1 - ease(f, tFly + 36, 8));
  const struck = ease(f, tCross + 10, 14);
  return (
    <Bg>
      <Sv>
        <Grid ox={OX} oy={OY} cell={CELL} fn={fn} />
        <G a={tFly} b={tCross + 30}>
          <rect x={fx - 34} y={fy - 34} width={68} height={68} rx={12} fill={GRAY} stroke={INK2} strokeWidth={4} opacity={fo} />
        </G>
      </Sv>
      <Tag x={1440} y={150} start={tFly + 10} color={INK2} size={44}>START</Tag>
      <Tag x={TXT} y={262} start={-20} color={GA} size={42}>Ana</Tag>
      <Tag x={TXT} y={352} start={-20} color={BV} size={42}>Ben</Tag>
      <Tag x={TXT} y={442} start={-20} color={INK2} size={42}>no winner</Tag>
      <EqSteps x={EQX} y={250} size={64} pieces={[{ tex: '2 \\times 6 \\;=\\; 12', at: -40, color: GA }]} />
      <EqSteps x={EQX} y={340} size={64} pieces={[{ tex: '4', at: -40, color: BV }]} />
      <EqSteps x={EQX} y={430} size={64} pieces={[{ tex: '4 \\times 5 \\;=\\; 20', at: -40, color: INK2 }]} o={1 - 0.7 * struck} />
      <Strike x={EQX} y={466} w={380} start={tCross + 12} />
      <EqSteps x={EQX} y={525} size={64} pieces={[{ tex: '12', at: tSum, color: GA }, { tex: '\\;+\\; 4', at: W(scene, 2, 'plus four') }, { tex: '\\;=\\; 16', at: W(scene, 2, 'sixteen') }]} />
      <Confetti x={1790} y={725} start={tEnd} seed={7} />
      <EqSteps x={EQX} y={625} size={68} pieces={[{ tex: '\\dfrac{12}{16}', at: tFrac }, { tex: '\\;=\\; \\dfrac{3}{4}', at: tThree, color: OK }]} />
      <Answer x={1790} y={725} value="C" start={tEnd} chime={CHIME} />
    </Bg>
  );
};

// ---------- Solution 2 ----------
const NODE_Y = 440;
const Node: React.FC<{ x: number; w: number; label: string; color: string; o?: number; pulseO?: number }> = ({ x, w, label, color, o = 1, pulseO = 0 }) => (
  <g opacity={o}>
    <rect x={x} y={NODE_Y} width={w} height={112} rx={30} fill={C.card} stroke={color} strokeWidth={7 + 5 * pulseO} />
    <text x={x + w / 2} y={NODE_Y + 74} textAnchor="middle" fontSize={44} fontWeight={900} fill={color}>
      {label}
    </text>
  </g>
);

const Restart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'another way');
  const tP = W(scene, 0, 'game p');
  const t1 = W(scene, 1, 'On her first');
  const tAnaW = W(scene, 1, 'two over six');
  const t2 = W(scene, 2, 'she misses');
  const t2b = W(scene, 2, 'four over six');
  const t2c = W(scene, 2, 'Then Ben');
  const t3 = W(scene, 3, 'times');
  const t3a = W(scene, 3, 'two over three');
  const t4 = W(scene, 4, 'Then the game');
  const tp2 = W(scene, 4, 'p', 0);
  void t0;
  const pP = pulse(f, tP, 40) + pulse(f, endV(scene, 4, -26), 36);
  return (
    <Bg>
      <Sv>
        <Node x={90} w={210} label="START" color={C.violet} pulseO={Math.min(1, pP)} />
        <Node x={560} w={270} label="Ana rolls" color={GA} o={ease(f, t1 - 6, 10)} />
        <Node x={1110} w={270} label="Ben rolls" color={BV} o={ease(f, t2c - 10, 10)} />
        <Arrow x1={300} y1={NODE_Y + 56} x2={552} y2={NODE_Y + 56} color={C.muted} o={ease(f, t1 - 6, 10)} />
        <Arrow x1={830} y1={NODE_Y + 56} x2={1102} y2={NODE_Y + 56} color={C.muted} o={ease(f, t2, 10)} />
        {/* exits */}
        <Arrow x1={695} y1={NODE_Y - 6} x2={695} y2={372} color={GA} o={ease(f, tAnaW - 10, 10)} />
        <Arrow x1={1245} y1={NODE_Y - 6} x2={1245} y2={372} color={BV} o={ease(f, t2c + 20, 10)} />
        {/* do-over loop back to START */}
        <CurveArrow d="M1245 556 C1245 810 195 810 195 564" end={[195, 564]} ang={-90} color={C.muted} w={9} len={2200} p={ease(f, t3 - 20, 50)} />
      </Sv>
      <div style={{ position: 'absolute', left: 90, top: 322, opacity: ease(f, tP - 4, 10) }}>
        <Tex tex="p" size={84} color={C.violet} />
      </div>
      <Say x={170} y={352} start={tP} size={40} color={C.muted}>Ana&apos;s chance to win</Say>
      <Tag x={595} y={306} start={tAnaW - 10} color={GA} size={40}>Ana wins</Tag>
      <Tag x={1140} y={306} start={t2c + 24} color={BV} size={40}>Ben wins</Tag>
      <EqSteps x={555} y={150} size={56} pieces={[{ tex: '\\dfrac{2}{6}', at: tAnaW }, { tex: '\\!=\\! \\dfrac{1}{3}', at: W(scene, 1, 'one over three'), color: GA }]} />
      <EqSteps x={850} y={318} size={48} pieces={[{ tex: '\\dfrac{4}{6}', at: t2b }, { tex: '\\!=\\! \\dfrac{2}{3}', at: W(scene, 2, 'two over three'), color: C.muted }]} />
      <EqSteps x={1290} y={590} size={56} pieces={[{ tex: '\\dfrac{5}{6}', at: W(scene, 2, 'five over six'), color: BV }]} />
      <EqSteps x={480} y={548} size={60} pieces={[{ tex: '\\dfrac{2}{3}', at: t3a }, { tex: '\\times \\dfrac{5}{6}', at: t3 }, { tex: '\\;=\\; \\dfrac{5}{9}', at: W(scene, 3, 'is five over nine'), color: C.ink }]} />
      <Say x={40} y={770} start={t4} size={44} color={C.violet}>same game</Say>
      <Fade a={tp2 - 2}>
        <div style={{ position: 'absolute', left: 100, top: 590 }}>
          <Tex tex="p" size={84} color={C.violet} />
        </div>
      </Fade>
    </Bg>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'So p');
  const t1 = W(scene, 1, 'Take five');
  const t1b = W(scene, 1, 'That leaves');
  const t2 = W(scene, 2, 'Multiply');
  const t2b = W(scene, 2, 'One over three times');
  const tSame = W(scene, 2, 'Same answer');
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const tAll = W(scene, 3, 'The equation');
  const keep = 1 - ease(f, l3 + 6, 12);
  return (
    <Bg>
      <EqSteps x={250} y={135} size={64} pieces={[{ tex: 'p', at: t0 }, { tex: '\\;=\\; \\dfrac{1}{3}', at: W(scene, 0, 'one over three'), color: GA }, { tex: '\\;+\\; \\dfrac{5}{9}\\,p', at: W(scene, 0, 'plus five'), color: C.violet }]} end={l4} />
      <Say x={430} y={303} start={W(scene, 0, 'one over three')} end={l3} size={38} color={GA}>Ana wins now</Say>
      <Say x={760} y={303} start={W(scene, 0, 'plus five')} end={l3} size={38} color={C.violet}>do-over, then p</Say>
      <EqSteps x={250} y={350} size={60} o={keep} pieces={[{ tex: 'p', at: t1 }, { tex: '\\;-\\; \\dfrac{5}{9}\\,p', at: t1 + 8, color: C.violet }, { tex: '\\;=\\; \\dfrac{1}{3}', at: t1 + 16 }]} />
      <EqSteps x={250} y={510} size={60} o={keep} pieces={[{ tex: '\\dfrac{4}{9}\\,p', at: t1b, color: C.violet }, { tex: '\\;=\\; \\dfrac{1}{3}', at: t1b + 14 }]} />
      <EqSteps x={250} y={665} size={60} o={keep} pieces={[{ tex: 'p \\;=\\;', at: t2 }, { tex: '\\dfrac{1}{3} \\times \\dfrac{9}{4}', at: t2b }, { tex: '\\;=\\; \\dfrac{3}{4}', at: tSame - 4, color: OK }]} />
      <Say x={1010} y={705} start={t2 + 30} end={l3} size={40} color={C.violet}>flip of 4/9</Say>
      <Fade a={tSame + 8} b={l3}>
        <div style={{ position: 'absolute', left: 1230, top: 705 }}>
          <MarkIcon ok size={64} />
        </div>
      </Fade>
      <Say x={1310} y={715} start={tSame + 8} end={l3} size={44} color={OK}>same answer</Say>
      {/* rounds trail off into one equation */}
      {range(3).map((k) => (
        <Fade key={k} a={W(scene, 3, 'round by round') + k * 8} b={l4}>
          <div style={{ position: 'absolute', left: 250 + k * 290, top: 400, width: 250, height: 90, borderRadius: 24, background: C.card, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: 1 - k * 0.2 }}>
            round
          </div>
        </Fade>
      ))}
      <Say x={1120} y={404} start={W(scene, 3, 'never ends')} end={l4} size={80} color={C.muted}>…</Say>
      <Fade a={tAll} b={l4}>
        <svg width={1200} height={200} style={{ position: 'absolute', left: 250, top: 495 }}>
          <path d="M20 10 L20 40 L1000 40 L1000 10" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Say x={300} y={560} start={tAll} size={50} color={C.ink}>One equation adds every round at once</Say>
      </Fade>
      {/* when to pick it: two dice per turn means a huge grid */}
      <Sv>
        <G a={at(scene, 4, 0.35)}>
          <Die x={300} y={400} s={130} v={4} ring={GA} />
          <Die x={470} y={400} s={130} v={2} ring={BV} />
        </G>
        <G a={at(scene, 4, 0.55)}>
          {range(14).flatMap((r) => range(14).map((c) => <rect key={`${r}-${c}`} x={1000 + c * 34} y={190 + r * 34} width={29} height={29} rx={5} fill={(r + c) % 3 === 0 ? 'rgba(12,194,129,0.35)' : 'rgba(123,97,255,0.25)'} />))}
        </G>
      </Sv>
      <Say x={260} y={560} start={at(scene, 4, 0.35)} size={46} color={C.ink}>two dice every turn</Say>
      <Say x={1000} y={680} start={at(scene, 4, 0.55)} size={46} color={C.ink}>a huge grid!</Say>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const L1 = L(1), L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5), L6 = L(6), L7 = L(7);
  const chip = (letter: string, val: string, a: number, b?: number) => {
    const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
    if (o < 0.01) return null;
    return (
      <div style={{ position: 'absolute', left: TXT, top: 160, background: ERR, color: '#fff', borderRadius: 24, padding: '8px 30px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
        <span style={{ opacity: 0.8, fontSize: 48, marginRight: 14 }}>{letter}</span>
        {val}
      </div>
    );
  };
  const tFlip = pulse(f, W(scene, 1, 'already'), 60);
  const fn = (r: number, c: number): Cell => {
    const k = mainCells(f, { pop: -40, ana: -40, ben: -40, none: -40, strike: -40, dim: -40 })(r, c);
    if (c === 5) {
      k.ring = r >= 4 && tFlip > 0.02 ? '#0a7a52' : BV;
      k.ringO = ease(f, W(scene, 1, 'Ben\'s six'), 10) * (1 - ease(f, L2, 10)) * (r >= 4 ? 1 : 1);
    }
    return k;
  };
  const gridA = ease(f, L(1) - 4, 10) * (1 - ease(f, L2, 10));
  const gridB = ease(f, L6, 10);
  const gridC = ease(f, L7 - 4, 10);
  const gridO = Math.max(gridA, gridB * (1 - ease(f, L7, 10)), gridC);
  void gridO;
  // balance scale for choice A
  const tilt = -14 * ease(f, L5 + 30, 30);
  const scaleO = ease(f, L4, 10) * (1 - ease(f, L6, 10));
  const sc = { cx: 470, cy: 600 };
  return (
    <Bg>
      {/* B */}
      {chip('B', '2/3', -20, L3)}
      {chip('E', '5/6', L3, L4)}
      {chip('A', '1/2', L4, L6)}
      {chip('D', '4/5', L6, L7)}
      {/* line 0: single rolls */}
      <Sv>
        <G a={-10} b={L1}>
          <Faces x={380} y={190} faces={[5, 6]} color={GA} s={100} start={[W(scene, 0, 'two winning'), W(scene, 0, 'two winning') + 8]} />
          <Faces x={380} y={400} faces={[6]} color={BV} s={100} start={W(scene, 0, 'against one')} />
        </G>
        {/* lines 1: the grid, struck */}
        <g opacity={gridA}>
          <Grid ox={OX} oy={OY} cell={CELL} fn={fn} />
        </g>
        {/* line 2: Ana misses with 1 to 4 */}
        <G a={L2} b={L3}>
          <Faces x={330} y={300} faces={[1, 2, 3, 4]} color="#c4cad6" s={96} start={[L2 + 40, L2 + 48, L2 + 56, L2 + 64]} />
        </G>
        {/* line 3: Ben misses with 1 to 5 */}
        <G a={L3} b={L4}>
          <Faces x={250} y={300} faces={[1, 2, 3, 4, 5]} color="#c4cad6" s={96} start={[L3 + 40, L3 + 48, L3 + 56, L3 + 64, L3 + 72]} />
        </G>
        {/* A: scale */}
        <g opacity={scaleO} transform={`rotate(${tilt} ${sc.cx} ${sc.cy - 130})`}>
          <rect x={sc.cx - 290} y={sc.cy - 140} width={580} height={20} rx={10} fill={C.ink} />
          <rect x={sc.cx - 290} y={sc.cy - 120} width={8} height={90} fill={C.ink} />
          <rect x={sc.cx + 282} y={sc.cy - 120} width={8} height={90} fill={C.ink} />
          <rect x={sc.cx - 360} y={sc.cy - 30} width={150} height={26} rx={13} fill={GA} />
          <rect x={sc.cx + 210} y={sc.cy - 30} width={150} height={26} rx={13} fill={BV} />
          <text x={sc.cx - 285} y={sc.cy + 40} textAnchor="middle" fontSize={40} fontWeight={900} fill={GA}>Ana</text>
          <text x={sc.cx + 285} y={sc.cy + 40} textAnchor="middle" fontSize={40} fontWeight={900} fill={BV}>Ben</text>
        </g>
        <g opacity={scaleO}>
          <rect x={sc.cx - 16} y={sc.cy - 130} width={32} height={210} fill={C.ink} />
          <rect x={sc.cx - 120} y={sc.cy + 70} width={240} height={26} rx={13} fill={C.ink} />
        </g>
      </Sv>
      {/* line 0 text and rows */}
      <Who x={170} y={200} who="Ana" start={-10} end={L1} />
      <Who x={170} y={410} who="Ben" start={-10} end={L1} />
      <EqSteps x={TXT} y={300} size={72} end={L1} pieces={[{ tex: '2 : 1', at: W(scene, 0, 'two winning') + 6 }, { tex: '\\;\\to\\; \\dfrac{2}{3}', at: W(scene, 0, 'two out of three'), color: ERR }]} />
      {/* line 1 */}
      <Say x={TXT} y={330} start={W(scene, 1, 'Two of the six')} end={L2} size={52} color={GA}>2 of the 6 were already Ana&apos;s</Say>
      <EqSteps x={TXT} y={430} size={72} end={L2} pieces={[{ tex: '12 : 4', at: W(scene, 1, 'twelve to four'), color: OK }]} />
      <EqSteps x={TXT} y={540} size={72} end={L2} pieces={[{ tex: '12 : 6', at: W(scene, 1, 'not twelve'), color: ERR }]} />
      <Fade a={W(scene, 1, 'not twelve') + 14} b={L2}><Strike x={TXT} y={576} w={230} start={W(scene, 1, 'not twelve') + 14} /></Fade>
      {/* line 2 */}
      <Who x={170} y={200} who="Ana" start={L2 + 30} end={L3} />
      <EqSteps x={TXT} y={300} size={72} pieces={[{ tex: '\\dfrac{2}{3}', at: L2 + 8, color: ERR }]} end={L3} />
      <Say x={TXT + 170} y={324} start={W(scene, 2, 'missing')} end={L3} size={48} color={ERR}>Ana MISSES</Say>
      {/* line 3 */}
      <Who x={170} y={200} who="Ben" start={L3 + 30} end={L4} />
      <EqSteps x={TXT} y={300} size={72} pieces={[{ tex: '\\dfrac{5}{6}', at: L3 + 8, color: ERR }]} end={L4} />
      <Say x={TXT + 170} y={324} start={W(scene, 3, 'missing')} end={L4} size={48} color={ERR}>Ben MISSES</Say>
      {/* line 4 and 5 */}
      <EqSteps x={TXT} y={300} size={72} pieces={[{ tex: '\\dfrac{1}{2}', at: L4 + 8, color: ERR }]} end={L5} />
      <Say x={TXT + 170} y={326} start={W(scene, 4, 'fair')} end={L5} size={48} color={ERR}>fair?</Say>
      <Say x={TXT} y={310} start={W(scene, 5, 'twice')} end={L6} size={50} color={GA}>2 winning numbers vs 1</Say>
      <Tag x={TXT} y={400} start={W(scene, 5, 'AND')} end={L6} color={GA} size={44}>Ana goes first</Tag>
      {/* line 6: D */}
      <EqSteps x={TXT} y={290} size={72} pieces={[{ tex: '4 : 1', at: W(scene, 6, 'four Ana') }, { tex: '\\;\\to\\; \\dfrac{4}{5}', at: L6 + 8, color: ERR }]} end={L7} />
      <EqSteps x={TXT} y={490} size={72} pieces={[{ tex: '12 : 4', at: W(scene, 6, 'But twelve') }, { tex: '\\;=\\; 3 : 1', at: W(scene, 6, 'three to one'), color: OK }]} end={L7} />
      <Sv>
        <g opacity={ease(f, L6, 10) * (1 - ease(f, L7, 10))}>
          <Grid ox={OX} oy={OY} cell={CELL} fn={(r, c) => {
            const k = mainCells(f, { pop: -40, ana: -40, ben: -40, none: -40, strike: -40, dim: -40 })(r, c);
                    return k;
          }} />
        </g>
        <g opacity={gridC}>
          <Grid ox={OX} oy={OY} cell={CELL} fn={(r, c) => {
            const k = mainCells(f, { pop: -40, ana: -40, ben: -40, none: -40, strike: -40, dim: -40 })(r, c);
                    return k;
          }} />
        </g>
      </Sv>
      <Card x={TXT} y={300} w={900} start={W(scene, 7, 'cross out')} color={OK} style={{ fontSize: 62, fontWeight: 800 }}>
        Cross out the do-overs. Compare what&apos;s left.
      </Card>
      {[[2, 'B', 'not of winning'], [3, 'E', 'Again'], [5, 'A', 'leans'], [6, 'D', 'three to one']].map(([li, k, w]) => (
        <Fade key={k as string} a={W(scene, li as number, w as string)} b={at(scene, (li as number) + 1, 0) + 4}>
          <XMark x={TXT + 290} y={162} start={W(scene, li as number, w as string)} size={78} />
        </Fade>
      ))}
    </Bg>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    Now Ben also wins on a 5 or a 6. Ana still goes first. What&apos;s Ana&apos;s chance of winning?
  </Card>
);
const VFig: React.FC<{ t5: number; t5b: number; tFirst: number }> = ({ t5, t5b, tFirst }) => (
  <>
    <Who x={140} y={470} who="Ana" start={t5 - 20} />
    <Who x={140} y={640} who="Ben" start={t5b - 20} />
    <Tag x={620} y={490} start={tFirst} color={GA} size={42}>goes first</Tag>
    <Sv>
      <Faces x={340} y={445} faces={[5, 6]} color={GA} s={100} start={[t5, t5 + 8]} />
      <Faces x={340} y={615} faces={[5, 6]} color={BV} s={100} start={[t5b, t5b + 8]} />
    </Sv>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ x={100} y={150} w={1100} size={48} start={W(scene, 0, 'Now')} />
    <VFig t5={W(scene, 0, 'five or a six')} t5b={W(scene, 0, 'five or a six') + 14} tFirst={W(scene, 0, 'Ana still')} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ x={100} y={150} w={1100} size={48} start={-10} />
    <VFig t5={-20} t5b={-20} tFirst={-20} />
    <Countdown scene={scene} seconds={5} x={1570} y={610} tick={TICK} />
  </Bg>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tPop = W(scene, 0, 'Make the grid');
  const tAna = W(scene, 0, 'rows for five');
  const tBen = W(scene, 1, 'Ben wins');
  const tNone = W(scene, 2, 'So Ana');
  const tEnd = endV(scene, 2);
  const tThree = segAt(scene, 2, -1);
  const l3 = at(scene, 3, 0);
  const fn = (r: number, c: number): Cell => {
    const show = ease(f, tPop + r * 5 + c * 0.6, 8);
    const k: Cell = { show };
    if (r >= 4) k.ana = ease(f, tAna + (r - 4) * 4 + c, 8);
    else if (c >= 4) k.ben = ease(f, tBen + r * 4 + (c - 4) * 3, 8);
    else {
      k.none = ease(f, tNone + r * 2 + c, 8);
      k.strike = ease(f, tNone + 10 + r * 3 + c * 2, 10);
      k.dim = ease(f, tNone + 40, 14);
    }
    return k;
  };
  const gridDim = 1 - 0.6 * ease(f, l3, 12);
  const pan = 1 - ease(f, l3, 10);
  return (
    <Bg>
      <Sv>
        <g opacity={gridDim}>
          <Grid ox={OX} oy={OY} cell={CELL} fn={fn} hdr={ease(f, tPop, 12)} rowHl={f >= tAna ? [4, 5] : []} colHl={f >= tBen ? [4, 5] : []} hlO={ease(f, tAna, 8)} />
        </g>
      </Sv>
      <g />
      <div style={{ opacity: pan }}>
        <Tag x={TXT} y={262} start={W(scene, 0, 'twelve squares') - 6} end={l3} color={GA} size={42}>Ana</Tag>
        <EqSteps x={EQX - 40} y={250} size={64} pieces={[{ tex: '12', at: W(scene, 0, 'twelve squares'), color: GA }]} end={l3} />
        <Tag x={TXT} y={352} start={W(scene, 1, 'Four times') - 6} end={l3} color={BV} size={42}>Ben</Tag>
        <EqSteps x={EQX - 40} y={340} size={64} pieces={[{ tex: '4', at: W(scene, 1, 'Four times') }, { tex: '\\times 2', at: W(scene, 1, 'times two') }, { tex: '\\;=\\; 8', at: W(scene, 1, 'eight'), color: BV }]} end={l3} />
        <EqSteps x={TXT} y={470} size={68} pieces={[{ tex: '\\dfrac{12}{12 + 8}', at: W(scene, 2, 'twelve out of') }, { tex: '\\;=\\; \\dfrac{12}{20}', at: W(scene, 2, 'Twelve over twenty') }, { tex: '\\;=\\; \\dfrac{3}{5}', at: tThree, color: OK }]} end={l3} />
        <Confetti x={1760} y={715} start={tEnd} seed={11} />
        <Answer x={1760} y={715} value="3/5" start={tEnd} chime={CHIME} />
      </div>
      <EqSteps x={TXT} y={140} size={62} pieces={[{ tex: '\\dfrac{2}{3} \\times \\dfrac{2}{3}', at: W(scene, 3, 'two over three') }, { tex: '\\;=\\; \\dfrac{4}{9}', at: W(scene, 3, 'four over nine'), color: C.violet }]} />
      <EqSteps x={TXT} y={310} size={62} pieces={[{ tex: 'p \\;=\\; \\dfrac{1}{3}', at: W(scene, 4, 'So p') }, { tex: '\\;+\\; \\dfrac{4}{9}\\,p', at: W(scene, 4, 'plus four'), color: C.violet }]} />
      <EqSteps x={TXT} y={480} size={62} pieces={[{ tex: '\\dfrac{5}{9}\\,p \\;=\\; \\dfrac{1}{3}', at: W(scene, 5, 'five over nine') }]} />
      <EqSteps x={TXT} y={650} size={62} pieces={[{ tex: 'p \\;=\\; \\dfrac{3}{5}', at: W(scene, 5, 'So p is'), color: OK }]} />
      <Fade a={W(scene, 5, 'So p is') + 20}>
        <div style={{ position: 'absolute', left: 1340, top: 690 }}>
          <MarkIcon ok size={64} />
        </div>
      </Fade>
      <Chime at={endV(scene, 5, -4)} volume={0.2} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const fn = (r: number, c: number): Cell => {
    const k = mainCells(f, { pop: -40, ana: -40, ben: -40, none: -40, strike: -40, dim: -40 })(r, c);
    return k;
  };
  const loopO = ease(f, at(scene, 0, 0.1), 14);
  return (
    <Bg>
      <Sv>
        <g opacity={loopO}>
          <rect x={100} y={300} width={330} height={120} rx={34} fill={C.card} stroke={INK2} strokeWidth={8} />
          <text x={265} y={377} textAnchor="middle" fontSize={46} fontWeight={900} fill={INK2}>
            no winner
          </text>
          <rect x={690} y={300} width={290} height={120} rx={34} fill={C.card} stroke={C.violet} strokeWidth={8} />
          <text x={835} y={377} textAnchor="middle" fontSize={46} fontWeight={900} fill={C.violet}>
            START
          </text>
        </g>
        <Arrow x1={440} y1={360} x2={678} y2={360} color={INK2} o={ease(f, at(scene, 0, 0.3), 12)} />
        <g opacity={ease(f, t1 - 4, 14)}>
          <Grid ox={1260} oy={260} cell={80} fn={fn} hdr={0} labels={0} hdrSize={0} />
        </g>
      </Sv>
      <Card x={100} y={455} w={880} start={at(scene, 0, 0.7)} color={C.violet} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>same round = fresh start</Card>
      <Card x={100} y={610} w={880} start={t1} color={OK} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>compare only the rounds that end the game</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Race a friend!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rounds': Rounds,
  'sol1-grid': GridScene,
  'sol1-cross': CrossScene,
  'sol2-restart': Restart,
  'sol2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: a big die, Ana's two winning faces and Ben's one ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', 'Picks the', 'Movie?']}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <Die x={190} y={40} s={300} v={4} rot={-8} />
      <rect x={20} y={380} width={150} height={64} rx={32} fill={GA} />
      <text x={95} y={427} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff">Ana</text>
      <Die x={190} y={360} s={100} v={5} ring={GA} />
      <Die x={310} y={360} s={100} v={6} ring={GA} />
      <rect x={20} y={500} width={150} height={64} rx={32} fill={BV} />
      <text x={95} y={547} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff">Ben</text>
      <Die x={190} y={485} s={100} v={6} ring={BV} />
      <rect x={440} y={385} width={220} height={52} rx={26} fill="#fff" stroke={GA} strokeWidth={5} />
      <text x={550} y={423} textAnchor="middle" fontSize={32} fontWeight={800} fill={GA}>goes first</text>
    </svg>
  </ThumbFrame>
);
void Say; void Chime; void ChoiceRow; void Strike;
