import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Candy, Card, Choices5, Chip, Fly, Kid, KIDC, L, Lbl, NAMES, Pinned, PURPLE, QCard, SBRow, slotPos, Svg, TICK, TexRow, lerp, tP, win } from './parts';

// ============================================================ intro
const IX = [360, 760, 1160, 1560];
const ITY = 450, ISC = 1.2;
const OWNER = [0, 0, 0, 2, 2, 2, 2, 2, 3, 3]; // candy k -> kid, way (3,0,5,2)
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = (k: number) => 6 + k * 7;
  const landed = [0, 0, 0, 0];
  const slot = OWNER.map((o) => landed[o]++);
  const cnt = [0, 0, 0, 0];
  OWNER.forEach((o, k) => { if (f >= t0(k) + 16) cnt[o]++; });
  const w1 = L(scene, 0, 0.7), w2 = L(scene, 0, 0.82), w3 = L(scene, 0, 0.93);
  const ways: [number, number[]][] = [[w3, [2, 3, 0, 5]], [w2, [0, 10, 0, 0]], [w1, [4, 0, 6, 0]]];
  const flash = ways.find(([t]) => f >= t);
  const counts = flash ? flash[1] : cnt;
  const dash = (i: number) => (flash ? counts[i] === 0 : f >= t0(9) + 20 && counts[i] === 0);
  const row = (k: number): [number, number] => [510 + 100 * k, 250];
  return (
    <>
      <Card x={640} y={60} w={640} size={52} start={L(scene, 0, 0.05)} end={L(scene, 0, 0.66)}>
        <div style={{ textAlign: 'center' }}>10 candies · 4 kids</div>
      </Card>
      <Svg>
        {range(10).map((k) => {
          const o = pop(f, 2 + k * 2, 30);
          return f < t0(k) && o > 0.01 ? <Candy key={k} cx={row(k)[0]} cy={row(k)[1]} r={36 * o} /> : null;
        })}
        {range(10).map((k) => <Fly key={k} from={row(k)} to={slotPos(IX[OWNER[k]], ITY, slot[k], ISC)} t0={t0(k)} r={36} />)}
        {IX.map((x, i) => <Kid key={i} cx={x} ty={ITY} i={i} n={counts[i]} sc={ISC} dash={dash(i)} />)}
      </Svg>
      <Chip x={470} y={110} start={L(scene, 0, 0.7)} color={C.red} solid size={64}>most ways: someone gets 0</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kx = [1230, 1420, 1610, 1800];
  const show = [3, 0, 5, 2];
  const o = ease(f, L(scene, 0, 0.4), 16);
  const sh = [L(scene, 4, 0.1), L(scene, 4, 0.5), L(scene, 5, 0.12), L(scene, 5, 0.42), L(scene, 5, 0.72)];
  return (
    <>
      <QCard x={90} y={100} w={1000} size={46}  />
      <Svg>{kx.map((x, i) => <Kid key={i} cx={x} ty={130} i={i} n={show[i]} sc={0.75} dash={show[i] === 0} op={o} />)}</Svg>
      <Lbl x={1515} y={360} w={700} align="center" size={40} color={C.muted} start={L(scene, 0, 0.6)}>one way to share them</Lbl>
      <Choices5 x={110} y={620} start={(i) => sh[i]} size={64} gap={34} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = [570, 830, 1090, 1350];
  const nums = [3, 0, 5, 2];
  const o = ease(f, L(scene, 0, 0.3), 14);
  const zo = ease(f, L(scene, 1, 0.55), 14);
  return (
    <>
      <QCard x={90} y={100} w={1740} size={44} hl={[L(scene, 0, 0.1), L(scene, 1, 0.15), L(scene, 1, 0.55)]} />
      {nums.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: bx[i] - 95, top: 430, width: 190, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: KIDC[i] }}>{NAMES[i]}</div>
          <div style={{ marginTop: 6, height: 130, boxSizing: 'border-box', borderRadius: 20, border: `${n === 0 && zo > 0 ? 6 : 4}px ${n === 0 ? 'dashed' : 'solid'} ${n === 0 && zo > 0 ? C.red : C.line}`, background: n === 0 && zo > 0 ? 'rgba(239,67,67,0.10)' : '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: n === 0 && zo > 0 ? C.red : C.ink }}>{n}</div>
        </div>
      ))}
      <TexRow x={960} y={620} w={900} tex={'(3,\\ 0,\\ 5,\\ 2)'} size={72} start={L(scene, 0, 0.6)} />
      <Chip x={540} y={750} start={L(scene, 1, 0.7)} color={PURPLE} solid size={52}>average # of kids with 0</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1180} size={42}  />
    <Choices5 x={110} y={560} start={() => 0} always size={50} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-bars
const X0 = 330, SP = 100, RY = 380;
const cxs = (k: number) => X0 + SP * k + SP / 2;
const FIN = [0, 1, 2, 5, 6, 7, 8, 9, 11, 12];
const BARS = [3, 4, 10];
const GROUPS: [number, number][] = [[1, 3], [3.5, 0], [7, 5], [11.5, 2]];
export const Bars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, L(scene, 2, 0.0), 40);
  const drop = (b: number) => ease(f, L(scene, 2, 0.5 + b * 0.08), 14);
  const hov = (b: number) => pop(f, L(scene, 1, 0.55 + b * 0.12), 30);
  const glow = ease(f, L(scene, 3, 0.55), 14);
  return (
    <>
      <Chip x={110} y={230} start={L(scene, 0, 0.2)} color={PURPLE} size={52}>stars and bars</Chip>
      <Svg>
        {range(10).map((s) => {
          const o = pop(f, L(scene, 1, 0.05 + s * 0.035), 30);
          const x0 = cxs(s + 1.5), x1 = cxs(FIN[s]);
          return o > 0.01 ? <Candy key={s} cx={lerp(x0, x1, mv)} cy={RY} r={34 * o} /> : null;
        })}
        {BARS.map((slot, b) => {
          const h = hov(b), d = drop(b);
          if (h <= 0.01) return null;
          const y = lerp(RY - 190, RY, d);
          return (
            <g key={b}>
              {glow > 0 && d >= 1 && <rect x={cxs(slot) - 26} y={RY - 66} width={52} height={132} rx={14} fill={PURPLE} opacity={0.25 * glow} />}
              <rect x={cxs(slot) - 10} y={y - 46 * h} width={20} height={92 * h} rx={8} fill={PURPLE} />
            </g>
          );
        })}
        {range(13).map((k) => {
          const o = ease(f, L(scene, 3, 0.08 + k * 0.025), 8);
          const isBar = BARS.includes(k);
          return <text key={k} x={cxs(k)} y={490} textAnchor="middle" fontSize={isBar ? 46 : 38} fontWeight={900} fill={isBar && glow > 0 ? PURPLE : C.muted} opacity={o}>{k + 1}</text>;
        })}
      </Svg>
      {GROUPS.map(([g, n], i) => {
        const o = win(f, L(scene, 2, 0.7 + i * 0.07));
        return (
          <div key={i} style={{ position: 'absolute', left: cxs(g) - 100, top: 530, width: 200, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: KIDC[i] }}>{NAMES[i]}</div>
            <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.05 }}>{n}</div>
          </div>
        );
      })}
      <TexRow x={960} y={690} w={1200} tex={`\\binom{13}{3} = ${tP('286')}`} size={84} start={L(scene, 4, 0.1)} />
      <Pinned start={L(scene, 4, 0.7)} />
    </>
  );
};
void [IX, SBRow];
