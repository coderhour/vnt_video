import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-couples-alternate-row';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f59e0b';
const BLU = '#3b82f6';
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;

type G = 'M' | 'W';
const PEOPLE = [
  { m: 'Max', w: 'Mia', c: GRN },
  { m: 'Leo', w: 'Lily', c: VIO },
  { m: 'Sam', w: 'Sue', c: AMB },
  { m: 'Tom', w: 'Tia', c: BLU },
];
const CHOICES = ['6', '12', '24', '36', '72'];

// ---------- geometry ----------
const SY = 610; // spot row centre y
const sx6 = (i: number) => 960 + (i - 3.5) * 220; // i = 1..6
const sx8 = (i: number) => 960 + (i - 4.5) * 190; // i = 1..8
const TOKY = 430; // the couples' row in the question scenes

// ---------- helpers ----------
const Win: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, end, w = 1500, align = 'center', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - ease(f, start, 14)) * 20}px)` }}>
      {children}
    </div>
  );
};

/** Centred row of Tex pieces appearing one by one; `strike` draws a red line through the whole row. */
const EqC: React.FC<{ y: number; x?: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number; strike?: number; dim?: number }> = ({ y, x = 960, parts, size = 100, end, strike, dim }) => {
  const f = useCurrentFrame();
  const o = (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * (dim !== undefined ? 1 - 0.6 * ease(f, dim, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: x - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
        {parts.map((p, i) => (
          <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
            <Tex tex={p.tex} size={size} color={p.color} />
          </span>
        ))}
        {strike !== undefined && <div style={{ position: 'absolute', left: -24, right: -24, top: '50%', height: 12, marginTop: -6, borderRadius: 6, background: RED, transformOrigin: 'left', transform: `scaleX(${ease(f, strike, 12)})` }} />}
      </div>
    </div>
  );
};

const XMark: React.FC<{ x: number; y: number; start: number; s?: number; end?: number }> = ({ x, y, start, s = 30, end }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (p <= 0.01) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`} stroke={RED} strokeWidth={s * 0.3} strokeLinecap="round">
        <line x1={-s} y1={-s} x2={s} y2={s} />
        <line x1={s} y1={-s} x2={-s} y2={s} />
      </g>
    </svg>
  );
};

const TickMark: React.FC<{ x: number; y: number; start: number; s?: number; end?: number }> = ({ x, y, start, s = 30, end }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (p <= 0.01) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`}>
        <circle r={s} fill={OK} />
        <path d={`M ${-s * 0.5} ${s * 0.05} L ${-s * 0.1} ${s * 0.45} L ${s * 0.55} ${-s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 52, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 800, top: y, width: 1600, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

// ---------- people ----------
const gName = (g: G, i: number) => (g === 'M' ? PEOPLE[i].m : PEOPLE[i].w);

/** A person token: man = solid colour, woman = white with a colour ring. Moves from (fx, fy) to (x, y) from frame `mv`. */
const Tok: React.FC<{ g: G; i: number; x: number; y: number; size?: number; t0?: number; end?: number; fx?: number; fy?: number; mv?: number; dur?: number; ghost?: boolean; dim?: number; pulse?: number; label?: string }> = ({ g, i, x, y, size = 124, t0 = -99, end, fx, fy, mv, dur = 18, ghost = false, dim = 1, pulse, label }) => {
  const f = useCurrentFrame();
  const p = mv !== undefined ? ease(f, mv, dur) : 1;
  const px = fx !== undefined ? fx + (x - fx) * p : x;
  const py = fy !== undefined ? fy + (y - fy) * p : y;
  const o = ease(f, t0, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * dim * (ghost ? 0.5 : 1);
  const col = PEOPLE[i].c;
  const sc = pulse !== undefined ? 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24))) : 1;
  if (o <= 0.001) return null;
  const man = g === 'M';
  return (
    <div style={{ position: 'absolute', left: px - size / 2, top: py - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: man ? col : '#fff', border: man ? 'none' : `${Math.round(size * 0.07)}px solid ${col}`, color: man ? '#fff' : col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.34), fontWeight: 900, opacity: o, transform: `scale(${sc})`, boxShadow: '0 6px 16px rgba(30,40,80,0.14)', filter: ghost ? 'grayscale(0.8)' : undefined }}>
      {label ?? gName(g, i)}
    </div>
  );
};

const Heart: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <svg width={40 * s} height={36 * s} viewBox="-20 -16 40 36" style={{ position: 'absolute', left: x - 20 * s, top: y - 16 * s, opacity: o }}>
      <path d="M 0 16 C -22 0 -16 -14 -8 -14 C -3 -14 0 -10 0 -8 C 0 -10 3 -14 8 -14 C 16 -14 22 0 0 16 Z" fill={RED} />
    </svg>
  );
};

/** The couples side by side, partners linked by a little heart. */
const Couples: React.FC<{ n: number; y: number; pitch: number; off: number; size?: number; start?: number; end?: number; hearts?: boolean; late?: { k: number; t: number } }> = ({ n, y, pitch, off, size = 124, start = -99, end, hearts = true, late }) => (
  <>
    {range(n).map((k) => {
      const cx = 960 + (k - (n - 1) / 2) * pitch;
      const t = late && late.k === k ? late.t : start + k * 3;
      return (
        <div key={k}>
          <Tok g="M" i={k} x={cx - off} y={y} size={size} t0={t} end={end} />
          <Tok g="W" i={k} x={cx + off} y={y} size={size} t0={t} end={end} />
          {hearts && <Heart x={cx} y={y} start={t} s={size > 110 ? 1.1 : 0.9} />}
        </div>
      );
    })}
  </>
);

/** Row of floor spots with numbers under them; placeholders and glows on request. */
const SpotRow: React.FC<{ n: 6 | 8; start?: number; end?: number; ph?: { i: number; k: G; t: number }[]; glow?: { i: number; from: number; to?: number }[]; numSize?: number }> = ({ n, start = -99, end, ph = [], glow = [], numSize }) => {
  const f = useCurrentFrame();
  const sp = n === 6 ? 220 : 190;
  const X = n === 6 ? sx6 : sx8;
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {range(n).map((k) => {
        const i = k + 1;
        const gl = glow.filter((g) => g.i === i).reduce((a, g) => Math.max(a, ease(f, g.from, 10) * (g.to !== undefined ? fadeTo(f, g.to, 0, 10) : 1)), 0);
        const p = ph.find((q) => q.i === i);
        const pp = p ? ease(f, p.t, 12) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: X(i) - (sp - 36) / 2, top: SY - 68, width: sp - 36, height: 136, boxSizing: 'border-box', borderRadius: 26, background: gl > 0.05 ? 'rgba(33,196,93,0.14)' : 'rgba(255,255,255,0.7)', border: `6px ${gl > 0.05 ? 'solid' : 'dashed'} ${gl > 0.05 ? OK : '#c4c9d6'}`, boxShadow: gl > 0.05 ? `0 0 ${30 * gl}px ${OK}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: '#c9cedb' }}>
              {p && <span style={{ opacity: pp }}>{p.k}</span>}
            </div>
            <div style={{ position: 'absolute', left: X(i) - 50, top: SY + 80, width: 100, textAlign: 'center', fontSize: numSize ?? (n === 6 ? 54 : 52), fontWeight: 900, color: MUTED }}>{i}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Dashed arc from (x1, y1) to (x2, y2) bowing up to `peak`. */
const Link: React.FC<{ x1: number; y1: number; x2: number; y2: number; peak: number; color: string; start: number; end?: number; arrow?: boolean; dim?: number }> = ({ x1, y1, x2, y2, peak, color, start, end, arrow = false, dim }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) * (dim !== undefined ? fadeTo(f, dim, 0.25, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <Stage>
      <g opacity={o}>
        <path d={`M ${x1} ${y1} C ${x1} ${peak}, ${x2} ${peak}, ${x2} ${y2}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="4 16" />
        {arrow && <path d={`M ${x2 - 16} ${y2 - 20} L ${x2} ${y2} L ${x2 + 16} ${y2 - 20}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </g>
    </Stage>
  );
};

// ---------- question card + choices + rule cards ----------
const QCard: React.FC<{ y?: number; start?: number; m?: [number, number]; size?: number; o?: number; end?: number; children?: React.ReactNode }> = ({ y = 125, start = -99, m = [-999, -999], size = 44, o = 1, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 130, top: y, width: 1660, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start), opacity: ease(f, start, 14) * o * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children ?? (
        <>
          Three couples, each one man and one woman, stand in a row. Men and women must <ColMark on={m[0]}>alternate</ColMark>, and no one may stand next to <ColMark on={m[1]}>their own partner</ColMark>. How many orders are possible?
        </>
      )}
    </div>
  );
};

const ColMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const ChoiceRow: React.FC<{ y: number; start: number; pulse?: (i: number) => number; size?: number; o?: number; end?: number }> = ({ y, start, pulse, size = 46, o = 1, end }) => {
  const f = useCurrentFrame();
  const fo = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center', gap: 22, opacity: o * fo }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: size * 0.7, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Mini: React.FC<{ g: G; x: number; y: number; size: number; t: number }> = ({ g, x, y, size, t }) => {
  const f = useCurrentFrame();
  const man = g === 'M';
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', background: man ? '#5b6272' : '#fff', border: man ? 'none' : '6px solid #5b6272', color: man ? '#fff' : '#5b6272', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, opacity: ease(f, t, 8) }}>
      {g}
    </div>
  );
};

/** The two rules as two cards. `compact` = narrow cards at the sides (the pause card). */
const RuleCards: React.FC<{ x1: number; x2: number; y: number; w: number; start: number; t1?: number; t2?: number; end?: number; h?: number }> = ({ x1, x2, y, w, start, t1, t2, end, h = 250 }) => {
  const f = useCurrentFrame();
  const a = t1 ?? start;
  const b = t2 ?? start;
  const fo = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  const card: React.CSSProperties = { position: 'absolute', top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
  const sp = Math.min(86, (w - 100) / 6);
  return (
    <>
      <div style={{ ...card, left: x1, ...fadeUp(f, a), opacity: ease(f, a, 14) * fo }}>
        <div style={{ fontSize: w < 700 ? 36 : 44, fontWeight: 900, color: GRN }}>1. Man, woman, man, woman</div>
      </div>
      {range(6).map((k) => (
        <Mini key={k} g={k % 2 === 0 ? 'M' : 'W'} x={x1 + 50 + sp / 2 + k * sp + (w - 100 - sp * 6) / 2} y={y + h - 80} size={sp * 0.84} t={a + 8 + k * 4} />
      ))}
      <div style={{ ...card, left: x2, ...fadeUp(f, b), opacity: ease(f, b, 14) * fo }}>
        <div style={{ fontSize: w < 700 ? 36 : 44, fontWeight: 900, color: RED }}>2. Partners never side by side</div>
      </div>
      <Tok g="M" i={0} x={x2 + w / 2 - 54} y={y + h - 80} size={96} t0={b + 8} end={end} />
      <Tok g="W" i={0} x={x2 + w / 2 + 54} y={y + h - 80} size={96} t0={b + 8} end={end} />
      <XMark x={x2 + w / 2} y={y + h - 146} start={b + 20} s={14} />
    </>
  );
};

const SmallCount: React.FC<{ scene: Scene; top: number }> = ({ scene, top }) => (
  <div style={{ position: 'absolute', left: 960, top, width: 0, height: 0, transform: 'scale(0.8)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={0} y={260} tick={TICK} />
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <SpotRow n={6} start={-99} />
      <Couples n={3} y={TOKY} pitch={440} off={82} />
      <EqC
        y={165}
        size={110}
        strike={s(0, 0.9)}
        parts={[
          { tex: '6', start: s(0, 0.1) },
          { tex: '\\times\\; 6', start: s(0, 0.3) },
          { tex: '\\times\\; 2', start: s(0, 0.52) },
          { tex: '= 72', start: s(0, 0.72) },
        ]}
      />
      <XMark x={1470} y={235} start={s(0, 0.93)} s={34} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard start={s(0, 0.05)} m={[s(1, 0.3), s(1, 0.62)]} />
      <Couples n={3} y={TOKY + 15} pitch={440} off={82} />
      <SpotRow n={6} start={-99} />
      <ChoiceRow y={775} start={s(0, 0.1)} pulse={(i) => s(3, 0.06 + i * 0.185)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const up = ease(f, s(1, 0.0), 16);
  const y = TOKY + 15 - (TOKY + 15 - 300) * up;
  return (
    <>
      <QCard start={-99} end={s(1, 0.0)} />
      <SpotRow n={6} start={-99} end={s(1, 0.0)} />
      <ChoiceRow y={775} start={-99} end={s(1, 0.0)} />
      <Couples n={3} y={y} pitch={440} off={82} />
      {range(3).map((k) => (
        <TextRow key={k} x={960 + (k - 1) * 440} y={y + 80} w={420} size={50} color={PEOPLE[k].c} weight={900} start={s(1, 0.28 + k * 0.2)}>
          {PEOPLE[k].m} &amp; {PEOPLE[k].w}
        </TextRow>
      ))}
      <RuleCards x1={110} x2={990} y={520} w={820} start={s(2, 0.05)} t1={s(2, 0.05)} t2={s(2, 0.5)} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard y={120} size={42} start={-99} />
      <RuleCards x1={40} x2={1240} y={400} w={640} h={250} start={-99} />
      <SmallCount scene={scene} top={345} />
      <ChoiceRow y={782} start={-99} size={44} />
    </>
  );
};

const Sol1Start: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <SpotRow
        n={6}
        start={s(0, 0.2)}
        ph={[1, 3, 5].map((i, k) => ({ i, k: 'M' as G, t: s(2, 0.32 + k * 0.1) })).concat([2, 4, 6].map((i, k) => ({ i, k: 'W' as G, t: s(2, 0.6 + k * 0.1) })))}
      />
      <Win from={s(1, 0.05)} to={s(2, 0.0)}>
        <div style={{ position: 'absolute', left: 240, top: 170, width: 1100, height: 230, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50 }}>
          <div style={{ fontSize: 48, fontWeight: 900 }}>first spot:</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ border: `5px solid #5b6272`, borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, color: '#5b6272' }}>man</div>
            <div style={{ fontSize: 44, fontWeight: 800, color: MUTED }}>or</div>
            <div style={{ border: `5px solid #5b6272`, borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, color: '#5b6272' }}>woman</div>
          </div>
        </div>
      </Win>
      <TextRow x={1560} y={190} size={170} color={OK} weight={900} w={400} start={s(1, 0.72)} end={s(2, 0.0)}>2</TextRow>
      <TextRow x={960} y={200} size={56} color={VIO} start={s(2, 0.3)}>men: spots 1, 3, 5</TextRow>
      <TextRow x={960} y={290} size={56} color={AMB} start={s(2, 0.58)}>women: spots 2, 4, 6</TextRow>
    </>
  );
};

const MEN_SPOT = [1, 3, 5];
const Sol1Men: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <SpotRow n={6} start={-99} ph={[1, 3, 5].map((i) => ({ i, k: 'M' as G, t: -99 })).concat([2, 4, 6].map((i) => ({ i, k: 'W' as G, t: -99 })))} />
      {[3, 2, 1].map((v, k) => (
        <TextRow key={k} x={sx6(MEN_SPOT[k])} y={420} w={160} size={110} color={OK} weight={900} start={s(0, 0.2 + k * 0.15)} end={s(1, 0.0)}>{v}</TextRow>
      ))}
      <EqC y={190} size={96} parts={[{ tex: '3 \\times 2 \\times 1', start: s(0, 0.55) }, { tex: '= 6', start: s(0, 0.84) }]} x={720} />
      <TextRow x={1460} y={205} w={600} size={52} color={VIO} start={s(0, 0.86)}>men's orders</TextRow>
      {[0, 1, 2].map((k) => (
        <Tok key={k} g="M" i={k} x={sx6(MEN_SPOT[k])} y={SY} fx={sx6(MEN_SPOT[k])} fy={330} mv={s(1, 0.45 + k * 0.18)} t0={s(1, 0.4 + k * 0.18)} />
      ))}
    </>
  );
};

const MenRow: React.FC<{}> = () => (
  <>
    {[0, 1, 2].map((k) => (
      <Tok key={k} g="M" i={k} x={sx6(MEN_SPOT[k])} y={SY} />
    ))}
  </>
);

const Sol1Women: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const CY = 395;
  const drop = (g: G, i: number, x: number, line: number) => <Tok g={g} i={i} x={x} y={SY} fx={x} fy={CY} mv={s(line, 0.7)} t0={s(line, 0.3)} />;
  return (
    <>
      <SpotRow n={6} start={-99} glow={[{ i: 2, from: s(0, 0.05), to: s(1, 0.0) }, { i: 4, from: s(1, 0.05), to: s(2, 0.0) }, { i: 6, from: s(2, 0.05), to: s(3, 0.0) }]} />
      <MenRow />
      {/* line 0: spot 2 between Max and Leo */}
      <Link x1={sx6(2)} y1={540} x2={sx6(1)} y2={540} peak={440} color={GRN} start={s(0, 0.08)} end={s(1, 0.0)} />
      <Link x1={sx6(2)} y1={540} x2={sx6(3)} y2={540} peak={440} color={VIO} start={s(0, 0.08)} end={s(1, 0.0)} />
      <Tok g="W" i={0} x={sx6(2) - 135} y={CY} t0={s(0, 0.3)} end={s(1, 0.0)} ghost />
      <XMark x={sx6(2) - 135} y={CY} start={s(0, 0.4)} s={36} end={s(1, 0.0)} />
      <Tok g="W" i={1} x={sx6(2) + 135} y={CY} t0={s(0, 0.34)} end={s(1, 0.0)} ghost />
      <XMark x={sx6(2) + 135} y={CY} start={s(0, 0.44)} s={36} end={s(1, 0.0)} />
      <Win from={s(0, 0.5)} to={s(0, 0.7)}>
        <Tok g="W" i={2} x={sx6(2)} y={CY} />
        <TickMark x={sx6(2) + 62} y={CY - 52} start={s(0, 0.55)} s={26} end={s(0, 0.7)} />
      </Win>
      {drop('W', 2, sx6(2), 0)}
      {/* line 1: spot 4 between Leo and Sam */}
      <Link x1={sx6(4)} y1={540} x2={sx6(3)} y2={540} peak={440} color={VIO} start={s(1, 0.08)} end={s(2, 0.0)} />
      <Link x1={sx6(4)} y1={540} x2={sx6(5)} y2={540} peak={440} color={AMB} start={s(1, 0.08)} end={s(2, 0.0)} />
      <Tok g="W" i={1} x={sx6(4) - 135} y={CY} t0={s(1, 0.3)} end={s(2, 0.0)} ghost />
      <XMark x={sx6(4) - 135} y={CY} start={s(1, 0.4)} s={36} end={s(2, 0.0)} />
      <Tok g="W" i={2} x={sx6(4) + 135} y={CY} t0={s(1, 0.34)} end={s(2, 0.0)} ghost />
      <XMark x={sx6(4) + 135} y={CY} start={s(1, 0.44)} s={36} end={s(2, 0.0)} />
      <TextRow x={960} y={190} size={56} color={C.ink} start={s(1, 0.5)} end={s(2, 0.0)}>Not Lily, not Sue: Mia</TextRow>
      {drop('W', 0, sx6(4), 1)}
      {/* line 2: spot 6 next to Sam */}
      <Link x1={sx6(6)} y1={540} x2={sx6(5)} y2={540} peak={440} color={AMB} start={s(2, 0.08)} end={s(3, 0.0)} />
      <Win from={s(2, 0.3)} to={s(2, 0.75)}>
        <Tok g="W" i={1} x={sx6(6)} y={CY} />
        <TickMark x={sx6(6) + 62} y={CY - 52} start={s(2, 0.4)} s={26} end={s(2, 0.75)} />
      </Win>
      <TextRow x={960} y={190} size={56} color={OK} start={s(2, 0.45)} end={s(3, 0.0)}>Allowed!</TextRow>
      {drop('W', 1, sx6(6), 2)}
      {/* line 3: the three women pulse */}
      <TextRow x={960} y={200} size={64} color={OK} weight={900} start={s(3, 0.3)}>women: exactly 1 order</TextRow>
      <WomenPulse t={s(3, 0.15)} />
    </>
  );
};

/** Sue / Mia / Lily pulse once on the last line of sol1-women (drawn over the placed tokens). */
const WomenPulse: React.FC<{ t: number }> = ({ t }) => {
  const f = useCurrentFrame();
  const on = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 34)));
  if (on <= 0.02) return null;
  return (
    <Stage>
      {[2, 4, 6].map((i) => (
        <circle key={i} cx={sx6(i)} cy={SY} r={66 + 8 * on} fill="none" stroke={OK} strokeWidth={8} opacity={on} />
      ))}
    </Stage>
  );
};

const FinalRow: React.FC<{ pulseT?: number }> = () => (
  <>
    <MenRow />
    <Tok g="W" i={2} x={sx6(2)} y={SY} />
    <Tok g="W" i={0} x={sx6(4)} y={SY} />
    <Tok g="W" i={1} x={sx6(6)} y={SY} />
  </>
);

const Sol1Why: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const labels = ['1st man', 'middle man', '3rd man'];
  return (
    <>
      <SpotRow n={6} start={-99} />
      <FinalRow />
      {labels.map((l, k) => (
        <TextRow key={k} x={sx6(MEN_SPOT[k])} y={478} w={280} size={42} color={PEOPLE[k].c} weight={900} start={s(0, 0.05)}>{l}</TextRow>
      ))}
      <Link x1={sx6(2)} y1={540} x2={sx6(5)} y2={470} peak={330} color={AMB} start={s(0, 0.45)} arrow dim={s(1, 0.2)} />
      <Link x1={sx6(4)} y1={540} x2={sx6(1)} y2={470} peak={330} color={GRN} start={s(1, 0.3)} arrow />
      <Link x1={sx6(6)} y1={540} x2={sx6(3)} y2={470} peak={330} color={VIO} start={s(1, 0.6)} arrow />
      <TextRow x={960} y={150} size={46} color={C.ink} start={s(0, 0.35)}>spot 2 = partner of the man in spot 5</TextRow>
      <TextRow x={960} y={208} size={46} color={C.ink} start={s(1, 0.25)}>spot 4 = partner of the 1st man</TextRow>
      <TextRow x={960} y={266} size={46} color={C.ink} start={s(1, 0.55)}>spot 6 = partner of the middle man</TextRow>
    </>
  );
};

const MiniStrip: React.FC<{ x: number; y: number; first: G; t: number; size?: number; pitch?: number }> = ({ x, y, first, t, size = 70, pitch = 88 }) => (
  <>
    {range(6).map((k) => (
      <Mini key={k} g={(k % 2 === 0) === (first === 'M') ? 'M' : 'W'} x={x + k * pitch} y={y} size={size} t={t + k * 3} />
    ))}
  </>
);

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const end = at(scene, 1, 0.9);
  const card: React.CSSProperties = { position: 'absolute', top: 170, width: 780, height: 300, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
  return (
    <>
      <div style={{ ...card, left: 130, ...fadeUp(f, s(0, 0.1)) }}>
        <div style={{ position: 'absolute', left: 36, top: 20, fontSize: 48, fontWeight: 900, color: VIO }}>man first</div>
        <div style={{ position: 'absolute', left: 36, top: 100 }}><Tex tex="6 \times 1 = 6" size={72} /></div>
      </div>
      <MiniStrip x={190} y={425} first="M" t={s(0, 0.2)} size={60} pitch={70} />
      <div style={{ ...card, left: 1010, ...fadeUp(f, s(0, 0.5)) }}>
        <div style={{ position: 'absolute', left: 36, top: 20, fontSize: 48, fontWeight: 900, color: AMB }}>woman first</div>
        <div style={{ position: 'absolute', left: 36, top: 100, opacity: ease(f, s(0, 0.7), 12) }}><Tex tex="6 \times 1 = 6" size={72} /></div>
      </div>
      <MiniStrip x={1070} y={425} first="W" t={s(0, 0.55)} size={60} pitch={70} />
      <EqC y={540} x={700} size={110} parts={[{ tex: '6 + 6', start: s(1, 0.15) }, { tex: '= 12', start: end }]} />
      <Confetti x={1520} y={650} start={end} seed={7} />
      <Badge x={1520} y={650} value="12" start={end} size={120} />
      <Chip x={1520} y={795} start={end} color={OK} solid cx size={40}>Choice B</Chip>
    </>
  );
};

// ---------- solution 2 ----------
const BENCH = [
  { g: 'M' as G, i: 0 },
  { g: 'W' as G, i: 0 },
  { g: 'M' as G, i: 1 },
  { g: 'W' as G, i: 1 },
  { g: 'M' as G, i: 2 },
  { g: 'W' as G, i: 2 },
];
const BY = 375;
const bx = (k: number) => 960 + (k - 2.5) * 200;
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  // example row: Max Sue Leo Mia Sam Lily  -> bench index of each placed person
  const placed: { b: number; spot: number; line: number }[] = [
    { b: 0, spot: 1, line: 1 },
    { b: 5, spot: 2, line: 2 },
    { b: 2, spot: 3, line: 3 },
    { b: 1, spot: 4, line: 5 },
    { b: 4, spot: 5, line: 6 },
    { b: 3, spot: 6, line: 6 },
  ];
  const bd = (k: number) => placed.find((p) => p.b === k)!;
  const cnt = [
    { i: 1, v: '6', line: 1 },
    { i: 2, v: '2', line: 2 },
    { i: 3, v: '1', line: 3 },
    { i: 4, v: '1', line: 5 },
    { i: 5, v: '1', line: 6 },
    { i: 6, v: '1', line: 6 },
  ];
  return (
    <>
      <SpotRow n={6} start={s(0, 0.4)} />
      {/* bench */}
      {BENCH.map((p, k) => {
        const pl = bd(k);
        const leave = s(pl.line, 0.72);
        return (
          <div key={k}>
            <Tok g={p.g} i={p.i} x={bx(k)} y={BY} t0={s(1, 0.05)} end={leave} />
            <Tok g={p.g} i={p.i} x={sx6(pl.spot)} y={SY} fx={bx(k)} fy={BY} mv={leave} dur={20} t0={leave - 1} />
          </div>
        );
      })}
      {/* marks on the bench */}
      <XMark x={bx(1)} y={BY} start={s(2, 0.3)} s={36} end={s(3, 0.0)} />
      <Win from={s(2, 0.25)} to={s(2, 0.68)}>
        {[3, 5].map((k) => (
          <div key={k} style={{ position: 'absolute', left: bx(k) - 76, top: BY - 76, width: 152, height: 152, borderRadius: '50%', border: `7px solid ${OK}`, boxSizing: 'border-box' }} />
        ))}
      </Win>
      <Win from={s(3, 0.15)} to={s(3, 0.68)}>
        {[2, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: bx(k) - 76, top: BY - 76, width: 152, height: 152, borderRadius: '50%', border: `7px solid ${OK}`, boxSizing: 'border-box' }} />
        ))}
      </Win>
      <XMark x={bx(4)} y={BY} start={s(3, 0.4)} s={36} end={s(4, 0.0)} />
      <Win from={s(4, 0.1)} to={s(5, 0.0)}>
        {[1, 3].map((k) => (
          <div key={k} style={{ position: 'absolute', left: bx(k) - 76, top: BY - 76, width: 152, height: 152, borderRadius: '50%', border: `7px solid ${OK}`, boxSizing: 'border-box' }} />
        ))}
      </Win>
      <TextRow x={bx(1)} y={BY - 118} w={300} size={36} color={MUTED} start={s(4, 0.45)} end={s(5, 0.0)}>spot 1's partner</TextRow>
      <TextRow x={bx(3)} y={BY - 118} w={300} size={36} color={MUTED} start={s(4, 0.7)} end={s(5, 0.0)}>spot 3's partner</TextRow>
      <XMark x={bx(3)} y={BY} start={s(5, 0.3)} s={36} end={s(6, 0.72)} />
      {/* choice counts over the spots */}
      {cnt.map((c) => (
        <TextRow key={c.i} x={sx6(c.i)} y={440} w={160} size={72} color={OK} weight={900} start={s(c.line, c.i === 6 ? 0.55 : c.i === 5 ? 0.4 : 0.3)}>{c.v}</TextRow>
      ))}
      {/* neighbour checks */}
      {[ [4, 5], [5, 6] ].map(([a, b], k) => (
        <TickMark key={k} x={(sx6(a) + sx6(b)) / 2} y={SY - 78} start={s(6, 0.75 + k * 0.1)} s={24} />
      ))}
      {/* running product */}
      <EqC
        y={135}
        size={76}
        parts={[
          { tex: '6', start: s(1, 0.3) },
          { tex: '\\times\\; 2', start: s(2, 0.5) },
          { tex: '\\times\\; 1', start: s(3, 0.5) },
          { tex: '\\times\\; 1', start: s(5, 0.55) },
          { tex: '\\times\\; 1', start: s(6, 0.45) },
          { tex: '\\times\\; 1', start: s(6, 0.6) },
          { tex: '= 12', start: s(7, 0.8), color: OK },
        ]}
      />
      <Win from={s(8, 0.2)}>
        <div style={{ position: 'absolute', left: 260, top: 300, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', fontSize: 50, fontWeight: 900, textAlign: 'center', color: GRN, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          each rule squeezes the next choice: count left to right
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ letter: string; v: string; from: number; to?: number }> = ({ letter, v, from, to }) => (
  <Chip x={150} y={150} start={from} end={to} color={RED} size={58}>
    <span style={{ color: MUTED, fontSize: 40 }}>{letter}</span>
    {v}
  </Chip>
);

const GhostRow: React.FC<{ x: number; y: number; ids: [G, number][]; t: number; size?: number; pitch?: number; end?: number }> = ({ x, y, ids, t, size = 100, pitch = 140, end }) => (
  <>
    {ids.map(([g, i], k) => (
      <Tok key={k} g={g} i={i} x={x + k * pitch} y={y} size={size} t0={t + k * 2} end={end} />
    ))}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const women1: [G, number][] = [['M', 0], ['W', 2], ['M', 1], ['W', 0], ['M', 2], ['W', 1]];
  const women2: [G, number][] = [['M', 0], ['W', 2], ['M', 1], ['W', 1], ['M', 2], ['W', 0]];
  return (
    <>
      <TrapChip letter="E" v="72" from={s(0, 0.05)} to={s(2, 0.0)} />
      <TrapChip letter="D" v="36" from={s(2, 0.05)} to={s(3, 0.0)} />
      <TrapChip letter="A" v="6" from={s(3, 0.05)} to={s(4, 0.0)} />
      <TrapChip letter="C" v="24" from={s(4, 0.05)} />

      {/* E: 2 x 6 x 6 = 72 */}
      <Win from={s(0, 0.05)} to={s(2, 0.0)}>
        <EqC y={330} size={120} strike={s(1, 0.15)} parts={[{ tex: '2', start: s(0, 0.35) }, { tex: '\\times\\; 6', start: s(0, 0.55) }, { tex: '\\times\\; 6', start: s(0, 0.78) }, { tex: '= 72', start: s(0, 0.9) }]} />
        <TextRow x={524} y={470} w={300} size={46} color={MUTED} start={s(0, 0.4)}>starts</TextRow>
        <TextRow x={776} y={470} w={300} size={46} color={MUTED} start={s(0, 0.6)}>men</TextRow>
        <TextRow x={1028} y={470} w={300} size={46} color={MUTED} start={s(0, 0.8)}>women</TextRow>
        <TextRow x={960} y={600} size={60} color={RED} start={s(1, 0.55)}>women: 1 order, not 6</TextRow>
      </Win>
      {/* D: 6 x 6 = 36 */}
      <Win from={s(2, 0.05)} to={s(3, 0.0)}>
        <EqC y={330} size={120} parts={[{ tex: '6 \\times 6', start: s(2, 0.8) }, { tex: '= 36', start: s(2, 0.9) }]} />
        <TextRow x={960} y={560} size={52} color={MUTED} start={s(2, 0.3)}>no partner rule, no choice of who starts</TextRow>
      </Win>
      {/* A: men first only */}
      <Win from={s(3, 0.05)} to={s(4, 0.0)}>
        <TextRow x={960} y={300} size={56} color={C.ink} start={s(3, 0.3)}>men first only</TextRow>
        <MiniStrip x={600} y={430} first="M" t={s(3, 0.35)} size={90} pitch={144} />
        <TextRow x={960} y={560} size={56} color={OK} start={s(3, 0.65)}>women can start too!</TextRow>
        <MiniStrip x={600} y={680} first="W" t={s(3, 0.7)} size={90} pitch={144} />
      </Win>
      {/* C: only spot 2 checked */}
      <Win from={s(4, 0.05)} to={s(5, 0.0)}>
        <SpotRow n={6} start={s(4, 0.05)} />
        <Tok g="M" i={0} x={sx6(1)} y={SY} size={110} t0={s(4, 0.1)} />
        <Tok g="M" i={1} x={sx6(3)} y={SY} size={110} t0={s(4, 0.12)} />
        <Tok g="M" i={2} x={sx6(5)} y={SY} size={110} t0={s(4, 0.14)} />
        <Tok g="W" i={2} x={sx6(2)} y={SY} size={110} t0={s(4, 0.55)} />
        <TickMark x={sx6(2)} y={SY - 100} start={s(4, 0.7)} s={32} />
      </Win>
      <Win from={s(5, 0.05)}>
        <GhostRow x={100} y={300} ids={women1} t={s(5, 0.05)} />
        <GhostRow x={1030} y={300} ids={women2} t={s(5, 0.3)} />
        <EqC y={460} size={110} strike={s(6, 0.55)} parts={[{ tex: '2', start: s(5, 0.55) }, { tex: '\\times\\; 6', start: s(5, 0.68) }, { tex: '\\times\\; 2', start: s(5, 0.8) }, { tex: '= 24', start: s(5, 0.93) }]} />
        <TextRow x={770} y={600} w={300} size={46} color={MUTED} start={s(5, 0.58)}>women</TextRow>
        <TextRow x={960} y={600} w={300} size={46} color={MUTED} start={s(5, 0.7)}>men</TextRow>
        <TextRow x={1150} y={600} w={300} size={46} color={MUTED} start={s(5, 0.82)}>starts</TextRow>
        <XMark x={1030 + 140 * 2.5 - 0} y={300} start={s(6, 0.25)} s={38} />
        <Win from={s(6, 0.5)}>
          <div style={{ position: 'absolute', left: 1030, top: 232, width: 140 * 5 + 100, height: 136, borderRadius: 30, background: 'rgba(239,67,67,0.1)' }} />
          <div style={{ position: 'absolute', left: 1030 - 50, top: 296, width: 140 * 5 + 100, height: 12, borderRadius: 6, background: RED, opacity: 0.9 }} />
        </Win>
        <TextRow x={960} y={700} size={60} color={RED} start={s(6, 0.6)}>Check every spot!</TextRow>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y?: number; start?: number; size?: number }> = ({ y = 125, start = -99, size = 44 }) => (
  <QCard y={y} start={start} size={size}>
    Four couples. Men and women alternate, no one next to their own partner. How many orders?
  </QCard>
);

const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <VCard start={s(0, 0.4)} />
      <Couples n={4} y={TOKY - 10} pitch={360} off={72} size={116} late={{ k: 3, t: s(0, 0.22) }} />
      <Chip x={560} y={780} start={s(0, 0.6)} color={GRN} size={38} cx>1. Man, woman, man, woman</Chip>
      <Chip x={1350} y={780} start={s(0, 0.7)} color={RED} size={38} cx>2. Partners never side by side</Chip>
      <SpotRow n={8} start={s(0, 0.5)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={120} />
    <RuleCards x1={40} x2={1240} y={400} w={640} h={250} start={-99} />
    <SmallCount scene={scene} top={345} />
  </>
);

const BAND_Y = 425;
const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const end = at(scene, 5, 0.93);
  const men = [0, 1, 2, 3];
  const MX = (k: number) => sx8(2 * k + 1);
  const WX = (k: number) => sx8(2 * k + 2);
  const dropFrom = (x: number) => ({ fx: x, fy: BAND_Y });
  return (
    <>
      <SpotRow n={8} start={-99} glow={[{ i: 2, from: s(1, 0.5), to: s(2, 0.0) }]} />
      {/* line 0 */}
      <Chip x={420} y={150} start={s(0, 0.15)} end={s(2, 0.0)} color={OK} size={50}>2 starts</Chip>
      <EqC y={140} x={1240} size={80} end={s(2, 0.0)} parts={[{ tex: '4 \\times 3 \\times 2 \\times 1 = 24', start: s(0, 0.55) }]} />
      <TextRow x={1250} y={240} w={500} size={44} color={VIO} start={s(0, 0.8)} end={s(2, 0.0)}>men's orders</TextRow>
      {/* line 1: men drop in */}
      {men.map((k) => (
        <Tok key={k} g="M" i={k} x={MX(k)} y={SY} size={110} fx={MX(k)} fy={330} mv={s(1, 0.12 + k * 0.08)} t0={s(1, 0.08 + k * 0.08)} />
      ))}
      {/* spot 2 candidates */}
      <Win from={s(1, 0.5)} to={s(2, 0.0)}>
        <Tok g="W" i={0} x={WX(0) - 195} y={BAND_Y} size={100} ghost />
        <Tok g="W" i={1} x={WX(0) - 65} y={BAND_Y} size={100} ghost />
        <Tok g="W" i={2} x={WX(0) + 65} y={BAND_Y} size={100} />
        <Tok g="W" i={3} x={WX(0) + 195} y={BAND_Y} size={100} />
        <XMark x={WX(0) - 195} y={BAND_Y} start={s(1, 0.6)} s={32} />
        <XMark x={WX(0) - 65} y={BAND_Y} start={s(1, 0.68)} s={32} />
      </Win>
      {/* line 2..3: if Sue in spot 2 */}
      <Win from={s(2, 0.05)} to={s(4, 0.0)}>
        <div style={{ position: 'absolute', left: 0, top: 150, width: 1920, textAlign: 'center', fontSize: 60, fontWeight: 900, color: AMB }}>If Sue in spot 2</div>
        <Tok g="W" i={2} x={WX(0)} y={SY} size={110} fx={WX(0)} fy={BAND_Y} mv={s(2, 0.12)} t0={s(2, 0.08)} />
        <Tok g="W" i={3} x={WX(2)} y={BAND_Y} size={100} ghost t0={s(2, 0.3)} end={s(3, 0.0)} />
        <Tok g="W" i={3} x={WX(3)} y={BAND_Y} size={100} ghost t0={s(2, 0.34)} end={s(3, 0.0)} />
        <XMark x={WX(2)} y={BAND_Y} start={s(2, 0.4)} s={30} end={s(3, 0.0)} />
        <XMark x={WX(3)} y={BAND_Y} start={s(2, 0.46)} s={30} end={s(3, 0.0)} />
        <Tok g="W" i={3} x={WX(1)} y={SY} size={110} fx={WX(1)} fy={BAND_Y} mv={s(2, 0.7)} t0={s(2, 0.64)} />
        {/* line 3: Mia and Lily in spots 6 and 8, then the other way round */}
        <Tok g="W" i={0} x={WX(2)} y={SY} size={110} fx={WX(2)} fy={BAND_Y} mv={s(3, 0.25)} t0={s(3, 0.2)} end={s(3, 0.62)} />
        <Tok g="W" i={1} x={WX(3)} y={SY} size={110} fx={WX(3)} fy={BAND_Y} mv={s(3, 0.3)} t0={s(3, 0.25)} end={s(3, 0.62)} />
        <Tok g="W" i={1} x={WX(2)} y={SY} size={110} t0={s(3, 0.64)} />
        <Tok g="W" i={0} x={WX(3)} y={SY} size={110} t0={s(3, 0.64)} />
      </Win>
      <TextRow x={960} y={222} size={60} color={OK} weight={900} start={s(3, 0.78)} end={s(4, 0.0)}>2 orders</TextRow>
      {/* line 4: if Tia in spot 2 */}
      <Win from={s(4, 0.05)} to={s(5, 0.0)}>
        <div style={{ position: 'absolute', left: 0, top: 150, width: 1920, textAlign: 'center', fontSize: 60, fontWeight: 900, color: BLU }}>If Tia in spot 2</div>
        <Tok g="W" i={3} x={WX(0)} y={SY} size={110} fx={WX(0)} fy={BAND_Y} mv={s(4, 0.1)} t0={s(4, 0.06)} />
        <Tok g="W" i={1} x={WX(1) - 65} y={BAND_Y} size={100} ghost t0={s(4, 0.2)} end={s(4, 0.5)} />
        <Tok g="W" i={2} x={WX(1) + 65} y={BAND_Y} size={100} ghost t0={s(4, 0.2)} end={s(4, 0.5)} />
        <XMark x={WX(1) - 65} y={BAND_Y} start={s(4, 0.28)} s={30} end={s(4, 0.5)} />
        <XMark x={WX(1) + 65} y={BAND_Y} start={s(4, 0.32)} s={30} end={s(4, 0.5)} />
        <Tok g="W" i={0} x={WX(1)} y={SY} size={110} fx={WX(1)} fy={BAND_Y} mv={s(4, 0.5)} t0={s(4, 0.42)} />
        <Tok g="W" i={1} x={WX(2)} y={SY} size={110} fx={WX(2)} fy={BAND_Y} mv={s(4, 0.66)} t0={s(4, 0.6)} />
        <Tok g="W" i={2} x={WX(3)} y={SY} size={110} fx={WX(3)} fy={BAND_Y} mv={s(4, 0.8)} t0={s(4, 0.74)} />
        <TextRow x={960} y={222} size={60} color={OK} weight={900} start={s(4, 0.88)}>1 order</TextRow>
      </Win>
      {/* line 5 */}
      <Win from={s(5, 0.0)}>
        <TextRow x={560} y={150} w={900} size={56} color={C.ink} start={s(5, 0.1)}>3 women's orders</TextRow>
        <EqC x={780} y={250} size={100} parts={[{ tex: '2 \\times 24 \\times 3', start: s(5, 0.4) }, { tex: '= 144', start: end, color: OK }]} />
        <Tok g="W" i={3} x={WX(0)} y={SY} size={110} />
        <Tok g="W" i={0} x={WX(1)} y={SY} size={110} />
        <Tok g="W" i={1} x={WX(2)} y={SY} size={110} />
        <Tok g="W" i={2} x={WX(3)} y={SY} size={110} />
      </Win>
      <Confetti x={1680} y={300} start={end} seed={5} />
      <Badge x={1680} y={300} value="144" start={end} size={92} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const card = (c: string): React.CSSProperties => ({ position: 'absolute', left: 190, width: 1540, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 46px', borderLeft: `14px solid ${c}`, fontSize: 54, fontWeight: 900, color: c, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' });
  return (
    <>
      <Win from={s(0, 0.05)} to={s(2, 0.0)}>
        <div style={{ ...card(GRN), top: 180, ...fadeUp(f, s(0, 0.1)) }}>Two groups alternate? Pick which group starts.</div>
        <div style={{ position: 'absolute', left: 190, top: 330, width: 1540, display: 'flex', justifyContent: 'center', opacity: ease(f, s(0, 0.5), 12) }}>
          <Tex tex="\times\; 2" size={110} color={OK} />
        </div>
      </Win>
      <Win from={s(1, 0.05)} to={s(2, 0.0)}>
        <div style={{ ...card(VIO), top: 500, ...fadeUp(f, s(1, 0.1)) }}>Count one group's orders.</div>
        <div style={{ ...card(AMB), top: 650, ...fadeUp(f, s(1, 0.45)) }}>Check how the rules pin down the other group.</div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-start': Sol1Start,
  'sol1-men': Sol1Men,
  'sol1-women': Sol1Women,
  'sol1-why': Sol1Why,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): three couples above the six-spot row, a M W strip under it. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Think it’s', <span key="n" style={{ color: RED }}>72?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {range(3).map((k) => (
        <div key={k}>
          <Tok g="M" i={k} x={110 + k * 220 - 52} y={100} size={100} />
          <Tok g="W" i={k} x={110 + k * 220 + 52} y={100} size={100} />
          <Heart x={110 + k * 220} y={100} start={-99} s={1.1} />
        </div>
      ))}
      {range(6).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 12 + k * 108, top: 250, width: 90, height: 120, boxSizing: 'border-box', borderRadius: 22, border: '6px dashed #c4c9d6', background: 'rgba(255,255,255,0.8)' }} />
      ))}
      {range(6).map((k) => (
        <Mini key={k} g={k % 2 === 0 ? 'M' : 'W'} x={57 + k * 108} y={440} size={78} t={-99} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
