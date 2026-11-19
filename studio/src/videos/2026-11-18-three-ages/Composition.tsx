import { AbsoluteFill, Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AY, Bracket, CH_, CW, Chip, EqSeq, HY, Link, ORG, Pillt, SY, Tick, Tick2, TLine, XL, XM, XR, op } from './fig';
import { CHIME, ChoiceChip, ChoiceRow, ERR, GRN, MarkIcon, SLUG, Say, Strike, TICK, VIO, Card } from './parts';

export { SLUG };

const BLUE = '#3c83f6';
const PINK = '#ec4899';

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters (before any pause). */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};
const endOf = (s: Scene, i: number, before = 10) => s.lines[i].from + s.lines[i].frames - before;

const CH = ['17', '20', '23', '26', '30'];

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Answer badge: green rounded rectangle, pops in. */
const Badge: React.FC<{ x: number; y: number; w: number; start: number; size?: number; text: string }> = ({ x, y, w, start, size = 76, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 90, width: w, height: 180, borderRadius: 44, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

// ---------- the prompt card (the same card in every early scene) ----------
const Glow: React.FC<{ g: number; children: React.ReactNode }> = ({ g, children }) => (
  <span style={{ background: `rgba(123,97,255,${0.3 * g})`, borderRadius: 8, padding: '0 4px', color: g > 0.3 ? VIO : undefined }}>{children}</span>
);
const NEVER = 1e9;
const PromptCard: React.FC<{ left: number; top: number; scale: number; m?: [number, number, number, number]; ca?: number; pam?: number }> = ({ left, top, scale, m = [NEVER, NEVER, NEVER, NEVER], ca = 0, pam = 0 }) => (
  <div style={{ position: 'absolute', left, top, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 56, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${scale})`, transformOrigin: 'top left' }}>
    {"Pam, Quin and Rita's ages "}
    <Mark on={m[0]}>add up to 50</Mark>
    {'. '}
    <Mark on={m[1]}>
      When Pam was Quin's <Glow g={ca}>current age</Glow>, Rita was 4
    </Mark>
    {'. '}
    <Mark on={m[2]}>
      When Quin is Pam's <Glow g={ca}>current age</Glow>, Rita will be 16
    </Mark>
    {'. '}
    <Mark on={m[3]}>
      How old is <Glow g={pam}>Pam</Glow> now?
    </Mark>
  </div>
);
const pulse2 = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, a + 14, 10)) + ease(f, b, 6) * (1 - ease(f, b + 14, 10));

// ---------- intro: the trap ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = wt(scene, 0, 'four');
  const t16 = wt(scene, 0, 'sixteen');
  const t12 = wt(scene, 0, 'twelve');
  const tNQ = wt(scene, 0, 'Not quite');
  const wob = f >= tNQ ? Math.sin((f - tNQ) * 0.9) * 5 * (1 - ease(f, tNQ, 40)) : 0;
  const sp = pop(f, tNQ);
  return (
    <Bg>
      <PromptCard left={360} top={140} scale={0.75} />
      <TLine y={530} x0={400} x1={1540} start={0} label={false} />
      <Tick x={640} y={530} start={t4 - 6} />
      <Tick x={1240} y={530} start={t16 - 6} />
      <Chip x={640} y={422} who="R" vals={[[0, '4']]} start={t4} />
      <Chip x={1240} y={422} who="R" vals={[[0, '16']]} start={t16} />
      <Bracket xa={640} xb={1240} y={570} start={t12 - 14} color={ERR} label={<Tex tex="16 - 4 = 12" size={56} color={ERR} />} />
      <div style={{ position: 'absolute', left: 520, top: 708, borderRadius: 24, background: ERR, color: '#fff', fontSize: 56, fontWeight: 900, padding: '6px 34px', whiteSpace: 'nowrap', opacity: ease(f, t12 + 8, 10) }}>Pam − Quin = 12 ?</div>
      {sp > 0.01 && (
        <div style={{ position: 'absolute', left: 1170, top: 700, border: `8px solid ${ERR}`, background: '#fff', color: ERR, borderRadius: 20, fontSize: 60, fontWeight: 900, padding: '2px 26px', whiteSpace: 'nowrap', transform: `rotate(${-9 + wob}deg) scale(${sp})` }}>not quite!</div>
      )}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 18);
  const A = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <PromptCard left={360 - 200 * p} top={140 + 40 * p} scale={0.75 + 0.25 * p} m={[wt(scene, 0, 'add up'), A(1, 0.08), A(2, 0.02), wt(scene, 2, 'How old')]} />
      <ChoiceRow x={330} y={600} items={CH} size={64} start={(i) => 2 + i * 3} pulse={(i) => A(2, 0.8) + i * 5} />
    </Bg>
  );
};

// ---------- asked ----------
const Clock: React.FC<{ x: number; y: number; start: number; label: string; hand: number }> = ({ x, y, start, label, hand }) => {
  const f = useCurrentFrame();
  const o = op(f, start);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y + (1 - o) * 14, width: 240, textAlign: 'center', opacity: o }}>
      <svg width={110} height={110} viewBox="-55 -55 110 110">
        <circle r={46} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <line x1={0} y1={0} x2={0} y2={-30} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <line x1={0} y1={0} x2={30 * Math.sin(hand)} y2={-30 * Math.cos(hand)} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      </svg>
      <div style={{ fontSize: 42, fontWeight: 800, color: C.muted }}>{label}</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const g = pulse2(f, wt(scene, 1, 'current age'), wt(scene, 1, 'the age today'));
  const tc = wt(scene, 0, 'Three people');
  return (
    <Bg>
      <PromptCard left={360} top={140} scale={0.75} ca={g} />
      <Chip x={500} y={410} who="P" w={190} vals={[[0, '?']]} start={tc} />
      <Chip x={740} y={410} who="Q" w={190} vals={[[0, '?']]} start={tc + 6} />
      <Chip x={980} y={410} who="R" w={190} vals={[[0, '?']]} start={tc + 12} />
      <Say x={1130} y={405} start={wt(scene, 0, 'one total')} size={72} weight={900}>= 50</Say>
      <div style={{ position: 'absolute', left: 560, top: 640, width: 600, height: 8, borderRadius: 4, background: '#c4cad6', opacity: op(f, wt(scene, 0, 'two moments')) }} />
      <Clock x={560} y={575} start={wt(scene, 0, 'two moments')} label="back then" hand={4.2} />
      <Clock x={1160} y={575} start={wt(scene, 0, 'two moments') + 8} label="later" hand={1.1} />
      <Card x={1320} y={380} w={520} start={wt(scene, 0, "Pam's age today")} color={GRN}>
        <div style={{ fontSize: 50, fontWeight: 900, textAlign: 'center' }}>Pam today = <span style={{ color: GRN }}>?</span></div>
      </Card>
      <Say x={1530} y={540} center start={A(1, 0.45)} size={46} color={VIO}>current age = age TODAY</Say>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <PromptCard left={100} top={150} scale={0.6} />
    <ChoiceRow x={110} y={400} items={CH} size={52} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: the timeline ----------
const Timeline1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const tBob = W(2, 'Every year');
  const bob = -14 * (ease(f, tBob, 8) * (1 - ease(f, tBob + 18, 10)));
  const eg = { x: 1260, y: 250, w: 580 };
  // example card sliding chips
  const slide = (a: number, b: number) => ease(f, a, 26);
  const pLift = (p: number) => -50 * 4 * p * (1 - p);
  const tP = W(3, 'Then three years ago');
  const tQ = W(4, 'in three more years') ;
  const pp = slide(tP, tP + 26);
  const qq = slide(tQ, tQ + 26);
  const tHalf = W(6, 'halfway');
  const tEq = W(7, 'Four plus');
  return (
    <Bg>
      <TLine start={0} />
      <Tick x={XM} label="now" start={0} />
      <Chip x={XM} y={SY.P} who="P" vals={[[0, '?']]} start={4} dy={bob} />
      <Chip x={XM} y={SY.Q} who="Q" vals={[[0, '?']]} start={8} dy={bob} />
      <Chip x={XM} y={SY.R} who="R" vals={[[0, '?'], [W(7, 'is ten.'), '10']]} start={12} />

      {/* L1: ghost marker + gap bracket on the now stack */}
      <Tick x={XL} label="Pam = Quin's age" ghost start={W(1, 'Pam reached')} end={W(5, 'the first moment')} />
      <GhostArrow start={W(1, 'in the past')} end={A(5, 0.3)} />
      <SideGap start={W(1, 'the gap')} end={A(5, 0.2)} />
      {/* L2: +1 each */}
      <Pillt x={886} y={SY.P + 8} start={tBob + 2} end={tBob + 40} color={GRN} size={40}>+1</Pillt>
      <Pillt x={886} y={SY.Q + 8} start={tBob + 2} end={tBob + 40} color={VIO} size={40}>+1</Pillt>

      {/* L3-L4: example card */}
      <Card x={eg.x} y={eg.y} w={eg.w} start={A(3, 0.0)} end={A(5, 0.05)} style={{ height: 380, background: '#eef0f6' }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.muted, textAlign: 'center' }}>Say, gap = 3</div>
        <div style={{ position: 'absolute', left: 30, top: 90 }}>
          <Chip x={0} y={0} who="P" w={140} size={42} vals={[[0, '']]} start={-5} center={false} />
        </div>
        <div style={{ position: 'absolute', left: 30, top: 170 }}>
          <Chip x={0} y={0} who="Q" w={140} size={42} vals={[[0, '']]} start={-5} center={false} />
        </div>
        {/* Pam slides back and lands level with Quin */}
        <div style={{ position: 'absolute', left: 30 + 280 * pp, top: 90 + 80 * pp + pLift(pp), opacity: ease(f, tP, 6) * (1 - ease(f, A(4, 0.0), 8)) }}>
          <Chip x={0} y={0} who="P" w={140} size={42} vals={[[0, '']]} start={-5} center={false} ghost />
        </div>
        <div style={{ position: 'absolute', left: 30 + 280 * qq, top: 170 - 80 * qq + pLift(qq), opacity: ease(f, tQ, 6) }}>
          <Chip x={0} y={0} who="Q" w={140} size={42} vals={[[0, '']]} start={-5} center={false} ghost />
        </div>
        <Say x={30} y={265} start={tP} end={A(4, 0)} size={42} color={C.muted}>3 years ago</Say>
        <Say x={30} y={265} start={tQ} size={42} color={C.muted}>in 3 years</Say>
        <Say x={30} y={315} start={tP + 24} end={A(4, 0)} size={42}>Pam then = Quin now</Say>
        <Say x={30} y={315} start={tQ + 24} size={42}>Quin later = Pam now</Say>
      </Card>

      {/* L5: the real moments */}
      <Tick x={XL} label="first moment" start={W(5, 'the first moment')} />
      <Tick x={XR} label="second moment" start={W(5, 'the second is')} />
      <Bracket xa={XL + 8} xb={XM - 8} start={W(5, 'one gap ago')} label="1 gap" label2="6" swapAt={W(8, 'six years')} glow={[W(6, 'the same distance'), A(7, 0.0)]} />
      <Bracket xa={XM + 8} xb={XR - 8} start={W(5, 'one gap from now')} label="1 gap" label2="6" swapAt={W(8, 'So the gap')} glow={[W(6, 'the same distance'), A(7, 0.0)]} />

      {/* L6: Rita's two ages */}
      <Chip x={XL} y={SY.R} who="R" vals={[[0, '4']]} start={W(6, 'four')} />
      <Chip x={XR} y={SY.R} who="R" vals={[[0, '16']]} start={W(6, 'sixteen')} />
      <Pillt x={XM} y={770} start={tHalf} end={A(8, 0.1)} color={VIO}>now = halfway</Pillt>

      {/* L7: the middle */}
      <EqSeq x={XM} y={146} center end={A(8, 0)} parts={[['(4 + 16) \\div 2', tEq], ['= 20 \\div 2', W(7, 'is twenty')], ['= 10', W(7, 'is ten.')]]} />
      {/* L8: the gap */}
      <EqSeq x={XM} y={146} center parts={[['10 - 4', W(8, 'From four')], ['= 6', W(8, 'is six years')]]} />
      <Pillt x={XM} y={770} start={W(8, 'Pam is six')} color={GRN}>Pam − Quin = 6</Pillt>
    </Bg>
  );
};

const GhostArrow: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  const p = ease(f, start, 22);
  if (o < 0.01) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <path d="M 905 510 Q 730 390 575 505" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
      {p > 0.95 && <path d="M 600 470 L 570 506 L 616 520" fill="none" stroke={C.muted} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const SideGap: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = op(f, start, end);
  const p = ease(f, start, 16);
  if (o < 0.01) return null;
  const y1 = SY.P + CH_ / 2;
  const y2 = SY.Q + CH_ / 2;
  return (
    <div style={{ opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${XM + 92} ${y1} h 22 v ${(y2 - y1) * p} h -22`} fill="none" stroke={ERR === '' ? '' : '#7b8499'} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: XM + 126, top: y1 + 6, fontSize: 48, fontWeight: 900, opacity: p }}>gap</div>
    </div>
  );
};

// ---------- Solution 1: share the total (bars) ----------
const BX = 740;
const BU = 30;
const Bars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const tRev = A(4, 0) + 150; // "twenty-three" after the spoken pause (WAV: 4.99 s)
  const tChime = A(4, 0) + 206;
  const grow = (a: number) => ease(f, a, 18);
  const tBar = W(1, 'Draw two bars');
  const tBlk = W(1, 'plus six extra');
  const tLift = W(2, 'Take away');
  const tDrop = W(4, 'Pam is seventeen');
  const lift = ease(f, tLift, 18) - ease(f, tDrop, 18);
  return (
    <Bg>
      <Confetti x={1590} y={240} start={tChime} seed={7} />
      {/* now stack, kept from the timeline */}
      <Say x={330} y={HY} center start={0} size={40}>now</Say>
      <Chip x={330} y={SY.P} who="P" vals={[[0, '?'], [tRev, '23']]} start={0} />
      <Chip x={330} y={SY.Q} who="Q" vals={[[0, '?'], [W(3, 'So Quin'), '17']]} start={0} />
      <Chip x={330} y={SY.R} who="R" vals={[[0, '10']]} start={0} />
      {/* header */}
      <Say x={BX} y={206} start={W(0, "That's forty")} size={60} weight={900}>Pam + Quin = 40</Say>
      {/* bars */}
      <div style={{ position: 'absolute', left: 430, top: 340, width: 290, textAlign: 'right', fontSize: 52, fontWeight: 800, color: VIO, opacity: grow(tBar) }}>Quin</div>
      <div style={{ position: 'absolute', left: 430, top: 470, width: 290, textAlign: 'right', fontSize: 52, fontWeight: 800, color: GRN, opacity: grow(tBar) }}>Pam</div>
      <div style={{ position: 'absolute', left: BX, top: 340, width: 17 * BU * grow(tBar), height: 96, borderRadius: 16, background: VIO, overflow: 'hidden' }} />
      <div style={{ position: 'absolute', left: BX, top: 470, width: 17 * BU * grow(tBar), height: 96, borderRadius: 16, background: VIO, overflow: 'hidden' }} />
      <div style={{ position: 'absolute', left: BX + 17 * BU + 4 + lift * 230, top: 470 - lift * 200, width: 6 * BU - 4, height: 96, borderRadius: 16, background: GRN, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tBlk, 12), boxShadow: lift > 0.1 ? '0 10px 24px rgba(12,194,129,0.4)' : undefined }}>6</div>
      <Say x={BX + 17 * BU * 0.5} y={348} center start={W(3, 'seventeen each')} size={60} color="#fff" weight={900}>17</Say>
      <Say x={BX + 17 * BU * 0.5} y={478} center start={W(3, 'seventeen each') + 6} size={60} color="#fff" weight={900}>17</Say>
      <Say x={BX + 23 * BU + 40} y={482} start={tRev} size={72} color={GRN} weight={900}>23</Say>
      {/* rows */}
      <EqSeq x={BX} y={640} end={A(2, 0)} parts={[['50 - 10', W(0, 'share')], ['= 40', W(0, "That's forty")]]} />
      <EqSeq x={BX} y={640} end={A(3, 0)} parts={[['40 - 6', tLift], ['= 34', W(2, 'thirty-four')]]} />
      <EqSeq x={BX} y={640} end={A(4, 0)} parts={[['34 \\div 2', W(3, 'Split')], ['= 17', W(3, 'seventeen each')]]} />
      <EqSeq x={BX} y={640} parts={[['17 + 6', W(4, 'seventeen plus six')], ['= 23', tRev]]} />
      <Badge x={1590} y={240} w={540} size={68} start={tChime} text="23 — choice C" />
      <Chime at={tChime} />
    </Bg>
  );
};

// ---------- check ----------
const Check: SceneComponent = ({ scene }) => {
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const t0 = W(0, 'Pam was seventeen');
  const t1 = W(1, 'Quin is twenty-three');
  const qy = SY.Q + CH_ / 2;
  const py = SY.P + CH_ / 2;
  return (
    <Bg>
      <TLine start={0} />
      <Tick x={XL} label="first moment" start={0} />
      <Tick x={XM} label="now" start={0} />
      <Tick x={XR} label="second moment" start={0} />
      <Bracket xa={XL + 8} xb={XM - 8} start={0} label="6" />
      <Bracket xa={XM + 8} xb={XR - 8} start={0} label="6" />
      <Chip x={XM} y={SY.P} who="P" vals={[[0, '23']]} start={0} />
      <Chip x={XM} y={SY.Q} who="Q" vals={[[0, '17']]} start={0} />
      <Chip x={XM} y={SY.R} who="R" vals={[[0, '10']]} start={0} />
      <Chip x={XL} y={SY.R} who="R" vals={[[0, '4']]} start={0} />
      <Chip x={XR} y={SY.R} who="R" vals={[[0, '16']]} start={0} />
      {/* first moment */}
      <Chip x={XL} y={SY.P} who="P" vals={[[0, '17']]} start={t0 + 4} />
      <Link x1={XL + CW / 2} y1={py} x2={XM - CW / 2} y2={qy} start={W(0, "Quin's age now")} end={A(1, 0)} />
      <EqSeq x={XL} y={146} center end={A(2, 0)} parts={[['10 - 6', W(0, 'ten minus six')], ['= 4', W(0, 'four!')]]} />
      <Tick2 x={XL + 190} y={158} start={W(0, 'four!')} end={A(2, 0)} />
      {/* second moment */}
      <Chip x={XR} y={SY.Q} who="Q" vals={[[0, '23']]} start={t1 + 4} />
      <Link x1={XR - CW / 2} y1={qy} x2={XM + CW / 2} y2={py} start={W(1, "Pam's age now")} end={A(2, 0)} />
      <EqSeq x={XR} y={146} center end={A(2, 0)} parts={[['10 + 6', W(1, 'ten plus six')], ['= 16', W(1, 'sixteen!')]]} />
      <Tick2 x={XR + 190} y={158} start={W(1, 'sixteen!')} end={A(2, 0)} />
      {/* total */}
      <EqSeq x={XM} y={146} center lastColor={C.green} parts={[['23 + 17 + 10', W(2, 'twenty-three plus')], ['= 50', W(2, 'is fifty')]]} />
      <Tick2 x={XM + 330} y={158} start={W(2, 'Every clue')} />
    </Bg>
  );
};

// ---------- Solution 2: two equations ----------
const AX = 330;
const Algebra: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const tCancD = W(4, 'The d');
  const tCancR = W(5, 'Subtract');
  const cd = ease(f, tCancD, 12) * (1 - ease(f, tCancR, 12));
  const cr = ease(f, tCancR + 30, 12) * (1 - ease(f, A(6, 0), 10));
  const rowsOut = 1 - ease(f, A(6, 0), 10);
  const row = (y: number, tex: string, texD: string, texR: string, start: number) => (
    <div style={{ position: 'absolute', left: AX, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 12) * rowsOut, transform: `translateY(${(1 - ease(f, start, 12)) * 12}px)` }}>
      <div style={{ opacity: 1 - Math.max(cd, cr) }}>
        <Tex tex={tex} size={60} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: cd }}>
        <Tex tex={texD} size={60} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: cr }}>
        <Tex tex={texR} size={60} />
      </div>
    </div>
  );
  const sign = (y: number) => (
    <>
      <div style={{ position: 'absolute', left: AX - 70, top: y, fontSize: 64, fontWeight: 900, color: GRN, opacity: ease(f, W(4, 'Add'), 10) * (1 - ease(f, tCancR, 8)) * rowsOut }}>+</div>
      <div style={{ position: 'absolute', left: AX - 70, top: y, fontSize: 64, fontWeight: 900, color: ERR, opacity: ease(f, tCancR + 4, 10) * rowsOut }}>−</div>
    </>
  );
  const xs = [960, 1300, 1640];
  const lab = (x: number, s: string, a: number, b?: number) => <Say x={x} y={262} center start={a} end={b} size={40} color={C.ink}>{s}</Say>;
  return (
    <Bg>
      {/* strip */}
      <TLine y={235} x0={780} x1={1830} start={0} label={false} />
      <Tick x={xs[0]} y={235} start={4} />
      <Tick x={xs[1]} y={235} start={4} />
      <Tick x={xs[2]} y={235} start={4} />
      {lab(xs[0], 'd years ago', W(1, 'd years ago'))}
      {lab(xs[1], 'now', 6)}
      {lab(xs[2], 'd years from now', W(3, 'd years from now'))}
      <Bracket xa={xs[0]} xb={xs[2]} y={190} up start={W(5, 'Twelve is')} color={ERR} size={46} label="12 = 2 gaps" />

      <Say x={AX} y={340} start={A(0, 0.35)} end={A(6, 0)} size={52}>P, Q, R = ages today</Say>
      <EqSeq x={AX} y={415} parts={[['d = P - Q', W(1, 'Let d be')]]} end={A(6, 0)} />
      <Say x={AX + 400} y={426} start={W(1, 'the gap')} end={A(6, 0)} size={44} color={C.muted}>the gap</Say>
      {row(570, 'R - d = 4', 'R \\textcolor{#ef4343}{\\cancel{-\\,d}} = 4', '\\textcolor{#ef4343}{\\cancel{R}} - d = 4', W(2, 'So R minus'))}
      {row(495, 'R + d = 16', 'R \\textcolor{#ef4343}{\\cancel{+\\,d}} = 16', '\\textcolor{#ef4343}{\\cancel{R}} + d = 16', W(3, 'so R plus'))}
      {sign(530)}
      <div style={{ position: 'absolute', left: AX, top: 648, width: 520, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, W(4, 'Add'), 10) * rowsOut }} />
      <EqSeq x={AX} y={660} end={tCancR} parts={[['2R = 20', W(4, 'two R equals')]]} />
      <EqSeq x={AX} y={735} end={tCancR} parts={[['R = 10', W(4, 'so R is')]]} />
      <EqSeq x={AX} y={660} end={A(6, 0)} parts={[['2d = 12', W(5, 'two d')]]} />
      <EqSeq x={AX} y={735} end={A(6, 0)} parts={[['d = 6', W(5, 'so d is')]]} />
      <div style={{ opacity: 0 }}>{cr}</div>

      {/* L6: find P */}
      <EqSeq x={AX} y={340} parts={[['P + Q', W(6, 'P plus Q')], ['= 50 - 10', W(6, 'is fifty')], ['= 40', W(6, 'forty. P')]]} />
      <EqSeq x={AX} y={425} parts={[['P - Q', W(6, 'P minus Q')], ['= 6', W(6, 'is six.')]]} />
      <div style={{ position: 'absolute', left: AX, top: 518, width: 440, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, W(6, 'Add them'), 10) }} />
      <EqSeq x={AX} y={535} parts={[['2P', W(6, 'two P')], ['= 46', W(6, 'is forty-six')]]} />
      <EqSeq x={AX} y={620} lastColor={C.green} parts={[['P', W(6, 'so P is')], ['= 23', W(6, 'twenty-three.')]]} />
      <Tick2 x={AX + 270} y={634} start={W(6, 'twenty-three.')} />

      {/* L7 */}
      <Card x={1040} y={400} w={790} start={A(7, 0.0)} color={VIO} style={{ padding: '26px 34px' }}>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>Words get tangled?</div>
        <div style={{ fontSize: 50, fontWeight: 900, marginTop: 10 }}>Equations keep each clue <span style={{ color: VIO }}>neat</span>.</div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const CardBox: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => (
  <Card x={240} y={390} w={1440} start={start} end={end} color={ERR} style={{ height: 400, padding: 0 }}>
    {children}
  </Card>
);
const Row: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string }> = ({ x, y, tex, start, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const tS = W(1, 'But twelve');
  const split = ease(f, tS + 30, 10);
  const pg = ease(f, W(4, 'Always reread'), 10);
  const tGhost = W(3, "Pam's six-year");
  const flash = (ease(f, tGhost, 6) * (1 - ease(f, tGhost + 12, 8)) + ease(f, tGhost + 26, 6) * (1 - ease(f, tGhost + 38, 8)));
  return (
    <Bg>
      {/* strip for the "two gaps" idea */}
      <TLine y={250} x0={760} x1={1740} start={tS} end={A(2, 0)} label={false} />
      <Tick x={900} y={250} start={tS} end={A(2, 0)} />
      <Tick x={1230} y={250} start={tS + 24} end={A(2, 0)} />
      <Tick x={1560} y={250} start={tS} end={A(2, 0)} />
      <Bracket xa={900} xb={1560} y={205} up start={tS + 4} end={tS + 34} color={ERR} size={52} label="12" />
      <Bracket xa={900} xb={1222} y={205} up start={tS + 36} end={A(2, 0)} color={ERR} size={52} label="1 gap" />
      <Bracket xa={1238} xb={1560} y={205} up start={tS + 36} end={A(2, 0)} color={ERR} size={52} label="1 gap" />
      <Pillt x={1230} y={296} start={tS + 40} end={A(2, 0)} color={ERR} size={40}>2 gaps</Pillt>
      <div style={{ display: 'none' }}>{split}</div>

      {/* D */}
      <CardBox start={0} end={A(2, 0)}>
        <ChoiceChip x={30} y={26} letter="D" value="26" start={0} />
        <Row x={50} y={130} tex="16 - 4 = 12" start={W(0, 'a gap of twelve')} />
        <Say x={500} y={145} start={W(0, 'a gap of twelve')} size={42} color={C.muted}>used as the gap</Say>
        <Row x={50} y={235} tex="(40 + 12) \div 2 = 52 \div 2 = 26" start={W(1, 'Then Pam')} />
        <Strike x={40} y={285} w={1000} start={tS} />
      </CardBox>
      {/* E */}
      <CardBox start={A(2, 0)} end={A(3, 0)}>
        <ChoiceChip x={30} y={26} letter="E" value="30" start={A(2, 0)} />
        <Row x={50} y={130} tex="4 + 16 = 20" start={W(2, 'using four plus')} />
        <Say x={500} y={145} start={W(2, 'using four plus')} size={42} color={C.muted}>used as the gap</Say>
        <Row x={50} y={235} tex="(40 + 20) \div 2 = 30" start={W(2, 'Forty plus')} />
        <Strike x={40} y={285} w={720} start={W(2, 'is thirty', 0) + 4} />
      </CardBox>
      {/* B */}
      <CardBox start={A(3, 0)} end={A(4, 0)}>
        <ChoiceChip x={30} y={26} letter="B" value="20" start={A(3, 0)} />
        <Row x={50} y={140} tex="40 \div 2 = 20" start={W(3, 'split forty')} />
        <Strike x={40} y={190} w={470} start={tGhost - 20} />
        <Say x={600} y={150} start={W(3, 'split forty')} size={46} color={VIO}>Quin</Say>
        <Say x={600} y={250} start={W(3, 'split forty')} size={46} color={GRN}>Pam</Say>
        <div style={{ position: 'absolute', left: 740, top: 140, width: 400, height: 80, borderRadius: 14, background: VIO, opacity: ease(f, W(3, 'split forty'), 10) }} />
        <div style={{ position: 'absolute', left: 740, top: 240, width: 400, height: 80, borderRadius: 14, background: VIO, opacity: ease(f, W(3, 'split forty'), 10) }} />
        <div style={{ position: 'absolute', left: 1150, top: 240, width: 120, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `6px dashed ${GRN}`, color: GRN, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: flash }}>6</div>
      </CardBox>
      {/* A */}
      <CardBox start={A(4, 0)}>
        <ChoiceChip x={30} y={26} letter="A" value="17" start={A(4, 0)} />
        <Chip x={190} y={190} who="Q" w={220} vals={[[0, '17']]} start={A(4, 0.1)} />
        <Pillt x={300} y={290} start={W(4, 'Quin')} color={ERR} size={42}>that's Quin!</Pillt>
      </CardBox>
      <Sequence from={A(4, 0)} layout="none">
        <div style={{ position: 'absolute', left: 640, top: 440, opacity: 1 }}>
          <PromptCard left={0} top={0} scale={0.6} pam={pg} />
        </div>
      </Sequence>
    </Bg>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ scene: Scene; settled?: boolean }> = ({ scene, settled }) => {
  const f = useCurrentFrame();
  const t = (i: number, ph: string) => (settled ? -10 : wt(scene, i, ph));
  const tCal = settled ? -10 : wt(scene, 1, 'was two');
  const tCal2 = settled ? -10 : wt(scene, 1, 'twenty-two');
  const tg = settled ? -10 : at(scene, 2, 0.1);
  const ring = settled ? 1 : ease(f, tg, 10);
  return (
    <>
      <Say x={1000} y={130} center start={settled ? -10 : 2} size={76} weight={900} color={VIO}>Your turn!</Say>
      <Chip x={500} y={250} who="Ann" w={230} vals={[[0, '?']]} start={t(0, 'Ann')} />
      <Chip x={760} y={250} who="Ben" w={230} vals={[[0, '?']]} start={t(0, 'Ann') + 6} ring={ring > 0.5 ? '#f59f0a' : undefined} />
      <Chip x={1020} y={250} who="Cal" w={230} vals={[[0, '?']]} start={t(0, 'Ann') + 12} />
      <Say x={1190} y={242} start={t(0, 'sixty')} size={72} weight={900}>= 60</Say>
      <Say x={300} y={390} start={t(1, 'When Ann')} size={46}>When Ann was Ben's current age, Cal was 2.</Say>
      <Say x={300} y={460} start={t(1, 'When Ben')} size={46}>When Ben is Ann's current age, Cal will be 22.</Say>
      <TLine y={650} x0={380} x1={1300} start={t(1, 'When Ann')} label={false} />
      <Tick x={560} y={650} start={tCal - 6} />
      <Tick x={1020} y={650} start={tCal2 - 6} />
      <Chip x={560} y={540} who="Cal" w={230} vals={[[0, '2']]} start={tCal} />
      <Chip x={1020} y={540} who="Cal" w={230} vals={[[0, '22']]} start={tCal2} />
      <div style={{ position: 'absolute', left: 560, top: 725, width: 640, height: 100, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${GRN}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tg, 14), whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <span style={{ background: ring > 0.5 ? 'rgba(245,159,10,0.3)' : undefined, borderRadius: 8, padding: '0 8px', marginRight: 14 }}>Ben</span> now = <span style={{ color: GRN, marginLeft: 12 }}>?</span>
      </div>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VariantCard scene={scene} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VariantCard scene={scene} settled />
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const X1 = 480;
  const X2 = 800;
  const X3 = 1120;
  const AY2 = 330;
  const tMid = W(0, 'one gap on each');
  const tChime = A(3, 0) + 200;
  const tNine = A(3, 0) + 89; // "nineteen" after the spoken pause (WAV: 2.98 s)
  const tAnn = A(3, 0) + 161;
  const BXA = 1380;
  const U = 13;
  const grow = ease(f, W(2, 'Take away'), 18);
  const rows = (end: number) => end;
  void rows;
  return (
    <Bg>
      <Confetti x={1600} y={412} start={tChime} seed={11} />
      <TLine y={AY2} x0={300} x1={1290} start={0} label={false} />
      <Tick x={X1} y={AY2} label="first moment" start={0} hy={140} hw={320} size={38} />
      <Tick x={X3} y={AY2} label="second moment" start={0} hy={140} hw={340} size={38} />
      <Tick x={X2} y={AY2} label="now" start={tMid} hy={140} hw={200} size={38} />
      <Chip x={X1} y={190} who="Cal" w={190} vals={[[0, '2']]} start={0} />
      <Chip x={X3} y={190} who="Cal" w={190} vals={[[0, '22']]} start={0} />
      <Chip x={X2} y={190} who="Cal" w={190} vals={[[0, '?'], [W(0, 'Half is twelve'), '12']]} start={tMid} />
      <Bracket xa={X1 + 8} xb={X2 - 8} y={AY2 + 40} start={tMid + 6} label="1 gap" label2="10" swapAt={W(1, 'is ten')} size={44} />
      <Bracket xa={X2 + 8} xb={X3 - 8} y={AY2 + 40} start={tMid + 6} label="1 gap" label2="10" swapAt={W(1, 'is ten')} size={44} />

      <EqSeq x={300} y={520} end={A(1, 0)} parts={[['(2 + 22) \\div 2', W(0, 'Two plus')], ['= 24 \\div 2', W(0, 'is twenty-four')], ['= 12', W(0, 'Half is twelve')]]} />
      <EqSeq x={300} y={520} end={A(2, 0)} parts={[['12 - 2', W(1, 'From two up')], ['= 10', W(1, 'is ten')]]} />
      <Say x={300} y={605} start={W(1, 'So Ann')} end={A(2, 0)} size={56} weight={900}>Ann − Ben = 10</Say>
      <EqSeq x={300} y={520} end={A(3, 0)} parts={[['60 - 12', W(2, 'Ann and Ben share')], ['= 48', W(2, 'forty-eight')]]} />
      <EqSeq x={300} y={600} end={A(3, 0)} parts={[['48 - 10', W(2, 'Take away')], ['= 38', W(2, 'thirty-eight')]]} />
      <EqSeq x={300} y={520} parts={[['38 \\div 2', A(3, 0)], ['= 19', tNine]]} />
      <EqSeq x={300} y={600} parts={[['19 + 10', tAnn], ['= 29', tAnn + 28]]} />
      {/* bars */}
      <div style={{ position: 'absolute', left: 1250, top: 548, width: 110, textAlign: 'right', fontSize: 46, fontWeight: 800, color: PINK, opacity: ease(f, W(2, 'Ann and Ben'), 10) }}>Ben</div>
      <div style={{ position: 'absolute', left: 1250, top: 648, width: 110, textAlign: 'right', fontSize: 46, fontWeight: 800, color: BLUE, opacity: ease(f, W(2, 'Ann and Ben'), 10) }}>Ann</div>
      <div style={{ position: 'absolute', left: BXA, top: 540, width: 19 * U * ease(f, W(2, 'Ann and Ben'), 16), height: 76, borderRadius: 14, background: PINK }} />
      <div style={{ position: 'absolute', left: BXA, top: 640, width: 19 * U * ease(f, W(2, 'Ann and Ben'), 16), height: 76, borderRadius: 14, background: BLUE }} />
      <div style={{ position: 'absolute', left: BXA + 19 * U + 4, top: 640, width: 10 * U - 4, height: 76, borderRadius: 14, background: GRN, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, W(2, 'Take away the ten') + 0, 10) }}>10</div>
      <div style={{ display: 'none' }}>{grow}</div>
      <Say x={BXA + 19 * U * 0.5} y={548} center start={tNine} size={50} color="#fff" weight={900}>19</Say>
      <Say x={BXA + 19 * U + 10 * U + 24} y={652} start={tAnn + 28} size={50} color={BLUE} weight={900}>29</Say>
      <Badge x={1600} y={412} w={480} start={tChime} size={80} text="Ben = 19" />
      <Chime at={tChime} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, ph: string, w = 0) => wt(scene, i, ph, w);
  const xs = [560, 960, 1360];
  const o2 = 1 - ease(f, A(3, 0), 10);
  const tag = (x: number, text: string, color: string, start: number) => <Pillt x={x} y={700} start={start} color={color} size={46}>{text}</Pillt>;
  return (
    <Bg>
      <div style={{ opacity: o2 }}>
        <Card x={260} y={200} w={1400} start={A(0, 0.05)} color={GRN} style={{ padding: '30px 40px' }}>
          <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.35 }}>
            "was" or "will be" someone's <span style={{ color: VIO, fontWeight: 900 }}>age today</span>
          </div>
          <div style={{ fontSize: 60, fontWeight: 900, marginTop: 14 }}>
            time jump = <span style={{ color: GRN }}>age gap</span>
          </div>
        </Card>
        <TLine y={560} x0={360} x1={1560} start={W(2, 'the two moments')} label={false} />
        <Tick x={xs[0]} y={560} start={W(2, 'one gap before')} />
        <Tick x={xs[1]} y={560} start={W(2, 'now')} />
        <Tick x={xs[2]} y={560} start={W(2, 'one gap after')} />
        <Say x={xs[0]} y={470} center start={W(2, 'one gap before')} size={46}>1 gap before</Say>
        <Say x={xs[1]} y={470} center start={W(2, 'now')} size={46}>now</Say>
        <Say x={xs[2]} y={470} center start={W(2, 'one gap after')} size={46}>1 gap after</Say>
        {tag(xs[0], 'find the middle', GRN, W(2, 'Find the middle'))}
        {tag(xs[1], 'find the gap', VIO, W(2, 'the gap, then'))}
        {tag(xs[2], 'use the total', ORG, W(2, 'use the total'))}
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="See you at the next puzzle!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  timeline: Timeline1,
  bars: Bars,
  check: Check,
  algebra: Algebra,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "12 Years Older?" over Rita's off-scale timeline ----------
export const Thumb: React.FC = () => {
  const chip = (x: number, y: number, who: string, v: string, col: string) => (
    <g key={who + x + y}>
      <rect x={x - 80} y={y} width={160} height={84} rx={24} fill={col} />
      <text x={x - 46} y={y + 58} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff" opacity={0.8}>{who}</text>
      <text x={x + 26} y={y + 60} textAnchor="middle" fontSize={54} fontWeight={900} fill="#fff">{v}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: ERR }}>12</span> Years</span>, <span key="b">Older?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {chip(180, 20, 'P', '?', GRN)}
        {chip(340, 20, 'Q', '?', VIO)}
        {chip(500, 20, 'R', '?', ORG)}
        <line x1={20} y1={360} x2={650} y2={360} stroke="#9aa3b5" strokeWidth={12} strokeLinecap="round" />
        <path d="M 622 336 L 654 360 L 622 384" fill="none" stroke="#9aa3b5" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <rect x={146} y={336} width={12} height={48} rx={6} fill={C.ink} />
        <rect x={522} y={336} width={12} height={48} rx={6} fill={C.ink} />
        {chip(152, 220, 'R', '4', ORG)}
        {chip(528, 220, 'R', '16', ORG)}
        <path d="M 152 408 v 20 q 0 34 34 34 H 494 q 34 0 34 -34 v -20" fill="none" stroke={ERR} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <text x={340} y={575} textAnchor="middle" fontSize={96} fontWeight={900} fill={ERR}>12?</text>
      </svg>
    </ThumbFrame>
  );
};
