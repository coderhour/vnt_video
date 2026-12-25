import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, BLU, CHIME, Card, Chime, Fx, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK } from './parts';
import { MINUS, PLUS, RowRing, Tiles, V5, latest, type Spec } from './tiles';

export { SLUG };

const G = PLUS;
const V = MINUS;
const GREYT = '#9aa0ad';
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const tg = (s: string) => `{\\color{${G}}${s}}`;
const tv = (s: string) => `{\\color{${V}}${s}}`;
const on = (idx: number[], a: number, b?: number) => (i: number): Spec | undefined => (idx.includes(i) ? [a, b] : undefined);

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const QP: React.FC<{ size?: number; m1?: number; m2?: number; m3?: number }> = ({ size = 54, m1 = NEVER, m2 = NEVER, m3 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      How many positive integers <span style={hl(ease(f, m1, 18))}>less than 3<sup style={{ fontSize: size * 0.6 }}>7</sup> = 2187</span> are <span style={hl(ease(f, m2, 18))}>divisible by 4</span> and have{' '}
      <span style={hl(ease(f, m3, 18))}>no digit 2</span> when written in base 3?
    </div>
  );
};
const CH = ['32', '34', '35', '36', '64'];
const Chips: React.FC<{ x: number; y: number; start: number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 60, w = 290, gap = 28 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 4, 10), width: w, boxSizing: 'border-box', background: C.card, border: '5px solid transparent', borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** Latest text from a list of [frame, text]. */
const Ct: React.FC<{ cx: number; y: number; color: string; list: [number, string][]; size?: number }> = ({ cx, y, color, list, size = 52 }) => {
  const f = useCurrentFrame();
  const s = latest(f, list);
  if (!s) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 400, width: 800, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{s}</div>
    </div>
  );
};

// ---------- dots ----------
const D = 44;
const Dot: React.FC<{ x: number; y: number; color?: string; ring?: boolean }> = ({ x, y, color = SLATE, ring }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: D, height: D, boxSizing: 'border-box', borderRadius: '50%', background: ring ? 'transparent' : color, border: ring ? `5px dashed ${V}` : undefined }} />
);
/** A group of four slots; `slots` says what sits in each: 'd' dot, 'r' dashed ring, 'p' green dot. */
const Grp: React.FC<{ x: number; y: number; slots?: string }> = ({ x, y, slots = 'dddd' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 4 * (D + 8) + 12, height: D + 24, boxSizing: 'border-box', border: `4px solid #b9bfcc`, borderRadius: 20, background: '#fff' }}>
    {slots.split('').map((s, k) => s === ' ' ? null : <Dot key={k} x={10 + k * (D + 8)} y={8} color={s === 'p' ? G : SLATE} ring={s === 'r'} />)}
  </div>
);
const Mv: React.FC<{ from: [number, number]; to: [number, number]; start: number; ring?: boolean; green?: boolean }> = ({ from, to, start, ring, green }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 24);
  return <Dot x={from[0] + (to[0] - from[0]) * e} y={from[1] + (to[1] - from[1]) * e} color={green ? G : SLATE} ring={ring} />;
};
const GW = 4 * (D + 8) + 12;

// ============================== intro ==============================
const PATS = [[1, 0, 1, 0, 0, 1, 1], [0, 1, 0, 1, 1, 0, 1], [1, 1, 0, 0, 1, 0, 0], [0, 0, 1, 1, 0, 1, 0]];
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const T = [t(0, 0.5), t(0, 0.8), t(1, 0.2), t(1, 0.45)];
  const ban = ease(f, t(0, 0.4), 12);
  const drop = ease(f, t(0, 0.72), 14);
  return (
    <>
      <Tiles cy={420} popAt={() => -100} labelAt={() => t(0, 0.9)} tag="base 3" tagAt={t(0, 0.2)} on={(i) => PATS.map((p, j) => (p[i] ? ([T[j], T[j + 1]] as [number, number?]) : null)).filter(Boolean) as [number, number?][]} />
      <div style={{ position: 'absolute', left: 960 - 80, top: 150, width: 160, height: 160, boxSizing: 'border-box', borderRadius: 22, background: '#e6e8ee', border: '4px solid #b9bfcc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, opacity: 1 - drop }}>
        2
        <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', border: `10px solid ${RED}`, opacity: ban, transform: `scale(${1.4 - 0.4 * ban})` }} />
        <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 10, background: RED, opacity: ban, transform: 'rotate(-45deg)' }} />
      </div>
      <Say x={960} y={640} w={1500} start={t(1, 0.1)} size={64} weight={900} color={C.ink} align="center">Exactly 1/4 divisible by 4?</Say>
      {['fewer', 'exactly', 'more'].map((s, k) => (
        <Pl key={s} cx={620 + k * 340} y={760} start={t(1, 0.45 + k * 0.1)} color={BLU} size={56}>{s}</Pl>
      ))}
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={100} y={110} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={56} m1={t(0, 0.55)} m2={t(1, 0.3)} m3={t(1, 0.65)} />
        </div>
      </Card>
      <Chips x={150} y={520} start={t(0, 0.3)} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Row x={960} y={110} center tex="2187 = 3^7 = 10000000_{3}" size={72} start={t(0, 0.05)} />
      <Tiles cy={400} popAt={(i) => t(0, 0.55 + i * 0.05)} labelAt={(i) => t(1, 0.05 + (6 - i) * 0.08)} on={on([3, 6], t(2, 0.3))} />
      {[0, 1, 2, 3, 4, 5].map((j) => (
        <Say key={j} x={960 - 600 + 100 + j * 200 + 100} y={500} w={190} size={48} weight={900} color={BLU} align="center" start={t(1, 0.1 + (5 - j) * 0.08)}>{'← ×3'}</Say>
      ))}
      <Pl cx={960} y={600} start={t(1, 0.6)} out={t(2, 0)} color={G} size={56}>0 = off, 1 = on</Pl>
      <Row x={960} y={590} center tex="0001001_{3} = 1001_{3}" size={72} start={t(2, 0.5)} />
      <Row x={960} y={720} center tex="1 + 27 = 28 = 4 \times 7 \;\checkmark" size={76} start={t(3, 0.3)} />
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={50} m1={-100} m2={-100} m3={-100} />
      </div>
    </Card>
    <Chips x={80} y={520} start={-100} size={48} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== signs ==============================
const Signs: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = 760;
  const eqs: [string, number, number][] = [['27 = 28 - 1', 0.1, 0], ['81 = 80 + 1', 0.3, 1], ['243 = 244 - 1', 0.5, 2], ['729 = 728 + 1', 0.7, 3]];
  const fall = (i: number) => (i < 0 ? 0 : 0);
  void fall;
  return (
    <>
      <Fx start={t(0, 0.05)} out={t(2, 0)}>
        <Row x={100} y={140} tex="1 = 0 + 1" size={72} start={t(0, 0.2)} />
        <Dot x={X} y={160} color={G} />
        <Row x={100} y={290} tex="3 = 4 - 1" size={72} start={t(1, 0.05)} />
        <Fx start={t(1, 0.1)}>
          <Grp x={X} y={290} slots="dddr" />
        </Fx>
        <Row x={100} y={440} tex="9 = 8 + 1" size={72} start={t(1, 0.5)} />
        <Fx start={t(1, 0.55)}>
          <Grp x={X} y={440} />
          <Grp x={X + GW + 30} y={440} />
          <Dot x={X + 2 * (GW + 30)} y={460} color={G} />
        </Fx>
      </Fx>
      <Fx start={t(2, 0)} out={t(3, 0)}>
        {[0, 1, 2].map((k) => (
          <Fx key={k} start={t(2, 0.08 + k * 0.05)}>
            <Grp x={100 + k * 340} y={260} />
            <Mv from={[100 + k * 340 + GW + 10, 270]} to={[1100 + 10 + k * (D + 8), 470]} start={t(2, 0.55)} green />
          </Fx>
        ))}
        <Fx start={t(2, 0.5)}>
          <div style={{ position: 'absolute', left: 1100, top: 460, width: GW, height: D + 24, boxSizing: 'border-box', border: '4px solid #b9bfcc', borderRadius: 20 }} />
          <Dot x={1100 + 10 + 3 * (D + 8)} y={470} ring />
        </Fx>
        <Pl cx={960} y={640} start={t(2, 0.75)} color={V} size={56}>3 extra + 1 gap = one short</Pl>
      </Fx>
      <Fx start={t(3, 0)} out={t(4, 0)}>
        {[0, 1, 2].map((k) => (
          <Fx key={k} start={t(3, 0.08 + k * 0.05)}>
            <Grp x={100 + k * 340} y={260} slots="ddd " />
            <Mv from={[100 + k * 340 + 10 + 3 * (D + 8), 270]} to={[1100 + 10 + k * (D + 8), 470]} start={t(3, 0.5)} ring />
          </Fx>
        ))}
        <Fx start={t(3, 0.45)}>
          <div style={{ position: 'absolute', left: 1100, top: 460, width: GW, height: D + 24, boxSizing: 'border-box', border: '4px solid #b9bfcc', borderRadius: 20 }} />
          <Dot x={1100 + 10 + 3 * (D + 8)} y={470} color={G} />
        </Fx>
        <Pl cx={960} y={640} start={t(3, 0.7)} color={G} size={56}>3 gaps + 1 dot = one extra</Pl>
      </Fx>
      <Fx start={t(4, 0)}>
        {eqs.map(([s, p, k]) => (
          <Row key={s} x={180 + (k % 2) * 800} y={115 + Math.floor(k / 2) * 95} tex={s} size={64} start={t(4, p * 0.6)} />
        ))}
      </Fx>
      <Tiles cy={490} size={140} start={t(4, 0.1)} labelAt={() => -100} badgeAt={(i) => t(4, 0.4 + (6 - i) * 0.06)} />
      <Pl cx={640} y={690} start={t(4, 0.78)} color={G} size={56}>4 plus places</Pl>
      <Pl cx={1280} y={690} start={t(4, 0.88)} color={V} size={56}>3 minus places</Pl>
    </>
  );
};

// ============================== score ==============================
const NL: React.FC<{ y: number; vals: number[]; hot: number[]; hotAt: number; start: number; size?: number; pitch?: number }> = ({ y, vals, hot, hotAt, start, size = 64, pitch = 150 }) => {
  const f = useCurrentFrame();
  const e = ease(f, hotAt, 12);
  const n = vals.length;
  return (
    <Fx start={start}>
      <div style={{ position: 'absolute', left: 960 - (n * pitch) / 2, width: n * pitch, top: y + 96, height: 6, background: '#b9bfcc' }} />
      {vals.map((v, k) => {
        const h = hot.includes(v);
        return (
          <div key={v} style={{ position: 'absolute', left: 960 + (k - (n - 1) / 2) * pitch - 55, top: y - 4, width: 110, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, borderRadius: 24, border: h ? `${Math.round(8 * e)}px solid ${C.green}` : '0 solid transparent', opacity: h ? 1 : 1 - 0.7 * e, color: h && e > 0.5 ? C.green : C.ink }}>
            {v < 0 ? `−${-v}` : v}
          </div>
        );
      })}
    </Fx>
  );
};

const Score: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Tiles cy={320} badgeAt={() => -100} labelAt={() => -100} on={on([3, 6], t(1, 0.05))} />
      <Fx start={t(0, 0.2)} out={t(1, 0)}>
        <Pl cx={960} y={540} start={t(0, 0.25)} color={G} size={52}>1 in a + place: +1</Pl>
        <Pl cx={960} y={640} start={t(0, 0.5)} color={V} size={52}>1 in a − place: −1</Pl>
        <Pl cx={960} y={740} start={t(0, 0.75)} color={SLATE} size={52}>0: nothing</Pl>
      </Fx>
      <Fx start={t(1, 0.1)} out={t(2, 0)}>
        <Row x={960} y={540} center tex="1 + 27 = (0 + 1) + (28 - 1) = {\color{#9aa0ad}28} + (1 - 1)" size={60} start={t(1, 0.15)} />
        <Pl cx={640} y={680} start={t(1, 0.5)} color={SLATE} size={50}>28 = multiple of 4</Pl>
        <Pl cx={1300} y={680} start={t(1, 0.7)} color={G} size={50}>(1 − 1) = score</Pl>
      </Fx>
      <Fx start={t(2, 0.2)} out={t(3, 0)}>
        <Row x={960} y={560} center tex="(+1) + (-1) = 0 \;\checkmark" size={100} start={t(2, 0.25)} />
      </Fx>
      <NL y={600} vals={[-3, -2, -1, 0, 1, 2, 3, 4]} hot={[0, 4]} hotAt={t(3, 0.5)} start={t(3, 0.1)} />
    </>
  );
};

// ============================== sol1-zero ==============================
const PAIRS_P = ['{1, 9}', '{1, 81}', '{1, 729}', '{9, 81}', '{9, 729}', '{81, 729}'];
const PAIRS_M = ['{3, 27}', '{3, 243}', '{27, 243}'];
const Zero: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const steps = [0, 1, 2, 3].map((j) => t(3, 0.15 + j * 0.15));
  const left = [6, 4, 2, 0]; // plus tile left out at each step
  const onFn = (i: number): Spec | undefined => {
    const L: [number, number?][] = [];
    if ([4, 5, 3, 6].includes(i)) L.push([t(2, 0.65), t(3, 0)]);
    if ([1, 3, 5].includes(i)) L.push([t(3, 0.05)]);
    const jp = left.indexOf(i);
    if (jp >= 0) [0, 1, 2, 3].filter((j) => j !== jp).forEach((j) => L.push([steps[j], j < 3 ? steps[j + 1] : undefined]));
    return L.length ? L : undefined;
  };
  const cols = [3, 27, 243];
  const rows = [1, 9, 81, 729];
  return (
    <>
      <Tiles cy={235} size={120} pitch={170} badgeAt={() => -100} labelAt={() => -100} on={onFn} />
      <Fx start={t(0, 0.1)} out={t(1, 0)}>
        <Pl cx={960} y={470} start={t(0, 0.15)} color={BLU} size={56}>score 0: same number of + and −</Pl>
        <Say x={960} y={590} w={1500} size={54} weight={800} color={GREYT} align="center" start={t(0, 0.6)}>0 of each = the number 0, not positive</Say>
      </Fx>
      <Fx start={t(1, 0.05)} out={t(2, 0)}>
        {cols.map((c, k) => (
          <Say key={c} x={690 + k * 230} y={430} w={230} size={52} weight={900} color={V} align="center" start={t(1, 0.1)}>{c}</Say>
        ))}
        {rows.map((r, i) => (
          <Fx key={r} start={t(1, 0.2 + i * 0.12)}>
            <Say x={520} y={500 + i * 70} w={170} size={52} weight={900} color={G} align="center">{r}</Say>
            {cols.map((c, k) => (
              <Say key={c} x={690 + k * 230} y={500 + i * 70} w={230} size={52} weight={800} align="center">{r + c}</Say>
            ))}
          </Fx>
        ))}
        <Row x={1420} y={600} tex="4 \times 3 = 12" size={76} start={t(1, 0.75)} />
      </Fx>
      <Fx start={t(2, 0.05)} out={t(3, 0)}>
        <Say x={130} y={440} w={500} size={52} weight={900} color={G} start={t(2, 0.08)}>plus pairs</Say>
        {PAIRS_P.map((p, k) => (
          <Say key={p} x={130 + Math.floor(k / 3) * 250} y={510 + (k % 3) * 70} w={250} size={52} weight={800} start={t(2, 0.12 + k * 0.03)}>{p}</Say>
        ))}
        <Say x={700} y={440} w={500} size={52} weight={900} color={V} start={t(2, 0.3)}>minus pairs</Say>
        {PAIRS_M.map((p, k) => (
          <Say key={p} x={700} y={510 + k * 70} w={300} size={52} weight={800} start={t(2, 0.34 + k * 0.03)}>{p}</Say>
        ))}
        <Row x={1100} y={500} tex="6 \times 3 = 18" size={80} start={t(2, 0.55)} />
        <Row x={1100} y={640} tex="1 + 9 + 3 + 27 = 40" size={60} start={t(2, 0.7)} />
      </Fx>
      <Fx start={t(3, 0.1)}>
        <Row x={960} y={480} center tex="4 \times 1 = 4" size={96} start={t(3, 0.55)} />
        <Row x={960} y={630} center tex="1 + 9 + 81 + 3 + 27 + 243 = 364" size={64} start={t(3, 0.7)} />
      </Fx>
    </>
  );
};

// ============================== sol1-four ==============================
const Four: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Tiles cy={330} badgeAt={() => -100} labelAt={() => -100} on={on([0, 2, 4, 6], t(0, 0.25))} />
      <Fx out={t(3, 0)}>
        <Pl cx={960} y={530} start={t(0, 0.6)} color={G} size={52}>score 4</Pl>
        <Row x={960} y={620} center tex={`${tg('1')} + ${tg('9')} + ${tg('81')} + ${tg('729')} = 820`} size={80} start={t(1, 0.3)} />
        <Row x={960} y={730} center tex="820 = 4 \times 205 \;\checkmark" size={80} start={t(2, 0.1)} />
        <Pl cx={1560} y={740} start={t(2, 0.7)} color={BLU} size={52}>+1 number</Pl>
      </Fx>
      <Row x={120} y={560} tex="12 + 18 + 4 + 1" size={96} start={t(3, 0.1)} />
      <Row x={120} y={560} tex="\phantom{12 + 18 + 4 + 1} = 35" size={96} start={t(3, 0.68)} />
      <Pl cx={960} y={690} start={t(3, 0.95)} color={C.green} size={56}>Choice C</Pl>
      <Answer x={1690} y={660} value="35" start={t(3, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================== sol2-paint ==============================
const Paint: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const paintFn = (i: number): Spec | undefined => {
    if ([1, 5].includes(i)) return [t(2, 0.3)];
    if (i === 3) return [t(2, 0.3), t(3, 0.5)];
    if (i === 4) return [t(3, 0.15)];
    return undefined;
  };
  const onFn = (i: number): Spec | undefined => (i === 4 ? [t(3, 0.15)] : i === 3 ? [t(3, 0.5)] : undefined);
  return (
    <>
      <Tiles cy={330} badgeAt={() => -100} labelAt={() => -100} on={onFn} paint={paintFn} />
      <Fx start={t(0, 0.05)} out={t(1, 0)}>
        <Row x={760} y={50} center tex="35 = \binom{7}{3}" size={72} start={t(0, 0.1)} />
        <Pl cx={1250} y={70} start={t(0, 0.75)} color={AMB} size={56}>luck?</Pl>
      </Fx>
      <Fx start={t(1, 0.1)} out={t(3, 0.78)}>
        <Card x={360} y={540} w={1200} h={160} start={t(1, 0.12)} color={AMB}>
          <Say x={40} y={10} w={1100} size={56} weight={900} color={G} start={t(1, 0.2)}>+ place: paint when ON</Say>
          <Say x={40} y={80} w={1100} size={56} weight={900} color={V} start={t(1, 0.5)}>− place: paint when OFF</Say>
        </Card>
      </Fx>
      <Ct cx={680} y={715} color={AMB} list={[[t(2, 0.45), 'painted = 3'], [t(3, 0.15), 'painted = 4'], [t(3, 0.5), 'painted = 3']]} />
      <Ct cx={1240} y={715} color={BLU} list={[[t(2, 0.55), 'score = 0'], [t(3, 0.15), 'score = 1'], [t(3, 0.5), 'score = 0']]} />
      <Pl cx={960} y={560} start={t(3, 0.8)} color={AMB} size={64}>painted = score + 3</Pl>
    </>
  );
};

// ============================== sol2-count ==============================
const LEG: [string, string][] = [['painted +  →  1', G], ['unpainted +  →  0', G], ['painted −  →  0', V], ['unpainted −  →  1', V]];
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const allSeven: [number, number][] = [[t(0, 0.6), t(1, 0)], [t(3, 0.05), t(3, 0.45)]];
  const paintFn = (i: number): Spec | undefined => {
    // Lines 0 and 3: minus places are painted at zero; the plus places join only while all seven are painted.
    const L: [number, number?][] = [1, 3, 5].includes(i) ? [[t(0, 0.2), t(1, 0)], [t(3, 0.05)]] : [...allSeven];
    if ([1, 5, 6].includes(i)) L.push([t(1, 0.15 + (i === 1 ? 0 : i === 5 ? 0.12 : 0.24)), t(2, 0)]);
    return L;
  };
  const onFn = (i: number): Spec | undefined => {
    const L: [number, number?][] = [0, 2, 4, 6].includes(i) ? [...allSeven] : [];
    if ([3, 6].includes(i)) L.push([t(1, 0.75), t(2, 0)]);
    return L.length ? L : undefined;
  };
  return (
    <>
      <Tiles cy={250} size={140} badgeAt={() => -100} labelAt={() => -100} on={onFn} paint={paintFn} />
      <RowRing cy={250} size={140} start={t(3, 0.65)} />
      <Fx start={t(0, 0.1)} out={t(1, 0)}>
        <Pl cx={960} y={500} start={t(0, 0.15)} color={BLU} size={60}>score 0 → 3 painted</Pl>
        <Pl cx={960} y={610} start={t(0, 0.55)} color={BLU} size={60}>score 4 → 7 painted</Pl>
      </Fx>
      <Fx start={t(1, 0.4)} out={t(2, 0)}>
        {LEG.map(([s, c], r) => (
          <Say key={s} x={250} y={470 + r * 78} w={700} size={54} weight={900} color={c} start={t(1, 0.45 + r * 0.05)}>{s}</Say>
        ))}
        <Row x={1050} y={560} tex="27 + 1 = 28" size={84} start={t(1, 0.85)} />
      </Fx>
      <Fx start={t(2, 0.05)} out={t(3, 0)}>
        <Row x={700} y={470} center tex="7 \times 6 \times 5 = 210" size={84} start={t(2, 0.1)} />
        <Pl cx={1450} y={470} start={t(2, 0.4)} color={BLU} size={48}>6 orders of the same trio</Pl>
        <Row x={1450} y={560} center tex="3 \times 2 \times 1 = 6" size={64} start={t(2, 0.45)} />
        <Row x={700} y={600} center tex="210 \div 6 = 35" size={84} start={t(2, 0.7)} />
      </Fx>
      <Fx start={t(3, 0.05)} out={t(4, 0)}>
        <Row x={960} y={470} center tex="35 + 1 = 36" size={100} start={t(3, 0.1)} />
        <Pl cx={960} y={620} start={t(3, 0.6)} color={RED} size={56}>all zeros = the number 0</Pl>
      </Fx>
      <Fx start={t(4, 0.1)}>
        <Row x={960} y={470} center tex="36 - 1 = 35" size={100} start={t(4, 0.2)} />
        <Chime at={t(4, 0.97)} />
      </Fx>
      <Card x={160} y={660} w={1600} start={t(5, 0.1)} color={G}>
        <div style={{ padding: '16px 30px', fontSize: 52, fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap' }}>Many cases? Look for one count that covers them all.</div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const chip = (txt: string, a: number, b?: number) => <Pl cx={1580} y={110} start={a} out={b} color={RED} size={52}>{txt}</Pl>;
  const BX = 360;
  const BW = 1200;
  const gotMore = ease(f, t(1, 0.6), 10);
  const pulse = 1 + 0.07 * Math.sin((f - t(2, 0.4)) / 5);
  return (
    <>
      <Fx start={t(0, 0)} out={t(1, 0)}>
        {chip('A · 32 ✗', t(0, 0.05))}
        <Row x={960} y={290} center tex="2^7 = 128" size={100} start={t(0, 0.25)} />
        <Row x={960} y={430} center tex="128 \div 4 = 32" size={100} start={t(0, 0.5)} />
        <Pl cx={960} y={600} start={t(0, 0.8)} color={AMB} size={56}>guess: exactly a quarter</Pl>
      </Fx>
      <Fx start={t(1, 0)} out={t(2, 0)}>
        <div style={{ position: 'absolute', left: BX, top: 380, width: BW, height: 56, borderRadius: 28, background: '#e6e8ee' }} />
        <Say x={BX + BW * 0.25 - 200} y={300} w={400} size={52} weight={900} color={SLATE} align="center" start={t(1, 0.05)}>1/4 = 25%</Say>
        <div style={{ position: 'absolute', left: BX + BW * 0.25 - 3, top: 366, width: 6, height: 84, background: SLATE }} />
        <Fx start={t(1, 0.3)}>
          <div style={{ position: 'absolute', left: BX + BW * 0.2756 - 3, top: 366, width: 6, height: 84, background: C.green }} />
          <Say x={BX + BW * 0.2756 - 100} y={460} w={800} size={52} weight={900} color={C.green} start={t(1, 0.32)}>35 of 127 ≈ 27.6%</Say>
          <Say x={960} y={550} w={1500} size={50} color={SLATE} align="center">128 patterns − the number 0 = 127</Say>
        </Fx>
        {['fewer', 'exactly', 'more'].map((s, k) => (
          <Pl key={s} cx={620 + k * 340} y={640} start={-100} color={s === 'more' ? (gotMore > 0.5 ? C.green : BLU) : gotMore > 0.5 ? GREYT : BLU} size={56}>{s}{s === 'more' && gotMore > 0.5 ? ' ✓' : ''}</Pl>
        ))}
      </Fx>
      <Fx start={t(2, 0)} out={t(3, 0)}>
        {chip('B · 34 ✗', t(2, 0.05))}
        <Row x={960} y={330} center tex="12 + 18 + 4 = 34" size={100} start={t(2, 0.2)} />
        <div style={{ position: 'absolute', left: 560, width: 800, top: 520, display: 'flex', justifyContent: 'center', opacity: ease(f, t(2, 0.4), 10), transform: `scale(${pulse})` }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900 }}>820 is missing</div>
        </div>
      </Fx>
      <Fx start={t(3, 0)} out={t(4, 0)}>
        {chip('D · 36 ✗', t(3, 0.05))}
        <Row x={960} y={330} center tex="36 = 35 + {\color{#ef4343}\cancel{0}}" size={100} start={t(3, 0.2)} />
        <Pl cx={960} y={520} start={t(3, 0.55)} color={RED} size={56}>the number 0 is not positive</Pl>
      </Fx>
      <Fx start={t(4, 0)} out={t(5, 0)}>
        {chip('E · 64 ✗', t(4, 0.05))}
        <Say x={960} y={290} w={1500} size={60} weight={900} align="center" start={t(4, 0.2)}>every even pattern, and 0 too</Say>
        <Row x={960} y={380} center tex="\dfrac{128}{2} = 64" size={100} start={t(4, 0.45)} />
        <Pl cx={960} y={680} start={t(4, 0.7)} color={AMB} size={56}>what you'd get if…</Pl>
      </Fx>
      <Fx start={t(5, 0)}>
        <Row x={620} y={330} center tex="1 + 9 = 10" size={100} start={t(5, 0.1)} />
        <Pl cx={1250} y={350} start={t(5, 0.3)} color={C.green} size={56}>even ✓</Pl>
        <Row x={620} y={480} center tex="10 = 4 \times 2 + 2" size={100} start={t(5, 0.55)} />
        <Pl cx={1350} y={500} start={t(5, 0.7)} color={RED} size={56}>not a multiple of 4 ✗</Pl>
      </Fx>
    </>
  );
};

// ============================== variant ==============================
const VQ: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ padding: '20px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4, textAlign: 'center' }}>
    How many positive integers less than 1024 are divisible by <span style={{ color: BLU, fontWeight: 900 }}>5</span> and use only the digits <span style={{ color: BLU, fontWeight: 900 }}>0</span> and <span style={{ color: BLU, fontWeight: 900 }}>1</span> in base 4?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Tiles vals={V5} cy={290} popAt={(i) => t(0, 0.35 + i * 0.08)} labelAt={(i) => t(0, 0.4 + i * 0.08)} tag="base 4" tagAt={t(0, 0.8)} />
      <Card x={110} y={540} w={1700} start={t(1, 0.1)} color={BLU}>
        <VQ size={54} />
      </Card>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={135} w={1130} color={BLU}>
      <VQ size={50} />
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const eqs = ['4 = 5 - 1', '16 = 15 + 1', '64 = 65 - 1', '256 = 255 + 1'];
  return (
    <>
      <Tiles vals={V5} cy={230} size={140} badgeAt={(i) => t(0, 0.1 + (4 - i) * 0.1)} labelAt={() => -100} paint={on([1, 3], t(3, 0.6))} />
      <Fx start={t(0, 0.45)} out={t(1, 0)}>
        {eqs.map((s, k) => (
          <Row key={s} x={250 + (k % 2) * 760} y={450 + Math.floor(k / 2) * 100} tex={s} size={64} start={t(0, 0.45 + k * 0.12)} />
        ))}
      </Fx>
      <Fx out={t(2, 0)}>
        <NL y={520} vals={[-2, -1, 0, 1, 2, 3]} hot={[0]} hotAt={t(1, 0.55)} start={t(1, 0.1)} pitch={180} />
      </Fx>
      <Fx start={t(2, 0.1)} out={t(3, 0)}>
        <Row x={960} y={470} center tex={`3 \\times 2 = 6`} size={96} start={t(2, 0.15)} />
        <Row x={960} y={600} center tex={`3 \\times 1 = 3`} size={96} start={t(2, 0.6)} />
      </Fx>
      <Row x={120} y={420} tex="6 + 3 = 9" size={100} start={t(3, 0.15)} />
      <Row x={120} y={550} tex="5 \times 4 \div 2 = 10" size={72} start={t(3, 0.5)} />
      <Row x={120} y={650} tex="10 - 1 = 9" size={72} start={t(3, 0.7)} />
      <Pl cx={980} y={655} start={t(3, 0.8)} color={AMB} size={52}>painted = score + 2</Pl>
      <Answer x={1590} y={560} value="9" start={t(3, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const bo = ease(f, t(1, 0)) ;
  const left = [729, 81, 9, 1];
  const right = [243, 27, 3];
  const mini = (v: number, x: number, c: string, k: number) => (
    <div key={v} style={{ position: 'absolute', left: x, top: 400, width: 130, height: 110, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `7px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `translateY(${(1 - ease(f, t(1, 0.1 + k * 0.07), 10)) * -30}px)`, opacity: ease(f, t(1, 0.1 + k * 0.07), 10) }}>{v}</div>
  );
  return (
    <>
      <Tiles cy={330} out={t(1, 0)} badgeAt={(i) => t(0, 0.1 + i * 0.08)} popAt={() => -100} />
      <Row x={960} y={640} center tex="3 = 4 - 1" size={96} start={t(0, 0.6)} out={t(1, 0)} />
      <Fx start={t(1, 0.05)}>
        <Say x={420} y={300} w={560} size={56} weight={900} color={G} align="center" start={t(1, 0.05)}>+ places</Say>
        <Say x={1100} y={300} w={560} size={56} weight={900} color={V} align="center" start={t(1, 0.05)}>− places</Say>
        {left.map((v, k) => mini(v, 330 + k * 140, G, k))}
        {right.map((v, k) => mini(v, 1010 + k * 140, V, k + 4))}
        <div style={{ position: 'absolute', left: 260, top: 522, width: 1400, height: 14, borderRadius: 7, background: C.ink, opacity: bo }} />
        <div style={{ position: 'absolute', left: 960 - 50, top: 604, width: 0, height: 0, borderLeft: '50px solid transparent', borderRight: '50px solid transparent', borderBottom: `100px solid ${C.ink}`, transform: 'rotate(180deg)', opacity: 0 }} />
        <div style={{ position: 'absolute', left: 960 - 55, top: 536, width: 0, height: 0, borderLeft: '55px solid transparent', borderRight: '55px solid transparent', borderTop: `0 solid transparent`, borderBottom: `110px solid ${C.ink}`, opacity: bo }} />
        <Pl cx={640} y={690} start={t(1, 0.5)} color={SLATE} size={52}>0 is not positive</Pl>
        <Pl cx={1280} y={690} start={t(1, 0.75)} color={G} size={52}>score 4 works too</Pl>
      </Fx>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  signs: Signs,
  score: Score,
  'sol1-zero': Zero,
  'sol1-four': Four,
  'sol2-paint': Paint,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
const TT: React.FC<{ d: string; s: number; on?: boolean }> = ({ d, s, on: o }) => (
  <div style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: 24, background: '#e6e8ee', border: `${o ? 10 : 5}px solid ${o ? C.ink : '#b9bfcc'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.6, fontWeight: 900, color: o ? C.ink : GREYT }}>{d}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Exactly', <span key="h" style={{ color: RED }}>a quarter?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <div style={{ position: 'absolute', left: 220, top: 0 }}>
        <TT d="2" s={200} />
        <div style={{ position: 'absolute', inset: -22, borderRadius: '50%', border: `16px solid ${RED}` }} />
        <div style={{ position: 'absolute', left: -22, right: -22, top: '50%', height: 16, marginTop: -8, background: RED, transform: 'rotate(-45deg)' }} />
      </div>
      <div style={{ position: 'absolute', left: 40, top: 300, display: 'flex', gap: 24 }}>
        <TT d="1" s={170} on />
        <TT d="0" s={170} />
        <TT d="1" s={170} on />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 640, top: 500, textAlign: 'center', fontSize: 60, fontWeight: 900, color: BLU }}>base 3</div>
    </div>
  </ThumbFrame>
);
