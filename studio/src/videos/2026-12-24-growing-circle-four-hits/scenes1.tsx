import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Card, Chip, CIR, Dots, Fig, L, M, meet, PAR, R, RED, Ring, Say, T, Tag, TICK, win, endOf, NEVER } from './parts';

const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tv = (s: string) => T`{\color{#7b61ff}${s}}`;

/** The question card (full text, choices). `t` = frames the 4 reading beats start at; omit for a static card. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; t?: number[]; variant?: boolean; choices?: number }> = ({ x, y, w, size = 44, t, variant, choices }) => {
  const f = useCurrentFrame();
  const hi = (i: number): React.CSSProperties => {
    if (!t) return {};
    const o = win(f, t[i], t[i + 1]);
    return { background: `rgba(123,97,255,${0.14 * o})`, borderRadius: 14 };
  };
  const cho = choices ?? (t ? t[3] : 0);
  return (
    <Card x={x} y={y} w={w} h={variant ? 470 : 640} start={0}>
      <div style={{ padding: '26px 34px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.violet }}>{variant ? 'Your turn!' : 'AMC 10-style question'}</div>
        <div style={{ ...hi(0), padding: '4px 12px', display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ fontSize: size * 0.8, fontWeight: 800, color: C.muted, width: 170 }}>circle</span>
          <Tex tex={tg('x^2+y^2=r^2')} size={size * 1.25} />
        </div>
        <div style={{ ...hi(1), padding: '4px 12px', display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ fontSize: size * 0.8, fontWeight: 800, color: C.muted, width: 170 }}>parabola</span>
          <Tex tex={tv(variant ? 'y=x^2-6' : 'y=x^2-9')} size={size * 1.25} />
        </div>
        <div style={{ ...hi(2), padding: '4px 12px', fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
          For how many positive integers <i>r</i> do they meet at <b style={{ color: C.violet }}>exactly four points</b>?
        </div>
        {!variant && (
          <div style={{ ...hi(3), padding: '4px 12px', display: 'flex', gap: 14, flexWrap: 'wrap', opacity: t ? ease(f, cho, 12) : 1 }}>
            {[5, 6, 7, 8, 9].map((v, i) => (
              <div key={v} style={{ background: C.bg, borderRadius: 16, padding: '6px 22px', fontSize: size * 0.95, fontWeight: 800 }}>
                <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

const W = { cx: 1400, cy: 478, s: 36 };

export const Intro: SceneComponent = ({ scene }) => {
  const c = { cx: 1250, cy: 478, s: 36 };
  return (
    <>
      <Fig id="i" {...c} circles={[{ r: 5 }]}>
        {(m) => <Dots m={m} r={5} start={-30} pulse={[20, 52, 84, 116]} />}
      </Fig>
      <Chip x={140} y={330} start={L(scene, 1, 0.05)} size={72}>5</Chip>
      <Say x={330} y={330} start={L(scene, 1, 0.3)} size={110} color={C.violet} w={120} weight={900}>?</Say>
      <Chip x={140} y={470} start={L(scene, 1, 0.3)} color={CIR} size={72}>more than 5</Chip>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const t = [L(scene, 0, 0.2), L(scene, 1, 0.1), L(scene, 2, 0), L(scene, 3, 0), L(scene, 4, 0)];
  return (
    <>
      <QCard x={70} y={120} w={900} t={t} />
      <Fig id="q" {...W} circles={[{ r: 5 }]}>
        {(m) => <Dots m={m} r={5} start={-30} pulse={[t[2] + 5, t[2] + 30, t[2] + 55, t[2] + 80]} />}
      </Fig>
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const c = { cx: 500, cy: 478, s: 36 };
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.02);
  const ang = Math.PI / 6;
  return (
    <>
      <Fig id="a" {...c} circles={[1, 2, 3].map((r) => ({ r, color: CIR, op: 0.35 * ease(f, a + 20, 15), w: 4, dash: '10 8' })).concat([{ r: 5, color: CIR, op: ease(f, a, 12), w: 7, dash: '' }])}>
        {(m) => (
          <>
            <Ring x={m.X(0)} y={m.Y(-9)} r={26} start={L(scene, 0, 0.55)} />
            <Tag x={m.X(0) + 40} y={m.Y(-9) - 14} start={L(scene, 0, 0.6)} size={46} color={RED}>height −9</Tag>
            <g opacity={ease(f, a + 6, 12)}>
              <line x1={m.X(0)} y1={m.Y(0)} x2={m.X(0) + 5 * 36 * Math.cos(ang)} y2={m.Y(0) - 5 * 36 * Math.sin(ang)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
              <circle cx={m.X(0)} cy={m.Y(0)} r={8} fill={C.ink} />
            </g>
            <Tag x={m.X(0) + 2.2 * 36 * Math.cos(ang) - 6} y={m.Y(0) - 2.5 * 36 * Math.sin(ang) - 22} start={a + 10} size={52} color={C.ink}>r</Tag>
          </>
        )}
      </Fig>
      <Say x={980} y={200} start={L(scene, 0, 0.1)} size={52} w={880}>The parabola stays still. Its lowest point is at <span style={{ color: RED }}>height −9</span>.</Say>
      <Chip x={980} y={470} start={L(scene, 1, 0.55)} color={CIR} size={50}>count every r with 4 points</Chip>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={50} y={130} w={700} size={38} choices={0} />
    <Fig id="t1" cx={1130} cy={470} s={30} circles={[{ r: 5 }]} sw={6}>
      {(m) => <Dots m={m} r={5} start={-30} size={9} />}
    </Fig>
    <Countdown scene={scene} seconds={5} x={1660} y={520} tick={TICK} />
  </>
);
void [AMB, PAR, R, fadeUp, pop, meet, endOf, NEVER, tg, tv];
export type { M };
