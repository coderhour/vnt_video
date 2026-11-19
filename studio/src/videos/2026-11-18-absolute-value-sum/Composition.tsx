import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Bands, Bars, Bracket, Card, ChRow, Chime, ERR, Eq, GRN, LY, type Lab, MarkIcon, MINUS, NumLine, OK, Pin, Readout, Say, SLUG, Stage, Strike, Strip, SVis, TERMS4, TERMS5, TICK, Tag, Terms, VIO, VIO2, Vis, W, X, pinPos, rowY } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const P5 = [-9, -4, 2, 5, 11];
const P4 = [-7, -2, 3, 9];
const m = (n: number) => (n < 0 ? MINUS + -n : String(n));

/** NumLine+pieces live in one full-frame SVG. */
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  return (
    <Bg>
      <Strip start={0} size={64} x={270} y={180} />
      <Tag x={420} y={420} start={Math.round(L * 0.08)} size={64}>average point?</Tag>
      <Tag x={1000} y={420} start={Math.round(L * 0.3)} size={64}>middle point?</Tag>
      <Say x={960} y={600} center start={Math.round(L * 0.55)} size={80} color={C.ink}>which x?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const mk = [at(scene, 1, 0.45), at(scene, 1, 0.62), at(scene, 1, 0.8), at(scene, 2, 0.42), at(scene, 2, 0.72)];
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.3, padding: '24px 40px' }}>
        <div>What is the smallest possible value of</div>
        <div style={{ margin: '14px 0' }}>
          <Terms terms={TERMS5} size={64} marks={mk} gap={18} />
        </div>
        <div>for a number x?</div>
      </Card>
      <ChRow x={330} y={600} start={4} pulse={(i) => at(scene, 3, 0.45 + 0.1 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3, padding: '16px 34px', display: 'flex', alignItems: 'center', gap: 24 }}>
      <span>Smallest value of</span>
      <Terms terms={TERMS5} size={48} gap={12} />
    </Card>
    <Tag x={330} y={330} start={at(scene, 0, 0.1)} size={54}>x = ?</Tag>
    <Say x={620} y={324} start={at(scene, 0, 0.25)} size={64}>{'→'}</Say>
    <Tag x={740} y={330} start={at(scene, 0, 0.25)} size={54} color={C.ink}>total = ?</Tag>
    <Say x={330} y={480} start={at(scene, 0, 0.6)} size={60}>Goal: the <span style={{ color: GRN }}>smallest</span> total</Say>
    <Card x={330} y={590} w={1100} start={at(scene, 1, 0.12)} color={VIO} style={{ fontSize: 58, fontWeight: 800, padding: '10px 28px' }}>
      answer = the <Mark on={at(scene, 1, 0.5)}>total</Mark>, not x
    </Card>
    <ChRow x={330} y={740} start={0} size={44} />
  </Bg>
);

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1100} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px' }}>
      <div>Smallest possible value of</div>
      <div style={{ marginTop: 10 }}>
        <Terms terms={TERMS5} size={50} gap={10} />
      </div>
    </Card>
    <ChRow x={100} y={470} start={4} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1100} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px' }}>
      <div>Smallest possible value of</div>
      <div style={{ marginTop: 10 }}>
        <Terms terms={TERMS4} size={54} gap={14} />
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- distance ----------
const Distance: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  const t = (w: string) => W(scene, 3, w, 0.02);
  return (
    <Bg>
      <Card x={420} y={300} w={1080} start={0} end={L1 - 6} color={GRN} style={{ fontSize: 84, fontWeight: 900, textAlign: 'center', padding: '30px 30px' }}>
        absolute value <span style={{ color: GRN }}>=</span> distance
      </Card>
      <Svg>
        <NumLine start={L1} zero={false} pts={[{ v: 2, s: L1 + 10 }, { v: -9, s: L2 + 14 }, { v: -4, s: t('negative 4') }, { v: 5, s: t('5 and') }, { v: 11, s: t('11') }]} />
        <SVis a={L1 + 14} b={L3 - 4}>
          <Bars pts={[2]} pin={6} dy={100} guides={false} />
        </SVis>
        <SVis a={L2 + 20} b={L3 - 4}>
          <Bars pts={[-9]} pin={6} dy={50} guides={false} />
        </SVis>
        <Pin x={6} a={L1 + 8} b={L3 - 4} label="x" />
        <Bars pts={P5} pin={0} a={L4 + 4} opacity={0.45} guides={false} />
        <Pin x={0} a={L4 + 4} label="x" />
      </Svg>
      <Eq x={960} y={680} start={L1 + 30} end={L2 - 4} tex="|x - 2|" size={68} />
      <Say x={960} y={772} center start={L1 + 36} end={L2 - 4} size={52}>distance from x to 2</Say>
      <Eq x={960} y={670} start={L2 + 10} end={L3 - 4} tex="|x + 9| = |x - (-9)|" size={64} />
      <Say x={960} y={762} center start={W(scene, 2, 'So that part')} end={L3 - 4} size={52}>distance from x to {MINUS}9</Say>
      <Say x={960} y={700} center start={at(scene, 3, 0.18)} end={L4 - 4} size={60}>5 points</Say>
      <Card x={300} y={690} w={1320} start={L4 + 6} color={GRN} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '8px 22px' }}>
        sum = total distance from x to all 5 points
      </Card>
    </Bg>
  );
};

// ---------- walk ----------
const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const j1 = L(1, 0.1);
  const j2 = L(3, 0.05);
  const j3 = L(4, 0.08);
  const pin = pinPos(f, [[0, 0], [j1, 1], [j2, 2], [j3, 3]]);
  const lbl = ['x = 0', 'x = 1', 'x = 2', 'x = 3'][f >= j3 + 10 ? 3 : f >= j2 + 10 ? 2 : f >= j1 + 10 ? 1 : 0];
  const lab0 = [W(scene, 0, 'nine', 0.01), W(scene, 0, 'four', 0.01), W(scene, 0, 'two,', 0.01), W(scene, 0, 'five', 0.01), W(scene, 0, 'eleven', 0.01)];
  const lengths: Lab[] = [9, 4, 2, 5, 11].map((v, i) => ({ i, a: lab0[i], b: j1 - 2, text: String(v) }));
  const closer = (a: number, b?: number): Lab[] => [2, 3, 4].map((i) => ({ i, a, b, text: `${MINUS}1`, color: OK }));
  const farther = (idx: number[], a: number, b?: number): Lab[] => idx.map((i) => ({ i, a, b, text: '+1', color: ERR }));
  const tags: Lab[] = [
    ...closer(L(1, 0.4), j2 - 4),
    ...farther([0, 1], L(2, 0.12), j2 - 4),
    ...closer(L(3, 0.4), j3 - 4),
    ...farther([0, 1], L(3, 0.62), j3 - 4),
    ...[3, 4].map((i) => ({ i, a: L(4, 0.35), b: L(6, 0.3), text: `${MINUS}1`, color: OK })),
    ...farther([0, 1, 2], L(4, 0.8), L(6, 0.3)),
  ];
  return (
    <Bg>
      <Strip start={0} />
      <Svg>
        <NumLine pts={P5.map((v) => ({ v, s: -10 }))} />
        <Bars pts={P5} pin={pin} lengths={lengths} tags={tags} />
        <Pin x={pin} label={lbl} />
      </Svg>
      <Eq x={120} y={660} center={false} start={L(0, 0.72)} end={j1 - 2} tex="9 + 4 + 2 + 5 + 11" size={60} />
      <Eq x={120} y={660} center={false} start={L(0, 0.9)} end={j1 - 2} tex="9 + 4 + 2 + 5 + 11 = 31" size={60} />
      <Readout items={[[L(0, 0.9), '31'], [j1, null], [L(2, 0.8), '30'], [j2, null], [L(3, 0.82), '29'], [j3, null], [L(5, 0.72), '30']]} up={L(5, 0.72)} />
      <Tag x={120} y={745} start={L(2, 0.45)} end={L(4, 0)} size={46}>3 closer, 2 farther {'→'} {MINUS}1</Tag>
      <Tag x={120} y={745} start={L(4, 0.9)} end={L(6, 0.3)} size={46} color={ERR}>2 closer, 3 farther {'→'} +1</Tag>
      {/* L6: totals by position */}
      {[31, 30, 29, 30].map((v, k) => (
        <Say key={k} x={585 + 250 * k} y={640} center start={L(6, 0.3 + 0.07 * k)} size={50}>x = {k}: {v}</Say>
      ))}
      <Svg>
        <SVis a={L(6, 0.55)}>
          <path d={`M 900 812 L 600 812 M 600 812 l 28 -20 M 600 812 l 28 20`} stroke={ERR} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={`M 1020 812 L 1320 812 M 1320 812 l -28 -20 M 1320 812 l -28 20`} stroke={ERR} strokeWidth={9} fill="none" strokeLinecap="round" />
        </SVis>
      </Svg>
      <Say x={960} y={725} center start={L(6, 0.55)} size={50} color={ERR}>keeps growing</Say>
    </Bg>
  );
};

// ---------- middle ----------
const Middle: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lens = [11, 6, 0, 3, 9];
  const lw0 = [W(scene, 1, 'eleven', 0.01), W(scene, 1, 'six', 0.01), W(scene, 1, 'zero', 0.01), W(scene, 1, 'three', 0.01), W(scene, 1, 'nine', 0.01)];
  const lengths: Lab[] = lens.map((v, i) => ({ i, a: lw0[i], text: String(v) }));
  const end = L(2, 0.88);
  return (
    <Bg>
      <Strip start={0} />
      <Svg>
        <Bands a={L(0, 0.35)} b={L(1, 0)} left={[-9, -4]} right={[5, 11]} />
        <NumLine pts={P5.map((v) => ({ v, s: -10 }))} rings={[{ v: 2, a: L(0, 0.15), b: L(1, 0), color: VIO }]} />
        <Pin x={2} a={L(0, 0.1)} label="x = 2" />
        <Bars pts={P5} pin={2} a={L(1, 0)} lengths={lengths} />
      </Svg>
      <Tag x={X(2)} y={706} center start={L(0, 0.15)} end={L(1, 0)} size={48}>middle point</Tag>
      <Eq x={960} y={650} start={L(2, 0.1)} tex="11 + 6 + 0 + 3 + 9 = 29" size={64} />
      <ChRow x={420} y={745} start={L(2, 0.1)} size={44} good={[1, L(2, 0.6)]} />
      <Confetti x={1760} y={290} start={L(2, 0.6)} seed={4} />
      <Badge x={1760} y={290} value="29" start={L(2, 0.6)} size={200} />
      <Chime at={end} />
    </Bg>
  );
};

// ---------- pairs ----------
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = L(2, 0.58);
  const pin = pinPos(f, [[0, -2], [out, 13]], 12);
  const BR = 330;
  return (
    <Bg>
      <Strip start={0} />
      <Svg>
        <NumLine pts={P5.map((v) => ({ v, s: -10 }))} rings={[{ v: 2, a: L(5, 0.35), color: OK }]} />
        <Bracket lo={-9} hi={11} y={BR} color={VIO} a={L(1, 0.3)} label="20" />
        <Bracket lo={-4} hi={5} y={BR + 80} color={GRN} a={L(3, 0.2)} label="9" labelBelow />
        <SVis a={L(2, 0.05)} b={L(3, 0)}>
          <rect x={X(-9)} y={BR + 120} width={X(pin) - X(-9)} height={20} rx={10} fill={VIO} />
          <rect x={Math.min(X(11), X(pin))} y={f >= out ? BR + 150 : BR + 120} width={Math.abs(X(pin) - X(11))} height={20} rx={10} fill={VIO2} />
        </SVis>
        <Pin x={pin} a={L(2, 0.05)} b={L(3, 0)} />
        <SVis a={L(4, 0.1)} b={L(5, 0.02)}>
          <text x={X(2)} y={525} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.muted}>{'≥'} 0</text>
        </SVis>
        <Pin x={2} a={L(5, 0.05)} />
      </Svg>
      <Tag x={960} y={640} center start={L(0, 0.55)} end={L(1, 0)} size={52}>pair from the outside in</Tag>
      <Eq x={960} y={650} start={L(1, 0.45)} end={L(2, 0)} tex={`11 - (-9) = 20`} size={60} />
      <Say x={400} y={680} center start={L(2, 0.35)} end={L(3, 0)} size={52} color={VIO}>inside: exactly 20</Say>
      <Say x={1400} y={680} center start={out} end={L(3, 0)} size={52} color={ERR}>outside: more</Say>
      <Eq x={960} y={650} start={L(3, 0.35)} end={L(4, 0)} tex={`5 - (-4) = 9`} size={60} />
      <Tag x={1290} y={380} start={L(3, 0.62)} size={44}>{'≥'} 9</Tag>
      <Eq x={960} y={690} start={L(4, 0.62)} end={L(6, 0.3)} tex={`\\text{total} \\ge 20 + 9 + 0 = 29`} size={64} />
      <Tag x={X(2) + 60} y={470} start={L(5, 0.6)} end={L(6, 0.3)} size={46} color={OK}>x = 2: total 29</Tag>
      <Card x={260} y={690} w={1400} start={L(6, 0.35)} color={GRN} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', padding: '10px 24px' }}>
        Lots of points? Pair them up and add the gaps.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TD = 110;
const Head: React.FC<{ letter: string; val: string; a: number; b?: number }> = ({ letter, val, a, b }) => (
  <Card x={120} y={150} w={480} start={a} end={b} color={ERR} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 26px' }}>
    <MarkIcon ok={false} size={64} />
    <span style={{ fontSize: 50, fontWeight: 900, color: ERR, whiteSpace: 'nowrap' }}>Choice {letter}: {val}</span>
  </Card>
);
const Body: React.FC<{ a: number; b?: number; w: number; children: React.ReactNode }> = ({ a, b, w, children }) => (
  <Card x={640} y={150} w={w} start={a} end={b} style={{ display: 'flex', alignItems: 'center', minHeight: 100, fontSize: 52, fontWeight: 800 }}>
    {children}
  </Card>
);
const ListRow: React.FC<{ label: string; vals: string[]; ring?: [number, number]; size?: number }> = ({ label, vals, ring, size = 50 }) => {
  const f = useCurrentFrame();
  const o = ring ? ease(f, ring[0], 8) : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', height: 70 }}>
      <span style={{ width: 150, color: C.muted, fontSize: size * 0.8 }}>{label}</span>
      {vals.map((v, i) => (
        <span key={i} style={{ minWidth: 62, textAlign: 'center', padding: '0 8px', borderRadius: 999, border: `5px solid ${ring && i === ring[1] ? `rgba(245,159,10,${o})` : 'transparent'}`, color: ring && i === ring[1] && o > 0.5 ? C.amber : C.ink }}>
          {v}
        </span>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lens = (i0: number, vals: number[], ws: string[], b: number): Lab[] => vals.map((v, i) => ({ i, a: W(scene, i0, ws[i], 0.01), b, text: String(v) }));
  const lensD = lens(3, [9, 4, 2, 5, 11], ['9,', '4,', '2,', '5 and', '11'], L(4, 0)).map((l, k) => ({ ...l, text: String([9, 4, 2, 5, 11][k]) }));
  const wrongLab = L(7, 0.45);
  const lensE: Lab[] = [7, 2, 4, 7, 13].map((v, i) => ({ i, a: L(5, 0.62) + 3 * i, text: String(v) }));
  return (
    <Bg>
      <Svg>
        <NumLine dy={TD} pts={P5.map((v) => ({ v, s: -10 }))} rings={[{ v: -9, a: L(2, 0.1), b: L(3, 0) }, { v: 11, a: L(2, 0.1), b: L(3, 0) }]} />
        {/* C: average pin, then x = 1 */}
        <Pin x={1} dy={TD} a={L(0, 0.55)} b={L(2, 0)} label={'average'} />
        <Pin x={2} dy={TD} a={L(1, 0.5)} b={L(2, 0)} ghost />
        <Bars pts={P5} pin={1} dy={TD} a={L(1, 0.1)} b={L(2, 0)} />
        <Bands dy={TD} a={L(2, 0.55)} b={L(3, 0)} left={[-9, -4]} right={[5, 11]} />
        {/* D: x = 0 */}
        <Pin x={0} dy={TD} a={L(3, 0.1)} b={L(4, 0)} label="x = 0" />
        <Bars pts={P5} pin={0} dy={TD} a={L(3, 0.1)} b={L(4, 0)} lengths={lensD} />
        {/* E: pin at -2 */}
        <Pin x={-2} dy={TD} a={L(5, 0.5)} b={L(6, 0)} label={`x = ${MINUS}2`} />
        <Bars pts={P5} pin={-2} dy={TD} a={L(5, 0.5)} b={L(6, 0)} lengths={lensE} />
        {/* A: the slip */}
        <Bars pts={[-9]} pin={2} dy={TD} a={L(7, 0.1)} />
        <Pin x={2} dy={TD} a={L(7, 0.1)} />
      </Svg>

      <Head letter="C" val="30" a={L(0, 0)} b={L(3, 0)} />
      <Body a={L(0, 0.2)} b={L(1, 0)} w={1200}>
        <Tex tex={`-9 - 4 + 2 + 5 + 11 = 5 \\quad\\Rightarrow\\quad 5 \\div 5 = 1`} size={50} />
      </Body>
      <Tag x={1400} y={320} start={L(1, 0.55)} end={L(2, 0)} size={44}>30 vs 29 at x = 2</Tag>
      <Readout x={1400} y={412} items={[[L(1, 0.3), '30'], [L(2, 0), null]]} />
      <Body a={L(2, 0.05)} b={L(3, 0)} w={1200}>
        <span>far-away points tug the average</span>
      </Body>
      <Tag x={640} y={260} start={L(2, 0.6)} end={L(3, 0)} size={46} color={VIO}>only the count on each side matters</Tag>

      <Head letter="D" val="31" a={L(3, 0)} b={L(4, 0)} />
      <Body a={L(3, 0.2)} b={L(4, 0)} w={1000}>
        <Tex tex="9 + 4 + 2 + 5 + 11 = 31" size={54} />
      </Body>

      <Head letter="E" val="33" a={L(4, 0)} b={L(6, 0)} />
      <Body a={L(4, 0.3)} b={L(6, 0)} w={1000}>
        <div>
          <ListRow label="real" vals={[m(-9), m(-4), '2', '5', '11']} />
          <ListRow label="flipped" vals={['9', '4', m(-2), m(-5), m(-11)]} ring={[L(5, 0.1), 2]} />
        </div>
      </Body>
      <Tag x={1250} y={330} start={L(5, 0.15)} end={L(6, 0)} size={44} color={C.amber}>new middle</Tag>
      <Readout x={1400} y={412} items={[[L(5, 0.82), '33'], [L(6, 0), null]]} />

      <Head letter="A" val="25" a={L(6, 0)} />
      <Body a={L(6, 0.2)} b={L(7, 0)} w={900}>
        <Tex tex={`\\text{total} \\ge 29 \\qquad 25 < 29`} size={54} />
      </Body>
      <Body a={L(7, 0.05)} w={900}>
        <Strike start={L(7, 0.7)}>
          <Tex tex="7 + 6 + 0 + 3 + 9 = 25" size={54} />
        </Strike>
      </Body>
      <div style={{ position: 'absolute', left: 1590, top: 170, transform: 'rotate(-7deg)' }}>
        <Say x={0} y={0} start={L(6, 0.35)} size={58} color={ERR}>impossible</Say>
      </div>
      {/* the slip on row 0 */}
      <Svg>
        <SVis a={L(7, 0.3)}>
          <rect x={X(-3.5) - 120} y={rowY(0, TD) - 26} width={240} height={52} rx={14} fill="#fff" stroke={ERR} strokeWidth={3} />
          <text x={X(-3.5)} y={rowY(0, TD) + 16} textAnchor="middle" fontSize={44} fontWeight={900} fill={ERR} opacity={wrongLab > 0 ? 1 : 1}>9 {MINUS} 2 = 7</text>
          <line x1={X(-3.5) - 130} x2={X(-3.5) + 130} y1={rowY(0, TD)} y2={rowY(0, TD)} stroke={ERR} strokeWidth={8} strokeLinecap="round" strokeDasharray="260" strokeDashoffset={260 * (1 - ease(useCurrentFrame(), L(7, 0.55), 10))} />
        </SVis>
        <SVis a={L(7, 0.8)}>
          <text x={X(2) + 34} y={rowY(0, TD) + 16} fontSize={56} fontWeight={900} fill={OK}>11</text>
        </SVis>
      </Svg>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const mk = [W(scene, 1, 'x plus seven', 0), W(scene, 1, 'plus x plus two', 0.02), W(scene, 1, 'plus x minus three', 0.02), W(scene, 1, 'plus x minus nine', 0.02)];
  return (
    <Bg>
      <Say x={960} y={150} center start={at(scene, 0, 0.05)} size={92} color={VIO} weight={900}>Your turn!</Say>
      <Card x={160} y={310} w={1600} start={at(scene, 1, 0)} style={{ display: 'flex', justifyContent: 'center', padding: '26px 30px' }}>
        <Terms terms={TERMS4} size={76} marks={mk} gap={20} />
      </Card>
      <Say x={960} y={500} center start={at(scene, 1, 0.8)} size={66}>smallest value?</Say>
      <Card x={300} y={640} w={1320} start={at(scene, 2, 0.35)} color={VIO} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '10px 24px' }}>
        4 points: no single middle point
      </Card>
    </Bg>
  );
};

// ---------- variant answer ----------
const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const BR = 330;
  const t = (w: string) => W(scene, 0, w, 0.01);
  const lens = [7, 2, 3, 9];
  const lab: Lab[] = lens.map((v, i) => ({ i, a: W(scene, 4, ['seven', 'two', 'three', 'nine'][i], 0.0) + 2, text: String(v) }));
  const f = useCurrentFrame();
  const pin = 0;
  return (
    <Bg>
      <Strip start={0} terms={TERMS4} />
      <Svg>
        <SVis a={L(3, 0.1)}>
          <rect x={X(-2)} y={LY - 64} width={X(3) - X(-2)} height={84} rx={20} fill="rgba(33,196,93,0.2)" stroke={OK} strokeWidth={4} />
        </SVis>
        <NumLine pts={[{ v: -7, s: t('negative 7') }, { v: -2, s: t('negative 2') }, { v: 3, s: t('3 and') }, { v: 9, s: t('9.') }]} />
        <Bracket lo={-7} hi={9} y={BR} color={VIO} a={L(1, 0.15)} b={L(4, 0)} label="16" />
        <Bracket lo={-2} hi={3} y={BR + 80} color={GRN} a={L(1, 0.58)} b={L(4, 0)} label="5" labelBelow />
        <Pin x={pin} a={L(4, 0.05)} label="x = 0" />
        <Bars pts={P4} pin={pin} a={L(4, 0.05)} lengths={lab} />
      </Svg>
      <Eq x={560} y={650} start={L(1, 0.2)} end={L(3, 0)} tex="9 - (-7) = 16" size={56} />
      <Eq x={1340} y={650} start={L(1, 0.62)} end={L(3, 0)} tex="3 - (-2) = 5" size={56} />
      <Eq x={960} y={740} start={L(2, 0.5)} end={L(3, 0)} tex="16 + 5 = 21" size={66} />
      <Confetti x={1760} y={290} start={L(2, 0.7)} seed={7} />
      <Badge x={1760} y={290} value="21" start={L(2, 0.7)} size={200} />
      <Chime at={L(2, 0.88)} />
      <Say x={X(0.5)} y={700} center start={L(3, 0.2)} end={L(4, 0)} size={56} color={OK}>any x here</Say>
      <Eq x={960} y={690} start={L(4, 0.55)} tex="7 + 2 + 3 + 9 = 21" size={64} />
      <MarkIcon ok size={70} x={1330} y={702} start={L(4, 0.82)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={200} w={1600} start={at(scene, 0, 0.05)} color={VIO} style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.3, padding: '26px 40px' }}>
      Sum of distances: pair the points <span style={{ color: VIO }}>from the outside in</span>, and add the gaps.
    </Card>
    <Card x={160} y={470} w={1600} start={at(scene, 1, 0.05)} color={GRN} style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.3, padding: '26px 40px' }}>
      Odd number of points: stand on the <span style={{ color: GRN }}>middle one</span>, wherever the average lands.
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  distance: Distance,
  walk: Walk,
  middle: Middle,
  pairs: Pairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the expression, five dots, two purple pins with "?" ----------
export const Thumb: React.FC = () => {
  const ux = 29;
  const X2 = (n: number) => 350 + ux * (n - 1);
  const PX = (v: number) => X2(v === 1 ? 0 : 3.5);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Middle or', 'average?']}>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <Terms terms={TERMS5.slice(0, 3)} size={52} gap={10} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 52, fontWeight: 700 }}>+</span>
            <Terms terms={TERMS5.slice(3)} size={52} gap={10} />
          </div>
        </div>
        <svg viewBox="0 0 700 250" style={{ width: '100%' }}>
          <line x1={X2(-10)} x2={X2(12)} y1={170} y2={170} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {P5.map((v) => (
            <circle key={v} cx={X2(v)} cy={170} r={13} fill={C.ink} />
          ))}
          {[1, 2].map((v) => (
            <g key={v}>
              <polygon points={`${PX(v) - 17},${v === 1 ? 100 : 100} ${PX(v) + 17},100 ${PX(v)},152`} fill={VIO} />
              <text x={PX(v) + (v === 1 ? -22 : 22)} y={70} textAnchor="middle" fontSize={84} fontWeight={900} fill={VIO}>?</text>
              <line x1={PX(v)} x2={PX(v) + (v === 1 ? -14 : 14)} y1={98} y2={82} stroke={VIO} strokeWidth={5} />
            </g>
          ))}
        </svg>
      </div>
    </ThumbFrame>
  );
};
