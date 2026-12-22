import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-three-power-polynomial';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- maths (same numbers as verify.py) ----------
const ROWS = [
  ['1', '3', '9', '27', '81', '243'],
  ['2', '6', '18', '54', '162'],
  ['4', '12', '36', '108'],
  ['8', '24', '72'],
  ['16', '48'],
  ['32'],
];
const EXT = ['665', '422', '260', '152', '80', '32']; // k = 6 column, row 0..5
const VROWS_T = [['1', '4', '16', '64'], ['3', '12', '48'], ['9', '36'], ['27']];
const VEXT = ['175', '111', '63', '27']; // k = 4 column, row 0..3

const pulseAt = (f: number, a: number, dur = 18) => ((f - a) / dur > 0 && (f - a) / dur < 1 ? Math.sin((Math.PI * (f - a)) / dur) : 0);
const fo = (f: number, out?: number) => (out === undefined ? 1 : 1 - ease(f, out, 10));

// ---------- helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 120, size = 56, color = C.ink, out, center = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = p * fo(f, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; border?: string; out?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, border = C.line, out, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start), ...(out !== undefined ? { opacity: ease(f, start, 14) * fo(f, out) } : {}) }}>
      {children}
    </div>
  );
};

const Check: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, Math.round(start))} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- the row of boxes (1 3 9 27 81 243 ?) ----------
const BoxRow: React.FC<{
  y: number; vals: string[]; h?: number; x0?: number; pitch?: number; w?: number; font?: number; q?: boolean;
  pulses?: number[]; ticks?: number[]; labels?: boolean; qPulse?: number; opacity?: number; qOut?: number;
}> = ({ y, vals, h = 130, x0 = 175, pitch = 230, w = 190, font = 64, q = true, pulses, ticks, labels = true, qPulse, opacity = 1, qOut }) => {
  const f = useCurrentFrame();
  const all = q ? [...vals, '?'] : vals;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {all.map((v, i) => {
        const isQ = q && i === vals.length;
        const p = !isQ && pulses ? pulseAt(f, pulses[i], 20) : isQ && qPulse !== undefined ? pulseAt(f, qPulse, 24) : 0;
        const x = x0 + pitch * i;
        return (
          <div key={i}>
            <div style={{
              position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24,
              background: p > 0 ? (isQ ? C.violetSoft : C.primarySoft) : C.card,
              border: isQ ? `6px dashed ${C.violet}` : `5px solid ${p > 0 ? C.primary : C.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: isQ ? font * 1.25 : font, fontWeight: 900, color: isQ ? C.violet : C.ink,
              transform: `scale(${1 + 0.1 * p})`, boxShadow: '0 6px 20px rgba(30,40,80,0.07)',
              opacity: isQ ? fo(f, qOut) : 1,
            }}>{v}</div>
            {labels && (
              <div style={{ position: 'absolute', left: x, top: y + h + 12, width: w, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: isQ ? fo(f, qOut) : 1 }}>{`k = ${i}`}</div>
            )}
            {ticks && !isQ && i < ticks.length && <Check x={x + w / 2} y={y + h + 112} start={ticks[i]} size={64} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the difference table ----------
type TC = { r: number; i: number; v: string; s: number; color?: string; conn?: number; box?: 'dash' | 'green'; out?: number };
type Ring = { r: number; i: number; color: string; start: number; end?: number };
const OX = 230;
const TXp = (r: number, i: number, ox = OX) => ox + 100 * r + 200 * i;
const TYp = (r: number) => 190 + 105 * r;

const Tbl: React.FC<{ cells: TC[]; ox?: number; rings?: Ring[] }> = ({ cells, ox = OX, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {cells.map((c, n) => {
        const o = ease(f, c.s, 12) * fo(f, c.out);
        const oc = ease(f, c.conn ?? c.s, 12) * fo(f, c.out);
        const x = TXp(c.r, c.i, ox), y = TYp(c.r);
        return (
          <g key={n}>
            {c.r > 0 && oc > 0 && (
              <g stroke={C.muted} strokeWidth={3} opacity={0.65 * oc}>
                <line x1={x - 100 + 16} y1={y - 105 + 34} x2={x - 16} y2={y - 38} />
                <line x1={x + 100 - 16} y1={y - 105 + 34} x2={x + 16} y2={y - 38} />
              </g>
            )}
            {o > 0 && c.box && (
              <rect x={x - 78} y={y - 36} width={156} height={72} rx={18} opacity={o}
                fill={c.box === 'dash' ? C.violetSoft : 'rgba(33,196,93,0.12)'}
                stroke={c.box === 'dash' ? C.violet : C.green} strokeWidth={5} strokeDasharray={c.box === 'dash' ? '10 8' : undefined} />
            )}
            {o > 0 && (
              <text x={x} y={y} opacity={o} fill={c.color ?? C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central">{c.v}</text>
            )}
          </g>
        );
      })}
      {rings.map((g, n) => {
        const o = ease(f, g.start, 10) * fo(f, g.end);
        return o > 0 ? <rect key={n} x={TXp(g.r, g.i, ox) - 84} y={TYp(g.r) - 40} width={168} height={80} rx={22} fill="none" stroke={g.color} strokeWidth={7} opacity={o} /> : null;
      })}
    </Stage>
  );
};

const KLabels: React.FC<{ n: number; start?: number[]; ox?: number }> = ({ n, start, ox = OX }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: ox - 190, top: 112, width: 120, textAlign: 'right', lineHeight: 1, fontSize: 40, fontWeight: 800, color: C.muted }}>k</div>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: TXp(0, i, ox) - 50, top: 112, width: 100, textAlign: 'center', lineHeight: 1, fontSize: 40, fontWeight: 800, color: C.muted, opacity: start ? ease(f, start[i], 10) : 1 }}>{i}</div>
      ))}
    </>
  );
};

const RowLabel: React.FC<{ r: number; start: number }> = ({ r, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 50, top: TYp(r) - 26, fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, start, 10) }}>{`row ${r}`}</div>;
};

// full base table cells (already on screen)
const baseCells = (): TC[] => ROWS.flatMap((row, r) => row.map((v, i) => ({ r, i, v, s: -20, color: r === 5 ? C.green : C.ink })));
const extCells = (times: number[], conns: number[], colors?: string[]): TC[] =>
  EXT.map((v, r) => ({ r, i: 6 - r, v, s: times[5 - r], conn: r === 0 ? undefined : conns[5 - r], color: colors ? colors[r] : C.violet, box: 'dash' as const }));

// ---------- question / choices ----------
const CHOICE_V = ['664', '665', '697', '728', '729'];
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; w?: number; h?: number; hl?: number }> = ({ i, x, y, start, w = 330, h = 110, hl }) => {
  const f = useCurrentFrame();
  const g = hl === undefined ? 0 : ease(f, hl, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...fadeUp(f, start, 10), background: g > 0.5 ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${g > 0.5 ? C.green : C.line}`, borderRadius: 18, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * g})` }}>
      <span style={{ color: g > 0.5 ? C.green : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <span style={{ fontSize: 56, fontWeight: 900, color: g > 0.5 ? C.green : C.ink }}>{CHOICE_V[i]}</span>
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; rows: string[]; starts: number[]; size?: number; hls?: [number, number][] }> = ({ x, y, w, rows, starts, size = 56, hls }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', gap: 4 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', minHeight: size * 1.5, display: 'flex', alignItems: 'center', borderRadius: 18, margin: '0 -16px', padding: '0 16px', background: hls && f >= hls[i][0] && f < hls[i][1] ? C.violetSoft : 'transparent', ...fadeUp(f, starts[i]) }}>
          <Tex tex={r} size={size} color={i === rows.length - 1 ? C.violet : C.ink} />
        </div>
      ))}
    </div>
  );
};

const QROWS = ['P(x)\\text{ has degree at most } 5', 'P(k) = 3^k,\\quad k = 0, 1, 2, 3, 4, 5', 'P(6) = \\,?'];
const VROWS = ['Q(x)\\text{ has degree at most } 3', 'Q(k) = 4^k,\\quad k = 0, 1, 2, 3', 'Q(4) = \\,?'];
const K6 = ['1', '3', '9', '27', '81', '243'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = pop(f, at(scene, 0, 0.12));
  const strike = ease(f, at(scene, 0, 0.8), 14);
  return (
    <>
      <BoxRow y={380} vals={K6} h={150} ticks={[0, 1, 2, 3, 4, 5].map((i) => at(scene, 1, 0.3 + i * 0.1))} />
      <div style={{ position: 'absolute', left: 1650 - 230, top: 110, width: 460, textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', transform: `scale(${sp})` }}>729?</div>
      <Stage>
        <line x1={1650 - 220} y1={205} x2={1650 - 220 + 440 * strike} y2={205 - 20 * strike} stroke="#b91c1c" strokeWidth={16} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <BoxRow y={100} h={100} font={52} labels={false} vals={K6} />
    <QCard x={300} y={250} w={1320} rows={QROWS} starts={[0, 0, 0].map(() => at(scene, 0, 0))} hls={[0, 1, 2].map((i) => [at(scene, i, 0), at(scene, i + 1, 0)] as [number, number])} />
    {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={110 + i * 350} y={630} start={at(scene, 0, 0)} />)}
    <Chip x={120} y={765} start={at(scene, 5, 0.1)} color={C.violet} border={C.violet}>Hi, I'm Vantee.</Chip>
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <BoxRow y={150} h={140} vals={K6} pulses={[0, 1, 2, 3, 4, 5].map((i) => at(scene, 0, 0.25 + i * 0.12))} qPulse={at(scene, 1, 0.7)} />
    <Chip x={140} y={470} start={at(scene, 1, 0.15)} color={C.primary} border={C.primary}>
      <Tex tex="P(x)\text{: polynomial, degree} \le 5" size={56} color={C.primary} />
    </Chip>
    <Chip x={140} y={610} start={at(scene, 1, 0.4)} color={C.red} border={C.red}>
      <Tex tex="3^x\text{: not a polynomial}" size={56} color={C.red} />
    </Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={1180} size={56} rows={QROWS} starts={[0, 0, 0]} />
    <BoxRow y={540} h={110} x0={80} pitch={170} w={150} font={48} vals={K6} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---- solution 1 ----
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row0: TC[] = ROWS[0].map((v, i) => ({ r: 0, i, v, s: at(scene, 1, 0.05 + i * 0.07) }));
  const demo: TC = { r: 1, i: 0, v: '2', s: at(scene, 1, 0.72), color: C.green, conn: at(scene, 1, 0.7) };
  const slot = ease(f, at(scene, 3, 0.55), 12);
  return (
    <>
      <Text x={700} y={10} w={700} size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.4))}>Difference table</Text>
      <KLabels n={6} start={ROWS[0].map((_, i) => at(scene, 1, 0.05 + i * 0.07))} />
      <Tbl cells={[...row0, demo]} rings={[{ r: 0, i: 0, color: C.amber, start: at(scene, 1, 0.62), end: at(scene, 2, 0) }, { r: 0, i: 1, color: C.amber, start: at(scene, 1, 0.62), end: at(scene, 2, 0) }]} />
      <Eq x={470} y={270} size={56} color={C.green} start={at(scene, 1, 0.65)} tex="3 - 1 = 2" />
      <Chip x={1000} y={330} start={at(scene, 2, 0.2)} color={C.violet} border={C.violet}>each row: degree {'−'} 1</Chip>
      <Chip x={1000} y={450} start={at(scene, 3, 0.2)} color={C.violet} border={C.violet}>degree {'≤'} 5 {'→'} row 5 constant</Chip>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: slot }}>
        <rect x={730 - 78} y={715 - 40} width={156} height={80} rx={18} fill="none" stroke={C.green} strokeWidth={6} strokeDasharray="12 9" />
      </svg>
      <Text x={730} y={715 - 26} w={156} size={56} weight={900} color={C.green} align="center" style={{ opacity: slot }}>?</Text>
    </>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells: TC[] = [];
  ROWS[0].forEach((v, i) => cells.push({ r: 0, i, v, s: -20 }));
  ROWS[1].forEach((v, i) => cells.push({ r: 1, i, v, s: at(scene, 0, 0.35 + i * 0.13) }));
  ROWS[2].forEach((v, i) => cells.push({ r: 2, i, v, s: at(scene, 1, 0.3 + i * 0.16) }));
  ROWS[3].forEach((v, i) => cells.push({ r: 3, i, v, s: at(scene, 3, 0.15 + i * 0.12) }));
  ROWS[4].forEach((v, i) => cells.push({ r: 4, i, v, s: at(scene, 3, 0.6 + i * 0.15) }));
  const c5 = ease(f, at(scene, 4, 0.3), 10);
  cells.push({ r: 5, i: 0, v: '32', s: at(scene, 4, 0.2), color: c5 > 0.5 ? C.green : C.ink, box: c5 > 0.5 ? 'green' : undefined });
  const arrows = [0, 1, 2, 3].map((i) => ({ i, s: at(scene, 2, 0.2 + i * 0.15) }));
  return (
    <>
      <KLabels n={6} />
      {[1, 2, 3, 4, 5].map((r) => <RowLabel key={r} r={r} start={[0, at(scene, 0, 0.3), at(scene, 1, 0.25), at(scene, 3, 0.1), at(scene, 3, 0.55), at(scene, 4, 0.15)][r]} />)}
      <Tbl cells={cells} />
      <Stage>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.violet} /></marker>
        </defs>
        {arrows.map(({ i, s }) => {
          const x1 = TXp(1, i) + 14, y1 = TYp(1) + 36, x2 = TXp(2, i) - 14, y2 = TYp(2) - 40;
          const p = ease(f, s, 12);
          return p > 0 ? <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.violet} strokeWidth={7} markerEnd="url(#ah)" strokeLinecap="round" /> : null;
        })}
      </Stage>
      {arrows.map(({ i, s }) => (
        <div key={i} style={{ position: 'absolute', left: TXp(1, i) + 70, top: 325, fontSize: 48, fontWeight: 900, color: C.violet, opacity: ease(f, s + 6, 10) }}>{'×'}2</div>
      ))}
      <Chip x={1250} y={330} start={at(scene, 2, 0.45)} color={C.violet} border={C.violet}>row = row above {'×'} 2</Chip>
      <Text x={950} y={690} w={500} size={52} weight={900} color={C.green} style={fadeUp(f, at(scene, 4, 0.55))}>constant</Text>
    </>
  );
};

const STEPS: { line: number; t: number; tex: string }[] = [
  { line: 0, t: 0.6, tex: '' },
  { line: 1, t: 0.3, tex: '48{+}32{=}80' },
  { line: 1, t: 0.75, tex: '72{+}80{=}152' },
  { line: 2, t: 0.3, tex: '108{+}152{=}260' },
  { line: 3, t: 0.3, tex: '162{+}260{=}422' },
  { line: 4, t: 0.3, tex: '243{+}422{=}665' },
];

const Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = STEPS.map((s) => at(scene, s.line, s.t)); // st[0] = 32 (row 5) ... st[5] = 665 (row 0)
  const hlB = at(scene, 5, 0.4);
  const ext = extCells(st, st.slice(1).map((_, n) => st[n + 1]).reverse().slice(0, 0).concat([]), undefined);
  // connectors of ext(r) (r >= 1) appear with ext(r-1)
  const cells: TC[] = [
    ...baseCells(),
    ...EXT.map((v, r) => ({
      r, i: 6 - r, v, s: st[5 - r],
      conn: r === 0 ? undefined : st[5 - r + 1],
      color: r === 0 && f >= hlB ? C.green : C.violet,
      box: (r === 0 && f >= hlB ? 'green' : 'dash') as 'dash' | 'green',
    })),
  ];
  void ext;
  const rings: Ring[] = [];
  for (let k = 1; k <= 5; k++) {
    const r = 5 - k; // row of the new entry
    const end = k < 5 ? st[k + 1] : hlB;
    rings.push({ r, i: 5 - r, color: C.amber, start: st[k], end });
    rings.push({ r: r + 1, i: 6 - (r + 1), color: C.amber, start: st[k], end });
  }
  return (
    <>
      <KLabels n={7} start={[0, 1, 2, 3, 4, 5].map(() => -20).concat([at(scene, 0, 0.5)])} />
      <Tbl cells={cells} rings={rings} />
      {STEPS.slice(1).map((s, n) => (
        <Eq key={n} x={1570} y={190 + 105 * n - 28} size={40} start={at(scene, s.line, s.t)} tex={s.tex} color={n === 4 ? C.violet : C.ink} />
      ))}
      <Text x={1540} y={730} w={360} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 0, 0.6), 12) }}>{''}</Text>
      {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={40 + i * 215} y={778} w={200} h={72} start={-20} hl={i === 1 ? hlB : undefined} />)}
      <Eq x={1200} y={772} size={60} color={C.green} start={hlB} tex="P(6) = 665" />
      <Chime start={at(scene, 5, 0.97)} />
    </>
  );
};

const REAL = ['729', '486', '324', '216', '144', '96']; // real 3^k, k = 6 column, row 0..5
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells: TC[] = [...baseCells(), ...EXT.map((v, r) => ({ r, i: 6 - r, v, s: -20, color: C.violet, box: 'dash' as const, conn: -20 }))];
  const climbT = [0, 1, 2, 3, 4, 5].map((j) => at(scene, 2, 0.08 + j * 0.15));
  const redT = (r: number) => (r === 5 ? at(scene, 1, 0.55) : climbT[5 - r]);
  return (
    <>
      <KLabels n={7} />
      <Tbl cells={cells} />
      <Eq x={1560} y={560} size={48} color={C.red} start={at(scene, 0, 0.4)} tex="\text{real } 3^k" />
      <Eq x={1560} y={640} size={52} color={C.red} start={at(scene, 0, 0.7)} tex="3^6 = 729" />
      {REAL.map((v, r) => {
        const x = TXp(r, 6 - r), y = TYp(r);
        return (
          <div key={r}>
            <Eq x={x + 285} center y={y - 34} size={52} color={C.red} start={redT(r)} tex={v} />
            {f >= redT(r) && (
              <div style={{ position: 'absolute', left: x + 86, top: y - 24, background: C.red, borderRadius: 999, padding: '0 14px', whiteSpace: 'nowrap', opacity: ease(f, redT(r), 10) }}>
                <Tex tex="+64" size={34} color="#fff" />
              </div>
            )}
          </div>
        );
      })}
      <Eq x={120} y={775} size={64} start={at(scene, 3, 0.45)} tex="\textcolor{#ef4343}{729}=\textcolor{#21c45d}{665}+\textcolor{#ef4343}{64}" />
    </>
  );
};

// ---- solution 2 ----
const PICK = [2, 1, 2, 1, 1, 1];
const PASC = ['1', '6', '15', '20', '15', '6', '1'];
const POW = ['1', '2', '4', '8', '16', '32', '64'];
const TERM = ['1', '12', '60', '160', '240', '192', '64'];
const cj = (j: number) => 380 + 200 * j;

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const midOut = at(scene, 4, 0.0);
  const mo = fo(f, midOut);
  const boxed = ease(f, at(scene, 6, 0.55), 12);
  return (
    <>
      <Eq x={960} center y={55} size={72} start={at(scene, 0, 0.45)} tex="3 = 1 + 2" />
      <Eq x={960} center y={150} size={56} start={at(scene, 1, 0.3)} tex="3^k = \underbrace{(1+2)(1+2)\cdots(1+2)}_{k\text{ times}}" />
      {/* example picks for k = 6 */}
      <div style={{ opacity: fo(f, at(scene, 3, 0.0)) }}>
        {PICK.map((p, i) => {
          const s = at(scene, 2, 0.1 + i * 0.07);
          const pick = ease(f, at(scene, 2, 0.45 + i * 0.09), 10);
          const a = p === 1 ? (pick > 0.5 ? '#21c45d' : '#333333') : '#c4c9d6';
          const b = p === 2 ? (pick > 0.5 ? '#7b61ff' : '#333333') : '#c4c9d6';
          return (
            <div key={i} style={{ position: 'absolute', left: 150 + i * 280, top: 370, width: 250, height: 92, boxSizing: 'border-box', background: C.card, borderRadius: 20, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, s, 10) }}>
              <Tex tex={`(\\textcolor{${a}}{1}+\\textcolor{${b}}{2})`} size={56} />
            </div>
          );
        })}
        <Eq x={150} y={485} size={52} color={C.violet} start={at(scene, 2, 0.85)} tex="\text{one pick: } 2\cdot 1\cdot 2\cdot 1\cdot 1\cdot 1 = 2^2" />
      </div>
      <div style={{ opacity: mo }}>
        <Eq x={960} center y={400} size={80} start={at(scene, 3, 0.2)} tex="\binom{k}{j}\cdot 2^j" />
        <Eq x={200} y={540} size={52} color={C.violet} start={at(scene, 3, 0.45)} tex="\binom{k}{j}\text{ ways to pick } j \text{ twos}" />
        <Eq x={200} y={620} size={52} color={C.green} start={at(scene, 3, 0.7)} tex="\text{each pick is worth } 2^j" />
      </div>
      {/* the k = 6 table */}
      <Eq x={50} y={375} size={48} color={C.muted} start={at(scene, 4, 0.05)} tex="\binom{6}{j}" />
      <Eq x={50} y={475} size={48} color={C.muted} start={at(scene, 5, 0.05)} tex="2^j" />
      <Eq x={50} y={575} size={48} color={C.muted} start={at(scene, 5, 0.3)} tex="\text{term}" />
      {PASC.map((v, j) => (
        <div key={j}>
          <div style={{ position: 'absolute', left: cj(j) - 60, top: 335, width: 120, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 4, 0.05 + j * 0.1), 10) }}>{`j = ${j}`}</div>
          <Eq x={cj(j)} center y={375} size={56} start={at(scene, 4, 0.1 + j * 0.1)} tex={v} />
          <Eq x={cj(j)} center y={475} size={52} color={C.muted} start={at(scene, 5, 0.05 + j * 0.04)} tex={POW[j]} />
          <Eq x={cj(j)} center y={575} size={60} color={j === 6 ? C.violet : C.ink} start={at(scene, 5, 0.3 + j * 0.09)} tex={TERM[j]} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: cj(6) - 80, top: 565, width: 160, height: 90, boxSizing: 'border-box', border: `6px solid ${C.violet}`, borderRadius: 20, opacity: boxed }} />
      <Eq x={cj(6) - 60} center y={680} size={48} color={C.violet} start={at(scene, 6, 0.6)} tex="1\cdot 2^6 = 64" />
      <Eq x={120} y={745} size={56} start={at(scene, 6, 0.2)} tex="1+12+60+160+240+192+64 = \textcolor{#7b61ff}{729}" />
    </>
  );
};

const Poly: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aOut = at(scene, 6, 0.0);
  const ao = fo(f, aOut);
  return (
    <>
      <div style={{ opacity: ao }}>
        <Eq y={125} size={56} start={at(scene, 0, 0.3)} tex="\binom{k}{j}\text{ is a polynomial in } k\text{ of degree } j" />
        <Eq y={215} size={64} start={at(scene, 1, 0.3)} tex="\binom{k}{2} = \dfrac{k(k-1)}{2}" />
        <Chip x={900} y={250} start={at(scene, 1, 0.7)} color={C.violet} border={C.violet}>degree 2</Chip>
        <Eq y={395} size={52} start={at(scene, 2, 0.3)} tex="P(x) = 1 + 2\binom{x}{1} + 4\binom{x}{2} + 8\binom{x}{3}" />
        <Eq y={480} x={300} size={52} start={at(scene, 2, 0.55)} tex="{}+ 16\binom{x}{4} + 32\binom{x}{5}" />
        <Chip x={1050} y={470} start={at(scene, 2, 0.8)} color={C.violet} border={C.violet}>degree 5</Chip>
        <Eq y={575} size={52} color={C.muted} start={at(scene, 3, 0.2)} tex="64\binom{k}{6} = 0 \text{ for } k = 0, 1, \dots, 5" />
        <Eq y={655} size={56} start={at(scene, 4, 0.1)} tex="P(k) = 3^k" />
        {[0, 1, 2, 3, 4, 5].map((i) => <Check key={i} x={560 + i * 95} y={685} start={at(scene, 4, 0.3 + i * 0.08)} size={64} />)}
        <Chip x={120} y={735} start={at(scene, 5, 0.2)} color={C.violet} border={C.violet}>6 points, one polynomial of degree {'≤'} 5</Chip>
      </div>
      <Eq x={960} center y={250} size={64} start={at(scene, 6, 0.2)} tex="P(6) = 729 - 64\binom{6}{6} = 729 - 64 = \textcolor{#21c45d}{665}" />
      <Eq x={960} center y={420} size={72} color={C.green} start={at(scene, 7, 0.15)} tex="\text{Same answer!}" />
      <Check x={1500} y={455} start={at(scene, 7, 0.3)} size={80} />
      <ChoiceChip i={1} x={1580} y={415} w={300} h={110} start={at(scene, 7, 0.3)} hl={at(scene, 7, 0.35)} />
      <Chip x={380} y={600} start={at(scene, 7, 0.55)} color={C.violet} border={C.violet}>
        <Tex tex="\text{base} = 1 + \text{something}" size={56} color={C.violet} />
      </Chip>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; start: number; tag: string; note: string; tex: string }> = ({ x, y, start, tag, note, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 270, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 28, top: 22, width: 84, height: 84, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{tag}</div>
      <div style={{ position: 'absolute', left: 135, top: 30, whiteSpace: 'nowrap' }}><Tex tex={note} size={48} color={C.red} /></div>
      <div style={{ position: 'absolute', left: 40, top: 135, whiteSpace: 'nowrap' }}><Tex tex={tex} size={72} /></div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={80} y={130} start={at(scene, 0, 0.3)} tag="E" note="\text{trusting the pattern}" tex="729 = 3^6" />
    <TrapCard x={980} y={130} start={at(scene, 1, 0.3)} tag="D" note="\text{missing term } 1\text{, not } 64" tex="729 - 1 = 728" />
    <TrapCard x={80} y={420} start={at(scene, 2, 0.3)} tag="C" note="\text{subtracted } 2^5\text{, not } 2^6" tex="729 - 32 = 697" />
    <TrapCard x={980} y={420} start={at(scene, 3, 0.3)} tag="A" note="\text{dropped the } 1 \text{ term too}" tex="729 - 64 - 1 = 664" />
    <Chip x={520} y={735} start={at(scene, 3, 0.75)} color={C.green} border={C.green}>
      <Tex tex="\text{correct: } 729 - 64 = 665" size={52} color={C.green} />
    </Chip>
  </>
);

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={1100} size={60} rows={VROWS} starts={[at(scene, 0, 0.3), at(scene, 1, 0.2), at(scene, 1, 0.65)]} />
    <BoxRow y={500} h={130} x0={80} pitch={230} w={190} vals={['1', '4', '16', '64']} />
  </>
);

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={80} y={150} w={1100} size={60} rows={VROWS} starts={[0, 0, 0]} />
      <BoxRow y={500} h={130} x0={80} pitch={230} w={190} vals={['1', '4', '16', '64']} />
      <div style={{ position: 'absolute', left: 80, top: 730, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '8px 36px', fontSize: 56, fontWeight: 900, color: C.violet, ...fadeUp(f, 20) }}>
        <Tex tex="4 = \,?\, + \,?" size={56} color={C.violet} />
      </div>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eqOut = at(scene, 2, 0.0);
  const VOX = 330;
  const cells: TC[] = [];
  VROWS_T.forEach((row, r) => row.forEach((v, i) => cells.push({ r, i, v, s: at(scene, 2, 0.02 + r * 0.22 + i * 0.05) })));
  const vt = [0, 1, 2, 3].map((n) => at(scene, 3, 0.02 + n * 0.22)); // 27, 63, 111, 175
  VEXT.forEach((v, r) => cells.push({ r, i: 4 - r, v, s: vt[3 - r], conn: r === 0 ? undefined : vt[3 - r + 1], color: r === 0 && f >= at(scene, 3, 0.88) ? C.green : C.violet, box: 'dash' }));
  const tags = ['36+27=63', '48+63=111', '64+111=175'];
  const rings: Ring[] = [
    { r: 2, i: 1, color: C.amber, start: vt[1], end: vt[2] }, { r: 3, i: 0, color: C.amber, start: vt[1], end: vt[2] },
    { r: 1, i: 2, color: C.amber, start: vt[2], end: vt[3] }, { r: 2, i: 1, color: C.amber, start: vt[2], end: vt[3] },
    { r: 0, i: 3, color: C.amber, start: vt[3], end: at(scene, 3, 0.88) }, { r: 1, i: 2, color: C.amber, start: vt[3], end: at(scene, 3, 0.88) },
  ];
  return (
    <>
      <Eq x={960} center y={110} size={72} out={eqOut} start={at(scene, 0, 0.15)} tex="4 = 1 + 3" />
      <Eq x={960} center y={230} size={64} out={eqOut} color={C.violet} start={at(scene, 0, 0.6)} tex="\text{missing term: } 3^4 = 81" />
      <Eq x={960} center y={360} size={64} out={eqOut} start={at(scene, 1, 0.15)} tex="4^4 = 256" />
      <Eq x={960} center y={480} size={72} out={eqOut} color={C.green} start={at(scene, 1, 0.6)} tex="Q(4) = 256 - 81 = 175" />
      <div style={{ opacity: ease(f, eqOut, 10) }}>
        <KLabels n={5} ox={VOX} />
        <Tbl cells={cells} ox={VOX} rings={rings} />
        {tags.map((t, n) => <Eq key={n} x={1450} y={190 + 105 * n - 28} size={48} start={vt[n + 1]} tex={t} />)}
        <Chip x={1330} y={560} start={at(scene, 3, 0.88)} color={C.green} border={C.green}>it matches {'✓'}</Chip>
      </div>
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={110} w={1700} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.1))}>Copying a power? Split the base.</Text>
      <Eq x={960} center y={240} size={96} tex="3 = 1 + 2" start={at(scene, 0, 0.45)} />
      <div style={{ position: 'absolute', left: 330, top: 215, width: 1260, height: 170, border: `6px solid ${C.violet}`, borderRadius: 28, opacity: ease(f, at(scene, 0, 0.75), 12) }} />
      <Eq x={960} center y={470} size={84} color={C.green} start={at(scene, 1, 0.2)} tex="P(6) = 3^6 - 2^6" />
      <Chip x={620} y={640} start={at(scene, 1, 0.6)} color={C.violet} border={C.violet}>drop only the top term</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You've got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': Idea,
  'sol1-table': SolTable,
  'sol1-extend': Extend,
  'sol1-why': Why,
  'sol2-split': Split,
  'sol2-poly': Poly,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the boxes 1 3 9 27 81 243 and a dashed "?" with k labels and "P(6) = ?". No answer.
const TB: React.FC<{ x: number; y: number; v: string; k: number; q?: boolean }> = ({ x, y, v, k, q }) => (
  <g>
    <rect x={x} y={y} width={150} height={130} rx={24} fill={q ? 'rgba(123,97,255,0.12)' : '#fff'} stroke={q ? C.violet : C.line} strokeWidth={q ? 8 : 6} strokeDasharray={q ? '16 11' : undefined} />
    <text x={x + 75} y={y + 68} fill={q ? C.violet : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={v.length > 2 ? 62 : 74} textAnchor="middle" dominantBaseline="central">{v}</text>
    <text x={x + 75} y={y + 172} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle">{`k = ${k}`}</text>
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think it\'s', <span style={{ color: C.red }}>729?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {['1', '3', '9', '27'].map((v, i) => <TB key={i} x={10 + i * 165} y={40} v={v} k={i} />)}
      {['81', '243'].map((v, i) => <TB key={i} x={10 + i * 165} y={290} v={v} k={4 + i} />)}
      <TB x={340} y={290} v="?" k={6} q />
      <text x={340} y={560} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={76}>P(6) = ?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
