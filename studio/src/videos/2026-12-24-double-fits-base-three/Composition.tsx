import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Bx, PUR } from './boxes';
import { BLU, Card, Chime, Fx, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK, LTable } from './parts';

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const OKG = C.green;
const AMB = C.amber;
const GREYF = '#e6e8ee';
const GREYT = '#8a91a0';
const sub3 = <span style={{ fontSize: '0.55em', verticalAlign: 'sub' }}>3</span>;

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' });
const QP: React.FC<{ size?: number; m1?: number }> = ({ size = 54, m1 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
      For how many integers <Tex tex="n" size={size} /> with <Tex tex="1\le n\le 2025" size={size} /> do <Tex tex="n" size={size} /> and <Tex tex="2n" size={size} /> have <span style={hl(ease(f, m1, 18))}>the same number of digits in base <Tex tex="3" size={size} /></span>?
    </div>
  );
};
const CH = ['365', '549', '550', '551', '1093'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number; lit?: number }> = ({ x, y, start, size = 60, w = 320, gap = 24, lit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: lit === i ? OKG : C.card, color: lit === i ? '#fff' : C.ink, border: '5px solid transparent', borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: lit === i ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- base-3 numeral: row of purple digit boxes ----------
type NumP = { x: number; y: number; d: string; w?: number; h?: number; size?: number; gap?: number; start?: number | ((k: number) => number); out?: number; border?: string; redFirst?: boolean; dashed?: boolean; rightEdge?: boolean; color?: string };
const Num: React.FC<NumP> = ({ x, y, d, w = 90, h = 100, size = 56, gap = 8, start = -100, out, border = PUR, redFirst, dashed, rightEdge, color }) => {
  const n = d.length;
  const x0 = rightEdge ? x - n * w - (n - 1) * gap : x;
  return (
    <>
      {d.split('').map((ch, k) => {
        const red = redFirst && k === 0;
        return <Bx key={k} x={x0 + k * (w + gap)} y={y} w={w} h={h} text={ch} border={red ? RED : border} color={red ? RED : color ?? C.ink} size={size} start={typeof start === 'function' ? start(k) : start} out={out} dashed={dashed} />;
      })}
    </>
  );
};
const numW = (n: number, w = 90, gap = 8) => n * w + (n - 1) * gap;

const Mark: React.FC<{ cx: number; cy: number; ok: boolean; start: number; out?: number; d?: number }> = ({ cx, cy, ok, start, out, d = 84 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  const o = s * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', background: ok ? OKG : RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.62, fontWeight: 900, opacity: o, transform: `scale(${0.6 + 0.4 * s})` }}>{ok ? '✓' : '✗'}</div>;
};

const Chip: React.FC<{ cx: number; y: number; start: number; out?: number; text?: string; color?: string; size?: number }> = ({ cx, y, start, out, text = 'base 3', color = PUR, size = 38 }) => (
  <Pl cx={cx} y={y} start={start} out={out} color={color} size={size}>{text}</Pl>
);

const Ref: React.FC<{ start: number }> = ({ start }) => <Pl cx={1620} y={118} start={start} color={OKG} size={40}>C = 550</Pl>;

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const q = f >= t(1, 0.12);
  const px = [651, 865, 1079];
  const dig = ['1', '1', '2'];
  return (
    <>
      <Card x={400} y={250} w={1120} h={360} color="#1f2a44">
        <></>
      </Card>
      <Pl cx={960} y={170} start={2} color={PUR} size={44}>digits 0, 1, 2 only</Pl>
      {px.map((x, k) => (
        <Bx key={k} x={x} y={300} w={190} h={260} text={q ? '?' : dig[k]} border={PUR} fill="#fff" size={150} start={4 + k * 3} />
      ))}
      <Bx x={437} y={300} w={190} h={260} text="?" border={SLATE} size={150} start={t(1, 0.3)} dashed color={SLATE} />
      <Pl cx={1420} y={640} start={t(1, 0.05)} color={AMB} size={80}>× 2</Pl>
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
          <QP size={58} m1={t(1, 0.4)} />
        </div>
      </Card>
      <Chips x={112} y={500} start={(i) => t(2, 0.05 + i * 0.12)} />
      <Say x={960} y={700} w={1000} start={t(3, 0.1)} size={72} weight={900} color={BLU} align="center">Hi, I'm Vantee.</Say>
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const PV = ['27', '9', '3', '1'];
  const R1 = 800;
  const R2 = 1700;
  return (
    <>
      {PV.map((v, k) => (
        <Bx key={k} x={560 + k * 220} y={110} w={190} h={90} text={v} border={C.line} size={56} start={t(0, 0.05 + k * 0.05)} />
      ))}
      {[2, 1, 0].map((k, i) => (
        <Pl key={k} cx={560 + k * 220 + 205} y={215} start={t(0, 0.35 + i * 0.15)} color={AMB} size={44}>◀ ×3</Pl>
      ))}
      <Card x={100} y={330} w={860} h={430} start={t(1, 0)} color={f >= t(3, 0.1) ? OKG : undefined}>
        <></>
      </Card>
      <Chip cx={530} y={340} start={t(1, 0.05)} />
      <Say x={140} y={420} w={200} start={t(1, 0.1)} size={56} weight={900}>4 =</Say>
      <Num x={R1} rightEdge y={400} d="11" start={t(1, 0.15)} />
      <Say x={140} y={560} w={200} start={t(1, 0.4)} size={56} weight={900}>8 =</Say>
      <Num x={R1} rightEdge y={540} d="22" start={t(1, 0.45)} />
      <Mark cx={845} cy={500} ok start={t(1, 0.8)} d={80} />
      <Pl cx={530} y={675} start={t(1, 0.85)} color={OKG} size={44}>2 digits → 2 digits</Pl>
      <Card x={980} y={330} w={840} h={430} start={t(2, 0)}>
        <></>
      </Card>
      <Chip cx={1400} y={340} start={t(2, 0.05)} />
      <Say x={1020} y={420} w={200} start={t(2, 0.1)} size={56} weight={900}>5 =</Say>
      <Num x={R2} rightEdge y={400} d="12" start={t(2, 0.15)} />
      <Say x={1020} y={560} w={220} start={t(2, 0.4)} size={56} weight={900}>10 =</Say>
      <Num x={R2} rightEdge y={540} d="101" start={t(2, 0.45)} redFirst />
      <Pl cx={1400} y={675} start={t(2, 0.85)} color={RED} size={44}>2 digits → 3 digits</Pl>
      <Mark cx={1762} cy={590} ok={false} start={t(2, 0.8)} d={80} />
      <Pl cx={960} y={785} start={t(3, 0.2)} color={BLU} size={44}>Count n from 1 to 2025 where n and 2n have the same length</Pl>
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={46} />
      </div>
    </Card>
    <Chips x={80} y={540} start={() => -100} size={44} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-three ==============================
const Counter: React.FC<{ from: number; step: number; n: number; x: number; y: number }> = ({ from, step, n, x, y }) => {
  const f = useCurrentFrame();
  const c = Math.max(0, Math.min(n, Math.floor((f - from) / step) + 1));
  if (f < from) return null;
  return <Say x={x} y={y} w={500} start={from} size={64} weight={900} color={OKG} align="center">{c} {c === 1 ? 'number' : 'numbers'}</Say>;
};
const Three: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const N = Array.from({ length: 18 }, (_, i) => 9 + i);
  const g0 = t(4, 0.05);
  const gs = (i: number) => g0 + i * 7;
  return (
    <>
      <Pl cx={960} y={150} start={t(0, 0.1)} color={PUR} size={56}>3 digits in base 3</Pl>
      {N.map((v, i) => {
        const green = i < 5 && f >= gs(i);
        const grey = i >= 5 && f >= g0 + 40;
        const s = fadeUp(f, t(1, 0.05) + i * 2, 10);
        const mark = i === 4 && f >= t(3, 0.3);
        return (
          <div key={v} style={{ position: 'absolute', left: 168 + i * 88, top: 420, width: 88, height: 88, boxSizing: 'border-box', border: `4px solid ${green ? OKG : mark ? AMB : C.line}`, background: green ? OKG : grey ? GREYF : '#fff', color: green ? '#fff' : grey ? GREYT : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...s }}>
            {v}
          </div>
        );
      })}
      <Num x={168} y={270} d="100" start={t(1, 0.4)} w={70} h={90} size={50} />
      <Say x={430} y={285} w={200} start={t(1, 0.4)} size={56} weight={900}>= 9</Say>
      <Say x={1380} y={285} w={140} start={t(1, 0.7)} size={56} weight={900}>= 26</Say>
      <Num x={1752} rightEdge y={270} d="222" start={t(1, 0.7)} w={70} h={90} size={50} />
      <Chip cx={1000} y={300} start={t(1, 0.4)} size={36} />
      <Row x={1000} y={560} tex="2n \le 26" size={76} start={t(2, 0.2)} />
      <Row x={1000} y={680} tex="n \le 13" size={76} start={t(3, 0.2)} />
      <Num x={380} y={550} d="111" start={t(3, 0.4)} w={70} h={90} size={50} />
      <Say x={640} y={565} w={200} start={t(3, 0.4)} size={56} weight={900}>= 13</Say>
      <Num x={200} y={690} d="111" start={t(3, 0.75)} w={70} h={90} size={50} />
      <Say x={450} y={700} w={140} start={t(3, 0.75)} size={56} weight={900} color={AMB}>× 2 =</Say>
      <Num x={620} y={690} d="222" start={t(3, 0.85)} w={70} h={90} size={50} />
      <Counter from={g0} step={7} n={5} x={1560} y={690} />
    </>
  );
};

// ============================== sol1-rule ==============================
const Rule: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const R = 880;
  const Y = [180, 300, 420, 540, 660];
  const lab = (y: number, s: string, st: number, c = SLATE) => <Say x={40} y={y + 18} w={380} start={st} size={44} color={c}>{s}</Say>;
  return (
    <>
      <Pl cx={960} y={80} start={t(0, 0.1)} color={PUR} size={44}>a sample with 4 digits</Pl>
      <Chip cx={1500} y={90} start={t(0, 0.3)} size={36} />
      {lab(Y[0], 'first', t(1, 0.1))}
      <Num x={R} rightEdge y={Y[0]} d="1000" start={t(1, 0.15)} h={90} size={52} w={86} />
      <Row x={940} y={Y[0] + 5} tex="= 27 = 3^3" size={64} start={t(1, 0.45)} />
      {lab(Y[1], 'last that fits', t(2, 0.1))}
      <Num x={R} rightEdge y={Y[1]} d="1111" start={t(2, 0.15)} h={90} size={52} w={86} border={OKG} />
      <Row x={940} y={Y[1] + 5} tex="= 40" size={64} start={t(2, 0.45)} />
      {lab(Y[2], 'its double', t(3, 0.1))}
      <Num x={R} rightEdge y={Y[2]} d="2222" start={t(3, 0.15)} h={90} size={52} w={86} />
      <Row x={940} y={Y[2] + 5} tex="= 80" size={64} start={t(3, 0.4)} />
      <Pl cx={1500} y={Y[2] + 12} start={t(3, 0.55)} color={BLU} size={40}>biggest with 4 digits</Pl>
      {lab(Y[3], 'one higher', t(3, 0.7), RED)}
      <Num x={R} rightEdge y={Y[3]} d="1112" start={t(3, 0.75)} h={90} size={52} w={86} />
      <Row x={940} y={Y[3] + 5} tex="= 41" size={64} start={t(3, 0.8)} />
      {lab(Y[4], 'its double', t(3, 0.85), RED)}
      <Num x={R} rightEdge y={Y[4]} d="10001" start={t(3, 0.88)} h={90} size={52} w={86} redFirst />
      <Row x={940} y={Y[4] + 5} tex="= 82" size={64} start={t(3, 0.92)} />
    </>
  );
};

// ============================== sol1-table ==============================
const ROWS: [string, string, string, string, string?][] = [
  ['1', '1', '1', '1'],
  ['2', '3', '4', '2'],
  ['3', '9', '13', '5'],
  ['4', '27', '40', '14', '40 - 27 + 1 = 14'],
  ['5', '81', '121', '41', '121 - 81 + 1 = 41'],
  ['6', '243', '364', '122', '364 - 243 + 1 = 122'],
  ['7', '729', '1093', '365', '1093 - 729 + 1 = 365'],
];
const TY = 125;
const RH = 64;
const Table: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const L = [0, 1, 1, 2, 3, 4, 5];
  const rows = ROWS.map((r, i) => ({ cells: [r[0], r[1], r[2], <b key="c" style={{ color: PUR }}>{r[3]}</b>], start: t(L[i], i === 2 ? 0.55 : i === 1 ? 0.2 : 0.1), cellAt: t(L[i], i === 2 ? 0.8 : 0.5) }));
  const bx = 150;
  const bw = 1600;
  const unit = bw / 1296;
  const x1093 = bx + 364 * unit;
  return (
    <>
      <LTable x={150} y={TY} widths={[170, 250, 330, 260]} heads={['digits', 'from', 'to (all ones)', 'how many']} rows={rows} rowH={RH} size={48} headStart={t(0, 0)} />
      {ROWS.map((r, i) =>
        r[4] ? (
          <Say key={i} x={1260} y={TY + 66 + i * RH + 6} w={620} start={t(L[i], 0.7)} size={48} color={SLATE}>{r[4]}</Say>
        ) : null,
      )}
      {f >= t(6, 0.5) && f < t(7, 0.15) && (
        <Fx start={t(6, 0.55)} out={t(7, 0)}>
          <div style={{ position: 'absolute', left: bx, top: 700, width: x1093 - bx, height: 56, background: OKG, borderRadius: '14px 0 0 14px' }} />
          <div style={{ position: 'absolute', left: x1093, top: 700, width: bx + bw - x1093, height: 56, background: GREYF, borderRadius: '0 14px 14px 0', opacity: ease(f, t(6, 0.55), 12) }} />
          <Say x={bx - 30} y={758} w={200} size={38} color={SLATE}>729</Say>
          <Say x={x1093 - 60} y={758} w={200} size={38} color={SLATE}>1093</Say>
          <Say x={bx + bw - 90} y={758} w={200} size={38} color={SLATE}>2025</Say>
          <Say x={x1093 + 40} y={705} w={620} size={40} color={GREYT}>2n has 8 digits</Say>
        </Fx>
      )}
      <Row x={960} y={690} center tex="1+2+5+14+41+122+365\phantom{=550}" size={64} start={t(7, 0.2)} out={t(7, 0.5)} />
      <Row x={960} y={690} center tex="1+2+5+14+41+122+365=550" size={64} start={t(7, 0.5)} />
      <Pl cx={960} y={775} start={t(7, 0.7)} color={OKG} size={44}>Choice C: 550</Pl>
      <Chime at={t(7, 1)} />
    </>
  );
};

// ============================== sol2-first ==============================
const NINE = ['100', '101', '102', '110', '111', '112', '120', '121', '122'];
const First: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const R = 1260;
  const cw = 176;
  const st = 190;
  const cx0 = 105;
  return (
    <>
      <Chip cx={960} y={110} start={t(0, 0.1)} out={t(3, 0)} />
      <Fx start={t(0, 0.1)} out={t(1, 0)}>
        <Bx x={660} y={230} w={300} h={130} text="1 or 2" border={PUR} size={60} />
        <Bx x={980} y={230} w={130} h={130} text="" border={PUR} dashed size={60} />
        <Bx x={1130} y={230} w={130} h={130} text="" border={PUR} dashed size={60} />
      </Fx>
      <Fx start={t(1, 0.05)} out={t(2, 0)}>
        <Num x={R - 150} rightEdge y={200} d="2??" h={110} w={110} size={60} />
        <Row x={780} y={350} tex="2\times 2 = 4 = 3+1" size={64} />
        <Num x={R - 150} rightEdge y={500} d="1???" h={110} w={110} size={60} redFirst />
        <Say x={R - 150 + 30} y={515} w={600} size={44} color={RED}>spills over!</Say>
      </Fx>
      <Fx start={t(2, 0.05)} out={t(3, 0)}>
        <Num x={R - 150} rightEdge y={230} d="1??" h={110} w={110} size={60} border={OKG} />
        <Say x={R - 110} y={240} w={500} size={64} weight={900} color={SLATE}>fits?</Say>
      </Fx>
      {NINE.map((v, k) => {
        const s = fadeUp(f, t(3, 0.1) + k * 5, 10);
        const g = k < 5 && f >= t(4, 0.1) + k * 4;
        const r = k >= 5 && f >= t(4, 0.5) + k * 3;
        const mid = k === 4 && f >= t(5, 0.1);
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: cx0 + k * st, top: 300, width: cw, height: 110, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${r ? RED : g ? OKG : PUR}`, background: g ? OKG : '#fff', color: g ? '#fff' : r ? RED : C.ink, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: mid ? `0 0 0 10px ${AMB}` : undefined, ...s }}>
              {v}
              {sub3}
            </div>
            <div style={{ position: 'absolute', left: cx0 + k * st, top: 418, width: cw, textAlign: 'center', fontSize: 40, fontWeight: 800, color: GREYT, ...s }}>{9 + k}</div>
          </div>
        );
      })}
      <Chip cx={960} y={210} start={t(3, 0.1)} />
      <Say x={cx0 + (4 * st - 14) / 2} y={505} w={4 * st - 14} start={t(5, 0.35)} size={46} color={SLATE} align="center">4 before</Say>
      <Say x={cx0 + 5 * st + (4 * st - 14) / 2} y={505} w={4 * st - 14} start={t(5, 0.5)} size={46} color={SLATE} align="center">4 after</Say>
      {[0, 5].map((k) => (
        <div key={k} style={{ position: 'absolute', left: cx0 + k * st, top: 480, width: 4 * st - 14, height: 16, boxSizing: 'border-box', borderLeft: `6px solid ${SLATE}`, borderRight: `6px solid ${SLATE}`, borderBottom: `6px solid ${SLATE}`, borderRadius: '0 0 12px 12px', opacity: ease(f, t(5, 0.35), 10) }} />
      ))}
      <Row x={960} y={575} center tex="\dfrac{9+1}{2}=5" size={88} start={t(6, 0.4)} />
    </>
  );
};

// ============================== sol2-sum ==============================
const Sum: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const P = [1, 3, 9, 27, 81, 243, 729];
  return (
    <>
      <Fx out={t(3, 0.3)}>
      <Pl cx={960} y={120} start={t(0, 0.05)} color={PUR} size={48}>how many start with 1 (base 3)</Pl>
      {P.map((p, k) => (
        <div key={k}>
          <Bx x={120 + k * 240} y={210} w={200} h={120} text={String(p)} border={PUR} size={64} start={t(0, 0.3) + k * 6} />
          <Say x={220 + k * 240} y={345} w={200} start={t(0, 0.4) + k * 6} size={38} color={GREYT} align="center">{k + 1} {k ? 'digits' : 'digit'}</Say>
        </div>
      ))}
      <Fx start={t(0, 0.75)} out={t(1, 0)}>
        <Say x={200} y={470} w={300} size={60} weight={900}>2025 =</Say>
        <Num x={480} y={450} d="2210000" w={80} h={100} size={52} />
        <Chip cx={1270} y={470} start={0} size={36} />
        <Say x={960} y={590} w={1600} size={42} color={SLATE} align="center">already past all the 7-digit numbers that start with 1</Say>
      </Fx>
      </Fx>
      <Row x={960} y={440} center tex="1+3+9+27+81+243+729=1093" size={62} start={t(1, 0.3)} out={t(3, 0)} />
      <Row x={960} y={540} center tex="\dfrac{1093+7}{2}=\dfrac{1100}{2}=550" size={72} start={t(2, 0.45)} out={t(3, 0)} />
      <Pl cx={960} y={765} start={t(2, 0.8)} out={t(3, 0)} color={OKG} size={44}>✓ same answer</Pl>
      <Card x={260} y={330} w={1400} h={300} start={t(3, 0.55)} color={BLU}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 50px', fontSize: 56, fontWeight: 900 }}>Limit cuts through the numbers starting with 1? Go back to the table.</div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; top: string; val: string; dim?: boolean; lit?: boolean; start?: number; strike?: boolean }> = ({ x, y, w = 200, h = 150, top, val, dim, lit, start = -100, strike }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${lit ? OKG : C.line}`, background: lit ? OKG : '#fff', color: lit ? '#fff' : C.ink, opacity: dim ? 0.35 : 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...s, ...(dim ? { opacity: 0.35 * (s.opacity as number) } : {}) }}>
      <div style={{ fontSize: 36, fontWeight: 800, color: lit ? '#fff' : GREYT }}>{top}</div>
      <div style={{ fontSize: 64, fontWeight: 900, textDecoration: strike ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 8 }}>{val}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const V = ['1', '2', '5', '14', '41', '122', '365'];
  const s = (i: number) => t(i, 0);
  return (
    <>
      <Ref start={t(0, 0.1)} />
      <Fx start={s(0)} out={s(1)}>
        <Pl cx={960} y={110} color={RED} size={60}>A: 365</Pl>
        {V.map((v, k) => (
          <Tile key={k} x={120 + k * 240} y={290} top={`${k + 1} digit${k ? 's' : ''}`} val={v} dim={k < 6} lit={k === 6} start={t(0, 0.2) - s(0) + k * 4 - 100} />
        ))}
        <Row x={960} y={520} center tex="1+2+5+14+41+122 \text{ missing}" size={56} />
      </Fx>
      <Fx start={s(1)} out={s(3)}>
        <Pl cx={960} y={110} color={RED} size={60}>E: 1093</Pl>
        <Card x={140} y={240} w={780} h={200} color={RED}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 42, fontWeight: 800, color: SLATE }}>largest n that works</div>
            <div style={{ fontSize: 80, fontWeight: 900 }}>1093</div>
          </div>
        </Card>
        <Card x={1000} y={240} w={780} h={200} color={OKG}>
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 42, fontWeight: 800, color: SLATE }}>how many n work</div>
            <div style={{ fontSize: 80, fontWeight: 900 }}>550</div>
          </div>
        </Card>
      </Fx>
      <Fx start={s(2)} out={s(3)}>
        <Say x={140} y={500} w={200} size={56} weight={900}>5 =</Say>
        <Num x={900} rightEdge y={480} d="12" start={s(2) + 8} />
        <Say x={140} y={640} w={240} size={56} weight={900}>10 =</Say>
        <Num x={900} rightEdge y={620} d="101" redFirst start={s(2) + 20} />
        <Chip cx={1100} y={500} start={s(2) + 8} />
        <Mark cx={1100} cy={660} ok={false} start={s(2) + 34} />
        <Row x={1250} y={560} tex="5 < 1093" size={72} start={s(2) + 40} />
      </Fx>
      <Fx start={s(3)} out={s(5)}>
        <Pl cx={960} y={110} color={RED} size={60}>B: 549</Pl>
        <Row x={960} y={230} center tex="550 - 1 = 549" size={80} start={s(3) + 10} />
      </Fx>
      <Fx start={s(3)} out={s(4)}>
        <Tile x={820} y={400} w={280} top="1 digit" val="1" strike start={s(3) + 24} />
        <Say x={960} y={580} w={800} start={s(3) + 36} size={50} color={RED} align="center">forgot n = 1</Say>
      </Fx>
      <Fx start={s(4)} out={s(5)}>
        <Say x={300} y={650} w={200} size={56} weight={900}>1 =</Say>
        <Num x={520} y={630} d="1" />
        <Say x={900} y={650} w={200} size={56} weight={900}>2 =</Say>
        <Num x={1120} y={630} d="2" />
        <Mark cx={1400} cy={680} ok start={s(4) + 24} />
        <Pl cx={960} y={770} color={OKG} size={44} start={s(4) + 24}>still 1 digit</Pl>
      </Fx>
      <Fx start={s(5)}>
        <Pl cx={960} y={110} color={RED} size={60}>D: 551</Pl>
        <Row x={960} y={230} center tex="550 + 1 = 551" size={80} start={s(5) + 10} />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Tile key={k} x={400 + k * 190} y={410} w={170} h={130} top={k ? 'n' : ''} val={String(k)} dim={k === 0} strike={k === 0} start={s(5) + 20 + k * 3} />
        ))}
        <Say x={960} y={590} w={1000} size={50} color={RED} align="center" start={s(5) + 50}>n starts at 1, not 0</Say>
      </Fx>
    </>
  );
};

// ============================== variant ==============================
const VQ: React.FC<{ size?: number }> = ({ size = 58 }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5 }}>
    <Tex tex="1\le n\le 100" size={size} />: how many <Tex tex="n" size={size} /> have <Tex tex="n" size={size} /> and <Tex tex="2n" size={size} /> the same length in base <Tex tex="3" size={size} />?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <Card x={160} y={230} w={1600} start={t(0, 0.2)} color={BLU}>
      <div style={{ padding: '24px 44px' }}>
        <VQ />
      </div>
    </Card>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130} color={BLU}>
      <div style={{ padding: '20px 36px' }}>
        <VQ size={52} />
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const bx = 150;
  const bw = 1600;
  const cut = bx + (20 / 41) * bw;
  const gp = ease(f, t(2, 0.2), 14);
  return (
    <>
      <Row x={960} y={110} center tex="1+2+5+14=22" size={80} start={t(0, 0.4)} />
      <Fx start={t(1, 0.1)}>
        <div style={{ position: 'absolute', left: bx, top: 330, width: bw, height: 60, borderRadius: 14, background: OKG }} />
        <div style={{ position: 'absolute', left: cut, top: 330, width: bx + bw - cut, height: 60, borderRadius: '0 14px 14px 0', background: GREYF, opacity: gp }} />
        <Say x={bx} y={265} w={200} size={44} color={SLATE} align="center">81</Say>
        <Say x={bx + bw} y={265} w={200} size={44} color={SLATE} align="center">121</Say>
      </Fx>
      <Num x={bx + bw} rightEdge y={430} d="11111" start={t(1, 0.5)} w={80} h={90} size={50} />
      <Say x={bx + bw - 780} y={445} w={280} start={t(1, 0.5)} size={56} weight={900} align="right">121 =</Say>
      <Chip cx={bx + bw - 240} y={525} start={t(1, 0.5)} size={34} />
      {gp > 0.05 && (
        <div style={{ position: 'absolute', left: cut - 3, top: 300, width: 6, height: 120, background: RED, opacity: gp }} />
      )}
      <Say x={cut} y={225} w={200} start={t(2, 0.2)} size={44} color={RED} align="center">100</Say>
      <Row x={960} y={600} center tex="100 - 81 + 1 = 20" size={72} start={t(2, 0.5)} />
      <Row x={960} y={720} center tex="22 + 20 = 42" size={96} start={t(3, 0.2)} color={OKG} />
      <Chime at={t(3, 1)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={210} y={150} w={1500} h={170} start={t(0, 0.1)} color={PUR}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, textAlign: 'center', padding: '0 30px' }}>Fix the length. Find the last n whose double fits.</div>
      </Card>
      <Num x={330} y={430} d="111" start={t(1, 0.15)} w={90} h={110} size={64} />
      <Say x={650} y={445} w={200} start={t(1, 0.2)} size={72} weight={900} color={AMB}>× 2 =</Say>
      <Num x={900} y={430} d="222" start={t(1, 0.3)} w={90} h={110} size={64} />
      <Chip cx={1450} y={455} start={t(1, 0.15)} />
      <Pl cx={960} y={600} start={t(1, 0.5)} color={BLU} size={48}>all ones</Pl>
      <Pl cx={960} y={700} start={t(1, 0.75)} color={OKG} size={48}>add up every length</Pl>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-three': Three,
  'sol1-rule': Rule,
  'sol1-table': Table,
  'sol2-first': First,
  'sol2-sum': Sum,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const w = 124;
  const st = 148;
  const sx = (k: number) => 14 + k * st;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Still', <span key="a" style={{ color: RED }}>Fits?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 560 }}>
        <div style={{ position: 'absolute', left: sx(1), top: 4, background: PUR, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 38, fontWeight: 800 }}>base 3</div>
        {['1', '1', '2'].map((d, k) => (
          <Bx key={k} x={sx(k + 1)} y={70} w={w} h={140} text={d} border={PUR} size={90} />
        ))}
        <div style={{ position: 'absolute', left: 0, width: 640, top: 225, textAlign: 'center', fontSize: 80, fontWeight: 900, color: AMB }}>↓ × 2</div>
        <Bx x={sx(0)} y={350} w={w} h={140} text="?" border={RED} color={RED} size={90} dashed />
        {[1, 2, 3].map((k) => (
          <Bx key={k} x={sx(k)} y={350} w={w} h={140} text="" border={PUR} size={90} dashed />
        ))}
      </div>
    </ThumbFrame>
  );
};
void Ref;
