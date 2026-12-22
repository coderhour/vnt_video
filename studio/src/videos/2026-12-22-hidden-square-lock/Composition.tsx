import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-hidden-square-lock';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#9aa0b0';
const NEVER = 99999;
const GREEN_SOFT = 'rgba(12,194,129,0.14)';
const RED_SOFT = 'rgba(239,67,67,0.10)';
const VIO_SOFT = 'rgba(123,97,255,0.12)';

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 44, w, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color, ...(w ? { width: w, whiteSpace: 'normal' } : {}) }}>
    {children}
  </Fade>
);

const Pilltag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = VIO, size = 44, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; tex: string; size?: number }> = ({ x, y, start, out, color = GREEN, tex, size = 60 }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ border: `6px solid ${color}`, borderRadius: 22, padding: '8px 26px', background: color === VIO ? VIO_SOFT : GREEN_SOFT, display: 'inline-block' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fade>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XBadge: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);

const CheckBadge: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Green answer badge with a pop, chime timed by the caller (end of the line). */
const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left top', background: OK, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- the lock ----------
const GLYPHS = ['?', '#', '%', '&', '*', '@', '$', '?'];
const Wheel: React.FC<{ label: string; p: number }> = ({ label, p }) => {
  const off = -(1 - p) * 7 * 150;
  return (
    <div style={{ width: 220, textAlign: 'center' }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: '#fff', height: 56, lineHeight: '56px' }}>{label}</div>
      <div style={{ width: 220, height: 150, background: '#fff', borderRadius: 28, overflow: 'hidden', boxShadow: 'inset 0 6px 18px rgba(30,40,80,0.25)' }}>
        <div style={{ transform: `translateY(${off}px)` }}>
          {GLYPHS.map((g, i) => (
            <div key={i} style={{ height: 150, lineHeight: '150px', fontSize: 110, fontWeight: 900, color: VIO }}>{g}</div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Lock: React.FC<{ left: number; top: number; s: number; pulse?: number; spin?: [number, number] }> = ({ left, top, s, pulse = 1, spin }) => {
  const f = useCurrentFrame();
  const p1 = spin ? ease(f, spin[0], spin[1] - spin[0]) : 1;
  const p2 = spin ? ease(f, spin[0] + 8, spin[1] - spin[0]) : 1;
  return (
    <div style={{ position: 'absolute', left, top, width: 760, height: 570, transform: `scale(${s})`, transformOrigin: 'top left' }}>
      <svg width={760} height={570} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M150 160 L150 110 A230 100 0 0 1 610 110 L610 160" fill="none" stroke="#b4bacb" strokeWidth={42} strokeLinecap="round" />
        <rect x={0} y={150} width={760} height={420} rx={64} fill={VIO} />
        <rect x={40} y={186} width={680} height={140} rx={28} fill="#232a47" />
      </svg>
      <div style={{ position: 'absolute', left: 40, top: 186, width: 680, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap' }}>
        <Tex tex={T`x^2 - 4xy + 5y^2`} size={50} color="#fff" />
        <div style={{ transform: `scale(${pulse})`, background: GREEN, color: '#fff', borderRadius: 18, padding: '4px 20px', boxShadow: `0 0 ${(pulse - 1) * 300}px ${GREEN}` }}>
          <Tex tex="= 425" size={50} color="#fff" />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 90, top: 340, width: 580, display: 'flex', justifyContent: 'space-between' }}>
        <Wheel label="x" p={p1} />
        <Wheel label="y" p={p2} />
      </div>
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; eqSize: number; l1: number; eq: number; marks?: number[] }> = ({ x, y, w, size, eqSize, l1, eq, marks }) => {
  const f = useCurrentFrame();
  if (f < Math.min(l1, eq) - 12) return null;
  const m = marks ?? [NEVER, NEVER, NEVER, NEVER];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={fadeUp(f, l1)}>
        How many ordered pairs of positive integers <Tex tex="(x, y)" size={size + 6} /> satisfy
      </div>
      <div style={{ ...fadeUp(f, eq), textAlign: 'center', margin: '10px 0 6px', whiteSpace: 'nowrap' }}>
        <Mark on={m[0]}><Tex tex="x^2" size={eqSize} /></Mark>{' '}
        <Mark on={m[1]}><Tex tex="- 4xy" size={eqSize} /></Mark>{' '}
        <Mark on={m[2]}><Tex tex="+ 5y^2" size={eqSize} /></Mark>{' '}
        <Mark on={m[3]}><Tex tex="= 425" size={eqSize} /></Mark>
      </div>
    </div>
  );
};

const CHOICES = ['6', '8', '10', '12', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

// ---------- the pair table ----------
type CellDef = { tex: string; start: number; kind?: 'ok' | 'bad' | 'plain' | 'vio'; glow?: number; glowColor?: string; ring?: boolean };
type RowDef = { cells: (CellDef | null)[]; hl?: number; dim?: number };
const KCOL = { ok: GREEN, bad: RED, plain: C.ink, vio: VIO };

const PairTable: React.FC<{ x: number; y: number; widths: number[]; head: string[]; rows: RowDef[]; rh?: number; size?: number; hh?: number }> = ({ x, y, widths, head, rows, rh = 78, size = 54, hh = 70 }) => {
  const f = useCurrentFrame();
  const total = widths.reduce((a, b) => a + b, 0);
  const offs = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: total, height: hh + rows.length * rh }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: total, height: hh + rows.length * rh, background: C.card, borderRadius: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
      {head.map((h, i) => (
        <div key={i} style={{ position: 'absolute', left: offs[i], top: 0, width: widths[i], height: hh, display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === 0 ? VIO : i === 1 ? GREEN : C.muted }}>
          <Tex tex={h} size={size - 8} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 16, top: hh - 2, width: total - 32, height: 3, background: C.line }} />
      {rows.map((r, ri) => (
        <div key={ri} style={{ position: 'absolute', left: 0, top: hh + ri * rh, width: total, height: rh, opacity: r.dim ?? 1 }}>
          {r.hl !== undefined && r.hl > 0 && <div style={{ position: 'absolute', left: 8, top: 4, width: total - 16, height: rh - 8, borderRadius: 18, background: `rgba(123,97,255,${0.12 * r.hl})` }} />}
          {r.cells.map((c, ci) => {
            if (!c) return null;
            const o = ease(f, c.start, 10);
            if (o <= 0) return null;
            const sc = 0.85 + 0.15 * Math.min(1, pop(f, c.start, 30));
            const col = KCOL[c.kind ?? 'plain'];
            const g = c.glow ?? 0;
            return (
              <div key={ci} style={{ position: 'absolute', left: offs[ci], top: 0, width: widths[ci], height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: o, transform: `scale(${sc})` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', borderRadius: 16, height: rh - 12, background: g > 0 ? (c.glowColor ?? 'rgba(239,67,67,1)').replace(/[\d.]+\)$/, `${0.25 * g})`) : 'transparent', border: c.ring ? `5px solid ${AMB}` : '5px solid transparent' }}>
                  <Tex tex={c.tex} size={size} color={col} />
                  {c.kind === 'bad' && <XBadge size={40} />}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// pair-table data (the verified rows, y = 5, 8, 13, 16, 19, 20)
const ROWS = [
  { y: 5, o: 20, p: 30, m: -10, n: 1 },
  { y: 8, o: 19, p: 35, m: -3, n: 1 },
  { y: 13, o: 16, p: 42, m: 10, n: 2 },
  { y: 16, o: 13, p: 45, m: 19, n: 2 },
  { y: 19, o: 8, p: 46, m: 30, n: 2 },
  { y: 20, o: 5, p: 45, m: 35, n: 2 },
];
const HEAD = ['y', T`\text{other}`, '2y+', '2y-', T`\text{pairs}`];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const a = L(0, 0.35);
  const pulse = f >= a && f < a + 75 ? 1 + 0.12 * Math.max(0, Math.sin(((f - a) / 75) * Math.PI * 3)) : 1;
  return (
    <>
      <Lock left={580} top={110} s={1} pulse={pulse} spin={[L(1, 0.05), L(1, 0.8)]} />
      <Pilltag x={660} y={720} start={L(1, 0.75)} size={52} color={GREEN}>how many (x, y)?</Pilltag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const p = ease(f, 0, 26);
  const s = 1 - 0.55 * p;
  return (
    <>
      <Lock left={580 - 510 * p} top={110 + 20 * p} s={s} />
      <QCard x={500} y={130} w={1360} size={52} eqSize={84} l1={L(0, 0.05)} eq={L(0, 0.55)} marks={[L(1, 0.08), L(1, 0.3), L(1, 0.52), L(1, 0.78)]} />
      <ChoiceRow x={100} y={650} start={(i) => (i < 3 ? L(3, 0.1 + 0.3 * i) : L(4, 0.1 + 0.3 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const chip = (t: string, i: number) => (
    <Pilltag key={t} x={100 + [0, 190, 380][i]} y={560} start={L(0, 0.2 + 0.25 * i)} size={50} color={VIO}>{t}</Pilltag>
  );
  return (
    <>
      <Lock left={70} top={130} s={0.45} />
      <QCard x={500} y={130} w={1360} size={52} eqSize={84} l1={-20} eq={-20} />
      {chip('x ≥ 1', 0)}
      {chip('y ≥ 1', 1)}
      {chip('whole numbers', 2)}
      <Eq x={1000} y={540} tex={T`(1,\,2) \neq (2,\,1)`} size={64} start={L(1, 0.4)} />
      <Note x={1180} y={640} start={L(1, 0.45)} color={GREY} size={46}>example</Note>
      <ChoiceRow x={100} y={730} start={() => -20} size={46} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1180} size={42} eqSize={70} l1={-20} eq={-20} />
    <ChoiceRow x={100} y={560} start={() => -20} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- sol1-square ----------
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const slide = ease(f, L(2, 0.5), 24);
  return (
    <>
      <Fade start={-20} style={{ left: 160, top: 125 }}>
        <Tex tex={f >= L(0, 0.3) ? T`\textcolor{#0cc281}{x^2 - 4xy} + 5y^2 = 425` : T`x^2 - 4xy + 5y^2 = 425`} size={64} />
      </Fade>
      <Boxed x={160} y={225} start={L(1, 0.35)} tex={T`(x - 2y)^2 = x^2 - 4xy + 4y^2`} size={58} />
      <Eq x={160} y={350} tex={T`5y^2 = \textcolor{#0cc281}{4y^2} + \textcolor{#7b61ff}{y^2}`} size={54} start={L(2, 0.12)} color={C.muted} />
      <Fade start={L(2, 0.35)} style={{ left: 160, top: 440, display: 'flex', alignItems: 'center' }}>
        <Tex tex={T`\textcolor{#0cc281}{x^2 - 4xy + 4y^2}`} size={62} />
        <div style={{ marginLeft: slide * 50 + 14 }}>
          <Tex tex={T`+\,\textcolor{#7b61ff}{y^2}`} size={62} />
        </div>
        <div style={{ marginLeft: 14 }}>
          <Tex tex="= 425" size={62} />
        </div>
      </Fade>
      <Boxed x={160} y={560} start={L(3, 0.4)} tex={T`\textcolor{#0cc281}{(x - 2y)^2} + \textcolor{#7b61ff}{y^2} = 425`} size={76} />
      <Fade start={L(4, 0.35)} style={{ left: 160, top: 730, display: 'flex', alignItems: 'center', gap: 56 }}>
        <div style={{ position: 'relative', width: 110, height: 110, borderRadius: 18, border: `6px solid ${GREEN}`, background: GREEN_SOFT, boxSizing: 'border-box' }}><span style={{ position: 'absolute', right: -42, top: -26, fontSize: 60, fontWeight: 900, color: GREEN }}>2</span></div>
        <span style={{ fontSize: 66, fontWeight: 900 }}>+</span>
        <div style={{ position: 'relative', width: 110, height: 110, borderRadius: 18, border: `6px solid ${VIO}`, background: VIO_SOFT, boxSizing: 'border-box' }}><span style={{ position: 'absolute', right: -42, top: -26, fontSize: 60, fontWeight: 900, color: VIO }}>2</span></div>
        <Tex tex="= 425" size={66} />
      </Fade>
    </>
  );
};

// ---------- sol1-pairs ----------
const PAIRS: { b: number; r: number; hit: boolean; s: number }[] = [
  { b: 20, r: 25, hit: true, s: 1 },
  { b: 19, r: 64, hit: true, s: 2 },
  { b: 18, r: 101, hit: false, s: 3 },
  { b: 17, r: 136, hit: false, s: 3 },
  { b: 16, r: 169, hit: true, s: 2 },
  { b: 15, r: 200, hit: false, s: 3 },
];
const ROOT: Record<number, number> = { 25: 5, 64: 8, 169: 13 };
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const startOf = (r: { b: number; s: number }) => {
    if (r.s === 1) return L(1, 0.3);
    if (r.s === 2) return L(2, r.b === 19 ? 0.15 : 0.6);
    return L(3, r.b === 18 ? 0.15 : r.b === 17 ? 0.4 : 0.7);
  };
  const chips = [
    { a: 20, b: 5, s: L(4, 0.2) },
    { a: 19, b: 8, s: L(4, 0.45) },
    { a: 16, b: 13, s: L(4, 0.7) },
  ];
  const ys = [5, 8, 13, 16, 19, 20];
  return (
    <>
      {PAIRS.map((r, i) => {
        const st = startOf(r);
        const tex = r.hit
          ? T`${r.b}^2 = ${r.b * r.b} \;\to\; 425 - ${r.b * r.b} = ${r.r} = ${ROOT[r.r]}^2`
          : T`${r.b}^2 = ${r.b * r.b} \;\to\; 425 - ${r.b * r.b} = ${r.r}`;
        return (
          <Fade key={r.b} start={st} style={{ left: 120, top: 180 + i * 100, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '6px 18px', borderRadius: 18, background: r.hit ? GREEN_SOFT : 'transparent', border: `4px solid ${r.hit ? GREEN : 'transparent'}` }}>
              <Tex tex={tex} size={50} color={r.hit ? C.ink : GREY} />
              {r.hit ? <CheckBadge size={46} color={OK} /> : <XBadge size={42} />}
            </div>
          </Fade>
        );
      })}
      <Pilltag x={1270} y={150} start={L(0, 0.35)} out={L(4, 0)} size={50} color={VIO}>try 15 … 20</Pilltag>
      <Note x={1270} y={250} start={L(0, 0.55)} out={L(4, 0)} w={600} size={48} color={C.muted}>bigger square {'>'} 212 (half of 425)</Note>
      <Note x={1270} y={400} start={L(0, 0.8)} out={L(4, 0)} w={600} size={48} color={GREY}>21² is too big</Note>
      {chips.map((c, i) => (
        <Fade key={`c${c.a}`} start={c.s} out={L(5, 0.02)} style={{ left: 1290, top: 300 + i * 110 }}>
          <div style={{ background: GREEN_SOFT, border: `6px solid ${GREEN}`, borderRadius: 24, padding: '6px 22px' }}>
            <Tex tex={T`\{${c.a},\ ${c.b}\}`} size={54} />
          </div>
        </Fade>
      ))}
      {ys.map((y, i) => {
        const partner = ROWS.find((r) => r.y === y)!.o;
        const st = L(5, 0.12 + 0.1 * i);
        const gx = 1270 + (i % 2) * 300;
        const gy = 290 + Math.floor(i / 2) * 110;
        return (
          <Fade key={y} start={st} style={{ left: gx, top: gy, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 172, height: 88, borderRadius: 20, background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '88px' }}>y = {y}</div>
            <div style={{ width: 100, height: 88, borderRadius: 20, background: GREEN_SOFT, border: `4px solid ${GREEN}`, boxSizing: 'border-box', color: GREEN, fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '80px' }}>{partner}</div>
          </Fade>
        );
      })}
      <Note x={1270} y={190} start={L(5, 0.03)} w={600} size={48} color={VIO}>either one can be y</Note>
    </>
  );
};

// ---------- sol1-signs ----------
const SignsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const R = (y: number) => ROWS.find((r) => r.y === y)!;
  const c = (v: number | string, start: number, kind: CellDef['kind'] = 'plain'): CellDef => ({ tex: `${v}`, start, kind });
  const hl = (a: number, b: number) => (f >= a && f < b ? 1 : 0);
  const mk = (y: number, sy: number, sp: number, sm: number, sn: number): RowDef => {
    const r = R(y);
    return {
      cells: [
        c(r.y, sy, 'vio'),
        c(r.o, sy + 4, 'ok'),
        c(r.p, sp, 'ok'),
        c(r.m, sm, r.m < 0 ? 'bad' : 'ok'),
        c(r.n, sn, 'plain'),
      ],
    };
  };
  const rows: RowDef[] = [
    { ...mk(5, L(2, 0.05), L(3, 0.2), L(3, 0.45), L(3, 0.8)), hl: hl(L(2, 0), L(4, 0)) },
    { ...mk(8, L(4, 0.05), L(4, 0.55), L(4, 0.68), L(4, 0.88)), hl: hl(L(4, 0), L(5, 0)) },
    { ...mk(13, L(0, 0.1), L(1, 0.2), L(1, 0.5), L(1, 0.85)), hl: hl(L(0, 0), L(2, 0)) },
    { ...mk(16, L(5, 0.1), L(5, 0.3), L(5, 0.4), L(5, 0.7)), hl: hl(L(5, 0), L(6, 0)) },
    { ...mk(19, L(5, 0.15), L(5, 0.33), L(5, 0.43), L(5, 0.74)), hl: hl(L(5, 0), L(6, 0)) },
    { ...mk(20, L(5, 0.2), L(5, 0.36), L(5, 0.46), L(5, 0.78)), hl: hl(L(5, 0), L(6, 0)) },
  ];
  return (
    <>
      <Eq x={160} y={120} tex={T`x = 2y \pm \text{other}`} size={50} start={L(0, 0)} color={C.muted} />
      <PairTable x={130} y={195} widths={[150, 200, 250, 270, 200]} head={HEAD} rows={rows} />
      <Eq x={1310} y={210} tex={T`x - 26 = \pm 16`} size={64} start={L(0, 0.3)} out={L(2, 0)} />
      <Note x={1310} y={310} start={L(0, 0.45)} out={L(2, 0)} size={48}>26 = 2y</Note>
      <Eq x={1310} y={210} tex={T`x - 10 = \pm 20`} size={64} start={L(2, 0.25)} out={L(4, 0)} />
      <Eq x={1310} y={210} tex={T`16 - 19 < 0`} size={64} start={L(4, 0.3)} out={L(5, 0)} color={RED} />
      <Eq x={1300} y={470} tex={T`2 \times 4 + 1 + 1`} size={54} start={L(6, 0.2)} out={L(6, 0.78)} />
      <Eq x={1300} y={470} tex={T`2 \times 4 + 1 + 1 = 10`} size={54} start={L(6, 0.78)} />
      <Badge x={1310} y={620} start={L(6, 0.97)} text="10 (C)" />
    </>
  );
};

// ---------- sol2-formula ----------
const Formula: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Eq x={160} y={130} tex={T`x^2 - 4xy + 5y^2 = 425`} size={66} start={-20} out={L(1, 0.02)} />
      <Pilltag x={160} y={250} start={L(0, 0.5)} out={L(1, 0.02)} size={50} color={VIO}>treat y as a fixed number</Pilltag>
      <Eq x={160} y={130} tex={T`x^2 - (4y)\,x + (5y^2 - 425) = 0`} size={66} start={L(1, 0.05)} />
      <Eq x={160} y={235} tex={T`a = 1, \quad b = -4y, \quad c = 5y^2 - 425`} size={50} start={L(1, 0.3)} color={C.muted} />
      <Eq x={160} y={340} tex={T`b^2 - 4ac = 16y^2 - 4(5y^2 - 425)`} size={62} start={L(2, 0.25)} />
      <Eq x={160} y={455} tex={T`= 16y^2 - 20y^2 + 1700 = 1700 - 4y^2 = 4(425 - y^2)`} size={58} start={L(3, 0.3)} />
      <Boxed x={160} y={590} start={L(4, 0.35)} tex={T`x = \dfrac{4y \pm 2\sqrt{425 - y^2}}{2} = 2y \pm \sqrt{425 - y^2}`} size={62} />
    </>
  );
};

// ---------- sol2-scan ----------
const SQ: Record<number, number> = { 5: 20, 8: 19, 13: 16, 16: 13, 19: 8, 20: 5 };
const Scan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const RH = 58;
  const barT = (f - L(1, 0.1)) / (L(1, 0.95) - L(1, 0.1));
  const bar = Math.max(0, Math.min(1, barT)) * 20;
  const rowsHit = [5, 8, 13, 16, 19, 20];
  return (
    <>
      <Fade start={L(0, 0.15)} style={{ left: 1320, top: 160, width: 540, whiteSpace: 'normal' }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 30, padding: '12px 28px', fontSize: 48, fontWeight: 900, lineHeight: 1.25 }}>425 − y² must be a perfect square</div>
      </Fade>
      {Array.from({ length: 20 }, (_, k) => {
        const y = k + 1;
        const col = k < 10 ? 0 : 1;
        const row = k % 10;
        const x = 130 + col * 590;
        const top = 170 + row * RH;
        const hit = rowsHit.includes(y);
        const g = hit ? ease(f, L(2, 0.25 + 0.1 * rowsHit.indexOf(y)), 10) : 0;
        const on = bar > k && bar < k + 1.2;
        return (
          <Fade key={y} start={L(1, 0.02)} style={{ left: x, top, width: 560, height: RH - 4, display: 'flex', alignItems: 'center', gap: 18, borderRadius: 14, padding: '0 14px', boxSizing: 'border-box', background: g > 0 ? `rgba(12,194,129,${0.2 * g})` : on ? VIO_SOFT : 'rgba(255,255,255,0.7)', border: `3px solid ${g > 0 ? GREEN : on ? VIO : 'transparent'}` }}>
            <span style={{ width: 100, fontSize: 48, fontWeight: 900, color: VIO }}>y={y}</span>
            <span style={{ width: 120, fontSize: 48, fontWeight: 800, color: hit && g > 0 ? C.ink : GREY, textAlign: 'right' }}>{425 - y * y}</span>
            {hit && g > 0 && <span style={{ opacity: g, fontSize: 48, fontWeight: 900, color: GREEN }}>= {SQ[y]}²</span>}
          </Fade>
        );
      })}
      <Fade start={L(3, 0.1)} style={{ left: 1320, top: 560 }}>
        <Tex tex={T`y = \textcolor{#7b61ff}{5,\ 8,\ 13,\ 16,\ 19,\ 20}`} size={48} />
      </Fade>
      <Fade start={L(3, 0.45)} style={{ left: 1320, top: 670, display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 800 }}>
        <CheckBadge size={54} color={GREEN} />same as Solution 1
      </Fade>
    </>
  );
};

// ---------- sol2-sign ----------
const NX = 160, NU = 80, NY = 700;
const nx = (v: number) => NX + v * NU;
const SignScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const t3 = L(3, 0.1);
  const grow = ease(f, t3, 24);
  const thr = Math.sqrt(85);
  const dots: [number, boolean][] = [[5, false], [8, false], [13, true], [16, true], [19, true], [20, true]];
  return (
    <>
      <Eq x={160} y={125} tex={T`x = 2y - \sqrt{425 - y^2} > 0\ ?`} size={56} start={L(0, 0.2)} />
      <Eq x={160} y={225} tex={T`2y > \sqrt{425 - y^2}`} size={62} start={L(1, 0.25)} />
      <Eq x={160} y={325} tex={T`4y^2 > 425 - y^2`} size={62} start={L(1, 0.65)} />
      <Eq x={160} y={425} tex={T`5y^2 > 425`} size={62} start={L(2, 0.3)} />
      <Eq x={160} y={525} tex={T`y^2 > 85`} size={62} start={L(2, 0.65)} color={GREEN} />
      <Eq x={1000} y={330} tex={T`9^2 = 81 < 85 < 100 = 10^2`} size={56} start={L(3, 0.2)} color={C.ink} />
      <Eq x={1000} y={440} tex={T`1 + 1 + 2 \times 4 = 10`} size={62} start={L(4, 0.3)} />
      <Fade start={L(4, 0.6)} style={{ left: 1650, top: 452, display: 'flex', alignItems: 'center', gap: 12, fontSize: 46, fontWeight: 900, color: GREEN }}>
        <CheckBadge size={54} color={GREEN} />again
      </Fade>
      <Fade start={L(5, 0.1)} style={{ left: 1040, top: 130, whiteSpace: 'normal', width: 820 }}>
        <div style={{ background: C.card, border: `5px solid ${VIO}`, borderRadius: 26, padding: '14px 30px', fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
          can't spot the square? → quadratic formula
        </div>
      </Fade>
      {/* number line */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, t3, 12) }}>
        <rect x={nx(thr)} y={NY - 30} width={(nx(20) + 40 - nx(thr)) * grow} height={60} fill="rgba(12,194,129,0.20)" rx={10} />
        <line x1={nx(0)} y1={NY} x2={nx(20) + 40} y2={NY} stroke={C.ink} strokeWidth={5} />
        {Array.from({ length: 21 }, (_, v) => <line key={v} x1={nx(v)} y1={NY - 12} x2={nx(v)} y2={NY + 12} stroke={C.ink} strokeWidth={3} />)}
        <line x1={nx(thr)} y1={NY - 70} x2={nx(thr)} y2={NY + 36} stroke={AMB} strokeWidth={8} />
      </svg>
      <Fade start={t3} style={{ left: nx(thr) - 60, top: NY - 150, fontSize: 54, fontWeight: 900, color: AMB }}>
        <Tex tex={T`\sqrt{85}`} size={54} color={AMB} />
      </Fade>
      <Fade start={L(3, 0.35)} style={{ left: nx(12.5), top: NY - 150, fontSize: 50, fontWeight: 900, color: GREEN }}>y ≥ 10</Fade>
      {dots.map(([v, good], i) => {
        const st = L(3, 0.45 + 0.07 * i);
        return (
          <div key={v}>
            <Fade start={st} style={{ left: nx(v) - 15, top: NY - 15, width: 30, height: 30, borderRadius: 15, background: good ? GREEN : RED }}>{null}</Fade>
            <Fade start={st} style={{ left: nx(v) - 40, top: NY + 28, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: good ? GREEN : RED }}>{v}</Fade>
          </div>
        );
      })}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ size?: number; y: number; start: number; letter: string; tex: string; note?: string; extra?: React.ReactNode; good?: boolean }> = ({ size, y, start, letter, tex, note, extra, good }) => (
  <Fade start={start} style={{ left: 790, top: y, width: 1070, height: 116, boxSizing: 'border-box', background: good ? GREEN_SOFT : RED_SOFT, border: `6px solid ${good ? GREEN : RED}`, borderRadius: 26, padding: '0 24px', display: 'flex', alignItems: 'center', gap: 22 }}>
    {letter && <div style={{ background: RED, color: '#fff', borderRadius: 14, width: 62, height: 62, fontSize: 44, fontWeight: 900, textAlign: 'center', lineHeight: '62px', flex: 'none' }}>{letter}</div>}
    <Tex tex={tex} size={size ?? (good ? 48 : 58)} />
    {note && <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{note}</span>}
    {extra}
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const R = (y: number) => ROWS.find((r) => r.y === y)!;
  const flash = (a: number) => Math.max(0, Math.sin(((f - a) / 40) * Math.PI * 2.5)) * (f >= a && f < a + 40 ? 1 : 0);
  const fl = flash(L(0, 0.55));
  const missed = ease(f, L(1, 0.55), 12);
  const greyOn = ease(f, L(2, 0.4), 14) * (1 - ease(f, L(3, 0.3), 12));
  const pop3 = ease(f, L(3, 0.3), 12);
  const rows: RowDef[] = ROWS.map((r) => {
    const low = r.y === 5 || r.y === 8;
    const cells: CellDef[] = [
      { tex: `${r.y}`, start: -20, kind: 'vio' },
      { tex: `${r.p}`, start: -20, kind: 'ok', glow: low ? pop3 : 0, glowColor: 'rgba(12,194,129,1)', ring: low && pop3 > 0.5 },
      { tex: `${r.m}`, start: -20, kind: r.m < 0 ? 'bad' : 'ok', glow: r.m < 0 ? fl : !low ? missed : 0, glowColor: r.m < 0 ? 'rgba(239,67,67,1)' : 'rgba(245,159,10,1)' },
      { tex: `${r.n}`, start: -20, kind: 'plain' },
    ];
    return { cells, dim: low ? 1 - 0.65 * greyOn : 1 };
  });
  void R;
  return (
    <>
      <PairTable x={100} y={150} widths={[110, 150, 200, 140]} head={['y', '2y+', '2y-', T`\text{pairs}`]} rows={rows} rh={72} size={50} hh={64} />
      <TrapCard y={150} start={L(0, 0.1)} letter="D" tex={T`12 = 6 \times 2`} note="two make x negative" />
      <TrapCard size={52} y={280} start={L(1, 0.1)} letter="A" tex={T`6 = \text{plus only}`} extra={
        <>
          <span style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 48, fontWeight: 900, opacity: ease(f, L(1, 0.5), 10), whiteSpace: 'nowrap' }}>misses 4</span>
          <span style={{ opacity: ease(f, L(1, 0.75), 10) }}><Tex tex={T`6 + 4 = 10`} size={52} /></span>
        </>
      } />
      <TrapCard y={410} start={L(2, 0.1)} letter="B" tex={T`8 = 2 \times 4`} note="drops y = 5 and 8" />
      <TrapCard y={540} start={L(3, 0.35)} letter="" good tex={T`30^2 - 4 \cdot 30 \cdot 5 + 5 \cdot 25 = 425`} extra={<CheckBadge size={52} />} />
      <TrapCard y={670} start={L(4, 0.1)} letter="E" tex={T`16 > 12 = 6 \times 2`} note="the most possible" />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.2)} style={{ left: 0, top: 260, width: 1920, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 34, padding: '24px 70px', boxShadow: '0 10px 32px rgba(30,40,80,0.10)' }}>
          <Tex tex={T`x^2 - 4xy + 5y^2 = \textcolor{#f59f0a}{65}`} size={104} />
        </div>
      </Fade>
      <Note x={0} y={520} w={1920} start={L(1, 0.2)} size={56} color={C.ink}>
        <div style={{ textAlign: 'center' }}>how many <b>(x, y)</b>, both positive?</div>
      </Note>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fade start={-20} style={{ left: 100, top: 240 }}>
      <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 44px' }}>
        <Tex tex={T`x^2 - 4xy + 5y^2 = 65`} size={84} />
      </div>
    </Fade>
    <Note x={100} y={430} start={-20} size={50} color={C.ink}>how many (x, y), both positive?</Note>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const VR = [
    { y: 1, o: 8, p: 10, m: -6, n: 1 },
    { y: 4, o: 7, p: 15, m: 1, n: 2 },
    { y: 7, o: 4, p: 18, m: 10, n: 2 },
    { y: 8, o: 1, p: 17, m: 15, n: 2 },
  ];
  const st = [
    [L(2, 0.05), L(2, 0.35), L(2, 0.5), L(2, 0.85)],
    [L(3, 0.05), L(3, 0.45), L(3, 0.55), L(3, 0.9)],
    [L(4, 0.05), L(4, 0.2), L(4, 0.3), L(4, 0.5)],
    [L(4, 0.1), L(4, 0.23), L(4, 0.33), L(4, 0.55)],
  ];
  const rows: RowDef[] = VR.map((r, i) => ({
    cells: [
      { tex: `${r.y}`, start: st[i][0], kind: 'vio' },
      { tex: `${r.o}`, start: st[i][0] + 4, kind: 'ok' },
      { tex: `${r.p}`, start: st[i][1], kind: 'ok' },
      { tex: `${r.m}`, start: st[i][2], kind: r.m < 0 ? 'bad' : 'ok', ring: r.y === 4 },
      { tex: `${r.n}`, start: st[i][3], kind: 'plain' },
    ],
  }));
  return (
    <>
      <Eq x={100} y={130} tex={T`\textcolor{#0cc281}{(x - 2y)^2} + \textcolor{#7b61ff}{y^2} = 65`} size={56} start={L(0, 0.1)} />
      <Eq x={100} y={225} tex={T`65 = 64 + 1 = 49 + 16`} size={56} start={L(0, 0.45)} />
      {[1, 8, 4, 7].map((y, i) => (
        <Fade key={y} start={L(1, 0.1 + 0.1 * i)} style={{ left: 100 + i * 120, top: 340 }}>
          <div style={{ width: 100, height: 90, borderRadius: 20, background: VIO, color: '#fff', fontSize: 58, fontWeight: 900, textAlign: 'center', lineHeight: '90px' }}>{y}</div>
        </Fade>
      ))}
      <Note x={100} y={450} start={L(1, 0.5)} size={44} color={RED}>minus sign needs</Note>
      <Eq x={100} y={510} tex={T`5y^2 > 65`} size={56} start={L(1, 0.55)} />
      <Eq x={100} y={600} tex={T`y^2 > 13 \Rightarrow y \ge 4`} size={56} start={L(1, 0.75)} />
      <Fade start={L(3, 0.4)} style={{ left: 100, top: 700, fontSize: 50, fontWeight: 900, color: AMB }}>
        <Tex tex={T`8 - 7 = 1 > 0`} size={56} color={AMB} />
      </Fade>
      <Eq x={900} y={140} tex={T`x = 2y \pm \text{other}`} size={46} start={L(2, 0)} color={C.muted} />
      <PairTable x={900} y={200} widths={[120, 160, 200, 230, 200]} head={HEAD} rows={rows} />
      <Eq x={900} y={640} tex={T`1 + 2 \times 3 = 7`} size={62} start={L(4, 0.7)} />
      <Badge x={1400} y={620} start={L(4, 0.97)} text="7" />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const card = (n: string, a: string, b: string, col: string, top: number, start: number) => (
    <Fade start={start} style={{ left: 200, top, width: 1520, whiteSpace: 'normal' }}>
      <div style={{ background: C.card, border: `6px solid ${col}`, borderRadius: 34, padding: '24px 50px', fontSize: 54, whiteSpace: 'nowrap', fontWeight: 900, lineHeight: 1.3, boxShadow: '0 10px 32px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 30 }}>
        <span style={{ background: col, color: '#fff', borderRadius: 999, width: 90, height: 90, lineHeight: '90px', textAlign: 'center', fontSize: 58, flex: 'none' }}>{n}</span>
        <span>{a}<span style={{ color: col }}>{b}</span></span>
      </div>
    </Fade>
  );
  return (
    <>
      {card('1', 'complete the square in x → ', 'two squares here', GREEN, 200, L(0, 0.25))}
      {card('2', 'try both signs, ', 'keep x > 0', VIO, 440, L(1, 0.15))}
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-square': Square,
  'sol1-pairs': Pairs,
  'sol1-signs': SignsScene,
  'sol2-formula': Formula,
  'sol2-scan': Scan,
  'sol2-sign': SignScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: a big padlock with the equation on its display and "?" wheels. No answer, no completed square.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>It's <span style={{ color: RED }}>12</span>?</span>]}>
    <div style={{ position: 'relative', width: 650, height: 500 }}>
      <Lock left={0} top={0} s={0.85} />
    </div>
  </ThumbFrame>
);
