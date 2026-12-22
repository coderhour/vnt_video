import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import type { Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Text, Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-unmix-two-sequences';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- maths (same numbers as verify.py) ----------
const CV = ['1', '4', '15', '50'];
const R1 = ['3', '11', '35'];
const R2 = ['8', '24'];
const B = ['2', '6', '18', '54'];
const A = ['−1', '−2', '−3', '−4'];
const VC = ['5', '9', '16', '29'];
const VR1 = ['4', '7', '13'];
const VR2 = ['3', '6'];
const VB = ['3', '6', '12', '24', '48'];
const VA = ['2', '3', '4', '5', '6'];
const VS = ['5', '9', '16', '29', '54'];

const pulseAt = (f: number, a: number, dur = 18) => ((f - a) / dur > 0 && (f - a) / dur < 1 ? Math.sin((Math.PI * (f - a)) / dur) : 0);
const fo = (f: number, out?: number) => (out === undefined ? 1 : 1 - ease(f, out, 10));

// ---------- helpers ----------
type Kind = 'n' | 'a' | 'b' | 'q' | 'ok' | 'ghost' | 'red';
const KIND: Record<Kind, { bg: string; bd: string; col: string; dash?: boolean }> = {
  n: { bg: C.card, bd: C.line, col: C.ink },
  a: { bg: 'rgba(12,194,129,0.12)', bd: C.primary, col: C.primary },
  b: { bg: C.violetSoft, bd: C.violet, col: C.violet },
  q: { bg: C.violetSoft, bd: C.violet, col: C.violet, dash: true },
  ok: { bg: 'rgba(33,196,93,0.14)', bd: C.green, col: C.green },
  ghost: { bg: 'transparent', bd: C.line, col: C.muted, dash: true },
  red: { bg: 'rgba(239,67,67,0.10)', bd: C.red, col: C.red },
};

const Tile: React.FC<{ cx: number; cy: number; v: string; s: number; kind?: Kind; w?: number; h?: number; font?: number; out?: number; dy?: number; pulse?: number; op?: number }> = ({
  cx, cy, v, s, kind = 'n', w = 190, h = 110, font = 64, out, dy = 0, pulse, op = 1,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * fo(f, out) * op;
  if (o <= 0) return null;
  const k = KIND[kind];
  const p = pulse === undefined ? 0 : pulseAt(f, pulse, 20);
  return (
    <div style={{
      position: 'absolute', left: cx - w / 2, top: cy - h / 2 + dy, width: w, height: h, boxSizing: 'border-box', borderRadius: 24,
      background: k.bg, border: `${k.dash ? 6 : 5}px ${k.dash ? 'dashed' : 'solid'} ${p > 0 && kind === 'n' ? C.violet : k.bd}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: k.col, whiteSpace: 'nowrap',
      opacity: o, transform: `scale(${(0.9 + 0.1 * o) * (1 + 0.1 * p)})`, boxShadow: kind === 'ghost' ? undefined : '0 6px 20px rgba(30,40,80,0.07)',
    }}>{v}</div>
  );
};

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

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; border?: string; out?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, border = C.line, out, center, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start), ...(center ? { transform: `translateX(-50%) translateY(${(1 - ease(f, start, 14)) * 24}px)` } : {}), ...(out !== undefined ? { opacity: ease(f, start, 14) * fo(f, out) } : {}) }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 56 }) => {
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

// ---------- the c row: 1 4 15 50 ? ----------
const TX5 = (i: number) => 360 + 240 * i;
const CRow: React.FC<{ cy: number; vals?: string[]; x0?: number; pitch?: number; w?: number; h?: number; font?: number; labels?: boolean; pulses?: number[]; qPulse?: number; s?: number; dy?: number }> = ({
  cy, vals = CV, x0 = 360, pitch = 240, w = 190, h = 130, font = 72, labels = true, pulses, qPulse, s = -20, dy = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...vals, '?'].map((v, i) => {
        const x = x0 + pitch * i;
        const isQ = i === vals.length;
        return (
          <div key={i}>
            <Tile cx={x} cy={cy} v={v} s={s} kind={isQ ? 'q' : 'n'} w={w} h={h} font={isQ ? font * 1.15 : font} dy={dy} pulse={isQ ? qPulse : pulses?.[i]} />
            {labels && (
              <div style={{ position: 'absolute', left: x - 60, top: cy - h / 2 - 56 + dy, width: 120, textAlign: 'center', opacity: ease(f, s, 12) }}>
                <Tex tex={`c_{${i + 1}}`} size={44} color={C.muted} />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- the difference table ----------
const TXp = (r: number, i: number) => 360 + 120 * r + 240 * i;
const TYp = (r: number) => 240 + 170 * r;
type Cell = { r: number; i: number; v: string; s: number; kind?: Kind; out?: number; dy?: number; pulse?: number; noconn?: boolean };

const DT: React.FC<{ cells: Cell[]; op?: number }> = ({ cells, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {cells.map((c, n) => {
          if (c.r === 0 || c.noconn || c.kind === 'ghost') return null;
          const o = ease(f, c.s, 12) * fo(f, c.out) * op;
          if (o <= 0) return null;
          const x = TXp(c.r, c.i), y = TYp(c.r), px1 = TXp(c.r - 1, c.i), px2 = TXp(c.r - 1, c.i + 1), py = TYp(c.r - 1);
          return (
            <g key={n} stroke={C.muted} strokeWidth={3} opacity={0.6 * o} strokeLinecap="round">
              <line x1={px1 + 28} y1={py + 58} x2={x - 22} y2={y - 58} />
              <line x1={px2 - 28} y1={py + 58} x2={x + 22} y2={y - 58} />
            </g>
          );
        })}
      </Stage>
      {cells.map((c, n) => (
        <Tile key={n} cx={TXp(c.r, c.i)} cy={TYp(c.r)} v={c.v} s={c.s} kind={c.kind ?? (c.r === 0 && c.v === '?' ? 'q' : 'n')} out={c.out} dy={c.dy} pulse={c.pulse} op={op} font={c.v === '?' ? 74 : 64} />
      ))}
    </>
  );
};

const ColLabels: React.FC<{ s?: number; op?: number }> = ({ s = -20, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: TXp(0, i) - 60, top: 120, width: 120, textAlign: 'center', opacity: ease(f, s, 12) * op }}>
          <Tex tex={`c_{${i + 1}}`} size={44} color={C.muted} />
        </div>
      ))}
    </>
  );
};

const baseRow0 = (s = -20, dy = 0): Cell[] => [...CV.map((v, i) => ({ r: 0, i, v, s, dy })), { r: 0, i: 4, v: '?', s, dy }];

// ---------- question card ----------
const CHOICE_V = ['131', '150', '155', '157', '162'];
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; w?: number; h?: number; hl?: number }> = ({ i, x, y, start, w = 330, h = 100, hl }) => {
  const f = useCurrentFrame();
  const g = hl === undefined ? 0 : ease(f, hl, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...fadeUp(f, start, 10), background: g > 0.5 ? C.violetSoft : C.card, border: `5px solid ${g > 0.5 ? C.violet : C.line}`, borderRadius: 18, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * g})` }}>
      <span style={{ color: g > 0.5 ? C.violet : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <span style={{ fontSize: 56, fontWeight: 900, color: g > 0.5 ? C.violet : C.ink }}>{CHOICE_V[i]}</span>
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; rows: string[]; starts: number[]; size?: number; hls?: [number, number][] }> = ({ x, y, w, rows, starts, size = 52, hls }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', gap: 4 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', minHeight: size * 1.5, display: 'flex', alignItems: 'center', borderRadius: 18, margin: '0 -16px', padding: '0 16px', background: hls && hls[i] && f >= hls[i][0] && f < hls[i][1] ? C.violetSoft : 'transparent', ...fadeUp(f, starts[i]) }}>
          <Tex tex={r} size={size} color={C.ink} />
        </div>
      ))}
    </div>
  );
};

const QROWS = [
  'c_n = a_n + b_n',
  'a_n\\text{ is arithmetic, }b_n\\text{ is geometric (ratio }\\ne 1\\text{)}',
  'c_1 = 1,\\ c_2 = 4,\\ c_3 = 15,\\ c_4 = 50.\\quad c_5 = \\,?',
];

// ---------- scenes ----------
const ChipHalf: React.FC<{ x: number; y: number; w: number; h: number; side: 'l' | 'r' | 'all'; strike: number; dx: number; rot: number }> = ({ x, y, w, h, side, strike, dx, rot }) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h, transform: `translateX(${dx}px) rotate(${rot}deg)`, transformOrigin: side === 'l' ? '100% 100%' : '0% 100%',
    clipPath: side === 'l' ? 'inset(-20px 50% -20px -20px)' : side === 'r' ? 'inset(-20px -20px -20px 50%)' : undefined,
  }}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: 'rgba(239,67,67,0.12)', border: `7px solid ${C.red}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: C.red }}>162?</div>
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={w * 0.12} y1={h * 0.1} x2={w * (0.12 + 0.76 * strike)} y2={h * (0.1 + 0.8 * strike)} stroke="#b91c1c" strokeWidth={14} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
      <line x1={w * 0.88} y1={h * 0.1} x2={w * (0.88 - 0.76 * strike)} y2={h * (0.1 + 0.8 * strike)} stroke="#b91c1c" strokeWidth={14} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
    </svg>
  </div>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = pop(f, at(scene, 0, 0.12));
  const strike = ease(f, at(scene, 0, 0.55), 14);
  const tear = ease(f, at(scene, 1, 0.08), 18);
  const w = 330, h = 150, x = 1320 - w / 2, y = 195;
  return (
    <>
      <CRow cy={470} h={150} font={80} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${sp})`, transformOrigin: '1320px 270px', opacity: sp > 0 ? 1 : 0 }}>
        {tear <= 0 && <ChipHalf x={x} y={y} w={w} h={h} side="all" strike={strike} dx={0} rot={0} />}
        {tear > 0 && (
          <>
            <ChipHalf x={x} y={y + 40 * tear} w={w} h={h} side="l" strike={1} dx={-28 * tear} rot={-8 * tear} />
            <ChipHalf x={x} y={y + 40 * tear} w={w} h={h} side="r" strike={1} dx={28 * tear} rot={8 * tear} />
          </>
        )}
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <CRow cy={140} h={100} font={52} labels={false} />
    <QCard x={190} y={245} w={1540} rows={QROWS} starts={[0, 0, 0]}
      hls={[[at(scene, 2, 0), at(scene, 3, 0)], [at(scene, 1, 0), at(scene, 2, 0)], [at(scene, 3, 0), at(scene, 4, 0)]]} />
    {[0, 1, 2, 3, 4].map((i) => (
      <ChoiceChip key={i} i={i} x={110 + i * 350} y={590} start={0}
        hl={i < 3 ? at(scene, 4, 0.2 + 0.2 * i) : at(scene, 5, 0.1 + 0.3 * (i - 3))} />
    ))}
    <Chip x={120} y={735} start={at(scene, 6, 0.1)} color={C.violet} border={C.violet}>Hi, I'm Vantee.</Chip>
  </>
);

const Strip: React.FC<{ cy: number; n: number; start: number; color: string; label: string; step: string; q: number }> = ({ cy, n, start, color, label, step, q }) => {
  const f = useCurrentFrame();
  const kind: Kind = color === C.primary ? 'a' : 'b';
  return (
    <>
      <Text x={90} y={cy - 28} w={240} size={56} weight={900} color={color} style={{ opacity: ease(f, start, 12) }}>{label}</Text>
      {Array.from({ length: n }, (_, i) => {
        const x = TX5(i);
        const mid = x + 120;
        const ps = start + 6 + i * 8;
        return (
          <div key={i}>
            <Tile cx={x} cy={cy} v={q > 0 && f >= q ? '?' : ''} s={ps} kind={kind} w={130} h={90} font={52} />
            {i < n - 1 && (
              <>
                <svg width={120} height={50} style={{ position: 'absolute', left: mid - 60, top: cy - 90, opacity: ease(f, ps + 6, 10) }}>
                  <path d="M12 44 Q60 -6 108 44" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
                  <path d="M96 34 L110 46 L92 50" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div style={{ position: 'absolute', left: mid - 60, top: cy - 52, width: 120, textAlign: 'center', fontSize: 44, fontWeight: 900, color, opacity: ease(f, ps + 8, 10) }}>{step}</div>
              </>
            )}
          </div>
        );
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = at(scene, 2, 0.25);
  const st = ease(f, at(scene, 2, 0.1), 14);
  return (
    <>
      <Strip cy={190} n={4} start={at(scene, 0, 0.12)} color={C.primary} label="a" step="+d" q={q} />
      <Strip cy={380} n={4} start={at(scene, 1, 0.12)} color={C.violet} label="b" step={'×r'} q={q} />
      <div style={{ position: 'absolute', left: 150, top: 262, width: 120, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.ink, opacity: st }}>+</div>
      <div style={{ position: 'absolute', left: 150, top: 452, width: 120, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.ink, opacity: st }}>=</div>
      <CRow cy={600} h={130} font={72} s={-20} labels={false} />
      <Text x={90} y={572} w={240} size={56} weight={900} color={C.ink} style={{ opacity: 1 }}>c</Text>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; vals?: string[]; top?: React.ReactNode }> = ({ scene, vals, top }) => (
  <>
    {top}
    <CRow cy={620} vals={vals} x0={150} pitch={190} w={150} h={110} font={56} labels={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <Pause scene={scene} top={<QCard x={50} y={130} w={1220} size={48} rows={QROWS} starts={[0, 0, 0]} />} />
);

// ---- solution 1 ----
const NOTE_X = 1480;
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dy = (1 - ease(f, 0, 26)) * 330;
  const cells: Cell[] = [...baseRow0(-20, dy)];
  R1.forEach((v, i) => cells.push({ r: 1, i, v, s: at(scene, 1, 0.12 + i * 0.33) }));
  R2.forEach((v, i) => cells.push({ r: 2, i, v, s: at(scene, 2, 0.3 + i * 0.32) }));
  const notes1 = ['4 - 1 = 3', '15 - 4 = 11', '50 - 15 = 35'];
  const notes2 = ['11 - 3 = 8', '35 - 11 = 24'];
  const glow = 0.9 * ease(f, at(scene, 3, 0.1), 14);
  return (
    <>
      <ColLabels s={6} />
      <DT cells={cells} />
      {notes1.map((t, i) => <Eq key={i} x={NOTE_X} y={300 + i * 62} size={46} start={at(scene, 1, 0.12 + i * 0.33)} tex={t} />)}
      {notes2.map((t, i) => <Eq key={i} x={NOTE_X} y={500 + i * 62} size={46} start={at(scene, 2, 0.3 + i * 0.32)} tex={t} />)}
      {[1, 2].map((r) => {
        const n = r === 1 ? 3 : 2;
        const x1 = TXp(r, 0) - 115, x2 = TXp(r, n - 1) + 115;
        return (
          <div key={r}>
            <div style={{ position: 'absolute', left: x1, top: TYp(r) - 72, width: x2 - x1, height: 144, boxSizing: 'border-box', borderRadius: 30, border: `6px dashed ${C.violet}`, background: C.violetSoft, opacity: glow }} />
            <div style={{ position: 'absolute', left: x1 - 100, top: TYp(r) - 50, width: 90, textAlign: 'center', fontSize: 90, fontWeight: 900, color: C.violet, opacity: glow }}>?</div>
          </div>
        );
      })}
    </>
  );
};

const WL = (r: number, i: number) => 200 + 105 * r + 210 * i;
const WR = (r: number, i: number) => 1000 + 105 * r + 210 * i;
const WY = (r: number) => 265 + 170 * r;
const WhyTable: React.FC<{ rows: string[][]; xf: (r: number, i: number) => number; starts: number[][]; kind: Kind; op: number; flash?: number; arcStarts?: number[]; pulse?: number }> = ({ rows, xf, starts, kind, op, flash, arcStarts, pulse }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {rows.map((row, r) => r === 0 ? null : row.map((_, i) => {
          const o = ease(f, starts[r][i], 12) * op;
          const x = xf(r, i), y = WY(r), py = WY(r - 1), px1 = xf(r - 1, i), px2 = xf(r - 1, i + 1);
          return (
            <g key={`${r}-${i}`} stroke={C.muted} strokeWidth={3} opacity={0.55 * o} strokeLinecap="round">
              <line x1={px1 + 22} y1={py + 54} x2={x - 18} y2={y - 54} />
              <line x1={px2 - 22} y1={py + 54} x2={x + 18} y2={y - 54} />
            </g>
          );
        }))}
      </Stage>
      {rows.map((row, r) => row.map((v, i) => (
        <Tile key={`${r}-${i}`} cx={xf(r, i)} cy={WY(r)} v={v} s={starts[r][i]} kind={kind} w={140} h={100} font={54} op={op}
          pulse={flash !== undefined && r === 2 ? flash : undefined} />
      )))}
      {arcStarts && rows.map((row, r) => row.slice(0, -1).map((_, i) => {
        const mx = (xf(r, i) + xf(r, i + 1)) / 2;
        const s = arcStarts[r];
        const g = pulse === undefined ? 0 : pulseAt(f, pulse, 24);
        return (
          <div key={`a${r}-${i}`} style={{ position: 'absolute', left: mx - 35, top: WY(r) - 34, width: 70, textAlign: 'center', opacity: ease(f, s + i * 4, 10) * op, transform: `scale(${1 + 0.35 * g})` }}>
            <div style={{ fontSize: 36, fontWeight: 900, color: C.violet, lineHeight: 1 }}>{'×3'}</div>
            <svg width={70} height={26} viewBox="0 0 70 26"><path d="M6 14 H60 M50 5 L62 14 L50 23" stroke={C.violet} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        );
      }))}
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [['5', '8', '11', '14'], ['3', '3', '3'], ['0', '0']];
  const Rr = [['1', '3', '9', '27'], ['2', '6', '18'], ['4', '12']];
  const ls = [
    L[0].map((_, i) => at(scene, 0, 0.2 + i * 0.15)),
    L[1].map((_, i) => at(scene, 1, 0.2 + i * 0.1)),
    L[2].map((_, i) => at(scene, 1, 0.6 + i * 0.1)),
  ];
  const rs = [
    Rr[0].map((_, i) => at(scene, 3, 0.25 + i * 0.12)),
    Rr[1].map((_, i) => at(scene, 4, 0.2 + i * 0.12)),
    Rr[2].map((_, i) => at(scene, 5, 0.2 + i * 0.15)),
  ];
  const fade = 1 - 0.65 * ease(f, at(scene, 2, 0.3), 14);
  return (
    <>
      <Text x={200} y={120} w={630} size={56} weight={900} color={C.primary} align="center" style={{ opacity: ease(f, at(scene, 0, 0.05), 12) * fade }}>arithmetic</Text>
      <Text x={1000} y={120} w={630} size={56} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, at(scene, 3, 0.05), 12) }}>geometric</Text>
      <WhyTable rows={L} xf={WL} starts={ls} kind="a" op={fade} flash={at(scene, 2, 0.05)} />
      <Chip x={515} y={730} center start={at(scene, 2, 0.25)} color={C.primary} border={C.primary}>wiped out!</Chip>
      <WhyTable rows={Rr} xf={WR} starts={rs} kind="b" op={1} arcStarts={[at(scene, 3, 0.7), at(scene, 4, 0.5), at(scene, 5, 0.5)]} pulse={at(scene, 6, 0.1)} />
    </>
  );
};

const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const toSym = at(scene, 2, 0);
  const purple = f >= at(scene, 0, 0.3);
  const cells: Cell[] = [...baseRow0(-20)];
  R1.forEach((v, i) => cells.push({ r: 1, i, v, s: -20 }));
  R2.forEach((v, i) => cells.push({ r: 2, i, v, s: -20, kind: purple ? 'b' : 'n' }));
  const symRows = [['b', '3b', '9b', '27b'], ['2b', '6b', '18b'], ['4b', '12b']];
  const sym: Cell[] = [];
  const t0 = [0.3, 0.5, 0.7, 0.88];
  symRows[0].forEach((v, i) => sym.push({ r: 0, i, v, s: at(scene, 2, t0[i]), kind: 'b' }));
  symRows[1].forEach((v, i) => sym.push({ r: 1, i, v, s: at(scene, 3, 0.12 + i * 0.15), kind: 'b' }));
  symRows[2].forEach((v, i) => sym.push({ r: 2, i, v, s: at(scene, 3, 0.6 + i * 0.18), kind: 'b', pulse: i === 0 ? at(scene, 4, 0.1) : undefined }));
  const mainOp = 1 - ease(f, toSym, 12);
  return (
    <>
      <ColLabels op={mainOp} />
      <DT cells={cells} op={mainOp} />
      <Chip x={1000} y={490} start={at(scene, 0, 0.3)} color={C.violet} border={C.violet} out={toSym}>geometric part only</Chip>
      <Eq x={1000} y={630} size={60} color={C.violet} start={at(scene, 1, 0.15)} out={toSym} tex="24 \div 8 = 3" />
      <Chip x={1480} y={150} start={at(scene, 1, 0.5)} color={C.violet} border={C.violet}>r = 3</Chip>
      <DT cells={sym} />
      <Eq x={1000} y={500} size={64} color={C.violet} start={at(scene, 4, 0.1)} tex="4b = 8" />
      <Chip x={1000} y={620} start={at(scene, 4, 0.55)} color={C.violet} border={C.violet}>b = 2</Chip>
    </>
  );
};

const FY = [180, 370, 610];
const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c5 = at(scene, 5, 0.72);
  return (
    <>
      {[['b', C.violet], ['c', C.ink], ['a', C.primary]].map(([t, col], r) => (
        <Text key={t} x={110} y={FY[r] - 36} w={130} size={64} weight={900} color={col} align="center" style={{ opacity: ease(f, r === 0 ? at(scene, 0, 0.05) : r === 1 ? at(scene, 1, 0.1) : at(scene, 2, 0.1), 12) }}>{t}</Text>
      ))}
      {B.map((v, i) => <Tile key={`b${i}`} cx={TX5(i)} cy={FY[0]} v={v} s={at(scene, 0, 0.3 + i * 0.15)} kind="b" />)}
      {CV.map((v, i) => <Tile key={`c${i}`} cx={TX5(i)} cy={FY[1]} v={v} s={at(scene, 1, 0.3 + i * 0.12)} />)}
      <Tile cx={TX5(4)} cy={FY[1]} v="?" s={at(scene, 1, 0.3)} kind="q" font={74} out={c5} />
      <Tile cx={TX5(4)} cy={FY[1]} v="157" s={c5} kind="ok" />
      {A.map((v, i) => <Tile key={`a${i}`} cx={TX5(i)} cy={FY[2]} v={v} s={at(scene, 2, 0.3 + i * 0.15)} kind="a" />)}
      <Chip x={NOTE_X} y={FY[2] - 40} start={at(scene, 2, 0.5)} color={C.ink} border={C.line}>
        <Tex tex="c - b = a" size={50} />
      </Chip>
      {[0, 1, 2].map((i) => (
        <svg key={i} width={160} height={70} style={{ position: 'absolute', left: TX5(i) + 120 - 80, top: FY[2] - 125, opacity: ease(f, at(scene, 3, 0.15 + i * 0.15), 10) }}>
          <path d="M20 62 Q80 2 140 62" stroke={C.primary} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M126 46 L141 63 L120 66" stroke={C.primary} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: TX5(i) + 120 - 60, top: FY[2] - 172, width: 120, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.primary, opacity: ease(f, at(scene, 3, 0.15 + i * 0.15), 10) }}>{'−1'}</div>
      ))}
      <Tick x={1850} y={FY[2]} start={at(scene, 3, 0.75)} size={64} />
      <Tile cx={TX5(4)} cy={FY[0]} v="162" s={at(scene, 4, 0.55)} kind="b" />
      <Tile cx={TX5(4)} cy={FY[2]} v={'−5'} s={at(scene, 4, 0.2)} kind="a" />
      <Eq x={960} center y={715} size={60} start={at(scene, 5, 0.1)} tex="c_5 = \textcolor{#7b61ff}{162} - \textcolor{#0cc281}{5}" />
      <Eq x={1175} y={715} size={60} start={c5} color={C.green} tex="= 157" />
      <Answer x={1700} y={400} value="D" start={at(scene, 6, 0.5)} chime={CHIME} />
    </>
  );
};

// ---- solution 2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t72 = at(scene, 1, 0.55), t107 = at(scene, 2, 0.6), t157 = at(scene, 3, 0.6);
  const cells: Cell[] = [...baseRow0(-20)];
  cells[4] = { ...cells[4], out: t157 };
  R1.forEach((v, i) => cells.push({ r: 1, i, v, s: -20 }));
  R2.forEach((v, i) => cells.push({ r: 2, i, v, s: -20 }));
  cells.push({ r: 2, i: 2, v: '', s: at(scene, 0, 0.5), kind: 'ghost', out: t72 });
  cells.push({ r: 1, i: 3, v: '', s: at(scene, 0, 0.6), kind: 'ghost', out: t107 });
  cells.push({ r: 2, i: 2, v: '72', s: t72, kind: 'b' });
  cells.push({ r: 1, i: 3, v: '107', s: t107 });
  cells.push({ r: 0, i: 4, v: '157', s: t157, kind: 'ok' });
  const mark = (x: number, y: number, s: number, tex: string, color = C.ink) => <Eq x={x} y={y} size={46} start={s} color={color} tex={tex} />;
  return (
    <>
      <ColLabels />
      <DT cells={cells} />
      {mark(NOTE_X - 20, 505, t72, '24 \\times 3 = 72', C.violet)}
      {mark(NOTE_X - 20, 345, t107, '35 + 72 = 107')}
      {mark(NOTE_X - 5, 140, t157, '50 + 107 = 157')}
      <Tick x={1760} y={265} start={t157 + 12} size={60} />
      <Chip x={330} y={655} start={at(scene, 4, 0.2)} color={C.violet} border={C.violet}>just the next term {'→'} extend</Chip>
      <Chip x={330} y={750} start={at(scene, 5, 0.2)} color={C.primary} border={C.primary}>the parts, or a check {'→'} unmix</Chip>
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; start: number; start2?: number; tag: string; note: string; tex: string; texColor?: string; tex2?: string; mark?: boolean }> = ({ x, y, start, start2, tag, note, tex, texColor = C.ink, tex2, mark = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 300, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 28, top: 22, width: 84, height: 84, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{tag}</div>
      <div style={{ position: 'absolute', left: 135, top: 36, whiteSpace: 'nowrap' }}><Tex tex={note} size={48} color={C.red} /></div>
      <div style={{ position: 'absolute', left: 40, top: 120, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={64} color={texColor} /></div>
      {mark && <div style={{ position: 'absolute', right: 36, top: 112, fontSize: 80, fontWeight: 900, color: C.red, opacity: ease(f, start + 10, 10) }}>{'✗'}</div>}
      {tex2 && start2 !== undefined && <div style={{ position: 'absolute', left: 40, top: 205, whiteSpace: 'nowrap', ...fadeUp(f, start2) }}><Tex tex={tex2} size={56} color={C.red} /></div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={80} y={100} start={at(scene, 0, 0.3)} tag="E" note="\text{forgot } a_5 = -5" tex="162 - 5 = 157" texColor={C.green} mark={false} tex2="\text{the sum has two parts}" start2={at(scene, 1, 0.3)} />
    <TrapCard x={980} y={100} start={at(scene, 2, 0.3)} tag="B" note="\text{tripling the last term}" tex="50 \times 3 = 150" tex2="1 \times 3 = 3 \ne 4" start2={at(scene, 3, 0.35)} />
    <TrapCard x={80} y={440} start={at(scene, 4, 0.3)} tag="C" note="\text{adding } 3 \times 35 \text{ to } 50" tex="50 + 3 \times 35 = 155" tex2="3 \times 3 = 9 \ne 11" start2={at(scene, 5, 0.35)} />
    <TrapCard x={980} y={440} start={at(scene, 6, 0.1)} tag="A" note="\text{a jump of } 81 \text{ needed}" tex="131 - 50 = 81" tex2="81 \ne 107" start2={at(scene, 6, 0.55)} />
  </>
);

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} center y={170} start={at(scene, 0, 0.3)} color={C.violet} border={C.violet}>arithmetic + geometric, r {'≠'} 1</Chip>
    <CRow cy={480} vals={VC} s={at(scene, 1, 0.3)} h={130} font={72} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} vals={VC} top={<Chip x={80} y={200} start={0} color={C.violet} border={C.violet}>arithmetic + geometric, r {'≠'} 1</Chip>} />
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const toCheck = at(scene, 3, 0);
  const cells: Cell[] = [...VC.map((v, i) => ({ r: 0, i, v, s: -20 })), { r: 0, i: 4, v: '?', s: -20, out: at(scene, 2, 0.55) }];
  VR1.forEach((v, i) => cells.push({ r: 1, i, v, s: at(scene, 0, 0.2 + i * 0.1) }));
  VR2.forEach((v, i) => cells.push({ r: 2, i, v, s: at(scene, 0, 0.45 + i * 0.1), kind: 'b' }));
  cells.push({ r: 2, i: 2, v: '12', s: at(scene, 1, 0.25), kind: 'b' });
  cells.push({ r: 1, i: 3, v: '25', s: at(scene, 1, 0.8) });
  cells.push({ r: 0, i: 4, v: '54', s: at(scene, 2, 0.55), kind: 'ok' });
  const op = 1 - ease(f, toCheck, 12);
  const RY = [230, 410, 590];
  return (
    <>
      <ColLabels op={op} />
      <DT cells={cells} op={op} />
      <Chip x={1230} y={490} start={at(scene, 0, 0.75)} out={toCheck} color={C.violet} border={C.violet}>r = 6 {'÷'} 3 = 2</Chip>
      <Eq x={NOTE_X - 20} y={345} size={46} start={at(scene, 1, 0.8)} out={toCheck} tex="13 + 12 = 25" />
      <Eq x={NOTE_X - 5} y={145} size={46} start={at(scene, 2, 0.55)} out={toCheck} tex="29 + 25 = 54" />
      {/* the unmix check */}
      {[['b', C.violet], ['a', C.primary], ['c', C.ink]].map(([t, col], r) => (
        <Text key={t} x={110} y={RY[r] - 36} w={130} size={64} weight={900} color={col} align="center" style={{ opacity: ease(f, r === 0 ? at(scene, 3, 0.1) : r === 1 ? at(scene, 4, 0.05) : at(scene, 4, 0.4), 12) }}>{t}</Text>
      ))}
      {VB.map((v, i) => <Tile key={`b${i}`} cx={TX5(i)} cy={RY[0]} v={v} s={at(scene, 3, 0.2 + i * 0.15)} kind="b" />)}
      {VA.map((v, i) => <Tile key={`a${i}`} cx={TX5(i)} cy={RY[1]} v={v} s={at(scene, 4, 0.1 + i * 0.08)} kind="a" />)}
      {VS.map((v, i) => <Tile key={`c${i}`} cx={TX5(i)} cy={RY[2]} v={v} s={at(scene, 4, 0.45 + i * 0.1)} kind={i === 4 ? 'ok' : 'n'} />)}
      {VS.map((_, i) => <Tick key={i} x={TX5(i)} y={RY[2] + 100} start={at(scene, 4, 0.55 + i * 0.09)} size={56} />)}
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o0 = 1 - ease(f, at(scene, 1, 0), 10);
  const L = [['5', '8', '11', '14'], ['3', '3', '3'], ['0', '0']];
  const xf = (r: number, i: number) => 560 + 105 * r + 210 * i;
  const ys = [330, 490, 650];
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Eq x={960} center y={110} size={54} start={at(scene, 0, 0.1)} tex="\text{2 rounds of differences} \to \text{arithmetic part gone}" />
        {L.map((row, r) => row.map((v, i) => (
          <Tile key={`${r}-${i}`} cx={xf(r, i)} cy={ys[r]} v={v} s={at(scene, 0, 0.3 + r * 0.2 + i * 0.05)} kind="a" w={140} h={100} font={54}
            op={r === 2 ? 1 - 0.55 * ease(f, at(scene, 0, 0.8), 14) : 1} />
        )))}
      </div>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: ease(f, at(scene, 1, 0.1), 12) }}>
        {[["what's left", C.violet, 0.1], ['the ratio', C.violet, 0.35], ['everything else', C.primary, 0.6]].map(([t, col, s], i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, opacity: ease(f, at(scene, 1, s as number), 12) }}>
            {i > 0 && <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>{'→'}</span>}
            <div style={{ background: C.card, border: `5px solid ${col}`, borderRadius: 24, padding: '10px 30px', fontSize: 56, fontWeight: 900, color: col as string, whiteSpace: 'nowrap' }}>{t}</div>
          </div>
        ))}
      </div>
      {['2', '6', '18', '54'].map((v, i) => (
        <div key={i}>
          <Tile cx={480 + 300 * i} cy={520} v={v} s={at(scene, 1, 0.45 + i * 0.1)} kind="b" />
          {i < 3 && <div style={{ position: 'absolute', left: 480 + 300 * i + 105, top: 478, width: 90, fontSize: 40, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 1, 0.5 + i * 0.1), 10), textAlign: 'center', whiteSpace: 'nowrap', transform: 'translateX(-4px)' }}>{'×3'}</div>}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': SolTable,
  'sol1-why': Why,
  'sol1-ratio': Ratio,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tile row 1 4 15 50 ? and an "a + b" tag. No answer.
const TT: React.FC<{ x: number; v: string; q?: boolean }> = ({ x, v, q }) => (
  <g>
    <rect x={x} y={150} width={124} height={190} rx={24} fill={q ? 'rgba(123,97,255,0.16)' : '#fff'} stroke={q ? C.violet : C.line} strokeWidth={q ? 8 : 6} />
    <text x={x + 62} y={247} fill={q ? C.violet : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={v.length > 1 && !q ? 70 : 92} textAnchor="middle" dominantBaseline="central">{v}</text>
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It\'s', <span style={{ color: C.red }}>162?</span>]}>
    <svg viewBox="0 0 690 420" style={{ width: '100%', height: '100%' }}>
      <text x={345} y={90} fontFamily={NUNITO} fontWeight={900} fontSize={104} textAnchor="middle">
        <tspan fill={C.primary}>a</tspan><tspan fill={C.ink}> + </tspan><tspan fill={C.violet}>b</tspan>
      </text>
      {CV.map((v, i) => <TT key={i} x={4 + i * 138} v={v} />)}
      <TT x={4 + 4 * 138} v="?" q />
    </svg>
  </ThumbFrame>
);

export type { Scene };
