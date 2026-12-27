import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-divisor-ladders-360';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const AMB_SOFT = 'rgba(245, 159, 10, 0.2)';
const RED_SOFT = 'rgba(239, 67, 67, 0.14)';
const GREEN_SOFT = 'rgba(33, 196, 93, 0.2)';
const win = (f: number, a: number, b: number, d = 8) => ease(f, a, d) * (1 - ease(f, b - d, d));

// ---------- the doubling grid (Figure A) ----------
const COLS = [1, 3, 5, 9, 15, 45];
const MUL = [1, 2, 4, 8]; // row r (0 = bottom)
type GP = { gx: number; gy: number; cw: number; ch: number; cols: number[]; size?: number };
const GA: GP = { gx: 330, gy: 190, cw: 130, ch: 110, cols: COLS, size: 52 };
const GB: GP = { gx: 330, gy: 240, cw: 105, ch: 80, cols: [1, 3, 5, 7, 15, 21, 35, 105], size: 48 };
const cxy = (g: GP, c: number, r: number): Pt => [g.gx + c * g.cw + g.cw / 2, g.gy + (3 - r) * g.ch + g.ch / 2];
const val = (g: GP, c: number, r: number) => g.cols[c] * MUL[r];

type CS = { o?: number; fill?: string; stroke?: string; ink?: string; sw?: number };
const Cell: React.FC<{ g: GP; c: number; r: number } & CS> = ({ g, c, r, o = 1, fill = C.card, stroke = C.line, ink, sw = 3 }) => {
  if (o <= 0) return null;
  const [x, y] = cxy(g, c, r);
  const col = ink ?? (r === 0 ? C.violet : C.ink);
  return (
    <g opacity={o}>
      <rect x={x - g.cw / 2 + 5} y={y - g.ch / 2 + 5} width={g.cw - 10} height={g.ch - 10} rx={14} fill={fill} stroke={stroke} strokeWidth={sw} />
      <text x={x} y={y + 2} fill={col} fontFamily={NUNITO} fontWeight={r === 0 ? 900 : 800} fontSize={g.size ?? 52} textAnchor="middle" dominantBaseline="central">
        {val(g, c, r)}
      </text>
    </g>
  );
};

const GridView: React.FC<{ g: GP; cell: (c: number, r: number) => CS; slot?: number; labels?: (r: number) => number }> = ({ g, cell, slot = 0, labels }) => (
  <g>
    {range(g.cols.length).map((c) =>
      range(4).map((r) => {
        const [x, y] = cxy(g, c, r);
        return slot > 0 ? <rect key={`s${c}-${r}`} x={x - g.cw / 2 + 5} y={y - g.ch / 2 + 5} width={g.cw - 10} height={g.ch - 10} rx={14} fill="none" stroke={C.line} strokeWidth={3} opacity={slot} /> : null;
      }),
    )}
    {range(g.cols.length).map((c) => range(4).map((r) => <Cell key={`${c}-${r}`} g={g} c={c} r={r} {...cell(c, r)} />))}
    {labels &&
      range(4).map((r) => {
        const [, y] = cxy(g, 0, r);
        const o = labels(r);
        return o > 0 ? (
          <text key={r} x={g.gx - 48} y={y} fill={C.muted} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">
            {'×'}
            {MUL[r]}
          </text>
        ) : null;
      })}
  </g>
);

const Ring: React.FC<{ g: GP; c: number; r: number; color: string; o: number }> = ({ g, c, r, color, o }) => {
  if (o <= 0) return null;
  const [x, y] = cxy(g, c, r);
  return <rect x={x - g.cw / 2 + 2} y={y - g.ch / 2 + 2} width={g.cw - 4} height={g.ch - 4} rx={18} fill="none" stroke={color} strokeWidth={9} opacity={o} />;
};

// ---------- small drawing helpers ----------
const Arr: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; head?: number }> = ({ a, b, color, w = 9, o = 1, head = 24 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const bx = b[0] - ux * head * 0.8;
  const by = b[1] - uy * head * 0.8;
  const p1: Pt = [b[0] - ux * head + -uy * head * 0.55, b[1] - uy * head + ux * head * 0.55];
  const p2: Pt = [b[0] - ux * head + uy * head * 0.55, b[1] - uy * head - ux * head * 0.55];
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${b[0]},${b[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
    </g>
  );
};
const Tk: React.FC<{ x: number; y: number; s?: number; o?: number; color?: string }> = ({ x, y, s = 54, o = 1, color = C.green }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x - s / 2},${y - s / 2}) scale(${s / 54})`}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
const Xx: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 54, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x - s / 2},${y - s / 2}) scale(${s / 54})`}>
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
const IconTk: React.FC<{ s?: number; bad?: boolean }> = ({ s = 54, bad }) => (
  <svg width={s} height={s} style={{ flex: 'none' }}>{bad ? <Xx x={s / 2} y={s / 2} s={s} /> : <Tk x={s / 2} y={s / 2} s={s} />}</svg>
);

const Box: React.FC<{ x: number; y: number; w?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, border = C.line, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '14px 30px', fontSize: 46, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...style }}>
    {children}
  </div>
);

const ChipBox: React.FC<{ x: number; y: number; w?: number; h?: number; size?: number; fill?: string; border?: string; ink?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 110, h = 74, size = 50, fill = C.card, border = C.line, ink = C.ink, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: fill, border: `4px solid ${border}`, borderRadius: 18, fontSize: size, fontWeight: 900, color: ink, ...style }}>
    {children}
  </div>
);

const CHOICES = ['4', '5', '6', '7', '8'];
const AnsChips: React.FC<{ x: number; y: number; size?: number; lit?: (i: number) => number; green?: number; o?: number }> = ({ x, y, size = 48, lit, green = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: o }}>
    {CHOICES.map((c, i) => {
      const l = lit ? lit(i) : 0;
      const isC = i === 2;
      const g = isC && green > 0;
      return (
        <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, background: g ? GREEN_SOFT : l > 0 ? C.violetSoft : C.card, border: `4px solid ${g ? C.green : l > 0 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * l})` }}>
          <span style={{ color: C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
          {c}
          {g && <IconTk s={44} />}
        </div>
      );
    })}
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: GP = { ...GA, gx: 570, gy: 250 };
  return (
    <>
      <Text x={960} y={118} w={1750} size={68} weight={900} align="center" style={fadeUp(f, 0)}>
        7 divisors of 360, none divides another?
      </Text>
      <Stage>
        <g opacity={0.3 * ease(f, 0, 10)}>
          <GridView g={g} cell={() => ({})} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 540, top: 725, display: 'flex', gap: 60, ...fadeUp(f, at(scene, 0, 0.55)) }}>
        {['Possible', 'Not possible'].map((t) => (
          <div key={t} style={{ background: C.card, border: `4px solid ${C.line}`, borderRadius: 24, padding: '14px 48px', fontSize: 52, fontWeight: 800, color: C.muted }}>{t}</div>
        ))}
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 54, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        What is the <Mark on={at(scene, 2, 0.15)}>largest number</Mark> of divisors of <Tex tex="360" size={58} /> that can be chosen so that{' '}
        <Mark on={at(scene, 2, 0.55)}>none of the chosen numbers divides another</Mark>?
      </div>
      <AnsChips x={400} y={560} size={64} o={ease(f, 10, 10)} lit={(i) => win(f, at(scene, 3, 0.1 + i * 0.16), at(scene, 3, 0.1 + i * 0.16) + 22, 6)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = at(scene, 0, 0.1);
  const a2 = at(scene, 1, 0.1);
  const p4: Pt = [1180, 270];
  const p12: Pt = [1560, 270];
  return (
    <>
      <ChipBox x={230} y={190} w={170} h={110} size={72} border={C.violet} style={fadeUp(f, a1)}>8</ChipBox>
      <ChipBox x={470} y={190} w={170} h={110} size={72} border={C.violet} style={fadeUp(f, a1 + 14)}>45</ChipBox>
      <div style={{ position: 'absolute', left: 230, top: 330, display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800, ...fadeUp(f, a1 + 28) }}>
        divides 360 <IconTk />
      </div>
      <div style={{ position: 'absolute', left: 230, top: 420, ...fadeUp(f, a1 + 44) }}>
        <Tex tex="360 \div 8 = 45" size={68} />
      </div>
      <ChipBox x={1060} y={190} w={170} h={110} size={72} border={C.red} style={fadeUp(f, a2)}>4</ChipBox>
      <ChipBox x={1480} y={190} w={170} h={110} size={72} border={C.red} style={fadeUp(f, a2 + 8)}>12</ChipBox>
      <Stage>
        <Arr a={[1245, 245]} b={[1465, 245]} color={C.red} o={ease(f, a2 + 20, 12)} />
        <Xx x={1610} y={392} s={58} o={ease(f, a2 + 50, 10)} />
      </Stage>
      <Text x={1060} y={320} w={600} size={44} color={C.red} style={fadeUp(f, a2 + 30)}>4 divides 12</Text>
      <div style={{ position: 'absolute', left: 1060, top: 370, fontSize: 46, fontWeight: 900, color: C.red, ...fadeUp(f, a2 + 50) }}>not allowed together</div>
      <Pill x={330} y={640} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.1)), fontSize: 46 }}>
        goal: biggest team, no number divides another
      </Pill>
    </>
  );
};

const makePause = (prompt: string, withChips: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={540} y={230} w={900} size={56} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {withChips && <AnsChips x={200} y={470} size={52} o={ease(f, 12, 10)} />}
      <Countdown scene={scene} seconds={5} x={1400} y={470} tick={TICK} />
    </>
  );
};

const PICKS: [number, number][] = [[0, 3], [1, 2], [2, 2], [3, 1], [4, 1], [5, 0]];

const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const botO = (c: number) => ease(f, at(scene, 3, 0.04 + c * 0.13), 8);
  const rowO = (r: number, c: number) => ease(f, at(scene, 4, 0.02 + (r - 1) * 0.3) + c * 3, 8);
  const px = 1180;
  return (
    <>
      <Stage>
        <GridView
          g={GA}
          slot={ease(f, at(scene, 0, 0.2), 14)}
          cell={(c, r) => ({ o: r === 0 ? botO(c) : rowO(r, c) })}
          labels={(r) => (r === 0 ? botO(0) : ease(f, at(scene, 4, 0.02 + (r - 1) * 0.3), 8))}
        />
      </Stage>
      <Pill x={GA.gx + 160} y={655} color={C.violet} style={{ ...fadeUp(f, at(scene, 3, 0.75)), fontSize: 38 }}>odd divisors of 45</Pill>
      <div style={{ position: 'absolute', left: px, top: 190, ...fadeUp(f, at(scene, 1, 0.25)) }}><Tex tex="360 = 8 \times 45" size={58} /></div>
      <div style={{ position: 'absolute', left: px, top: 270, ...fadeUp(f, at(scene, 1, 0.55)) }}><Tex tex="8 = 2\times2\times2" size={54} /></div>
      <Text x={px} y={345} w={680} size={46} weight={800} color={C.violet} style={fadeUp(f, at(scene, 1, 0.8))}>45 is odd</Text>
      <Box x={px} y={425} w={690} border={C.violet} style={{ padding: '12px 26px', ...fadeUp(f, at(scene, 2, 0.15)) }}>
        <div style={{ lineHeight: 1.45 }}>
          <div>divisor =</div>
          <div style={{ color: C.violet }}>(odd divisor of 45)</div>
          <div style={{ color: C.amber }}>{'×'} (some twos)</div>
        </div>
      </Box>
      <div style={{ position: 'absolute', left: px, top: 675, ...fadeUp(f, at(scene, 5, 0.3)) }}><Tex tex="6 \times 4 = 24" size={62} /></div>
      <div style={{ position: 'absolute', left: px, top: 760, display: 'flex', alignItems: 'center', gap: 16, fontSize: 42, fontWeight: 800, ...fadeUp(f, at(scene, 5, 0.6)) }}>
        each divisor once <IconTk s={46} />
      </div>
    </>
  );
};

const Sol1Bound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = 1;
  const focus = win(f, at(scene, 0, 0.1), at(scene, 2, 0.0), 10); // dims the other columns
  const slotsO = ease(f, at(scene, 2, 0.2), 12);
  const t0 = at(scene, 3, 0.1);
  const slotX = (c: number) => cxy(GA, c, 0)[0];
  const tokenFrom = (i: number): Pt => [1230 + i * 80, 150];
  const tokenTo = (i: number): Pt => (i < 6 ? [slotX(i), 150] : [slotX(5) + 26, 150]);
  const clash = ease(f, t0 + 6 * 22 + 8, 6);
  const px = 1180;
  return (
    <>
      <Stage>
        <GridView
          g={GA}
          cell={(c, r) =>
            c === col
              ? { fill: AMB_SOFT, stroke: C.amber, sw: 5 * ease(f, at(scene, 0, 0.1), 10) + 3, o: 1 }
              : { o: 1 - 0.65 * focus }
          }
          labels={() => 1}
        />
        {[0, 1, 2].map((r) => {
          const [x, y] = cxy(GA, col, r);
          const o = ease(f, at(scene, 1, 0.1 + r * 0.17), 8);
          return (
            <g key={r} opacity={o}>
              <rect x={x - 38} y={y - 55 - 21} width={76} height={42} rx={21} fill={C.amber} />
              <text x={x} y={y - 55} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central">{'\u00d7'}2</text>
            </g>
          );
        })}
        {range(6).map((c) => {
          const [x] = cxy(GA, c, 0);
          const hit = c === 5 ? clash : 0;
          return (
            <rect key={c} x={x - 40} y={118} width={80} height={64} rx={14} fill={hit > 0 ? RED_SOFT : C.card} stroke={hit > 0 ? C.red : C.violet} strokeWidth={4} strokeDasharray="10 8" opacity={slotsO} />
          );
        })}
        {range(7).map((i) => {
          const s = t0 + i * 22;
          const p = ease(f, s, 14);
          const a = tokenFrom(i);
          const b = tokenTo(i);
          const x = a[0] + (b[0] - a[0]) * p;
          const bad = i >= 5 && clash > 0;
          return (
            <circle key={i} cx={x} cy={150} r={26} fill={bad ? C.red : C.violet} opacity={ease(f, s - 10, 8)} stroke="#fff" strokeWidth={4} />
          );
        })}
        <Xx x={slotX(5) + 70} y={150} s={50} o={clash} />
      </Stage>
      <Text x={px} y={225} w={700} size={48} color={C.amber} style={fadeUp(f, at(scene, 0, 0.3))}>the 3 column: 3, 6, 12, 24</Text>
      <Text x={px} y={300} w={700} size={48} color={C.amber} style={fadeUp(f, at(scene, 1, 0.55))}>smaller divides bigger</Text>
      <Text x={px} y={375} w={700} size={48} color={C.violet} style={fadeUp(f, at(scene, 2, 0.35))}>one slot per column</Text>
      <Text x={px} y={450} w={700} size={48} color={C.red} style={fadeUp(f, at(scene, 3, 0.75))}>7 tokens, 6 slots: a clash</Text>
      <div style={{ position: 'absolute', left: px, top: 560, fontSize: 72, fontWeight: 900, ...fadeUp(f, at(scene, 4, 0.25)) }}>
        at most <span style={{ color: C.violet }}>6</span>
      </div>
    </>
  );
};

const Sol1Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 1180;
  const done = at(scene, 7, 0.0);
  const pickO = (i: number) => {
    const s = i < 3 ? at(scene, 3, 0.15 + i * 0.25) : at(scene, 4, 0.1 + (i - 3) * 0.3);
    return ease(f, s, 8);
  };
  const green = ease(f, done, 8);
  const isPick = (c: number, r: number) => PICKS.findIndex((p) => p[0] === c && p[1] === r);
  const chk = win(f, at(scene, 5, 0.15), at(scene, 6, 0.0) + 6, 8);
  const [x1, y1] = cxy(GA, 1, 0);
  const [x3] = cxy(GA, 3, 0);
  const arcO = win(f, at(scene, 1, 0.15), at(scene, 2, 0.0), 10);
  const showChips = ease(f, at(scene, 6, 0.1), 12);
  return (
    <>
      <Stage>
        <GridView
          g={GA}
          cell={(c, r) => {
            const col1 = (c === 1 || c === 3) && arcO > 0 ? { fill: C.violetSoft, stroke: C.violet } : {};
            const pair = chk > 0 && ((c === 1 && r === 2) || (c === 4 && r === 1)) ? { fill: AMB_SOFT, stroke: C.amber, sw: 6 } : {};
            return { ...col1, ...pair };
          }}
          labels={() => 1}
        />
        <path d={`M ${x1} 640 Q ${(x1 + x3) / 2} 745 ${x3 - 6} 644`} stroke={C.violet} strokeWidth={8} fill="none" opacity={arcO} strokeLinecap="round" />
        <polygon points={`${x3},${638} ${x3 - 24},${644 + 20} ${x3 + 6},${644 + 24}`} fill={C.violet} opacity={arcO} />
        {PICKS.map(([c, r], i) => <Ring key={i} g={GA} c={c} r={r} color={green > 0.5 ? C.green : C.violet} o={pickO(i)} />)}
      </Stage>
      <Text x={x1 + 65} y={730} w={400} size={44} weight={900} color={C.violet} align="center" style={{ opacity: arcO }}>3 divides 9</Text>
      <Box x={px} y={190} w={690} border={C.violet} style={{ padding: '10px 24px', opacity: win(f, at(scene, 2, 0.15), at(scene, 5, 0.0)), fontSize: 48 }}>
        <div>divides {'→'} no more twos</div>
        <div style={{ color: C.violet }}>smaller odd part {'→'} MORE twos</div>
      </Box>
      <Text x={px} y={365} w={700} size={48} color={C.violet} style={{ opacity: win(f, at(scene, 3, 0.55), at(scene, 5, 0.0)) }}>1: three twos; 3, 5: two twos</Text>
      <Text x={px} y={430} w={700} size={48} color={C.violet} style={{ opacity: win(f, at(scene, 4, 0.45), at(scene, 5, 0.0)) }}>9, 15: one two; 45: none</Text>
      <div style={{ position: 'absolute', left: px, top: 200, opacity: chk }}>
        <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.5 }}>
          <div><Tex tex="12 = 2\cdot2\cdot3" size={52} /> <span style={{ color: C.amber }}>two twos</span></div>
          <div><Tex tex="30 = 2\cdot3\cdot5" size={52} /> <span style={{ color: C.amber }}>one two</span></div>
          <div style={{ color: C.red }}>12 can't divide 30</div>
          <div style={{ color: C.muted, fontSize: 44 }}>and 30 is bigger than 12</div>
        </div>
      </div>
      <Text x={px} y={250} w={700} size={64} weight={900} style={{ opacity: win(f, at(scene, 6, 0.0), done + 4, 8) }}>6 work, 7 can't</Text>
      <AnsChips x={px - 20} y={730} size={52} o={showChips} green={green} />
      <Answer x={1500} y={470} value="6" start={at(scene, 7, 0.68)} chime={CHIME} />
    </>
  );
};

const PrimeChips: React.FC<{ x: number; y: number; items: number[]; w?: number; size?: number; o?: (i: number) => number; hl?: number; hlFrom?: number }> = ({ x, y, items, w = 100, size = 56, o, hl, hlFrom = 99 }) => (
  <>
    {items.map((p, i) => (
      <ChipBox key={i} x={x + i * (w + 14)} y={y} w={w} h={78} size={size} border={hl && i >= hlFrom ? C.amber : p === 2 ? C.blue : p === 3 ? C.violet : C.primary} fill={hl && i >= hlFrom ? AMB_SOFT : C.card} style={{ opacity: o ? o(i) : 1 }}>
        {p}
      </ChipBox>
    ))}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [2, 2, 2, 3, 3, 5];
  const r12 = ease(f, at(scene, 2, 0.0), 8);
  const r36 = win(f, at(scene, 2, 0.0), at(scene, 3, 0.0) + 6, 8);
  const r18 = ease(f, at(scene, 3, 0.15), 8);
  return (
    <>
      <Text x={240} y={215} w={330} size={72} weight={900} style={fadeUp(f, 0)}>360 =</Text>
      <PrimeChips x={540} y={215} items={P} w={110} size={60} o={(i) => ease(f, at(scene, 1, 0.1 + i * 0.1), 8)} />
      <Pill x={620} y={325} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.8)), fontSize: 44 }}>6 prime factors</Pill>
      <div style={{ opacity: r12 }}>
        <Text x={170} y={455} w={250} size={54} weight={900}>12 =</Text>
        <PrimeChips x={400} y={450} items={[2, 2, 3]} w={96} size={52} />
      </div>
      <div style={{ opacity: r36 }}>
        <Text x={170} y={555} w={250} size={54} weight={900}>36 =</Text>
        <PrimeChips x={400} y={550} items={[2, 2, 3, 3]} w={96} size={52} hl={1} hlFrom={3} />
        <Text x={960} y={470} w={880} size={46} weight={800} color={C.violet}>all of 12's factors are inside 36, plus one more 3</Text>
      </div>
      <div style={{ opacity: r18 }}>
        <Text x={170} y={555} w={250} size={54} weight={900}>18 =</Text>
        <PrimeChips x={400} y={550} items={[2, 3, 3]} w={96} size={52} />
        <div style={{ position: 'absolute', left: 960, top: 455, display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800, color: C.red }}>12 doesn't divide 18 <IconTk bad s={46} /></div>
        <div style={{ position: 'absolute', left: 960, top: 555, display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800, color: C.red, opacity: ease(f, at(scene, 3, 0.45), 8) }}>18 doesn't divide 12 <IconTk bad s={46} /></div>
      </div>
      <Pill x={470} y={690} color={C.primary} style={{ ...fadeUp(f, at(scene, 3, 0.65)), fontSize: 46 }}>same count {'→'} never divides</Pill>
    </>
  );
};

const LAYERS: number[][] = [[1], [2, 3, 5], [4, 6, 9, 10, 15], [8, 12, 18, 20, 30, 45], [24, 36, 40, 60, 90], [72, 120, 180], [360]];
const LY = (k: number) => 150 + k * 95;
const CW = 126; // chip pitch
const LX = (k: number, i: number) => 960 - (LAYERS[k].length * CW - 16) / 2 + i * CW;
const STAIR: Record<number, [number, number]> = { 8: [0, 3], 12: [1, 2], 20: [2, 2], 18: [3, 1], 30: [4, 1], 45: [5, 0] };

const Sol2Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const GS: GP = { ...GA, gx: 570, gy: 190 };
  const layerStart = (k: number) => (k <= 1 ? at(scene, 1, 0.1 + k * 0.4) : k === 2 ? at(scene, 2, 0.25) : k === 3 ? at(scene, 3, 0.1) : at(scene, 4, 0.0 + (k - 4) * 0.2));
  const tagsO = ease(f, at(scene, 4, 0.55), 10);
  const glow = ease(f, at(scene, 4, 0.6), 12);
  const fly = ease(f, at(scene, 5, 0.25), 36);
  const others = 1 - ease(f, at(scene, 5, 0.0), 12);
  return (
    <>
      <Text x={1390} y={130} w={490} size={42} color={C.muted} style={{ opacity: fadeUp(f, 0).opacity as number * others }}>layer k = divisors with k prime factors</Text>
      <Stage>
        <g opacity={ease(f, at(scene, 5, 0.0), 12)}>
          <GridView g={GS} cell={() => ({ o: 0.25 })} labels={() => 1} />
        </g>
      </Stage>
      {LAYERS.map((row, k) => {
        const o = ease(f, layerStart(k), 10) * (k === 3 ? 1 : others);
        const isG = k === 3 && glow > 0;
        const sizeTag = ease(f, at(scene, 4, 0.55) + k * 3, 8) * (k === 3 ? 1 : others);
        return (
          <div key={k}>
            <Text x={190} y={LY(k) + 12} w={260} size={40} weight={800} color={C.muted} align="left" style={{ opacity: o * (k === 3 ? others : 1) }}>layer {k}</Text>
            {row.map((v, i) => {
              const tgt = STAIR[v];
              const [tx, ty] = tgt ? cxy(GS, tgt[0], tgt[1]) : [0, 0];
              const sx = LX(k, i);
              const x = k === 3 && tgt ? sx + (tx - 55 - sx) * fly : sx;
              const y = k === 3 && tgt ? LY(k) + (ty - 37 - LY(k)) * fly : LY(k);
              const gg = k === 3;
              return (
                <ChipBox key={v} x={x} y={y} w={110} h={74} size={48} border={gg && glow > 0 ? C.green : C.violet} fill={gg && glow > 0 ? GREEN_SOFT : C.card} style={{ opacity: o, boxShadow: isG ? `0 0 ${24 * glow}px rgba(33,196,93,${0.7 * glow})` : undefined, zIndex: 3 }}>
                  {v}
                </ChipBox>
              );
            })}
            <div style={{ position: 'absolute', left: LX(k, row.length - 1) + 110 + 40, top: LY(k) + 2, width: 70, height: 70, borderRadius: '50%', background: k === 3 ? C.green : C.violetSoft, color: k === 3 ? '#fff' : C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: sizeTag * (k === 3 ? others : 1) }}>
              {row.length}
            </div>
          </div>
        );
      })}
      <Pill x={330} y={690} color={C.primary} style={{ ...fadeUp(f, at(scene, 6, 0.1)), fontSize: 44 }}>layers: find the team fast</Pill>
      <Pill x={1000} y={690} color={C.violet} style={{ ...fadeUp(f, at(scene, 6, 0.55)), fontSize: 44 }}>grid: proves no more</Pill>
    </>
  );
};

const RedCard: React.FC<{ x: number; y: number; letter: string; v: string; o: number }> = ({ x, y, letter, v, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '10px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)' }}>
    <span style={{ fontSize: 54, fontWeight: 800, color: C.muted }}>{letter}</span>
    <span style={{ fontSize: 96, fontWeight: 900, color: C.red }}>{v}</span>
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = win(f, 0, at(scene, 2, 0.0) + 6);
  const B = win(f, at(scene, 2, 0.0), at(scene, 4, 0.0) + 6);
  const D = win(f, at(scene, 4, 0.0), at(scene, 5, 0.0) + 6);
  const E = win(f, at(scene, 5, 0.0), at(scene, 6, 0.0) + 6);
  const L = ease(f, at(scene, 6, 0.0), 10);
  const GS = GA;
  const e: Pt[] = range(8).map((i) => [300 + i * 126 + 55, 440] as Pt);
  return (
    <>
      {/* A */}
      <div style={{ opacity: A }}>
        <RedCard x={110} y={170} letter="A" v="4" o={1} />
        {[8, 9, 5, 12].map((v, i) => (
          <ChipBox key={v} x={140 + i * 150} y={380} w={130} h={90} size={60} border={C.violet} style={{ opacity: ease(f, i < 3 ? at(scene, 0, 0.25 + i * 0.2) : at(scene, 1, 0.0), 8) }}>{v}</ChipBox>
        ))}
        <div style={{ position: 'absolute', left: 840, top: 400, transform: 'rotate(-4deg)', border: `7px solid ${C.red}`, borderRadius: 20, padding: '10px 36px', fontSize: 66, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 1, 0.75)) }}>stuck ≠ most</div>
        <Text x={840} y={560} w={800} size={60} weight={900} color={C.red} style={fadeUp(f, at(scene, 1, 0.85))}>4 &lt; 6</Text>
      </div>
      {/* B */}
      <div style={{ opacity: B }}>
        <RedCard x={110} y={170} letter="B" v="5" o={1} />
        <Text x={170} y={400} w={260} size={40} weight={800} color={C.muted}>layer 2</Text>
        {LAYERS[2].map((v, i) => (
          <ChipBox key={v} x={460 + i * 126} y={385} w={110} h={74} size={48} border={C.violet} style={{ opacity: ease(f, at(scene, 2, 0.2 + i * 0.1), 8) }}>{v}</ChipBox>
        ))}
        <div style={{ position: 'absolute', left: 1130, top: 380, fontSize: 64, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 2, 0.8), 8) }}>5</div>
        <Text x={170} y={520} w={260} size={40} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 3, 0.0), 8) }}>layer 3</Text>
        {LAYERS[3].map((v, i) => (
          <ChipBox key={v} x={460 + i * 126} y={505} w={110} h={74} size={48} border={C.violet} style={{ opacity: ease(f, at(scene, 3, 0.05 + i * 0.07), 8) }}>{v}</ChipBox>
        ))}
        <div style={{ position: 'absolute', left: 1260, top: 500, fontSize: 64, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 3, 0.55), 8) }}>6</div>
        <Pill x={1450} y={440} color={C.red} style={{ ...fadeUp(f, at(scene, 3, 0.65)), fontSize: 56 }}>5 &lt; 6</Pill>
      </div>
      {/* D */}
      <div style={{ opacity: D }}>
        <RedCard x={110} y={170} letter="D" v="7" o={1} />
        {range(7).map((k) => {
          const s = at(scene, 4, 0.2 + k * 0.08);
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: 130 + k * 245, top: 380, width: 220, height: 84, boxSizing: 'border-box', border: `4px solid ${C.violet}`, background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 800, opacity: ease(f, s, 8) }}>layer {k}</div>
              <div style={{ position: 'absolute', left: 130 + k * 245, top: 475, width: 220, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.red, opacity: ease(f, s + 4, 8) }}>{k + 1}</div>
            </div>
          );
        })}
        <Text x={960} y={620} w={1500} size={54} weight={900} color={C.red} align="center" style={fadeUp(f, at(scene, 4, 0.8))}>7 layers, not 7 team members</Text>
      </div>
      {/* E */}
      <div style={{ opacity: E }}>
        <RedCard x={110} y={170} letter="E" v="8" o={1} />
        {[1, 2, 3, 5, 6, 10, 15, 30].map((v, i) => (
          <ChipBox key={v} x={300 + i * 126} y={405} w={110} h={74} size={48} border={v === 2 || v === 6 ? C.red : C.violet} style={{ opacity: ease(f, at(scene, 5, 0.1 + i * 0.05), 8) }}>{v}</ChipBox>
        ))}
        <Text x={1100} y={175} w={700} size={42} color={C.muted} style={fadeUp(f, at(scene, 5, 0.1))}>no repeated prime</Text>
        <Stage>
          <path d={`M ${e[1][0]} 395 Q ${(e[1][0] + e[4][0]) / 2} 290 ${e[4][0] - 8} 388`} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" opacity={ease(f, at(scene, 5, 0.55), 10)} />
          <polygon points={`${e[4][0]},394 ${e[4][0] - 30},370 ${e[4][0] + 4},366`} fill={C.red} opacity={ease(f, at(scene, 5, 0.6), 10)} />
        </Stage>
        <Text x={e[1][0]} y={560} w={900} size={52} weight={900} color={C.red} style={fadeUp(f, at(scene, 5, 0.65))}>2 divides 6</Text>
      </div>
      {/* the grid limit */}
      <div style={{ opacity: L }}>
        <Stage>
          <GridView g={GS} cell={() => ({})} labels={() => 1} />
          {range(6).map((c) => {
            const [x] = cxy(GS, c, 0);
            return <rect key={c} x={x - 40} y={118} width={80} height={64} rx={14} fill={C.card} stroke={C.violet} strokeWidth={4} strokeDasharray="10 8" />;
          })}
        </Stage>
        {[7, 8].map((v, i) => (
          <div key={v}>
            <ChipBox x={1260 + i * 200} y={260} w={150} h={100} size={64} border={C.red}>{v}</ChipBox>
            <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
              <Xx x={1260 + i * 200 + 140} y={265} s={56} o={ease(f, at(scene, 6, 0.4 + i * 0.2), 8)} />
            </svg>
          </div>
        ))}
        <Text x={1180} y={420} w={700} size={50} weight={900} color={C.violet}>6 columns: at most 6</Text>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 190, top: 230, width: 1540, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '40px 56px', fontSize: 58, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Same question, new number: <Mark on={at(scene, 0, 0.5)}><Tex tex="840" size={62} /></Mark>. What is the{' '}
      <Mark on={at(scene, 1, 0.3)}>largest number of its divisors</Mark> you can choose so that none divides another?
    </div>
  );
};

// columns of the 840 grid: 1, 3, 5, 7, 15, 21, 35, 105; picks 8, 12, 20, 28, 30, 42, 70, 105
const GB_FIX: [number, number][] = [[0, 3], [1, 2], [2, 2], [3, 2], [4, 1], [5, 1], [6, 1], [7, 0]];

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 1230;
  const bot = (c: number) => ease(f, at(scene, 1, 0.05 + c * 0.07), 8);
  const up = (r: number) => ease(f, at(scene, 1, 0.65 + (r - 1) * 0.1), 10) * 0.45;
  const pick = (i: number) => ease(f, at(scene, 3, 0.3 + i * 0.08), 8);
  const done = ease(f, at(scene, 4, 0.93), 8);
  const pickAt = (c: number, r: number) => {
    const i = GB_FIX.findIndex((p) => p[0] === c && p[1] === r);
    return i < 0 ? 0 : pick(i);
  };
  return (
    <>
      <Stage>
        <GridView
          g={GB}
          slot={ease(f, 0, 10)}
          cell={(c, r) => ({ o: r === 0 ? bot(c) : Math.max(up(r), pickAt(c, r)) })}
          labels={(r) => (r === 0 ? bot(0) : up(r) * 2)}
        />
        {GB_FIX.map(([c, r], i) => <Ring key={i} g={GB} c={c} r={r} color={done > 0.5 ? C.green : C.violet} o={pick(i)} />)}
      </Stage>
      <div style={{ position: 'absolute', left: px, top: 230, ...fadeUp(f, at(scene, 0, 0.15)) }}><Tex tex="840 = 8 \times 105" size={62} /></div>
      <Text x={px} y={315} w={700} size={46} weight={800} color={C.violet} style={fadeUp(f, at(scene, 0, 0.7))}>105 is odd</Text>
      <Text x={px} y={395} w={700} size={46} weight={800} color={C.violet} style={fadeUp(f, at(scene, 1, 0.6))}>8 columns, so at most 8</Text>
      <div style={{ position: 'absolute', left: px, top: 475, ...fadeUp(f, at(scene, 2, 0.1)) }}><Tex tex="840 = 2\cdot2\cdot2\cdot3\cdot5\cdot7" size={48} /></div>
      <Text x={px} y={550} w={700} size={44} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.5))}>6 prime factors again</Text>
      <Text x={px} y={620} w={700} size={44} weight={800} color={C.primary} style={fadeUp(f, at(scene, 3, 0.1))}>layer 3: 8 numbers</Text>
      <Answer x={1700} y={770} value="8" start={at(scene, 4, 0.93)} chime={CHIME} />
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}><Tk x={1805} y={672} s={80} o={done} /></svg>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const px = 1180;
  const r1 = win(f, at(scene, 1, 0.0), at(scene, 2, 0.0) + 6);
  const r2 = ease(f, at(scene, 2, 0.0), 10);
  const glow = ease(f, at(scene, 1, 0.3), 12);
  const slotsO = ease(f, at(scene, 2, 0.3), 10);
  return (
    <>
      <div style={{ opacity: r1 }}>
        {[2, 3, 4].map((k, j) => (
          <div key={k}>
            <Text x={190} y={200 + j * 110 + 12} w={260} size={40} weight={800} color={C.muted}>layer {k}</Text>
            {LAYERS[k].map((v, i) => {
              const sx = 960 - (LAYERS[k].length * CW - 16) / 2 + i * CW;
              const g = k === 3 && glow > 0;
              return (
                <ChipBox key={v} x={sx} y={200 + j * 110} w={110} h={74} size={48} border={g ? C.green : C.line} fill={g ? GREEN_SOFT : C.card} ink={k === 3 ? C.ink : C.muted} style={{ boxShadow: g ? `0 0 ${24 * glow}px rgba(33,196,93,${0.7 * glow})` : undefined }}>
                  {v}
                </ChipBox>
              );
            })}
          </div>
        ))}
        <Box x={330} y={560} w={1260} border={C.green} style={{ ...fadeUp(f, at(scene, 1, 0.45)), textAlign: 'center', fontSize: 50, whiteSpace: 'normal' }}>
          same number of prime factors {'→'} no dividing
        </Box>
      </div>
      <div style={{ opacity: r2 }}>
        <Stage>
          <GridView g={GA} cell={() => ({})} labels={() => 1} />
          {range(6).map((c) => {
            const [x] = cxy(GA, c, 0);
            return <rect key={c} x={x - 40} y={118} width={80} height={64} rx={14} fill={C.card} stroke={C.violet} strokeWidth={4} strokeDasharray="10 8" opacity={slotsO} />;
          })}
        </Stage>
        <Text x={px} y={300} w={700} size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 2, 0.35))}>at most one per column</Text>
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Biggest team of divisors of 360, none dividing another?', true),
  'sol1-grid': Sol1Grid,
  'sol1-bound': Sol1Bound,
  'sol1-build': Sol1Build,
  sol2: Sol2,
  'sol2-layers': Sol2Layers,
  traps: Traps,
  variant: Variant,
  try2: makePause('Biggest team of divisors of 840, none dividing another?', false),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the rule (4 divides 12), the whole 6x4 grid, no answer.
export const Thumb: React.FC = () => {
  const g: GP = { gx: 6, gy: 90, cw: 108, ch: 100, cols: COLS, size: 56 };
  const [x4, y4] = cxy(g, 0, 2);
  const [x12] = cxy(g, 1, 2);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Possible', 'or Not?']}>
      <svg viewBox="0 0 660 560" style={{ width: '100%', height: '100%' }}>
        <GridView
          g={g}
          cell={(c, r) => ((c === 0 || c === 1) && r === 2 ? { fill: RED_SOFT, stroke: C.red, sw: 5 } : { ink: C.ink })}
        />
        <Arr a={[x4 + 24, y4]} b={[x12 - 34, y4]} color={C.red} w={11} head={22} />
        <Xx x={x12 + 50} y={y4 + 42} s={46} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
