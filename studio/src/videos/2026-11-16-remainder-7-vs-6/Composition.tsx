import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-16-remainder-7-vs-6';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const WIN = C.primary; // remainder by 7 bigger
const OK = C.green;
const RED = C.red;
const V7 = C.violet; // remainder by 7
const A6 = C.amber; // remainder by 6
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---------- helpers ----------
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean; t?: number; out?: number }> = ({ x, y, tex, size = 64, color = INK, center, t, out }) => {
  const el = (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return t === undefined ? el : <H t={t} out={out}>{el}</H>;
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; bg?: string }> = ({ x, y, w, children, border, size = 50, t = 0, out, bg = C.card }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '20px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; opacity?: number }> = ({ x, y, text, color = INK, size = 52, anchor = 'middle', weight = 900, opacity = 1 }) => (
  <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" opacity={opacity}>
    {text}
  </text>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const sp = (c: string) => (t: React.ReactNode) => <span style={{ color: c }}>{t}</span>;
const v7 = sp(V7);
const a6 = sp(A6);
const grn = sp(OK);
const redt = sp(RED);

// ---------- the question ----------
const CHOICES = [38, 42, 45, 48, 50];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; pulses?: number[] }> = ({ x, y, size = 50, start = () => -100, pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const pl = pulses ? pulse(f, pulses[i]) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: pl > 0.02 ? `rgba(12,194,129,${0.18 * pl})` : C.card, border: `4px solid ${pl > 0.02 ? `rgba(12,194,129,${pl})` : 'transparent'}`, borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * pl})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m1?: number; m2?: number }> = ({ x, y, w, size = 52, m1 = 100000, m2 = 100000 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    For how many whole numbers <Mark on={m1}>from 1 to 100</Mark> is <Mark on={m2}>the remainder when divided by 7 greater than the remainder when divided by 6</Mark>?
  </div>
);
const VCard: React.FC<{ x: number; y: number; w: number; size?: number }> = ({ x, y, w, size = 50 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    From 1 to 50, for how many whole numbers is the remainder when divided by 5 greater than the remainder when divided by 4?
  </div>
);

// ---------- Figure A: the table ----------
type Kind = 'win' | 'lose' | 'tie';
const kindOf = (n: number, cols: number): Kind => {
  const r = Math.floor(n / cols);
  return r === 0 ? 'tie' : n % cols < r ? 'win' : 'lose';
};
const KFILL: Record<Kind, string> = { win: 'rgba(12,194,129,0.88)', lose: 'rgba(239,67,67,0.22)', tie: '#d9d9d9' };
const KSTROKE: Record<Kind, string> = { win: '#0aa36c', lose: C.red, tie: '#b9b9b9' };

type GridProps = {
  cols: number;
  rows: number; // number of rows (row 0 included)
  x0?: number;
  y0?: number;
  cw?: number;
  ch?: number;
  px?: number;
  py?: number;
  appear: (n: number) => number; // frame the cell appears
  color?: (n: number) => number | null; // frame it takes its final colour
  pulse?: (n: number, f: number) => number | undefined; // frame a pulse starts for cell n (may depend on the current frame)
  nums?: boolean;
  slot?: number; // frame the dashed slot at cell 0 appears
  drop?: { t: number; text: string; morph?: { t: number; text: string } };
  scale?: number; // scale about (x0, y0)
  fs?: number;
  header?: { t: number; label?: boolean };
  hdrSize?: number;
  children?: React.ReactNode;
};
const Grid: React.FC<GridProps> = ({ cols, rows, x0 = 100, y0 = 170, cw = 120, ch = 84, px = 130, py = 94, appear, color, pulse: pulseFn, slot, drop, scale = 1, fs = 48, header, hdrSize = 44, nums = true, children }) => {
  const f = useCurrentFrame();
  const cell = (n: number) => ({ x: x0 + px * (n % cols), y: y0 + py * Math.floor(n / cols) });
  const total = cols * rows;
  return (
    <g transform={`translate(${x0} ${y0}) scale(${scale}) translate(${-x0} ${-y0})`}>
      {header && (
        <g opacity={ease(f, header.t, 12)}>
          {rng(cols).map((c) => (
            <Lbl key={c} x={x0 + px * c + cw / 2} y={y0 - 24} text={String(c)} color={A6} size={hdrSize} />
          ))}
          {header.label !== false && <Lbl x={x0 + px * cols - (px - cw) + 18} y={y0 - 24} text={`÷ ${cols} leaves`} color={A6} size={hdrSize} anchor="start" />}
        </g>
      )}
      {slot !== undefined && (
        <g opacity={ease(f, slot, 12)}>
          <rect x={x0} y={y0} width={cw} height={ch} rx={14} fill="none" stroke="#9aa1b0" strokeWidth={3} strokeDasharray="10 9" />
        </g>
      )}
      {drop && ease(f, drop.t, 14) > 0 && (() => {
        const p = ease(f, drop.t, 16);
        const m = drop.morph ? ease(f, drop.morph.t, 12) : 0;
        return (
          <g transform={`translate(0 ${-(1 - p) * 90})`} opacity={p}>
            <rect x={x0} y={y0} width={cw} height={ch} rx={14} fill={KFILL.tie} stroke={KSTROKE.tie} strokeWidth={3} />
            {nums && <Lbl x={x0 + cw / 2} y={y0 + ch / 2 + 2} text={drop.text} size={fs} color={INK} opacity={1 - m} />}
            {nums && drop.morph && <Lbl x={x0 + cw / 2} y={y0 + ch / 2 + 2} text={drop.morph.text} size={fs} color={INK} opacity={m} />}
          </g>
        );
      })()}
      {rng(total - 1).map((i) => {
        const n = i + 1;
        const a = ease(f, appear(n), 10);
        if (a <= 0) return null;
        const { x, y } = cell(n);
        const k = kindOf(n, cols);
        const ct = color ? color(n) : null;
        const cp = ct === null ? 0 : ease(f, ct, 10);
        const pst = pulseFn ? pulseFn(n, f) : undefined;
        const pl = pst === undefined ? 0 : pulse(f, pst);
        const sc = 1 + 0.14 * pl;
        return (
          <g key={n} opacity={a} transform={`translate(${x + cw / 2} ${y + ch / 2}) scale(${sc}) translate(${-(x + cw / 2)} ${-(y + ch / 2)})`}>
            <rect x={x} y={y} width={cw} height={ch} rx={14} fill="#fff" stroke={INK} strokeWidth={1.5} />
            {cp > 0 && <rect x={x} y={y} width={cw} height={ch} rx={14} fill={KFILL[k]} stroke={KSTROKE[k]} strokeWidth={3} opacity={cp} />}
            {pl > 0.02 && <rect x={x - 4} y={y - 4} width={cw + 8} height={ch + 8} rx={18} fill="none" stroke={INK} strokeWidth={5} opacity={pl} />}
            {nums && <Lbl x={x + cw / 2} y={y + ch / 2 + 2} text={String(n)} size={fs} color={k === 'win' && cp > 0.5 ? '#fff' : INK} />}
          </g>
        );
      })}
      {children}
    </g>
  );
};

/** Row-count chip (inside the grid group): sits just right of row r. */
const RowChip: React.FC<{ r: number; text: string; t: number; color?: string; x?: number; y0?: number; py?: number; ch?: number }> = ({ r, text, t, color = OK, x = 895, y0 = 170, py = 94, ch = 84 }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  const cy = y0 + py * r + ch / 2;
  return (
    <g transform={`translate(${x + 36} ${cy}) scale(${s})`}>
      <rect x={-36} y={-34} width={72} height={68} rx={20} fill={color} />
      <Lbl x={0} y={2} text={text} color="#fff" size={50} />
    </g>
  );
};

const Outline: React.FC<{ d: string; t: number; color?: string; out?: number; width?: number }> = ({ d, t, color = V7, out, width = 7 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeDasharray="22 12" opacity={o} />;
};

// outlines in Figure A grid coordinates (x0 100, y0 170)
const OUT_16 = 'M226 165 L874 165 L874 352 L744 352 L744 446 L96 446 L96 260 L226 260 Z'; // numbers 1..16
const OUT_21 = 'M226 165 L874 165 L874 447 L614 447 L614 540 L96 540 L96 260 L226 260 Z'; // numbers 1..21
const OUT_ALL = 'M92 160 L878 160 L878 822 L92 822 Z';

const INTRO_Q = { x: 90, y: 165, w: 1740 };

// win cells of the 7x6 table
const WINS = rng(42).filter((n) => kindOf(n, 6) === 'win');

// ---------- intro ----------
const Duel: React.FC<{ x: number; y: number; t?: number; q?: boolean }> = ({ x, y, t = -100, q = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12);
  const chip = (cx: number, tex: string, col: string) => (
    <div style={{ position: 'absolute', left: cx - 230, top: y, width: 460, height: 130, boxSizing: 'border-box', background: C.card, border: `6px solid ${col}`, borderRadius: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 74, fontWeight: 900, color: col }}>
      {tex}
    </div>
  );
  return (
    <div style={{ opacity: o, position: 'absolute', left: x - 960, top: 0, width: 1920, height: 1080 }}>
      {chip(960 - 330, 'n ÷ 7', V7)}
      {chip(960 + 330, 'n ÷ 6', A6)}
      {q && <div style={{ position: 'absolute', left: 960 - 60, top: y + 14, width: 120, textAlign: 'center', fontSize: 100, fontWeight: 900, color: INK }}>?</div>}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard {...INTRO_Q} />
      <ChoiceRow x={90} y={380} size={50} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 530, textAlign: 'center', fontSize: 74, fontWeight: 900, color: A6 }}>Which remainder is bigger more often?</div>
      <Duel x={960} y={650} t={s(0, 0.45)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ps = [0.05, 0.2, 0.35, 0.6, 0.85].map((t) => s(3, t));
  return (
    <>
      <QCard {...INTRO_Q} m1={s(2, 0.05)} m2={s(2, 0.45)} />
      <ChoiceRow x={90} y={380} size={50} pulses={ps} />
      <Duel x={960} y={650} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 530, textAlign: 'center', fontSize: 74, fontWeight: 900, color: A6 }}>Which remainder is bigger more often?</div>
    </>
  );
};

// ---------- asked ----------
const Example: React.FC<{ x: number; n: string; a: string; b: string; rel: string; relColor: string; verdict: string; vColor: string; tn: number; ta: number; tb: number; tr: number; tv: number }> = ({ x, n, a, b, rel, relColor, verdict, vColor, tn, ta, tb, tr, tv }) => {
  return (
    <>
      <H t={tn}>
        <div style={{ position: 'absolute', left: x, top: 190, width: 530, height: 560, boxSizing: 'border-box', background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
        <div style={{ position: 'absolute', left: x, top: 210, width: 530, textAlign: 'center', fontSize: 120, fontWeight: 900, color: INK }}>{n}</div>
      </H>
      <H t={ta}>
        <div style={{ position: 'absolute', left: x + 30, top: 365, width: 470, textAlign: 'center', fontSize: 48, fontWeight: 800, color: V7 }}>÷ 7 leaves <span style={{ fontSize: 64 }}>{a}</span></div>
      </H>
      <H t={tb}>
        <div style={{ position: 'absolute', left: x + 30, top: 450, width: 470, textAlign: 'center', fontSize: 48, fontWeight: 800, color: A6 }}>÷ 6 leaves <span style={{ fontSize: 64 }}>{b}</span></div>
      </H>
      <H t={tr}>
        <div style={{ position: 'absolute', left: x + 30, top: 545, width: 470, textAlign: 'center', fontSize: 80, fontWeight: 900, color: relColor }}>{rel}</div>
      </H>
      <H t={tv}>
        <div style={{ position: 'absolute', left: x + 30, top: 650, width: 470, textAlign: 'center', fontSize: 54, fontWeight: 900, color: vColor }}>{verdict}</div>
      </H>
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Example x={80} n="20" a="6" b="2" rel="6 > 2" relColor={OK} verdict="✓ counts" vColor={OK} tn={s(0, 0.02)} ta={s(0, 0.3)} tb={s(0, 0.65)} tr={s(1, 0.1)} tv={s(1, 0.6)} />
      <Example x={695} n="9" a="2" b="3" rel="2 < 3" relColor={RED} verdict="✗ no" vColor={RED} tn={s(2, 0.0)} ta={s(2, 0.08)} tb={s(2, 0.14)} tr={s(2, 0.22)} tv={s(2, 0.3)} />
      <Example x={1310} n="3" a="3" b="3" rel="3 = 3" relColor={C.muted} verdict="tie ✗" vColor={C.muted} tn={s(2, 0.45)} ta={s(2, 0.52)} tb={s(2, 0.58)} tr={s(2, 0.68)} tv={s(2, 0.8)} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={165} w={1200} />
    <ChoiceRow x={90} y={470} size={50} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={90} y={165} w={1200} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);


// ---------- sol1-start ----------
const ALL = () => -100; // fully coloured from frame 0 (a scene that continues the table)

const StripRow: React.FC<{ y: number; label: string; color: string; vals: string[]; ts: number[]; size?: number; labelSize?: number }> = ({ y, label, color, vals, ts, size = 58, labelSize = 38 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={980} y={y - 40} width={880} height={80} rx={18} fill="#fff" stroke={C.line} strokeWidth={3} />
      <Lbl x={1000} y={y + 2} text={label} color={color} size={labelSize} anchor="start" weight={800} />
      {vals.map((v, i) => (
        <Lbl key={i} x={SC(i)} y={y + 3} text={v} color={color} size={size} opacity={ease(f, ts[i], 8)} />
      ))}
    </g>
  );
};
const SC = (i: number) => 1200 + 150 * i + 75; // strip column centre

const PanelNum: React.FC<{ n: string; a: string; b: string; ta: number; tb: number; tv: number; vText: string; vColor: string; t0: number; out: number }> = ({ n, a, b, ta, tb, tv, vText, vColor, t0, out }) => (
  <>
    <H t={t0} out={out}>
      <div style={{ position: 'absolute', left: 1010, top: 200, fontSize: 76, fontWeight: 900, color: INK, background: C.card, borderRadius: 20, padding: '0 28px', border: `4px solid ${INK}` }}>{n}</div>
    </H>
    <Tag x={1150} y={202} t={ta} out={out} size={48} color={V7}>÷ 7 leaves {a}</Tag>
    <Tag x={1150} y={262} t={tb} out={out} size={48} color={A6}>÷ 6 leaves {b}</Tag>
    <Tag x={1560} y={222} t={tv} out={out} size={56} color={vColor}>{vText}</Tag>
  </>
);

const SolStart: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const appear = (n: number) => {
    if (n <= 5) return s(0, 0.12 + 0.08 * (n - 1));
    if (n === 6) return s(1, 0.05);
    if (n === 7) return s(2, 0.05);
    const r = Math.floor(n / 6);
    return s(3, 0.12 + 0.13 * (r - 1));
  };
  const color = (n: number) => (n <= 5 ? s(0, 0.12 + 0.08 * (n - 1)) + 10 : n === 6 ? s(1, 0.7) : n === 7 ? s(2, 0.7) : null);
  return (
    <>
      <Stage>
        <G t={s(0, 0.4)} out={s(3, 0)}>
          <rect x={980} y={190} width={880} height={200} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
        </G>
        <Grid cols={6} rows={7} appear={appear} color={color} slot={s(0, 0.4)} header={{ t: s(3, 0.1) }} />
        <G t={s(4, 0.0)}>
          <StripRow y={235} label="n" color={INK} vals={['18', '19', '20', '21']} ts={[s(4, 0.05), s(4, 0.12), s(4, 0.2), s(6, 0.1)]} />
          <StripRow y={325} label="÷ 7 leaves" color={V7} vals={['4', '5', '6', '0']} ts={[s(4, 0.38), s(4, 0.47), s(4, 0.55), s(6, 0.3)]} />
          <StripRow y={415} label="÷ 6 leaves" color={A6} vals={['0', '1', '2', '3']} ts={[s(4, 0.7), s(4, 0.78), s(4, 0.86), s(6, 0.55)]} />
        </G>
        {[0, 1, 2].map((i) => (
          <G key={i} t={s(5, 0.1 + 0.1 * i)}>
            <Lbl x={SC(i)} y={505} text=">" color={OK} size={70} />
          </G>
        ))}
        <G t={s(6, 0.8)}>
          <Lbl x={SC(3)} y={505} text="<" color={RED} size={70} />
        </G>
        <G t={s(5, 0.5)}>
          <path d="M1210 548 L1210 566 L1640 566 L1640 548" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </G>
        {[1, 2].map((i) =>
          [325, 415].map((y, k) => (
            <G key={`${i}${k}`} t={s(5, 0.15 + 0.12 * i)}>
              <rect x={1200 + 150 * i - 38} y={y - 24} width={76} height={48} rx={24} fill="#fff" stroke={k ? A6 : V7} strokeWidth={3} />
              <Lbl x={1200 + 150 * i} y={y + 2} text="+1" color={k ? A6 : V7} size={36} />
            </G>
          )),
        )}
        <G t={s(6, 0.35)}>
          <path d={`M${SC(2) + 6} 296 Q ${SC(2) + 55} 262 ${SC(3) - 14} 294`} stroke={V7} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M${SC(3) - 30} 282 L${SC(3) - 12} 295 L${SC(3) - 34} 302`} stroke={V7} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </G>
      </Stage>
      <Tag x={1010} y={235} t={s(0, 0.55)} out={s(1, 0.0)} size={60} color={C.muted}>1 to 5: ties</Tag>
      <PanelNum n="6" a="6" b="0" ta={s(1, 0.35)} tb={s(1, 0.55)} tv={s(1, 0.85)} vText="win" vColor={OK} t0={s(1, 0.3)} out={s(2, 0.0)} />
      <PanelNum n="7" a="0" b="1" ta={s(2, 0.3)} tb={s(2, 0.45)} tv={s(2, 0.8)} vText="7 loses" vColor={RED} t0={s(2, 0.05)} out={s(3, 0.0)} />
      <Tag x={1010} y={326} t={s(2, 0.6)} out={s(3, 0)} size={44} color={V7}>6 → 0: starts over</Tag>
      <Tag x={1425} y={576} t={s(5, 0.5)} size={46} color={INK} center>same gap</Tag>
      <Tag x={1010} y={640} t={s(6, 0.85)} size={50} color={RED}>starts over → behind</Tag>
    </>
  );
};

// ---------- sol1-rows ----------
const rowOf = (n: number) => Math.floor(n / 6);
const LOSE = rng(42).filter((n) => kindOf(n, 6) === 'lose');
const SolRows: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const rowT = (r: number) => (r === 1 ? s(0, 0.25) : r === 2 ? s(1, 0.3) : s(3, 0.1 + 0.2 * (r - 3)));
  const color = (n: number) => (n <= 5 ? -100 : rowT(rowOf(n)) + (kindOf(n, 6) === 'win' ? 0 : 8));
  const chipT = [0, s(0, 0.8), s(1, 0.85), s(4, 0.45), s(4, 0.55), s(4, 0.65), s(4, 0.75)];
  return (
    <>
      <Stage>
        <Grid cols={6} rows={7} appear={() => -100} color={color} slot={-100} header={{ t: -100 }} pulse={(n) => (n >= 6 && kindOf(n, 6) === 'win' ? s(5, 0.5) : undefined)}>
          {[1, 2, 3, 4, 5, 6].map((r) => (
            <RowChip key={r} r={r} text={String(r)} t={chipT[r]} />
          ))}
          <G t={s(1, 0.55)}>
            <circle cx={100 + 130 * 2 + 108} cy={170 + 94 * 2 + 10} r={20} fill={V7} />
            <Lbl x={100 + 130 * 2 + 108} y={170 + 94 * 2 + 12} text="↺" color="#fff" size={26} />
          </G>
        </Grid>
        {[6, 5, 4, 3, 2, 1].map((v, i) => (
          <G key={i} t={s(2, 0.55 + 0.07 * i)}>
            <Lbl x={58} y={170 + 94 * (i + 1) + 44} text={String(v)} color={V7} size={52} />
            {i < 5 && <Lbl x={58} y={170 + 94 * (i + 1) + 91} text="−1" color={V7} size={28} weight={800} />}
          </G>
        ))}
        <G t={s(4, 0.9)}>
          <Lbl x={1030} y={776} text="up to 41" color={C.muted} size={50} anchor="start" />
        </G>
      </Stage>
      <Tx x={1010} y={250} tex="+6 \;=\; +7 \;-\; 1" size={80} t={s(2, 0.3)} out={s(4, 0.0)} />
      <Tag x={1010} y={380} t={s(2, 0.75)} out={s(4, 0)} size={44} color={V7}>row starts, ÷ 7 leaves</Tag>
      <Tx x={1010} y={320} tex="1+2+3+4+5+6\;=\;21" size={60} t={s(5, 0.1)} />
    </>
  );
};

// ---------- sol1-repeat ----------
const S2 = 0.78;
const P = (x: number, y: number): [number, number] => [100 + (x - 100) * S2, 170 + (y - 170) * S2];
const SolRepeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const sc = 1 - (1 - S2) * ease(f, s(3, 0.0), 22);
  const pulse = (n: number) => ([6, 12, 13].includes(n) ? s(5, 0.5) : n === 1 ? s(1, 0.6) : undefined);
  return (
    <>
      <Confetti x={1690} y={720} start={s(6, 0.82)} seed={7} />
      <Stage>
        <Grid cols={6} rows={7} appear={() => -100} color={ALL} slot={-100} header={{ t: -100 }} scale={sc} drop={{ t: s(0, 0.05), text: '42' }} pulse={pulse}>
          <Outline d={OUT_ALL} t={s(2, 0.1)} out={s(3, 0.0)} />
          <Outline d={OUT_16} t={s(4, 0.5)} color={A6} />
        </Grid>
        <G t={s(4, 0.45)}>
          <path d="M800 560 L716 300" stroke={A6} strokeWidth={7} strokeLinecap="round" fill="none" />
          <path d="M716 300 L718 332 M716 300 L744 318" stroke={A6} strokeWidth={7} strokeLinecap="round" fill="none" />
        </G>
      </Stage>
      <Tx x={1010} y={170} tex="42=6\times7=7\times6" size={72} t={s(0, 0.25)} out={s(1, 0)} />
      <Tag x={1010} y={270} t={s(0, 0.6)} out={s(1, 0)} size={50} color={V7}>÷ 7 leaves 0</Tag>
      <Tag x={1010} y={336} t={s(0, 0.7)} out={s(1, 0)} size={50} color={A6}>÷ 6 leaves 0</Tag>
      <Tag x={1010} y={412} t={s(0, 0.88)} out={s(1, 0)} size={56} color={C.muted}>tie</Tag>
      <Tx x={1010} y={200} tex="1+42=43" size={80} t={s(1, 0.2)} out={s(2, 0)} />
      <Tag x={1010} y={320} t={s(1, 0.6)} out={s(2, 0)} size={50} color={INK}>same remainders as 1</Tag>
      <Tag x={1010} y={200} t={s(2, 0.15)} out={s(3, 0)} size={64} color={V7}>block of 42 numbers</Tag>
      <Tag x={1010} y={310} t={s(2, 0.55)} out={s(3, 0)} size={72} color={OK}>21 wins</Tag>
      <Card x={800} y={165} w={560} size={52} t={s(3, 0.15)} out={s(6, 0)} border={OK}>1 to 42 → <span style={{ color: OK }}>21</span></Card>
      <Card x={800} y={290} w={560} size={52} t={s(3, 0.45)} out={s(6, 0)} border={OK}>43 to 84 → <span style={{ color: OK }}>21</span></Card>
      <Tx x={820} y={415} tex="21+21=42" size={72} t={s(3, 0.8)} />
      <Card x={800} y={505} w={700} size={52} t={s(4, 0.1)} border={A6}>85 to 100 <span style={{ color: C.muted, fontSize: 40 }}>(16 numbers)</span></Card>
      <Tag x={800} y={625} t={s(4, 0.7)} out={s(6, 0)} size={46} color={A6}>acts like 1 to 16</Tag>
      <Card x={1540} y={505} w={190} size={56} t={s(5, 0.85)} border={OK}>+3</Card>
      <H t={s(6, 0.05)}>
        <div style={{ position: 'absolute', left: 800, top: 665, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="42+3" size={104} />
          <div style={{ opacity: ease(f, s(6, 0.55), 6), transform: `scale(${0.6 + 0.4 * pop(f, s(6, 0.55))})`, transformOrigin: 'left center' }}>
            <Tex tex="=\,45" size={110} color={OK} />
          </div>
        </div>
      </H>
      <Answer x={1690} y={750} value="C" start={s(6, 0.82)} chime={CHIME} />
    </>
  );
};

// ---------- sol2 ----------
const SolPartner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pulse = (n: number, fr: number) => {
    if (n === 6 || n === 35) return fr >= s(4, 0) ? s(4, 0.05) : fr >= s(3, 0) ? s(3, 0.5) : undefined;
    return undefined;
  };
  const rot = 180 * ease(f, s(9, 0.3), 55);
  return (
    <>
      <Stage>
        <Grid cols={6} rows={7} appear={() => -100} color={ALL} slot={-100} header={{ t: -100 }} drop={{ t: -100, text: '42', morph: { t: s(2, 0.35), text: '0' } }} pulse={pulse} />
        {/* pair 6 and 35 */}
        {ease(f, s(3, 0.5), 20) > 0 && (
          <g opacity={ease(f, s(3, 0.5), 20) * fadeTo(f, s(4, 0.0), 0, 12)}>
            <path d="M160 306 C 520 180, 800 330, 810 682" stroke={V7} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray="14 12" opacity={0.7} />
          </g>
        )}
        <G t={s(3, 0.5)} out={s(6, 0)}>
          <rect x={96} y={260} width={128} height={92} rx={18} fill="none" stroke={V7} strokeWidth={8} />
          <rect x={746} y={636} width={128} height={92} rx={18} fill="none" stroke={V7} strokeWidth={8} />
        </G>
        {/* the 180-degree turn of the winners */}
        {ease(f, s(9, 0.1), 12) > 0 && (
          <g opacity={ease(f, s(9, 0.1), 12)} transform={`rotate(${rot} 485 494)`}>
            {WINS.map((n) => (
              <rect key={n} x={100 + 130 * (n % 6)} y={170 + 94 * Math.floor(n / 6)} width={120} height={84} rx={14} fill="rgba(12,194,129,0.55)" stroke="#fff" strokeWidth={5} />
            ))}
          </g>
        )}
      </Stage>
      <H t={s(0, 0.1)} out={s(6, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 168, background: V7, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 900 }}>Partner trick</div>
      </H>
      <Tx x={1000} y={255} tex="21\;?" size={100} t={s(0, 0.55)} out={s(1, 0)} />
      <H t={s(1, 0.1)} out={s(6, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 262, fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
          lead = {v7('(÷ 7 leaves)')} − {a6('(÷ 6 leaves)')}
        </div>
      </H>
      <Tag x={1000} y={325} t={s(1, 0.65)} out={s(6, 0)} size={44} color={OK}>counts when lead &gt; 0</Tag>
      <Tag x={1000} y={385} t={s(2, 0.4)} out={s(6, 0)} size={52} color={INK}>block: 0 to 41</Tag>
      <Tx x={1000} y={445} tex="6+35=41" size={68} t={s(3, 0.55)} out={s(6, 0)} />
      <H t={s(4, 0.15)} out={s(6, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 530, fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>
          lead of 6: <Tex tex="6-0=6" size={56} />
        </div>
      </H>
      <H t={s(4, 0.55)} out={s(6, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 592, fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>
          lead of 35: <Tex tex="0-5=-5" size={56} />
        </div>
      </H>
      <Tx x={1000} y={658} tex="6+(-5)=1" size={68} t={s(5, 0.1)} out={s(6, 0)} />
      <Tag x={1000} y={778} t={s(5, 0.55)} out={s(6, 0)} size={44} color={INK}>every pair: lead + lead = 1</Tag>
      <Tx x={1000} y={190} tex="41=5\times7+6" size={72} t={s(6, 0.2)} out={s(8, 0)} />
      <Tag x={1000} y={285} t={s(6, 0.6)} out={s(8, 0)} size={44} color={V7}>partners' ÷ 7 leaves add to 6</Tag>
      <Tx x={1000} y={380} tex="41=6\times6+5" size={72} t={s(7, 0.2)} out={s(8, 0)} />
      <Tag x={1000} y={475} t={s(7, 0.6)} out={s(8, 0)} size={44} color={A6}>partners' ÷ 6 leaves add to 5</Tag>
      <Tx x={1000} y={200} tex="6-5=1" size={80} t={s(8, 0.12)} out={s(9, 0)} />
      <Tag x={1000} y={300} t={s(8, 0.5)} out={s(9, 0)} size={52} color={INK}>lead + lead = 1</Tag>
      <Tag x={1000} y={380} t={s(8, 0.75)} out={s(9, 0)} size={46} color={OK}>exactly one lead is above 0</Tag>
      <Tag x={1000} y={200} t={s(9, 0.2)} size={60} color={INK}>42 numbers</Tag>
      <Tag x={1000} y={280} t={s(9, 0.5)} size={60} color={V7}>→ 21 pairs</Tag>
      <Tag x={1000} y={360} t={s(9, 0.78)} size={60} color={OK}>→ 21 wins</Tag>
      <Card x={1000} y={520} w={860} size={40} t={s(10, 0.35)} border={V7}>
        next-door divisors (like 12 and 11)
        <div style={{ color: C.muted }}>table too big to draw</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const S3 = 0.8;
const TP = (x: number, y: number): [number, number] => [100 + (x - 100) * S3, 170 + (y - 170) * S3];
const HEAD = 80;
const RH = 70; // body row pitch
// a card grows by one row each time `rows[i]` is reached; it collapses to its header at tCol
type TrapDef = { letter: string; val: string; tIn: number; tCol: number; rows: number[]; body: React.ReactNode };
const TrapStack: React.FC<{ cards: TrapDef[]; x: number; w: number; y0: number }> = ({ cards, x, w, y0 }) => {
  const f = useCurrentFrame();
  let y = y0;
  return (
    <>
      {cards.map((c, i) => {
        const fullH = HEAD + 14 + c.rows.reduce((a, t) => a + RH * ease(f, t - 6, 10), 0);
        const h = fullH - (fullH - HEAD) * ease(f, c.tCol, 14);
        const top = y;
        y += h + 12;
        const o = ease(f, c.tIn, 12);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top, width: w, height: h, boxSizing: 'border-box', overflow: 'hidden', background: '#fff6f6', border: `5px solid ${RED}`, borderRadius: 26, opacity: o, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
            <div style={{ height: HEAD - 8, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', fontSize: 54, fontWeight: 900 }}>
              <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 20px' }}>{c.letter}</span>
              <span>{c.val}</span>
              <span style={{ color: RED, fontSize: 52 }}>✗</span>
            </div>
            <div style={{ position: 'absolute', left: 0, top: HEAD - 8, width: w, opacity: 1 - ease(f, c.tCol, 14) }}>{c.body}</div>
          </div>
        );
      })}
    </>
  );
};
const Line: React.FC<{ y: number; t: number; children: React.ReactNode }> = ({ y, t, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 30, top: y, whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, ...fadeUp(f, t, 12) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pulse = (n: number, fr: number) => {
    if (fr >= s(7, 0.5) && fr < s(8, 0) && [7, 8, 9, 10, 11, 14, 15, 16].includes(n)) return s(7, 0.5);
    if (fr >= s(6, 0.1) && fr < s(7, 0) && kindOf(n, 6) === 'lose') return s(6, 0.1);
    if (fr >= s(3, 0.4) && fr < s(4, 0) && [6, 12, 13, 18, 19, 20].includes(n)) return s(3, 0.4);
    return undefined;
  };
  const cards: TrapDef[] = [
    {
      letter: 'B', val: '42', tIn: s(0, 0.1), tCol: s(1, 0), rows: [s(0, 0.55), s(0, 0.75)],
      body: (
        <>
          <Line y={0} t={s(0, 0.55)}>stopped at 84</Line>
          <Line y={RH} t={s(0, 0.75)}>
            <span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>85 to 100</span> <span style={{ color: C.muted }}>16 numbers</span>
          </Line>
        </>
      ),
    },
    {
      letter: 'E', val: '50', tIn: s(1, 0.1), tCol: s(3, 0), rows: [s(1, 0.5), s(1, 0.8), s(2, 0.15), s(2, 0.55), s(2, 0.8)],
      body: (
        <>
          <Line y={0} t={s(1, 0.5)}><Tex tex="100\div2=50" size={54} /></Line>
          <Line y={RH} t={s(1, 0.8)}>half of each block wins</Line>
          <Line y={RH * 2} t={s(2, 0.15)}>full blocks: half <span style={{ color: OK }}>✓</span></Line>
          <Line y={RH * 3} t={s(2, 0.55)}>leftover 16: 3 wins, not 8</Line>
          <Line y={RH * 4} t={s(2, 0.8)}><Tex tex="16\div2=8" size={54} /></Line>
        </>
      ),
    },
    {
      letter: 'D', val: '48', tIn: s(3, 0.1), tCol: s(5, 0), rows: [s(3, 0.45), s(4, 0.45), s(4, 0.8)],
      body: (
        <>
          <Line y={0} t={s(3, 0.45)}>
            <span style={{ background: OK, color: '#fff', borderRadius: 18, padding: '2px 22px' }}>6 wins</span>
          </Line>
          <div style={{ position: 'absolute', left: 280, top: 2, opacity: ease(f, s(3, 0.8), 12) }}><Tex tex="42+6=48" size={58} /></div>
          <Line y={RH} t={s(4, 0.45)}><Tex tex="2\tfrac12\times42=105\text{ numbers}" size={54} /></Line>
          <Line y={RH * 2} t={s(4, 0.8)}><Tex tex="105>100" size={54} color={RED} /></Line>
        </>
      ),
    },
    {
      letter: 'A', val: '38', tIn: s(5, 0.1), tCol: s(8, 0), rows: [s(5, 0.55), s(6, 0.75), s(7, 0.15), s(7, 0.85)],
      body: (
        <>
          <Line y={0} t={s(5, 0.55)}>flipped: ÷ 6 remainder bigger</Line>
          <Line y={RH} t={s(6, 0.75)}><Tex tex="=\,15\text{ per block}" size={54} color={RED} /></Line>
          <div style={{ position: 'absolute', left: 30, top: RH * 2, opacity: ease(f, s(7, 0.15), 12) }}><Tex tex="2\times15=30" size={58} /></div>
          <div style={{ position: 'absolute', left: 430, top: RH * 2, opacity: ease(f, s(7, 0.55), 12) }}><Tex tex="+\,8" size={58} color={RED} /></div>
          <div style={{ position: 'absolute', left: 30, top: RH * 3, opacity: ease(f, s(7, 0.85), 12) }}><Tex tex="30+8=38" size={64} /></div>
        </>
      ),
    },
  ];
  const chipX = TP(880, 0)[0];
  return (
    <>
      <Stage>
        <Grid cols={6} rows={7} appear={() => -100} color={ALL} slot={-100} header={{ t: -100 }} drop={{ t: -100, text: '42' }} scale={S3} fs={60} hdrSize={56} pulse={pulse}>
          <Outline d={OUT_21} t={s(3, 0.3)} out={s(4, 0)} color={V7} />
          <Outline d={OUT_16} t={s(7, 0.05)} out={s(8, 0)} color={A6} />
        </Grid>
        {[1, 2, 3, 4, 5].map((r) => {
          const t = s(6, 0.45 + 0.1 * (r - 1));
          const q = pop(f, t);
          const cy = TP(0, 170 + 94 * r + 42)[1];
          return q > 0 ? (
            <g key={r} transform={`translate(${chipX + 28} ${cy}) scale(${q})`}>
              <rect x={-28} y={-30} width={56} height={60} rx={16} fill={RED} />
              <Lbl x={0} y={2} text={String(r === 1 ? 5 : r === 2 ? 4 : r === 3 ? 3 : r === 4 ? 2 : 1)} color="#fff" size={46} />
            </g>
          ) : null;
        })}
      </Stage>
      <TrapStack cards={cards} x={800} w={1060} y0={180} />
      <H t={s(8, 0.2)}>
        <div style={{ position: 'absolute', left: 800, top: 590, width: 1060, display: 'flex', gap: 40 }}>
          <div style={{ flex: 1, background: C.card, border: `6px solid ${OK}`, borderRadius: 28, padding: '16px 20px', textAlign: 'center', fontSize: 50, fontWeight: 900, color: V7 }}>
            ÷ 7 bigger
            <div style={{ fontSize: 100, color: OK, lineHeight: 1.1, opacity: ease(f, s(8, 0.35), 12) }}>45 ✓</div>
          </div>
          <div style={{ flex: 1, background: C.card, border: `6px solid ${C.line}`, borderRadius: 28, padding: '16px 20px', textAlign: 'center', fontSize: 50, fontWeight: 900, color: A6 }}>
            ÷ 6 bigger
            <div style={{ fontSize: 100, color: RED, lineHeight: 1.1, opacity: ease(f, s(8, 0.7), 12) }}>38</div>
          </div>
        </div>
      </H>
    </>
  );
};

// ---------- variant ----------
const VG = { cols: 4, rows: 5, cw: 92, ch: 84, px: 102, py: 94 };
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard x={90} y={165} w={1000} />
      <Stage>
        <Grid {...VG} x0={1180} y0={210} appear={() => s(0, 0.4)} slot={s(0, 0.4)} header={{ t: s(0, 0.5) }} />
      </Stage>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rowT = (r: number) => s(1, 0.2 + 0.12 * (r - 1));
  const color = (n: number) => (n < 4 ? s(0, 0.6) : rowT(Math.floor(n / 4)) + (kindOf(n, 4) === 'win' ? 0 : 8));
  const pulse = (n: number) => ([4, 8, 9].includes(n) ? s(2, 0.8) : undefined);
  const chipT = [0, s(1, 0.45), s(1, 0.55), s(1, 0.65), s(1, 0.75)];
  return (
    <>
      <Confetti x={1540} y={700} start={s(3, 0.78)} seed={11} />
      <Stage>
        <Grid {...VG} x0={100} y0={190} appear={() => -100} color={color} slot={-100} header={{ t: -100 }} drop={{ t: s(0, 0.5), text: '20' }} pulse={pulse}>
          {[1, 2, 3, 4].map((r) => (
            <G key={r} t={-100} out={s(2, 0)}>
              <RowChip r={r} text={String(r)} t={chipT[r]} x={520} y0={190} />
            </G>
          ))}
          <Outline d="M198 185 L502 185 L502 372 L400 372 L400 466 L96 466 L96 280 L198 280 Z" t={s(2, 0.55)} color={A6} />
        </Grid>
        {f > 0 && (
          <G t={s(2, 0.5)}>
            <path d="M890 540 L518 372" stroke={A6} strokeWidth={7} strokeLinecap="round" fill="none" />
            <path d="M518 372 L546 374 M518 372 L536 396" stroke={A6} strokeWidth={7} strokeLinecap="round" fill="none" />
          </G>
        )}
      </Stage>
      <Tx x={800} y={185} tex="20=4\times5=5\times4" size={72} t={s(0, 0.1)} out={s(2, 0)} />
      <Tag x={800} y={280} t={s(0, 0.7)} out={s(2, 0)} size={50} color={INK}>repeats every 20</Tag>
      <Tx x={800} y={375} tex="1+2+3+4=10" size={76} t={s(1, 0.85)} out={s(2, 0)} />
      <Tag x={800} y={470} t={s(1, 0.9)} out={s(2, 0)} size={50} color={OK}>per block</Tag>
      <Card x={800} y={190} w={560} size={52} t={s(2, 0.12)} border={OK}>1 to 20 → <span style={{ color: OK }}>10</span></Card>
      <Card x={800} y={305} w={560} size={52} t={s(2, 0.3)} border={OK}>21 to 40 → <span style={{ color: OK }}>10</span></Card>
      <Tx x={1420} y={235} tex="20\text{ wins}" size={72} color={OK} t={s(2, 0.4)} />
      <Card x={900} y={500} w={420} size={52} t={s(2, 0.5)} border={A6}>41 to 50</Card>
      <Tx x={800} y={660} tex="20+3=" size={104} t={s(3, 0.05)} />
      <Answer x={1520} y={740} value="23" start={s(3, 0.78)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Grid cols={6} rows={7} x0={150} y0={230} appear={() => -100} color={ALL} slot={-100} drop={{ t: -100, text: '42' }} scale={0.55} nums={false} />
      </Stage>
      <Tag x={110} y={620} t={s(0, 0.5)} size={46} w={520}>1 full block, counted carefully</Tag>
      <Tag x={600} y={330} t={s(1, 0.25)} size={80} color={V7}>→</Tag>
      <Card x={740} y={280} w={800} size={56} t={s(1, 0.3)} border={V7}>× every full block</Card>
      <Tag x={740} y={410} t={s(1, 0.6)} size={80} color={A6}>↓</Tag>
      <Card x={740} y={520} w={980} size={56} t={s(1, 0.7)} border={A6}>+ the leftover, counted on its own</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-start': SolStart,
  'sol1-rows': SolRows,
  'sol1-repeat': SolRepeat,
  sol2: SolPartner,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two remainders in a duel. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Remainder', <span key="w" style={{ color: V7 }}>Wins?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 640 }}>
      <div style={{ background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 30px', fontSize: 44, fontWeight: 900 }}>1 to 100</div>
      <div style={{ width: 600, boxSizing: 'border-box', background: C.card, border: `8px solid ${V7}`, borderRadius: 36, padding: '12px 0', textAlign: 'center', fontSize: 96, fontWeight: 900, color: V7, lineHeight: 1.1 }}>
        n ÷ 7
        <div style={{ fontSize: 46, color: C.muted }}>remainder ?</div>
      </div>
      <div style={{ fontSize: 88, fontWeight: 900, color: INK, lineHeight: 1 }}>VS</div>
      <div style={{ width: 600, boxSizing: 'border-box', background: C.card, border: `8px solid ${A6}`, borderRadius: 36, padding: '12px 0', textAlign: 'center', fontSize: 96, fontWeight: 900, color: A6, lineHeight: 1.1 }}>
        n ÷ 6
        <div style={{ fontSize: 46, color: C.muted }}>remainder ?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
