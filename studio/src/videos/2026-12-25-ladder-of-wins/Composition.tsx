import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Check, Choices, Mark, Pill } from '../../lib/ui';

export const SLUG = '2026-12-25-ladder-of-wins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = at;
const GRN = C.primary, VIO = C.violet, AMB = C.amber, RED = C.red, GREY = '#8a91a0', WINC = '#0a8f60';
const TEAMS = [
  { k: 'T', n: 'Tigers', c: '#7b61ff' },
  { k: 'B', n: 'Bears', c: '#2f80ed' },
  { k: 'O', n: 'Owls', c: '#0d9488' },
  { k: 'F', n: 'Foxes', c: '#d9730d' },
  { k: 'H', n: 'Hawks', c: '#be4b8a' },
  { k: 'P', n: 'Pandas', c: '#555555' },
];
const HEX: [number, number][] = [[480, 190], [731, 335], [731, 625], [480, 770], [229, 625], [229, 335]];
const PAIRS: [number, number][] = [];
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) PAIRS.push([i, j]);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vis = (f: number, s: number, e?: number) => ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 10));

const Vis: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e, children }) => {
  const o = vis(useCurrentFrame(), s, e);
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const Tx: React.FC<{ x: number; y: number; size?: number; fill?: string; w?: number; anchor?: 'middle' | 'start' | 'end'; children: React.ReactNode }> = ({ x, y, size = 48, fill = C.ink, w = 800, anchor = 'middle', children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={w} fill={fill} textAnchor={anchor}>{children}</text>
);
const M: React.FC<{ x: number; y: number; tex?: string; text?: string; size?: number; color?: string; s?: number; e?: number; left?: boolean }> = ({ x, y, tex, text, size = 64, color = C.ink, s = -99, e, left }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${left ? '0' : '-50%'}, calc(-50% + ${(1 - ease(f, s, 14)) * 18}px))`, whiteSpace: 'nowrap', opacity: o, fontWeight: 800, fontSize: size, color }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : text}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Team badge (disc + white letter), centred on (x, y). */
const Badge: React.FC<{ i: number; x: number; y: number; r?: number; q?: boolean; s?: number; e?: number; pulse?: number }> = ({ i, x, y, r = 50, q, s = -99, e, pulse = 0 }) => {
  const sc = 1 + 0.25 * pulse;
  return (
    <Vis s={s} e={e}>
      <g transform={`translate(${x} ${y}) scale(${sc})`}>
        <circle r={r} fill={TEAMS[i].c} stroke="#fff" strokeWidth={4} />
        <text y={r * 0.38} fontSize={r * 1.1} fontWeight={900} fill="#fff" textAnchor="middle">{q ? '?' : TEAMS[i].k}</text>
      </g>
    </Vis>
  );
};

const Coin: React.FC<{ x: number; y: number; r?: number; sx?: number; mark?: boolean }> = ({ x, y, r = 50, sx = 1, mark = true }) => (
  <g transform={`translate(${x} ${y}) scale(${Math.max(0.04, sx)} 1)`}>
    <circle r={r} fill="#f5b50a" stroke="#d99a00" strokeWidth={r * 0.12} />
    <circle r={r * 0.72} fill="none" stroke="#fbd45a" strokeWidth={r * 0.08} />
    {mark && <text y={r * 0.32} fontSize={r * 0.95} fontWeight={900} fill="#b57a00" textAnchor="middle">½</text>}
  </g>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; s?: number; e?: number }> = ({ x1, y1, x2, y2, color = GRN, w = 8, s = -99, e }) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 26;
  const p = (da: number) => `${x2 - h * Math.cos(a + da)},${y2 - h * Math.sin(a + da)}`;
  return (
    <Vis s={s} e={e}>
      <line x1={x1} y1={y1} x2={x2 - 12 * Math.cos(a)} y2={y2 - 12 * Math.sin(a)} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p(0.45)} ${p(-0.45)}`} fill={color} />
    </Vis>
  );
};

/** The 6-team web, hexagon coords (480, 480 = centre) placed at (x, y) with scale s. Children are drawn in web coords on top. */
const Web: React.FC<{ x: number; y: number; s?: number; q?: boolean; glow?: { a: number; b: number; s: number; e?: number; c?: string }[]; r?: number; pulses?: number[]; children?: React.ReactNode }> = ({ x, y, s = 1, q, glow = [], r = 50, pulses, children }) => (
  <g transform={`translate(${x - 480 * s} ${y - 480 * s}) scale(${s})`}>
    {PAIRS.map(([a, b]) => <line key={`${a}${b}`} x1={HEX[a][0]} y1={HEX[a][1]} x2={HEX[b][0]} y2={HEX[b][1]} stroke="#c5cad6" strokeWidth={4} />)}
    {glow.map((g, k) => (
      <Vis key={k} s={g.s} e={g.e}>
        <line x1={HEX[g.a][0]} y1={HEX[g.a][1]} x2={HEX[g.b][0]} y2={HEX[g.b][1]} stroke={g.c ?? AMB} strokeWidth={12} strokeLinecap="round" />
      </Vis>
    ))}
    {TEAMS.map((_, i) => <Badge key={i} i={i} x={HEX[i][0]} y={HEX[i][1]} r={r} q={q} pulse={pulses?.[i] ?? 0} />)}
    {children}
  </g>
);

// ---------------------------------------------------------------- the results grid
const GX = 210, GY = 200, CS = 96;
const gcx = (c: number) => GX + CS * (c + 0.5);
const gcy = (r: number) => GY + CS * (r + 0.5);
const BIG = 1e9;
const newRv = (v: number) => range(6).map(() => range(6).map(() => v));

const Grid: React.FC<{ rv: number[][]; tot: number[]; glow?: { r: number; c: number; s: number; e: number }[]; stair?: number; key2?: boolean }> = ({ rv, tot, glow = [], stair, key2 = true }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <defs>
        <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={16} fill="#eceef4" />
          <line x1={0} y1={0} x2={0} y2={16} stroke="#aab1c2" strokeWidth={6} />
        </pattern>
      </defs>
      {range(6).map((i) => (
        <g key={i}>
          <Badge i={i} x={150} y={gcy(i)} r={36} />
          <Badge i={i} x={gcx(i)} y={150} r={36} />
        </g>
      ))}
      <Tx x={860} y={164} size={48} fill={GREY} w={800}>wins</Tx>
      {range(6).map((r) => range(6).map((c) => {
        const x = GX + CS * c, y = GY + CS * r;
        if (r === c) return <rect key={`${r}${c}`} x={x + 4} y={y + 4} width={CS - 8} height={CS - 8} rx={12} fill="url(#hatch)" stroke="#c9cedb" strokeWidth={2} />;
        const w = r < c;
        return (
          <g key={`${r}${c}`}>
            <rect x={x + 4} y={y + 4} width={CS - 8} height={CS - 8} rx={12} fill="none" stroke="#e3e6ee" strokeWidth={2} />
            <Vis s={rv[r][c]}>
              <rect x={x + 4} y={y + 4} width={CS - 8} height={CS - 8} rx={12} fill={w ? 'rgba(12,194,129,0.24)' : '#e8eaf0'} />
              <Tx x={x + CS / 2} y={y + CS / 2 + 17} size={48} fill={w ? WINC : GREY} w={900}>{w ? 'W' : 'L'}</Tx>
            </Vis>
          </g>
        );
      }))}
      {tot.map((s, r) => <Vis key={r} s={s}><Tx x={860} y={gcy(r) + 20} size={56} fill={C.ink} w={900}>{5 - r}</Tx></Vis>)}
      {glow.map((g, k) => {
        const o = vis(f, g.s, g.e) * (0.6 + 0.4 * Math.sin((f - g.s) / 4));
        return o > 0 ? <rect key={k} x={GX + CS * g.c + 2} y={GY + CS * g.r + 2} width={CS - 4} height={CS - 4} rx={14} fill="none" stroke={AMB} strokeWidth={9} opacity={o} /> : null;
      })}
      {stair !== undefined && (
        <Vis s={stair}>
          <path
            d={`M${GX + CS} ${GY} H${GX + 6 * CS} V${GY + 5 * CS} H${GX + 5 * CS} V${GY + 4 * CS} H${GX + 4 * CS} V${GY + 3 * CS} H${GX + 3 * CS} V${GY + 2 * CS} H${GX + 2 * CS} V${GY + CS} H${GX + CS} Z`}
            fill="rgba(12,194,129,0.10)" stroke={GRN} strokeWidth={10} strokeLinejoin="round"
          />
        </Vis>
      )}
      {key2 && <Tx x={GX + 3 * CS} y={816} size={38} fill={GREY} w={700}>row team vs column team</Tx>}
    </Stage>
  );
};

// ---------------------------------------------------------------- the question card
const QTEXT = (mark: [number, number, number]) => (
  <>
    Each of 6 teams plays <Mark on={mark[0]}>each other team once</Mark>. Each game <Mark on={mark[0] + 10}>has a winner</Mark>, and each team is{' '}
    <Mark on={mark[1]}>equally likely</Mark> to win each game, <Mark on={mark[1] + 14}>independently</Mark> of the other games. What is the probability that{' '}
    <Mark on={mark[2]}>no two teams win the same number of games</Mark>?
  </>
);
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; mark?: [number, number, number] }> = ({ x = 80, y = 130, w = 1130, size = 46, mark = [-99, -99, -99] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {QTEXT(mark)}
  </div>
);
const CH = ['\\dfrac{3}{2048}', '\\dfrac{45}{4096}', '\\dfrac{45}{2048}', '\\dfrac{15}{512}', '\\dfrac{45}{1024}'];

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pul = TEAMS.map((_, i) => {
    const t = L(scene, 0, 0.12 + 0.12 * i);
    return Math.max(0, 1 - Math.abs(f - t - 6) / 9);
  });
  const t1 = L(scene, 1, 0.05);
  const p = ease(f, t1, 60);
  const sx = Math.abs(Math.cos(p * Math.PI * 3));
  const cy = 520 - 190 * Math.sin(p * Math.PI);
  const off: [number, number][] = [[0, -90], [170, 0], [170, 0], [170, 0], [-170, 0], [-170, 0]];
  return (
    <>
      <Stage>
        <Web x={640} y={480} s={0.95} />
        {HEX.map(([hx, hy], i) => {
          const sc = 0.95, ax = 640 + (hx - 480) * sc + off[i][0], ay = 480 + (hy - 480) * sc + off[i][1];
          const k = 1 + 0.22 * pul[i];
          return (
            <g key={i} transform={`translate(${ax} ${ay}) scale(${k})`}>
              <rect x={-92} y={-29} width={184} height={58} rx={29} fill="#fff" stroke="#cfd4e0" strokeWidth={3} />
              <Tx x={0} y={14} size={38} fill={GREY} w={800}>wins: ?</Tx>
            </g>
          );
        })}
        <Vis s={t1}><Coin x={1500} y={cy} r={70} sx={sx} /></Vis>
      </Stage>
      <Pill x={1190} y={190} color={VIO} style={{ opacity: vis(f, L(scene, 0, 0.5)) }}>all different</Pill>
      <M x={1500} y={740} text="How rare?" size={96} color={RED} s={L(scene, 1, 0.6)} />
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard mark={[L(scene, 0, 0.35), L(scene, 1, 0.3), L(scene, 2, 0.3)]} />
    <Choices x={80} y={560} start={(i) => L(scene, 3 + (i < 2 ? 0 : i < 4 ? 1 : 2), 0.12 + (i === 1 || i === 3 ? 0.4 : 0))} items={CH.map((c) => <Tex key={c} tex={c} size={50} />)} />
    <Stage><Web x={1560} y={360} s={0.55} r={44} /></Stage>
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.25);
  const drop = ease(f, t0, 22);
  const mx = (HEX[0][0] + HEX[1][0]) / 2, my = (HEX[0][1] + HEX[1][1]) / 2;
  return (
    <>
      <Stage>
        <Web x={620} y={480} s={1} glow={[{ a: 0, b: 1, s: t0 - 6 }]}>
          <Vis s={t0}><Coin x={mx} y={lerp(my - 130, my, drop)} r={34} /></Vis>
          <Arrow x1={HEX[0][0] + 44} y1={HEX[0][1] + 26} x2={HEX[1][0] - 44} y2={HEX[1][1] - 26} s={t0 + 24} w={9} />
        </Web>
      </Stage>
      <div style={{ position: 'absolute', left: 1130, top: 250, background: C.card, borderRadius: 24, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, t0 + 22) }}>
        <Tex tex="P(\text{win}) = \dfrac12" size={72} />
      </div>
      <M left x={1130} y={530} text="winner → loser" size={48} color={GRN} s={t0 + 34} />
      <Pill x={1010} y={650} color={VIO} style={{ opacity: vis(f, L(scene, 1, 0.1)), fontSize: 42, maxWidth: 860 }}>All 6 win counts different: probability?</Pill>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={1230} size={46} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-counts
const SX = (i: number) => 1075 + 140 * i;
const Counts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const order = [5, 4, 3, 2, 1, 0]; // team index -> slot
  return (
    <>
      <Stage>
        <Web x={470} y={470} s={0.82} glow={[1, 2, 3, 4, 5].map((j) => ({ a: 0, b: j, s: L(scene, 0, 0.1), e: L(scene, 1, 0.1) }))} />
        {range(6).map((i) => (
          <Vis key={i} s={L(scene, 0, 0.55 + 0.04 * i)}>
            <rect x={SX(i) - 60} y={450} width={120} height={130} rx={20} fill="#fff" stroke="#cfd4e0" strokeWidth={4} />
            <Tx x={SX(i)} y={535} size={64} fill="#c5cad6" w={900}>{i}</Tx>
          </Vis>
        ))}
        <Vis s={L(scene, 1, 0.1)}>
          <path d={`M${SX(0) - 60} 420 V400 H${SX(5) + 60} V420`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Tx x={SX(2.5)} y={362} size={52} fill={VIO} w={900}>6 counts</Tx>
        </Vis>
        <Vis s={L(scene, 1, 0.5)} e={L(scene, 2, 0.75)}><Tx x={SX(2.5)} y={790} size={52} fill={VIO} w={900}>6 teams</Tx></Vis>
        {TEAMS.map((_, i) => {
          const slot = order[i];
          const t = L(scene, 2, 0.08 + 0.1 * (5 - slot));
          const p = ease(f, t, 22);
          return <Badge key={i} i={i} r={42} x={lerp(SX(i), SX(slot), p)} y={lerp(690, 515, p)} s={L(scene, 1, 0.45)} />;
        })}
        <Vis s={L(scene, 2, 0.8)}><Tx x={SX(2.5)} y={690} size={52} fill={GRN} w={900}>each used once</Tx></Vis>
      </Stage>
      <M x={1440} y={250} text="Every team plays 5 games" size={56} color={AMB} s={L(scene, 0, 0.1)} />
    </>
  );
};

// ============================================================ sol1-forced
const Reason: React.FC<{ i: number; y: number; s: number; e?: number; children: React.ReactNode }> = ({ i, y, s, e, children }) => (
  <>
    <Stage><Badge i={i} x={1070} y={y} r={44} s={s} e={e} /></Stage>
    <TxtL x={1140} y={y} s={s} e={e}>{children}</TxtL>
  </>
);
const TxtL: React.FC<{ x: number; y: number; s: number; e?: number; children: React.ReactNode }> = ({ x, y, s, e, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translateY(-50%)', opacity: o, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>;
};

const Forced: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rv = newRv(BIG);
  const set = (r: number, c: number, t: number) => { rv[r][c] = t; rv[c][r] = t; };
  for (let c = 1; c < 6; c++) set(0, c, L(scene, 0, 0.2 + 0.12 * (c - 1)));
  for (let c = 2; c < 6; c++) set(1, c, L(scene, 2, 0.4 + 0.1 * (c - 2)));
  for (let c = 3; c < 6; c++) set(2, c, L(scene, 3, 0.5 + 0.1 * (c - 3)));
  set(3, 4, L(scene, 4, 0.2)); set(3, 5, L(scene, 4, 0.3)); set(4, 5, L(scene, 4, 0.55));
  const tot = [L(scene, 0, 0.05), L(scene, 1, 0.05), L(scene, 3, 0.05), L(scene, 4, 0.15), L(scene, 4, 0.4), L(scene, 4, 0.65)];
  const t2 = L(scene, 2, 0.05);
  return (
    <>
      <Grid
        rv={rv}
        tot={tot}
        glow={[{ r: 1, c: 0, s: L(scene, 1, 0.35), e: L(scene, 2, 0.5) }, { r: 2, c: 0, s: L(scene, 3, 0.15), e: L(scene, 3, 0.5) }, { r: 2, c: 1, s: L(scene, 3, 0.15), e: L(scene, 3, 0.5) }]}
        stair={L(scene, 5, 0.15)}
      />
      <Stage>
        <Arrow x1={gcx(1) - 20} y1={gcy(0) + 8} x2={gcx(0) + 18} y2={gcy(1) - 16} color={AMB} s={t2} e={L(scene, 2, 0.6)} />
      </Stage>
      <Reason i={0} y={300} s={L(scene, 0, 0.05)} e={L(scene, 1, 0)}>5 wins: beat all 5</Reason>
      <Reason i={1} y={300} s={L(scene, 1, 0.05)} e={t2 + 40}>4 wins: 1 loss. To whom?</Reason>
      <Reason i={1} y={300} s={t2 + 40} e={L(scene, 3, 0)}>lost to T, beats the rest</Reason>
      <Reason i={2} y={300} s={L(scene, 3, 0.05)} e={L(scene, 4, 0)}>3 wins: lost to T and B</Reason>
      <Reason i={3} y={250} s={L(scene, 4, 0.15)} e={L(scene, 5, 0)}>2 wins</Reason>
      <Reason i={4} y={380} s={L(scene, 4, 0.4)} e={L(scene, 5, 0)}>1 win</Reason>
      <Reason i={5} y={510} s={L(scene, 4, 0.65)} e={L(scene, 5, 0)}>0 wins</Reason>
      <div style={{ position: 'absolute', left: 1030, top: 300, width: 800, background: C.card, borderRadius: 28, padding: '26px 38px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, L(scene, 5, 0.4)), border: `6px solid ${GRN}` }}>
        finishing order → every game decided
      </div>
    </>
  );
};

// ============================================================ sol1-orders
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
const Orders: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      {range(6).map((i) => (
        <g key={i}>
          <Vis s={L(scene, 0, 0.05 + 0.08 * i)}>
            <rect x={160 + 270 * i} y={170} width={230} height={120} rx={24} fill="#fff" stroke="#cfd4e0" strokeWidth={4} />
            <Tx x={275 + 270 * i} y={248} size={60} fill={GREY} w={900}>{ORD[i]}</Tx>
          </Vis>
          <Vis s={L(scene, 0, 0.3 + 0.1 * i)}><Tx x={275 + 270 * i} y={400} size={96} fill={VIO} w={900}>{6 - i}</Tx></Vis>
        </g>
      ))}
    </Stage>
    <M x={960} y={560} tex="6\times5\times4\times3\times2\times1 = 720" size={88} s={L(scene, 1, 0.45)} />
    <M x={960} y={705} text="1 order ↔ 1 set of results" size={54} color={VIO} s={L(scene, 2, 0.1)} />
    <M x={960} y={795} text="720 outcomes work" size={58} color={GRN} s={L(scene, 2, 0.5)} />
  </>
);

// ============================================================ sol1-total
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.82, wx = 470, wy = 470;
  const px = (i: number) => wx + (HEX[i][0] - 480) * s, py = (i: number) => wy + (HEX[i][1] - 480) * s;
  const ends: React.ReactNode[] = [];
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
    if (a === b) continue;
    const t = 0.3;
    const x = lerp(px(a), px(b), t), y = lerp(py(a), py(b), t);
    const hot = (a === 0 && b === 1) || (a === 1 && b === 0);
    ends.push(<circle key={`${a}${b}`} cx={x} cy={y} r={hot ? 14 : 9} fill={hot ? AMB : TEAMS[a].c} stroke="#fff" strokeWidth={2} />);
  }
  const t1 = L(scene, 1, 0.1), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0.05), t5 = L(scene, 5, 0.1);
  return (
    <>
      <Stage>
        <Web x={wx} y={wy} s={s} glow={[{ a: 0, b: 1, s: t1, e: L(scene, 2, 0) }]} />
        <Vis s={L(scene, 0, 0.4)}>{ends}</Vis>
      </Stage>
      <M left x={1010} y={220} tex="6\times5 = 30" size={80} s={L(scene, 0, 0.35)} e={t3} />
      <M left x={1010} y={350} text="T counts the line, and B counts it too" size={44} color={AMB} s={t1} e={t3} />
      <M left x={1010} y={450} tex="30\div2 = 15\text{ games}" size={80} s={L(scene, 1, 0.55)} e={t3} />
      <M left x={1010} y={600} tex="2\times2\times\cdots\times2 = 2^{15}" size={80} s={L(scene, 2, 0.35)} e={t3} />
      <M left x={1010} y={700} text="all equally likely" size={50} color={GRN} s={L(scene, 2, 0.6)} e={t3} />
      <M left x={1010} y={210} tex="\dfrac{720}{2^{15}} = \dfrac{16\times45}{2^{15}}" size={52} s={t3 + 10} e={t5} />
      <M left x={1010} y={380} tex="= \dfrac{2^4\times45}{2^{15}}" size={52} s={L(scene, 3, 0.55)} e={t4} />
      <M left x={1010} y={380} tex="= \dfrac{\cancel{2^4}\times45}{2^{15}}" size={52} s={t4} e={t5} />
      <M left x={1010} y={550} tex="= \dfrac{45}{2^{11}}" size={52} s={L(scene, 4, 0.3)} e={t5} />
      <M left x={1330} y={550} tex="15-4 = 11" size={52} color={AMB} s={L(scene, 4, 0.3)} e={t5} />
      <M left x={1010} y={730} tex="2^{11} = 2048" size={52} s={L(scene, 4, 0.65)} e={t5} />
      <M x={1330} y={470} tex="\dfrac{45}{2048}" size={120} color={C.green} s={L(scene, 5, 0.35)} />
      {f >= L(scene, 5, 0.85) && <Answer x={1700} y={470} value="C" start={L(scene, 5, 0.85)} chime={CHIME} />}
    </>
  );
};

// ============================================================ sol2-champ
const Champ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = (i: number) => 280 + 170 * i;
  const bob = Math.sin(f / 9) * 8;
  const BY = 310;
  const t2 = L(scene, 2, 0.1), t3 = L(scene, 3, 0.05);
  return (
    <>
      <Stage>
        {TEAMS.map((_, i) => <Badge key={i} i={i} x={bx(i)} y={BY} r={55} />)}
        <Vis s={L(scene, 0, 0.1)} e={L(scene, 1, 0.4)}>
          <g transform={`translate(${bx(2.5)} ${190 + bob})`}>
            <path d="M-46 22 L-56 -26 L-24 -2 L0 -34 L24 -2 L56 -26 L46 22 Z" fill="#f5b50a" stroke="#d99a00" strokeWidth={5} strokeLinejoin="round" />
          </g>
        </Vis>
        <Vis s={t2}>
          <Badge i={0} x={1420} y={BY} r={55} />
          <Badge i={1} x={1680} y={BY} r={55} />
          <line x1={1480} y1={BY} x2={1620} y2={BY} stroke="#c5cad6" strokeWidth={6} />
          <Tx x={1550} y={450} size={48} fill={VIO} w={900}>only one can win it</Tx>
        </Vis>
      </Stage>
      {range(6).map((i) => <M key={i} x={bx(i)} y={450} tex="\dfrac1{32}" size={52} s={L(scene, 2, 0.5 + 0.06 * i)} />)}
      {range(5).map((i) => <M key={i} x={(bx(i) + bx(i + 1)) / 2} y={450} text="+" size={52} color={GREY} s={L(scene, 2, 0.55 + 0.06 * i)} />)}
      <M x={bx(2.5)} y={610} tex="\dfrac12\times\dfrac12\times\dfrac12\times\dfrac12\times\dfrac12 = \dfrac1{32}" size={60} s={L(scene, 1, 0.5)} e={L(scene, 2, 0.45)} />
      <M x={bx(2.5)} y={630} tex="= \dfrac6{32}" size={64} color={C.green} s={t3} />
    </>
  );
};

// ============================================================ sol2-peel
const Peel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = (i: number) => 140 + 150 * i;
  const shelf = (k: number) => 160 + 140 * k;
  // leave times: team index -> frame
  const leave = [L(scene, 0, 0.35), L(scene, 2, 0.45), L(scene, 2, 0.7), L(scene, 3, 0.15)];
  const pos = (i: number): [number, number] => {
    if (i > 3) return [bx(i), 520];
    const p = ease(f, leave[i], 24);
    return [lerp(bx(i), shelf(i), p), lerp(520, 270, p)];
  };
  const rows: [number, string, number][] = [[6, '\\dfrac6{32}', L(scene, 0, 0.4)], [5, '\\dfrac5{16}', L(scene, 2, 0.15)], [4, '\\dfrac48', L(scene, 2, 0.5)], [3, '\\dfrac34', L(scene, 2, 0.8)], [2, '1', L(scene, 3, 0.55)]];
  return (
    <>
      <Stage>
        <rect x={80} y={170} width={780} height={190} rx={26} fill="rgba(245,181,10,0.10)" stroke="#f5b50a" strokeWidth={4} strokeDasharray="14 10" />
        <Tx x={470} y={150} size={40} fill="#b57a00" w={800}>champions</Tx>
        {TEAMS.map((_, i) => { const [x, y] = pos(i); return <Badge key={i} i={i} x={x} y={y} r={50} />; })}
        <Vis s={leave[0]}>
          <g transform={`translate(${shelf(0)} 190)`}><path d="M-26 12 L-32 -14 L-14 -2 L0 -20 L14 -2 L32 -14 L26 12 Z" fill="#f5b50a" stroke="#d99a00" strokeWidth={3} strokeLinejoin="round" /></g>
        </Vis>
        {range(5).map((k) => <Vis key={k} s={L(scene, 0, 0.55 + 0.04 * k)} e={L(scene, 2, 0.5)}><Tx x={bx(k + 1)} y={612} size={32} fill={GREY} w={800}>lost to T</Tx></Vis>)}
        <Vis s={L(scene, 1, 0.25)} e={L(scene, 2, 0.5)}>
          <circle cx={bx(1)} cy={520} r={66} fill="none" stroke={AMB} strokeWidth={8} />
        </Vis>
        {[0, 1, 2].map((k) => <Vis key={k} s={leave[k] + 20}><Tx x={shelf(k)} y={350} size={36} fill={C.ink} w={800}>{5 - k} wins</Tx></Vis>)}
        <Vis s={leave[3] + 20}><Tx x={shelf(3)} y={350} size={36} fill={C.ink} w={800}>2 wins</Tx></Vis>
      </Stage>
      <M left x={90} y={660} text="4 games left: win all 4" size={46} color={AMB} s={L(scene, 1, 0.3)} e={L(scene, 2, 0.5)} />
      {range(5).map((k) => <M key={k} x={bx(k + 1)} y={765} tex="\dfrac1{16}" size={50} s={L(scene, 1, 0.55 + 0.05 * k)} e={L(scene, 2, 0.5)} />)}
      <M left x={90} y={680} text="one of the last two must win" size={46} color={VIO} s={L(scene, 3, 0.45)} />
      <M x={1450} y={200} text="teams left" size={40} color={GREY} s={L(scene, 0, 0.35)} />
      <M x={1450} y={420} text="chance" size={40} color={GREY} s={L(scene, 0, 0.35)} />
      {rows.map(([n, tex, s], k) => (
        <div key={k}>
          <M x={1130 + 160 * k} y={280} text={String(n)} size={60} s={s} />
          <M x={1130 + 160 * k} y={530} tex={tex} size={50} color={k === 4 ? C.green : C.ink} s={s} />
        </div>
      ))}
    </>
  );
};

// ============================================================ sol2-multiply
const Multiply: SceneComponent = ({ scene }) => {
  const t3 = L(scene, 3, 0);
  const cardStyle = (s: number, f: number): React.CSSProperties => ({ position: 'absolute', top: 230, width: 760, background: C.card, borderRadius: 28, padding: '34px 40px', fontSize: 60, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s) });
  const f = useCurrentFrame();
  return (
    <>
      <M x={960} y={230} tex="\dfrac6{32}\times\dfrac5{16}\times\dfrac48\times\dfrac34\times1" size={56} s={L(scene, 0, 0.3)} e={t3} />
      <M x={960} y={400} tex="\dfrac3{16}\times\dfrac5{16}\times\dfrac12\times\dfrac34" size={56} s={L(scene, 1, 0.45)} e={t3} />
      <M x={560} y={540} tex="3\times5\times1\times3 = 45" size={52} s={L(scene, 2, 0.1)} e={t3} />
      <M x={1400} y={540} tex="16\times16\times2\times4 = 2048" size={52} s={L(scene, 2, 0.3)} e={t3} />
      <M x={880} y={690} tex="\dfrac{45}{2048}" size={84} color={C.green} s={L(scene, 2, 0.6)} />
      <Check x={1040} y={655} start={L(scene, 2, 0.75)}>{''}</Check>
      <div style={{ ...cardStyle(t3 + 4, f), left: 100 }}>1: results are forced</div>
      <div style={{ ...cardStyle(t3 + 22, f), left: 1060 }}>2: avoid huge numbers</div>
    </>
  );
};

// ============================================================ traps
const XIcon: React.FC = () => (
  <svg width={46} height={46} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const TCard: React.FC<{ x: number; y: number; w: number; h?: number; label: string; s: number; note?: string; children: React.ReactNode }> = ({ x, y, w, h = 150, label, s, note, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 26, padding: '0 30px', display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, s) }}>
      <div style={{ fontSize: 34, fontWeight: 900, color: RED, width: 178, flex: 'none', whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>{children}</div>
      {note && <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, fontSize: 40, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}><XIcon />{note}</div>}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0.1);
  const tri: [number, number][] = [[1570, 400], [1691, 600], [1449, 600]];
  const idx = [3, 4, 5];
  const cut = (a: [number, number], b: [number, number], d: number): [number, number] => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + ((b[0] - a[0]) / l) * d, a[1] + ((b[1] - a[1]) / l) * d];
  };
  return (
    <>
      <TCard x={60} y={125} w={900} label="Choice B" s={L(scene, 0, 0.15)} note="16 games"><Tex tex="\dfrac{720}{2^{16}} = \dfrac{45}{4096}" size={48} /></TCard>
      <TCard x={990} y={125} w={870} label="Choice E" s={L(scene, 1, 0.15)} note="14 games"><Tex tex="\dfrac{720}{2^{14}} = \dfrac{45}{1024}" size={48} /></TCard>
      <Check x={100} y={310} start={L(scene, 2, 0.2)}><Tex tex="6\times5\div2 = 15" size={64} /><span style={{ marginLeft: 16 }}>games</span></Check>
      <TCard x={60} y={440} w={1130} h={170} label="Choice D" s={L(scene, 3, 0.15)}>
        <Tex tex="\dfrac6{32}\times\dfrac5{16}\times\dfrac48\times" size={50} />
        <div style={{ width: 84, height: 84, border: `5px dashed ${RED}`, borderRadius: 14, opacity: vis(f, L(scene, 3, 0.5)) }} />
        <Tex tex="= \dfrac{15}{512}" size={50} />
      </TCard>
      <TCard x={60} y={650} w={900} h={150} label="Choice A" s={L(scene, 5, 0.15)}><Tex tex="\dfrac{45}{2048}\div15 = \dfrac3{2048}" size={50} /></TCard>
      <Stage>
        {tri.map(([x, y], k) => <Badge key={k} i={idx[k]} x={x} y={y} r={46} s={t4} />)}
        {[0, 1, 2].map((k) => {
          const a = tri[k], b = tri[(k + 1) % 3];
          const p = cut(a, b, 62), q = cut(b, a, 62);
          return <Arrow key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} color={RED} s={t4 + 12 + 14 * k} />;
        })}
        {tri.map(([x, y], k) => <Vis key={k} s={t4 + 50}><Tx x={x + (k === 0 ? 120 : k === 1 ? 115 : -115)} y={y + 14} size={38} fill={RED} w={800}>1 win</Tx></Vis>)}
        <Vis s={t4 + 56} e={L(scene, 6, 0)}><Tx x={1570} y={725} size={34} fill={GREY} w={700}>all three lost to T, B and O</Tx></Vis>
      </Stage>
      <M x={1700} y={800} tex="2^{\colorbox{#fde68a}{$15$}}" size={76} s={L(scene, 6, 0.1)} />
      <M x={1310} y={800} text="15 games: already here" size={42} color={AMB} s={L(scene, 6, 0.3)} />
    </>
  );
};

// ============================================================ variant
const PENT = (cx: number, cy: number, R: number): [number, number][] => range(5).map((k) => [cx + R * Math.cos(((-90 + 72 * k) * Math.PI) / 180), cy + R * Math.sin(((-90 + 72 * k) * Math.PI) / 180)]);
const Pentagon: React.FC<{ cx: number; cy: number; R: number; r: number }> = ({ cx, cy, R, r }) => {
  const P = PENT(cx, cy, R);
  const lines: React.ReactNode[] = [];
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) lines.push(<line key={`${a}${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke="#c5cad6" strokeWidth={4} />);
  return <>{lines}{P.map(([x, y], i) => <Badge key={i} i={i} x={x} y={y} r={r} />)}</>;
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Pentagon cx={470} cy={480} R={260} r={50} />
      <Coin x={1560} y={720} r={62} />
    </Stage>
    <div style={{ position: 'absolute', left: 960, top: 190, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 38px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      5 teams, each pair plays once, every game 50-50. <Mark on={L(scene, 1, 0.3)}>P(no two teams have the same number of wins) = ?</Mark>
    </div>
  </>
);

// ============================================================ try2
const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 80, top: 170, width: 1230, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 38px', fontSize: 48, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      5 teams, each pair plays once, every game 50-50. P(no two teams have the same number of wins) = ?
    </div>
    <Stage><Pentagon cx={400} cy={640} R={130} r={32} /></Stage>
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-ans
const VAns: SceneComponent = ({ scene }) => {
  const VX = (i: number) => 1090 + 170 * i;
  return (
    <>
      <Stage>
        <Pentagon cx={440} cy={480} R={220} r={44} />
        {range(5).map((i) => (
          <Vis key={i} s={L(scene, 0, 0.05 + 0.04 * i)}>
            <rect x={VX(i) - 70} y={150} width={140} height={130} rx={20} fill="#fff" stroke="#cfd4e0" strokeWidth={4} />
            <Tx x={VX(i)} y={330} size={56} fill={GREY} w={900}>{4 - i}</Tx>
          </Vis>
        ))}
        {range(5).map((i) => <Badge key={i} i={i} x={VX(i)} y={215} r={42} s={L(scene, 0, 0.35 + 0.1 * i)} />)}
      </Stage>
      <M left x={1010} y={420} tex="5\times4\times3\times2\times1 = 120" size={60} s={L(scene, 1, 0.45)} />
      <M left x={1010} y={510} tex="5\times4\div2 = 10\text{ games}" size={60} s={L(scene, 2, 0.1)} />
      <M left x={1010} y={595} tex="2^{10} = 1024" size={60} s={L(scene, 2, 0.5)} />
      <M left x={1010} y={730} tex="\dfrac{120}{1024} = \dfrac{15}{128}" size={68} color={C.green} s={L(scene, 3, 0.3)} />
      <M left x={1540} y={730} tex="\div8" size={64} color={AMB} s={L(scene, 3, 0.6)} />
      <Chime start={L(scene, 3, 0.88)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const rv = newRv(-99);
  return (
    <>
      <Grid rv={rv} tot={range(6).map(() => -99)} stair={-99} key2={false} />
      <M x={1450} y={170} text="finishing order" size={48} color={GREY} s={L(scene, 0, 0.2)} />
      <Stage>
        {TEAMS.map((_, i) => <Badge key={i} i={i} x={1090 + 130 * i} y={260} r={46} s={L(scene, 0, 0.25 + 0.08 * i)} />)}
        {range(5).map((i) => <Vis key={i} s={L(scene, 0, 0.5 + 0.05 * i)}><Tx x={1155 + 130 * i} y={278} size={48} fill={GREY} w={900}>›</Tx></Vis>)}
      </Stage>
      <M x={1450} y={520} tex="\dfrac{\text{orders}}{\text{all outcomes}} = \dfrac{6!}{2^{15}}" size={80} s={L(scene, 1, 0.2)} />
      <M x={1450} y={710} text="6! = 6×5×4×3×2×1" size={48} color={GREY} s={L(scene, 1, 0.5)} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-counts': Counts,
  'sol1-forced': Forced,
  'sol1-orders': Orders,
  'sol1-total': Total,
  'sol2-champ': Champ,
  'sol2-peel': Peel,
  'sol2-multiply': Multiply,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the web with "?" on every badge and one big gold coin, no counts. */
export const Thumb: React.FC = () => {
  const cx = 300, cy = 310, R = 230;
  const P = range(6).map((k) => [cx + R * Math.cos(((-90 + 60 * k) * Math.PI) / 180), cy + R * Math.sin(((-90 + 60 * k) * Math.PI) / 180)]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How</span>, <span key="b" style={{ color: RED }}>Rare?</span>]}>
      <svg width={700} height={640} viewBox="0 0 700 640">
        {range(6).flatMap((a) => range(6).filter((b) => b > a).map((b) => <line key={`${a}${b}`} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} stroke="#c5cad6" strokeWidth={7} />))}
        {P.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={56} fill={TEAMS[i].c} stroke="#fff" strokeWidth={6} />
            <text y={22} fontSize={72} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
          </g>
        ))}
        <Coin x={610} y={560} r={66} mark={false} />
      </svg>
    </ThumbFrame>
  );
};
