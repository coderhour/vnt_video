import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { Chs } from './choices';
import { CheckRow, Laps, layout, Marker, markerPos, Parts, Place, Reason, Tex, Tile, Wheel, spotAt, divParts, type Spot } from './kit';
import { AMB, BLU, Chime, GRN, RED, Say, TICK, Tag, VIO, F, sq, wf } from './parts';

const Tick: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={0.35} />
  </Sequence>
);
const YEL = '#fbbf24';
const OFF = '#d9dce4';

// ================================================================= EXAMPLE 1
const BLOCK = [1, 1, 0, 1, 0, 0];
const Bulb: React.FC<{ x: number; y: number; r: number; on: boolean; o?: number; ring?: string }> = ({ x, y, r, on, o = 1, ring }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {on && <circle cx={x} cy={y} r={r * 1.3} fill={YEL} opacity={0.3} />}
      <circle cx={x} cy={y} r={r} fill={on ? YEL : OFF} stroke={ring ?? (on ? '#d99a06' : '#b4b9c6')} strokeWidth={ring ? 8 : 4} />
    </g>
  );

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const bt = sq(S, 0, 'on on off on off off', 'goes');
  const BX = (k: number) => 190 + k * 150;
  const BY = 392;
  const tSix = wf(S, 3, 'six');
  const [tDiv, tSx, tRem] = [wf(S, 4, 'divided'), wf(S, 4, 'sixteen'), wf(S, 4, 'remainder')];
  const t5 = wf(S, 5, 'sixteen', 0);
  const t5b = wf(S, 5, 'times');
  const stamps = Array.from({ length: 16 }, (_, i) => t5 + 4 + (i * (t5b - t5 - 6)) / 16);
  const lt = sq(S, 6, 'on on off on', 'go');
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <span style={{ opacity: ease(f, 0, 12) }}>A sign light goes on, on, off, on, off, off, <Mark on={wf(S, 2, 'pattern')}>then repeats</Mark>. </span>
        <span style={{ opacity: ease(f, wf(S, 1, 'in the'), 12) }}>In the <Mark on={wf(S, 2, 'big')}>first 100 seconds</Mark>, how many seconds is it on?</span>
      </div>
      <Stage>
        {BLOCK.map((b, k) => (
          <Bulb key={k} x={BX(k)} y={BY} r={52} on={!!b} o={ease(f, bt[k], 8)} />
        ))}
        {/* bracket: one block */}
        <g opacity={ease(f, tSix, 10)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round">
          <path d={`M ${BX(0) - 60} 528 V 547 H ${BX(5) + 60} V 528`} />
        </g>
        {/* 17th block's first four, amber outlines */}
        {BLOCK.slice(0, 4).map((b, k) => (
          <Bulb key={k} x={BX(k)} y={776} r={38} on={!!b} ring={AMB} o={ease(f, lt[k], 8)} />
        ))}
        {/* the 16 stamped blocks */}
        {stamps.map((t, i) => {
          const o = ease(f, t, 6);
          const cx = 1130 + (i % 4) * 140;
          const cy = 385 + Math.floor(i / 4) * 52;
          return o <= 0 ? null : (
            <g key={i} opacity={o} transform={`translate(${cx} ${cy}) scale(${0.7 + 0.3 * Math.min(1, pop(f, t))}) translate(${-cx} ${-cy})`}>
              <rect x={cx - 4} y={cy - 20} width={134} height={40} rx={12} fill="#fff" stroke={C.line} strokeWidth={3} />
              {BLOCK.map((b, k) => <circle key={k} cx={cx + 16 + k * 20} cy={cy} r={8} fill={b ? YEL : OFF} />)}
            </g>
          );
        })}
      </Stage>
      {BLOCK.map((_, k) => <Place key={k} cx={BX(k)} y={454} t={String(k + 1)} o={ease(f, bt[k], 8)} />)}
      <div style={{ position: 'absolute', left: BX(0) - 60, width: 5 * 150 + 120, top: 552, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, tSix, 10) }}>one block: 6 seconds, 3 on</div>
      <Parts x={90} y={612} size={80} parts={divParts(100, 6, 16, 4, { say: tDiv, q: tSx, r: tRem })} />
      <Parts x={1100} y={600} size={80} parts={[['{\\color{#3b82f6}16}\\times{}', t5b], ['3', wf(S, 5, 'three')], ['=48', wf(S, 5, 'forty eight')]]} />
      <div style={{ position: 'absolute', left: BX(4) - 40, top: 727, opacity: ease(f, wf(S, 6, 'three'), 8), fontSize: 72, fontWeight: 900, color: AMB, transform: `scale(${Math.min(1, pop(f, wf(S, 6, 'three')))})`, transformOrigin: '0 50%' }}>+3</div>
      <Parts x={1100} y={730} size={80} parts={[['48+3', wf(S, 7, 'forty eight')], ['={\\color{#21c45d}51}', wf(S, 7, 'fifty one')]]} />
      <Chime at={wf(S, 7, 'fifty one')} />
    </>
  );
};

// ================================================================= EXAMPLE 2
export const LOOP = ['37', '58', '89', '145', '42', '20', '4', '16'];
const CH2 = ['4', '16', '20', '37', '42'];
const Q2 = 'Start with 2025. Each new number is the sum of the squares of the digits of the number before. What is the 100th number?';

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const e = [wf(S, 2, 'second number'), wf(S, 2, 'four plus zero'), wf(S, 2, 'thirty three')];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '18px 40px', fontSize: 52, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <span style={{ opacity: ease(f, 0, 12) }}>Start with 2025. </span>
        <span style={{ opacity: ease(f, wf(S, 1, 'each'), 12) }}>Each new number is the sum of the squares of the digits of the number before. </span>
        <span style={{ opacity: ease(f, wf(S, 2, 'what'), 12) }}>What is the 100th number?</span>
      </div>
      <Chs x={100} y={450} size={64} gap={20} items={CH2.map((c, i) => ({ label: c, start: wf(S, 1, 'each') + 6 * i }))} />
      <Parts x={100} y={600} size={76} parts={[['2^2+0^2+2^2+5^2', e[0]], ['=4+0+4+25', e[1]], ['=33', e[2]]]} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '18px 40px', fontSize: 52, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{Q2}</div>
    <Chs x={100} y={450} size={64} gap={20} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <Tile cx={230} cy={680} w={170} t="2025" fs={58} />
    <Tile cx={420} cy={680} w={110} t="33" fs={58} />
    <Tile cx={560} cy={680} w={110} t="?" fs={58} ring={VIO} />
    <Tile cx={700} cy={680} w={110} t="?" fs={58} ring={VIO} />
    <Countdown scene={scene} seconds={5} x={1560} y={650} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- ex2-solve
const SEQ = ['2025', '33', '18', '65', '61', '37', '58', '89', '145', '42', '20', '4', '16', '37'];
export const WH2 = { cx: 1290, cy: 538, R: 165, sr: 50 };

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const lay = layout(SEQ, 110, 12, 54);
  const SY = 305; // strip and wheel stay above y = 765: line 4 has a 3-line caption
  const t: number[] = [0, 0, wf(S, 1, 'eighteen'), wf(S, 1, 'sixty five'), wf(S, 1, 'sixty one'), wf(S, 2, 'thirty seven'), wf(S, 2, 'fifty eight'), wf(S, 2, 'eighty nine'), wf(S, 2, 'forty five'), wf(S, 2, 'forty two'), wf(S, 2, 'twenty'), wf(S, 2, 'four'), wf(S, 2, 'sixteen'), wf(S, 3, 'thirty seven')];
  const again = wf(S, 3, 'again');
  const flash = ease(f, again, 8);
  const tFold = wf(S, 4, 'so');
  const p = ease(f, tFold, 30);
  const tNote = wf(S, 5, 'notice');
  const tSix = wf(S, 7, 'six');
  const tFour = wf(S, 7, 'four');
  const hopA = tSix + 8;
  const hopB = tFour - 6;
  const hops = Array.from({ length: 6 }, (_, k) => hopA + (k * (hopB - hopA)) / 5);
  const sp: [number, number, number] = [wf(S, 7, 'eleven'), wf(S, 7, 'thirty seven'), 11];
  const pos = markerPos(f, 8, 0, sp, hops);
  const tAns = wf(S, 8, 'four');
  const tA = wf(S, 8, 'answer');
  const visited = (k: number) => k >= 1 && k <= 6 && f >= hops[k - 1];
  const spots: Spot[] = LOOP.map((s, k) => ({
    t: s,
    fill: k === 6 && f >= tAns ? C.green : visited(k) ? AMB : k === 0 && flash > 0.5 ? GRN : undefined,
    ink: (k === 6 && f >= tAns) || visited(k) || (k === 0 && flash > 0.5) ? '#fff' : undefined,
  }));
  const s0 = spotAt(WH2.cx, WH2.cy, WH2.R, 8, 0);
  const tailEnd: Pt = [lay[4].cx + lay[4].w / 2 + 14, SY];
  const arrO = ease(f, tFold + 32, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '10px 36px', fontSize: 50, fontWeight: 700, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 10) }}>
        2025, then each new number = the sum of the squares of its digits
      </div>
      <Tag x={110} y={450} start={wf(S, 0, 'signal')} out={scene.lines[1].from} color={VIO} outline size={50}>signal: from the one before + a huge position</Tag>
      <Reason x={110} y={455} start={wf(S, 4, 'each number')} end={tNote - 6}>built from the one before</Reason>
      {SEQ.map((s, k) => {
        const loopK = k - 5; // 0..7 = ring spot, 8 = the second 37
        const to = k >= 5 ? spotAt(WH2.cx, WH2.cy, WH2.R, 8, k === 13 ? 0 : loopK) : null;
        const x = to ? lay[k].cx + (to[0] - lay[k].cx) * p : lay[k].cx;
        const y = to ? SY + (to[1] - SY) * p : SY;
        const green = (k === 5 || k === 13) && flash > 0.5;
        const o = ease(f, t[k], 10) * (k >= 5 ? 1 - ease(f, tFold + 24, 10) : 1);
        return (
          <div key={k}>
            <Tile cx={x} cy={y} w={lay[k].w - (to ? (lay[k].w - 116) * p : 0)} t={s} fs={54} fill={green ? GRN : '#fff'} ink={green ? '#fff' : C.ink} ring={green ? '#089a66' : C.line} o={o} scale={0.8 + 0.2 * Math.min(1, pop(f, Math.max(t[k], 1)))} />
            <Place cx={lay[k].cx} y={SY + 58} t={String(k + 1)} o={o * (k >= 5 ? 1 - p : 1)} />
          </div>
        );
      })}
      <Parts x={110} y={445} size={64} end={scene.lines[3].from} parts={[['3^2+3^2', wf(S, 1, 'thirty three')], ['=9+9', wf(S, 1, 'nine')], ['=18', wf(S, 1, 'eighteen')]]} />
      <Parts x={110} y={445} size={64} end={wf(S, 4, 'each number') - 6} parts={[['1^2+6^2', wf(S, 3, 'sixteen')], ['=1+36', wf(S, 3, 'one')], ['=37', wf(S, 3, 'thirty seven')]]} />
      {/* tail + loop */}
      <Stage>
        <Wheel {...WH2} spots={spots} fs={48} o={ease(f, tFold + 10, 20)} />
        <g opacity={arrO} stroke={GRN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M ${tailEnd[0]} ${tailEnd[1] + 4} Q ${tailEnd[0] + 200} ${tailEnd[1] + 8} ${s0[0] - 82} ${s0[1] - 32}`} />
          <path d={`M ${s0[0] - 106} ${s0[1] - 52} L ${s0[0] - 80} ${s0[1] - 32} L ${s0[0] - 110} ${s0[1] - 18}`} />
        </g>
        <Marker {...WH2} n={8} pos={pos} o={ease(f, tFold + 34, 8)} />
      </Stage>
      <Say x={110} y={428} w={640} start={tNote} size={52} color={AMB} weight={900}>not in the loop</Say>
      <Place cx={s0[0]} y={s0[1] - 128} t="place 6" o={ease(f, wf(S, 5, 'sixth'), 8)} />
      <Parts x={110} y={492} size={56} parts={[['100-6', wf(S, 6, 'hundredth')], ['=94', wf(S, 6, 'ninety four')]]} />
      <Parts x={110} y={556} size={72} parts={divParts(94, 8, 11, 6, { say: wf(S, 6, 'divided'), q: wf(S, 6, 'eleven'), r: wf(S, 6, 'remainder') })} />
      <Laps x={1570} y={WH2.cy - 45} n={Math.floor(11 * ease(f, sp[0], sp[1] - sp[0]) + 1e-6)} start={sp[0]} />
      {hops.map((h, i) => <Tick key={i} at={h} />)}
      <Chs x={100} y={668} size={56} gap={18} items={CH2.map((c, i) => ({ label: c, start: 0, right: i === 0 ? tA : undefined }))} />
      <Chime at={tA} />
      {f >= tA && <Confetti x={310} y={766} start={tA} seed={3} />}
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const S = scene;
  const W = { cx: 500, cy: 530, R: 215, sr: 56 };
  const tb = wf(S, 0, 'choice b');
  const tc = wf(S, 0, 'choice c');
  const td = wf(S, 1, 'choice d');
  const te = wf(S, 2, 'choice e');
  const f = useCurrentFrame();
  const ring = (t: number) => (f >= t ? RED : undefined);
  const spots: Spot[] = LOOP.map((s, k) => ({
    t: s,
    fill: k === 6 ? C.green : undefined,
    ink: k === 6 ? '#fff' : undefined,
    ring: k === 7 ? ring(tb) : k === 5 ? ring(tc) : k === 0 ? ring(td) : k === 4 ? ring(te) : undefined,
  }));
  return (
    <>
      <Stage>
        <Wheel {...W} spots={spots} fs={50} />
        <Marker {...W} n={8} pos={6} />
      </Stage>
      <CheckRow x={900} y={160} w={960} letter="B" v="16" why="one step too far" start={tb} />
      <CheckRow x={900} y={300} w={960} letter="C" v="20" why="one step short" start={tc} />
      <CheckRow x={900} y={440} w={960} letter="D" v="37" why="where the loop starts" start={td} />
      <CheckRow x={900} y={580} w={960} letter="E" v="42" why="forgot the late start" start={te} sub={<Tex tex="\textcolor{#ef4343}{\cancel{100=8\times12+4}}" size={58} />} />
    </>
  );
};

void [BLU, Tick, Say, F];
