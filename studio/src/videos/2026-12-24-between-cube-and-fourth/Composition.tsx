import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-between-cube-and-fourth';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const col = (c: string, t: string) => `{\\color{${c}}${t}}`;
const CUBE = C.violet; // n^3
const POW = C.primary; // 2^n
const FOURTH = C.blue; // n^4
const fmt = (v: number) => (v >= 10000 ? v.toLocaleString('en-US') : String(v));

const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x = 90, y, start, tex, size = 60, color = C.ink, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; end?: number }> = ({ x, y, start, color, children, size = 44, end }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), fontSize: size, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8)) }}>
      {children}
    </Pill>
  );
};

const TexPill: React.FC<{ x: number; y: number; start: number; color: string; tex: string; end?: number }> = ({ x, y, start, color, tex, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, borderRadius: 999, padding: '4px 34px', whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8)) }}>
      <Tex tex={tex} size={52} color="#fff" />
    </div>
  );
};

const Fade: React.FC<{ op: number; children: React.ReactNode }> = ({ op, children }) => (op <= 0 ? null : <div style={{ opacity: op, position: 'absolute', inset: 0 }}>{children}</div>);

// ---------- value table ----------

type Kind = 'ok' | 'no' | 'tie';
type RS = { show: number; v?: [Kind, number]; hl?: [number, string, number]; dim?: number; spot?: number; spotEnd?: number; tieCols?: [number, number] };
type ColDef = { tex: string; color: string; f: (n: number) => number };
const BW = 740;
const BX = [40, 810];
const RY0 = 205;
const RH = 66;
const rowPos = (idx: number) => ({ x: BX[Math.floor(idx / 8)], y: RY0 + (idx % 8) * RH });
const CX = [0, 70, 220, 420]; // n, then 3 value columns
const CW = [60, 150, 190, 220];

const Table: React.FC<{ cols: ColDef[]; ns: number[]; rs: Record<number, RS> }> = ({ cols, ns, rs }) => {
  const f = useCurrentFrame();
  return (
    <>
      {BX.slice(0, Math.ceil(ns.length / 8)).map((bx) => (
        <div key={bx} style={{ position: 'absolute', left: bx, top: 120, width: BW, height: 70, display: 'flex', alignItems: 'center', borderBottom: `5px solid ${C.line}` }}>
          <div style={{ position: 'absolute', left: CX[0], width: CW[0], textAlign: 'right' }}><Tex tex="n" size={52} color={C.muted} /></div>
          {cols.map((c, k) => (
            <div key={k} style={{ position: 'absolute', left: CX[k + 1], width: CW[k + 1], textAlign: 'right' }}><Tex tex={c.tex} size={54} color={c.color} /></div>
          ))}
        </div>
      ))}
      {ns.map((n, idx) => {
        const r = rs[n];
        if (!r) return null;
        const p = ease(f, r.show, 10);
        if (p <= 0) return null;
        const { x, y } = rowPos(idx);
        const dim = r.dim === undefined ? 0 : ease(f, r.dim, 10);
        const spot = r.spot === undefined ? 0 : ease(f, r.spot, 8) * (r.spotEnd === undefined ? 1 : 1 - ease(f, r.spotEnd, 8));
        const v = r.v && ease(f, r.v[1], 8) > 0 ? r.v : undefined;
        const tie = v?.[0] === 'tie';
        const tc2 = r.tieCols ?? [1, 2];
        const tw = (k: number) => String(fmt(cols[k].f(n))).length * 26;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: BW, height: RH - 6, opacity: p * (1 - 0.65 * dim), transform: `translateY(${(1 - p) * 10}px)`, borderRadius: 14, border: `5px solid ${spot > 0 ? CUBE : 'transparent'}`, background: spot > 0 ? C.violetSoft : 'transparent' }}>
            <div style={{ position: 'absolute', left: CX[0], width: CW[0], top: 0, lineHeight: '56px', fontSize: 48, fontWeight: 900, color: C.muted, textAlign: 'right' }}>{n}</div>
            {cols.map((c, k) => {
              const h = r.hl && r.hl[0] === k && ease(f, r.hl[2], 8) > 0;
              const tc = tie && tc2.includes(k) ? C.amber : h ? (r.hl as [number, string, number])[1] : C.ink;
              return (
                <div key={k} style={{ position: 'absolute', left: CX[k + 1], width: CW[k + 1], top: 0, height: 56, lineHeight: '56px', fontSize: 48, fontWeight: h || (tie && tc2.includes(k)) ? 900 : 700, color: tc, textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-block', padding: '0 8px', marginRight: -8, borderRadius: 10, background: h ? `${(r.hl as [number, string, number])[1]}26` : 'transparent' }}>{fmt(c.f(n))}</span>
                </div>
              );
            })}
            {tie && <div style={{ position: 'absolute', left: CX[tc2[1] + 1] + CW[tc2[1] + 1] - tw(tc2[1]) - 36, top: 0, lineHeight: '56px', fontSize: 48, fontWeight: 900, color: C.amber }}>=</div>}
            {v && (
              <div style={{ position: 'absolute', left: 664, top: 0, width: 80, lineHeight: '56px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, v[1])})` }}>
                <span style={{ color: v[0] === 'ok' ? C.green : C.red }}>{v[0] === 'ok' ? '✓' : '✗'}</span>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Bracket: React.FC<{ idx0: number; idx1: number; start: number; color?: string }> = ({ idx0, idx1, start, color = C.green }) => {
  const f = useCurrentFrame();
  const a = rowPos(idx0);
  const b = rowPos(idx1);
  const p = ease(f, start, 14);
  return <div style={{ position: 'absolute', left: a.x - 10, top: a.y - 1, width: BW + 20, height: b.y - a.y + RH + 5, border: `7px solid ${color}`, borderRadius: 22, opacity: p }} />;
};

const NS = (a: number, b: number) => range(b - a + 1).map((i) => a + i);
const ALL = NS(1, 16);
const COLS: ColDef[] = [
  { tex: 'n^3', color: CUBE, f: (n) => n ** 3 },
  { tex: '2^n', color: POW, f: (n) => 2 ** n },
  { tex: 'n^4', color: FOURTH, f: (n) => n ** 4 },
];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = ease(f, 6, L - 16);
  const lanes = [
    { y: 250, tex: 'n^3', c: CUBE, p: 0.12 + 0.43 * t },
    { y: 400, tex: '2^n', c: POW, p: 0.05 + 0.57 * t ** 1.8 },
    { y: 550, tex: 'n^4', c: FOURTH, p: 0.1 + 0.6 * Math.sqrt(t) },
  ];
  return (
    <>
      {lanes.map((l) => (
        <div key={l.tex}>
          <div style={{ position: 'absolute', left: 260, top: l.y + 40, width: 1400, height: 8, borderRadius: 4, background: C.line }} />
          <div style={{ position: 'absolute', left: 80, top: l.y - 6, width: 150, textAlign: 'center' }}><Tex tex={l.tex} size={72} color={l.c} /></div>
          <div style={{ position: 'absolute', left: 260 + l.p * 1300, top: l.y, width: 90, height: 90, borderRadius: '50%', background: l.c, border: '6px solid #fff', boxShadow: '0 6px 18px rgba(30,40,80,0.2)' }} />
        </div>
      ))}
      <Text x={260} y={700} w={1400} size={72} weight={900} style={fadeUp(f, at(scene, 0, 0.6))}>Who's in front?</Text>
    </>
  );
};

const QEXPR = `${col(CUBE, 'n^3')} < ${col(POW, '2^n')} < ${col(FOURTH, 'n^4')}`;
const CH5 = ['5', '6', '7', '8', '9'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={100} y={130} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 44 }}>AMC 8-style</Pill>
      <Text x={100} y={250} w={1700} size={54} weight={700} style={fadeUp(f, 8)}>For how many positive whole numbers n is</Text>
      <Eq x={100} y={350} size={120} start={12} tex={QEXPR} />
      <Choices x={100} y={620} start={(i) => at(scene, 3, 0.1 + i * 0.14)} items={CH5.map((c) => <Tex key={c} tex={c} size={64} />)} />
    </>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; tex: string; color: string; start: number; dashed?: boolean }> = ({ x, y, w, h, tex, color, start, dashed }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 24, background: dashed ? C.primarySoft : C.card, border: `7px ${dashed ? 'dashed' : 'solid'} ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={80} color={color} />
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Box x={140} y={130} w={460} h={140} tex="n^4" color={FOURTH} start={at(scene, 0, 0.1)} />
      <Box x={140} y={330} w={460} h={140} tex="2^n" color={POW} start={at(scene, 0, 0.3)} dashed />
      <Box x={140} y={530} w={460} h={140} tex="n^3" color={CUBE} start={at(scene, 0, 0.1)} />
      <div style={{ position: 'absolute', left: 640, top: 300, fontSize: 64, fontWeight: 900, color: C.muted, ...fadeUp(f, at(scene, 0, 0.35)) }}>between</div>
      <Tag x={140} y={730} start={at(scene, 0, 0.7)} color={C.red} size={46}>a tie doesn't count</Tag>
      <Text x={1050} y={150} w={800} size={56} weight={900} color={C.primary} style={fadeUp(f, at(scene, 1, 0.05))}>Try n = 3</Text>
      <Eq x={1050} y={270} start={at(scene, 1, 0.25)} tex={col(CUBE, '3^3 = 27')} />
      <Eq x={1050} y={380} start={at(scene, 1, 0.5)} tex={col(POW, '2^3 = 8')} />
      <Eq x={1050} y={490} start={at(scene, 1, 0.72)} tex={'27 > 8'} color={C.red} />
      <Tag x={1500} y={500} start={at(scene, 1, 0.85)} color={C.red} size={46}>3 fails</Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 130, width: 1060, background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 46, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 6) }}>
        For how many positive whole numbers n is
        <div><Tex tex={QEXPR} size={84} /></div>
      </div>
      <Choices x={70} y={470} start={() => 8} items={CH5.map((c) => <Tex key={c} tex={c} size={64} />)} />
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

const SOL1_CUBE_PILLS = (scene: Parameters<SceneComponent>[0]['scene']) => (
  <>
    <TexPill x={60} y={750} start={at(scene, 5, 0.3)} color={POW} tex={'2^n:\\ \\times 2'} />
    <Text x={1400} y={745} w={490} size={38} weight={800} color={CUBE} style={fadeUp(useCurrentFrame(), at(scene, 5, 0.8))}>{'1000 \u2192 1331: +331. 1/3 of 1000 is about 333'}</Text>
    <TexPill x={520} y={750} start={at(scene, 5, 0.62)} color={CUBE} tex={'n^3:\\ \\text{grows by less than } 1/3'} />
  </>
);

const Sol1Cube: SceneComponent = ({ scene }) => {
  const rs: Record<number, RS> = {};
  rs[1] = { show: at(scene, 1, 0.15), v: ['no', at(scene, 1, 0.8)], hl: [1, POW, at(scene, 1, 0.45)] };
  for (let n = 2; n <= 8; n++) {
    const s = at(scene, 2, 0.05 + (n - 2) * 0.06);
    rs[n] = { show: s, v: ['no', s + 14], spot: n === 5 ? at(scene, 2, 0.5) : undefined, spotEnd: n === 5 ? at(scene, 3, 0) : undefined };
  }
  rs[9] = { show: at(scene, 3, 0.1), v: ['no', at(scene, 3, 0.75)], spot: at(scene, 3, 0.1), spotEnd: at(scene, 4, 0) };
  rs[10] = { show: at(scene, 4, 0.5), hl: [1, POW, at(scene, 4, 0.78)] };
  return (
    <>
      <Table cols={COLS} ns={ALL} rs={rs} />
      {SOL1_CUBE_PILLS(scene)}
    </>
  );
};

const Sol1Fourth: SceneComponent = ({ scene }) => {
  const rs: Record<number, RS> = {};
  for (let n = 1; n <= 9; n++) rs[n] = { show: -99, v: ['no', -99] };
  rs[10] = { show: -99, hl: [1, POW, -99], v: ['ok', at(scene, 0, 0.85)] };
  [11, 12, 13, 14].forEach((n, k) => {
    const s = at(scene, 1, 0.08 + k * 0.2);
    rs[n] = { show: s, v: ['ok', s + 16] };
  });
  rs[15] = { show: at(scene, 2, 0.35), v: ['ok', at(scene, 2, 0.88)] };
  rs[16] = { show: at(scene, 3, 0.4), v: ['tie', at(scene, 3, 0.72)] };
  const done = at(scene, 6, 0.95);
  return (
    <>
      <Table cols={COLS} ns={ALL} rs={rs} />
      <TexPill x={60} y={750} start={at(scene, 4, 0.3)} color={POW} tex={'2^n:\\ \\times 2'} end={at(scene, 5, 0)} />
      <Text x={1400} y={745} w={490} size={38} weight={800} color={FOURTH} style={{ ...fadeUp(useCurrentFrame(), at(scene, 4, 0.8)), opacity: 1 - ease(useCurrentFrame(), at(scene, 5, 0), 8) }}>{'65,536 \u2192 83,521: +17,985. 1/3 of it is about 21,845'}</Text>
      <TexPill x={520} y={750} start={at(scene, 4, 0.6)} color={FOURTH} tex={'n^4:\\ \\text{grows by less than } 1/3'} end={at(scene, 5, 0)} />
      <Bracket idx0={9} idx1={14} start={at(scene, 5, 0.5)} />
      <Answer x={1720} y={430} value="6" start={done} chime={CHIME} />
      <Confetti x={1720} y={430} start={done} seed={6} />
      <Pill x={1590} y={600} color={C.green} style={{ ...fadeUp(useCurrentFrame(), done + 4), fontSize: 46 }}>Choice B</Pill>
    </>
  );
};

const CHIPS = NS(1, 18);
const chipX = (n: number) => 70 + (n - 1) * 98;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipsOn = at(scene, 2, 0.35);
  const eq2Off = 1 - ease(f, at(scene, 5, 0), 8);
  return (
    <>
      <Eq y={130} start={at(scene, 0, 0.5)} tex={`16 = ${col(POW, '2^4')}`} style={{ opacity: ease(f, at(scene, 0, 0.5), 10) * eq2Off }} />
      <Eq y={230} start={at(scene, 1, 0.1)} tex={`16^4 = ${col(POW, '2^4 \\times 2^4 \\times 2^4 \\times 2^4')}`} style={{ opacity: ease(f, at(scene, 1, 0.1), 10) * eq2Off }} />
      <Eq y={330} start={at(scene, 1, 0.7)} tex={`= ${col(POW, '2^{16}')}`} style={{ opacity: ease(f, at(scene, 1, 0.7), 10) * eq2Off }} />
      <Stage>
        <path d={`M${chipX(16) + 40} 450 Q${(chipX(16) + chipX(15)) / 2 + 40} 390 ${chipX(15) + 52} 450`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, at(scene, 2, 0.7), 14)} />
      </Stage>
      {CHIPS.map((n) => {
        const isTie = n === 16;
        const green = n >= 10 && n <= 15 && f >= at(scene, 4, 0.2 + (15 - n) * 0.07);
        const grey = n >= 17 && f >= at(scene, 4, 0.7);
        const bad = n <= 9 && n >= 1 && ((n === 9 && f >= at(scene, 6, 0.5)) || f >= at(scene, 7, 0.3 + n * 0.05));
        const bc = isTie && f >= at(scene, 2, 0.4) ? C.amber : green ? POW : bad ? C.red : C.line;
        return (
          <div key={n} style={{ position: 'absolute', left: chipX(n), top: 470, width: 84, height: 80, borderRadius: 18, background: green ? C.primarySoft : isTie && f >= at(scene, 2, 0.4) ? 'rgba(245,159,10,0.18)' : C.card, border: `6px solid ${bc}`, opacity: ease(f, chipsOn, 10) * (grey ? 0.35 : bad ? 0.6 : 1), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: bad ? C.red : C.ink }}>
            {n}
          </div>
        );
      })}
      <Tag x={chipX(16) - 20} y={580} start={at(scene, 2, 0.55)} color={C.amber} size={44} end={at(scene, 4, 0)}>tie</Tag>
      <TexPill x={60} y={750} start={at(scene, 3, 0.2)} color={POW} tex={'2^n:\\ \\div 2'} end={at(scene, 4, 0)} />
      <TexPill x={470} y={750} start={at(scene, 3, 0.55)} color={FOURTH} tex={'n^4:\\ \\text{loses less than } 1/3'} end={at(scene, 4, 0)} />
      <Eq x={1000} y={130} start={at(scene, 5, 0.1)} tex={`${col(POW, '1024')} > ${col(CUBE, '1000')}`} style={{ opacity: ease(f, at(scene, 5, 0.1), 10) * (1 - ease(f, at(scene, 6, 0), 8)) }} />
      <Eq x={1000} y={130} start={at(scene, 6, 0.2)} tex={`${col(POW, '512')} < ${col(CUBE, '729')}`} />
      {NS(10, 15).map((n) => {
        const s = at(scene, 5, 0.3 + (n - 10) * 0.1);
        return (
          <div key={n} style={{ position: 'absolute', left: chipX(n) + 14, top: 560, fontSize: 56, fontWeight: 900, color: C.green, opacity: ease(f, s, 8), transform: `scale(${pop(f, s)})` }}>✓</div>
        );
      })}
      <Tag x={chipX(10)} y={650} start={at(scene, 5, 0.85)} color={POW} size={44} end={at(scene, 7, 0)}>2ⁿ beats n³</Tag>
      <Tag x={60} y={745} start={at(scene, 8, 0.4)} color={C.primary} size={46}>try it when a number is a power of 2</Tag>
    </>
  );
};

type TrapRow = { letter: string; val: string; l1: string; sub: string; ok: boolean; start: number };

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RX = 110;
  const RW = 1700;
  const RH2 = 128;
  const rows: TrapRow[] = [
    { letter: 'A', val: '5', l1: 'missed one end: 10 and 15 both count', sub: '15 - 10 = 5', ok: false, start: at(scene, 1, 0.2) },
    { letter: 'B', val: '6', l1: '10 to 15, both ends', sub: '10, 11, 12, 13, 14, 15', ok: true, start: -99 },
    { letter: 'C', val: '7', l1: 'counted the tie at 16', sub: '10 \\text{ to } 16 \\text{ is } 7 \\text{ numbers}', ok: false, start: at(scene, 0, 0.1) },
    { letter: 'D', val: '8', l1: 'wrong side: 2ⁿ below n³', sub: '2 \\text{ to } 9 \\text{ is } 8 \\text{ numbers}', ok: false, start: at(scene, 2, 0.25) },
    { letter: 'E', val: '9', l1: 'all before the list starts', sub: '1 \\text{ to } 9 \\text{ is } 9 \\text{ numbers}', ok: false, start: at(scene, 3, 0.25) },
  ];
  return (
    <>
      {rows.map((r, i) => {
        const p = ease(f, r.start, 12);
        const color = r.ok ? C.green : C.red;
        return (
          <div key={r.letter} style={{ position: 'absolute', left: RX, top: 118 + i * (RH2 + 8), width: RW, height: RH2, borderRadius: 22, background: C.card, borderLeft: `12px solid ${p > 0 ? color : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', opacity: r.ok ? 0.8 : 0.5 + 0.5 * p }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, width: 44 }}>{r.letter}</div>
            <div style={{ width: 90, textAlign: 'center' }}><Tex tex={r.val} size={72} color={p > 0 ? color : C.ink} /></div>
            <div style={{ opacity: r.ok ? 1 : p, fontSize: 44, fontWeight: 800, lineHeight: 1.15, color: p > 0 ? color : C.ink, whiteSpace: 'nowrap' }}>
              {r.l1}
              <div><Tex tex={r.sub} size={48} color={C.ink} /></div>
            </div>
            <div style={{ marginLeft: 'auto', fontSize: 60, color, fontWeight: 900, opacity: r.ok ? 1 : p }}>{r.ok ? '✓' : '✗'}</div>
          </div>
        );
      })}
    </>
  );
};

const VEXPR = `${col(FOURTH, 'n^2')} < ${col(POW, '2^n')} < ${col(CUBE, 'n^3')}`;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={100} y={150} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 44 }}>Your turn</Pill>
      <Text x={100} y={290} w={1700} size={54} style={fadeUp(f, at(scene, 0, 0.3))}>For how many positive whole numbers n is</Text>
      <Eq x={100} y={400} size={120} start={at(scene, 0, 0.6)} tex={VEXPR} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 200, width: 1060, background: C.card, borderRadius: 28, padding: '28px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 46, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 6) }}>
        For how many positive whole numbers n is
        <div><Tex tex={VEXPR} size={84} /></div>
      </div>
      <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
    </>
  );
};

const VCOLS: ColDef[] = [
  { tex: 'n^2', color: FOURTH, f: (n) => n ** 2 },
  { tex: '2^n', color: POW, f: (n) => 2 ** n },
  { tex: 'n^3', color: CUBE, f: (n) => n ** 3 },
];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rs: Record<number, RS> = {};
  for (let n = 1; n <= 10; n++) rs[n] = { show: at(scene, 0, 0.1 + n * 0.02) };
  rs[1].dim = at(scene, 0, 0.55);
  rs[10].dim = at(scene, 0, 0.55);
  rs[2].v = ['tie', at(scene, 1, 0.35)];
  rs[2].tieCols = [0, 1];
  rs[4].tieCols = [0, 1];
  rs[3].v = ['no', at(scene, 1, 0.8)];
  rs[4].v = ['tie', at(scene, 2, 0.35)];
  rs[5].v = ['ok', at(scene, 2, 0.85)];
  [6, 7, 8, 9].forEach((n, k) => (rs[n].v = ['ok', at(scene, 4, 0.1 + k * 0.1)]));
  const done = at(scene, 5, 0.95);
  return (
    <>
      <Table cols={VCOLS} ns={NS(1, 10)} rs={rs} />
      <TexPill x={60} y={750} start={at(scene, 3, 0.2)} color={POW} tex={'2^n:\\ \\times 2'} end={at(scene, 4, 0)} />
      <TexPill x={520} y={750} start={at(scene, 3, 0.55)} color={FOURTH} tex={'n^2:\\ \\text{less than } +1/2'} end={at(scene, 4, 0)} />
      <Bracket idx0={4} idx1={7} start={at(scene, 4, 0.5)} />
      <Bracket idx0={8} idx1={8} start={at(scene, 4, 0.5)} />
      <Answer x={1720} y={430} value="5" start={done} chime={CHIME} />
      <Confetti x={1720} y={430} start={done} seed={5} />
    </>
  );
};

// log2 of each value is a straight line for 2^n and 3·log2 n / 4·log2 n for the others
const PX = (n: number) => 140 + (n - 1) * 54;
const PY = (v: number) => 760 - v * 29;
const curve = (g: (n: number) => number) => range(77).map((i) => { const n = 1 + i * 0.25; return `${i ? 'L' : 'M'}${PX(n).toFixed(1)} ${PY(g(n)).toFixed(1)}`; }).join(' ');

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2), 0, 12);
  const line = (d: string, c: string, s: number) => (
    <path d={d} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, s, 30)} />
  );
  const x10 = PX(10);
  const x15 = PX(15);
  const bandOp = ease(f, at(scene, 1, 0.1), 12);
  const circ = (n: number, y: number, s: number) => (
    <circle cx={PX(n)} cy={y} r={26} fill="none" stroke={C.green} strokeWidth={8} opacity={ease(f, s, 8)} />
  );
  return (
    <>
      <Fade op={out}>
        <Stage>
          <rect x={x10} y={170} width={x15 - x10} height={590} fill={C.primarySoft} opacity={bandOp} rx={12} />
          <line x1={PX(1)} y1={760} x2={PX(20)} y2={760} stroke={C.line} strokeWidth={6} />
          {line(curve((n) => 3 * Math.log2(n)), CUBE, at(scene, 0, 0.05))}
          {line(curve((n) => 4 * Math.log2(n)), FOURTH, at(scene, 0, 0.2))}
          {line(curve((n) => n), POW, at(scene, 0, 0.35))}
          <circle cx={PX(9.94)} cy={PY(9.94)} r={13} fill="#fff" stroke={CUBE} strokeWidth={7} opacity={ease(f, at(scene, 0, 0.6), 8)} />
          <circle cx={PX(16)} cy={PY(16)} r={15} fill={C.amber} stroke="#fff" strokeWidth={5} opacity={ease(f, at(scene, 0, 0.85), 8)} />
          {circ(10, PY(10), at(scene, 1, 0.3))}
          {circ(15, PY(15), at(scene, 1, 0.6))}
        </Stage>
        <div style={{ position: 'absolute', left: x10 - 30, top: 772, fontSize: 48, fontWeight: 900, color: C.green, opacity: ease(f, at(scene, 1, 0.3), 8) }}>10</div>
        <div style={{ position: 'absolute', left: x15 - 30, top: 772, fontSize: 48, fontWeight: 900, color: C.green, opacity: ease(f, at(scene, 1, 0.6), 8) }}>15</div>
        <div style={{ position: 'absolute', left: PX(18) + 20, top: PY(4 * Math.log2(18)) - 30, fontSize: 52, fontWeight: 900, color: FOURTH, opacity: ease(f, at(scene, 0, 0.2) + 20, 8) }}>{'n\u2074'}</div>
        <div style={{ position: 'absolute', left: PX(18) + 20, top: PY(18) - 30, fontSize: 52, fontWeight: 900, color: POW, opacity: ease(f, at(scene, 0, 0.35) + 20, 8) }}>{'2\u207F'}</div>
        <div style={{ position: 'absolute', left: PX(18) + 20, top: PY(3 * Math.log2(18)) - 10, fontSize: 52, fontWeight: 900, color: CUBE, opacity: ease(f, at(scene, 0, 0.05) + 20, 8) }}>{'n\u00B3'}</div>
        <div style={{ position: 'absolute', left: 140, top: 190, fontSize: 34, fontWeight: 700, color: C.muted, opacity: ease(f, at(scene, 0, 0.5), 8) }}>squeezed scale, not to size</div>
        <Tag x={1290} y={200} start={at(scene, 0, 0.5)} color={CUBE} size={44}>2ⁿ passes n³ at 10</Tag>
        <Tag x={1290} y={310} start={at(scene, 0, 0.82)} color={C.amber} size={44}>exact tie at 16</Tag>
        <Tag x={1290} y={420} start={at(scene, 1, 0.1)} color={C.primary} size={44}>10 to 15, both ends</Tag>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Keep doubling!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cube': Sol1Cube,
  'sol1-fourth': Sol1Fourth,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three powers stacked, 2ⁿ squeezed in the middle. No values of n, no answer.
export const Thumb: React.FC = () => {
  const bar = (tex: string, color: string, h: number, w: number) => (
    <div style={{ width: w, height: h, borderRadius: 28, background: '#fff', border: `10px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={h * 0.5} color={color} />
    </div>
  );
  const up = <div style={{ fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: 1 }}>▲</div>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Stuck in', 'the', <span style={{ color: C.red }}>middle?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        {bar('n^4', FOURTH, 150, 480)}
        {up}
        {bar('2^n', POW, 120, 360)}
        {up}
        {bar('n^3', CUBE, 150, 480)}
      </div>
    </ThumbFrame>
  );
};
