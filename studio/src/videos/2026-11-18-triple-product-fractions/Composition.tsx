import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-triple-product-fractions';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PLUS = C.blue; // plus pieces
const MINUS = C.amber; // minus pieces
const MINUST = '#b86f00';
const VIO = C.violet;
const GRN = C.primary;
const RED = C.red;

// ---------- timing ----------
const strip = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
/** Frame (scene-relative) near where `word` is spoken in line i (estimated from its place in the text). */
const W = (scene: Scene, i: number, word: string, off = 0.0) => {
  const l = scene.lines[i];
  const t = strip(l.text).toLowerCase();
  const k = t.indexOf(word.toLowerCase());
  const frac = k < 0 ? 0.5 : k / t.length;
  return l.from + Math.round(l.frames * Math.min(0.96, Math.max(0, frac + off)));
};

// ---------- maths snippets ----------
const P3 = (a: number | string, b: number | string, c: number | string) => T`\dfrac{1}{${a}\times${b}\times${c}}`;
const P2 = (a: number | string, b: number | string) => T`\dfrac{1}{${a}\times${b}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const grey = (s: string | number) => T`\textcolor{#8a91a0}{${s}}`;
const CHOICES = [T`\dfrac{11}{90}`, T`\dfrac{2}{9}`, T`\dfrac{11}{45}`, T`\dfrac{1}{4}`, T`\dfrac{22}{45}`];

// ---------- layout helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: React.ReactNode; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 52, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {typeof tex === 'string' ? <Tex tex={tex} size={size} color={color} /> : tex}
    </div>
  );
};

/** A row of maths pieces laid out together; each piece fades in at its own frame (layout never shifts). */
const Seq: React.FC<{ x: number; y: number; end?: number; size?: number; gap?: number; items: { tex?: string; node?: React.ReactNode; start: number; color?: string }[] }> = ({ x, y, end = INF, size = 52, gap = 14, items }) => {
  const f = useCurrentFrame();
  if (f >= end || f < Math.min(...items.map((i) => i.start))) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map((it, i) => (
        <div key={i} style={{ opacity: ease(f, it.start, 10), transform: `translateY(${(1 - ease(f, it.start, 12)) * 14}px)` }}>
          {it.node ?? <Tex tex={it.tex!} size={size} color={it.color ?? C.ink} />}
        </div>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 44, color = C.ink, center = true, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ background: C.card, border: `4px solid ${color}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 12), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
        {children}
      </div>
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean }> = ({ x, y, start, end = INF, ok }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** One scene-window: children fade in at a and out at b. */
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; pad?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end = INF, pad = '16px 34px', style, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: pad, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), ...style }}>
      {children}
    </div>
  );
};

/** "1/(abc) = front(1/(ab) - 1/(bc))" with its two pieces labelled. */
const RuleCard: React.FC<{ x: number; y: number; start: number; end?: number; front: string; p3: [number, number, number]; a: [number, number]; b: [number, number]; labelAt?: number; size?: number }> = ({ x, y, start, end, front, p3, a, b, labelAt = INF, size = 46 }) => {
  const f = useCurrentFrame();
  const lab = (c: string, txt: string) => <div style={{ fontSize: 34, fontWeight: 800, color: c, textAlign: 'center', height: 40, opacity: ease(f, labelAt, 10) }}>{txt}</div>;
  return (
    <Card x={x} y={y} w={880} start={start} end={end} pad="10px 30px">
      <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <div style={{ marginBottom: 40 }}><Tex tex={T`${P3(...p3)} = ${front}\Big(`} size={size} /></div>
        <div><div style={{ textAlign: 'center' }}><Tex tex={P2(...a)} size={size} color={PLUS} /></div>{lab(PLUS, 'first two')}</div>
        <div style={{ marginBottom: 40, padding: '0 8px' }}><Tex tex="-" size={size} /></div>
        <div><div style={{ textAlign: 'center' }}><Tex tex={P2(...b)} size={size} color={MINUST} /></div>{lab(MINUST, 'last two')}</div>
        <div style={{ marginBottom: 40 }}><Tex tex={T`\Big)`} size={size} /></div>
      </div>
    </Card>
  );
};

// ---------- the sum row ----------
// cells: 0 first fraction, 1 second, 2 "...", 3 last fraction
const SUMCELLS = [P3(1, 2, 3), P3(2, 3, 4), T`\cdots`, P3(8, 9, 10)];
// the same end fractions with the surviving split-off bottoms (first two / last two numbers) in green
const SURV: Record<number, string> = {
  0: T`\dfrac{1}{${gc(T`1\times2`)}\times3}`,
  3: T`\dfrac{1}{8\times${gc(T`9\times10`)}}`,
};
type SumMarks = { hl?: number[]; split?: number; strike?: number; glow?: number };
const SumRow: React.FC<{ size?: number; marks?: SumMarks }> = ({ size = 56, marks = {} }) => {
  const f = useCurrentFrame();
  const { hl = [INF, INF, INF, INF], split = INF, strike = INF, glow = INF } = marks;
  const sp = ease(f, split, 12);
  const sk = ease(f, strike, 14);
  const gl = ease(f, glow, 14);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.18, whiteSpace: 'nowrap' }}>
      {SUMCELLS.map((tex, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: size * 0.18 }}>
          {i > 0 && <Tex tex="+" size={size} />}
          <div style={{ position: 'relative', padding: '6px 12px', borderRadius: 16 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 16, background: C.primarySoft, opacity: ease(f, hl[i], 16) }} />
            <div style={{ position: 'relative', opacity: i === 1 || i === 2 ? 1 - 0.55 * sk : 1 }}>
              <Tex tex={tex} size={size} />
              {SURV[i] && gl > 0 && (
                <div style={{ position: 'absolute', left: 0, top: 0, opacity: gl, filter: `drop-shadow(0 0 ${10 * gl}px ${GRN})` }}>
                  <Tex tex={SURV[i]} size={size} />
                </div>
              )}
            </div>
            {i !== 2 && sp > 0 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 8, height: size * 0.8, background: VIO, borderRadius: 4, transform: `translate(-50%, -50%) rotate(28deg) scaleY(${sp})` }} />}
            {(i === 1 || i === 2) && sk > 0 && (
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 100 100" preserveAspectRatio="none">
                <line x1={4} y1={8} x2={4 + 92 * sk} y2={8 + 84 * sk} stroke="#8a91a0" strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                <line x1={96} y1={8} x2={96 - 92 * sk} y2={8 + 84 * sk} stroke="#8a91a0" strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
              </svg>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// ---------- the five choices ----------
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulse?: number[]; good?: number; wrap?: boolean; start?: number; fade?: boolean }> = ({ x, y, size = 48, pulse = [], good = INF, wrap, start = 0, fade = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, flexWrap: wrap ? 'wrap' : 'nowrap', width: wrap ? 880 : undefined, opacity: fade ? ease(f, start, 10) : 1 }}>
      {CHOICES.map((c, i) => {
        const p = pulse[i] ?? INF;
        const s = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)));
        const isG = i === 2 && f >= good;
        return (
          <div key={i} style={{ transform: `scale(${s})`, background: isG ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${isG ? C.green : 'transparent'}`, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** Compact question strip: sum on the left, the five choices on the right. */
const QStrip: React.FC<{ good?: number; start?: number }> = ({ good = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: 140, width: 1840, height: 118, boxSizing: 'border-box', background: C.card, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12) }}>
      <div style={{ position: 'absolute', left: 22, top: 6 }}>
        <SumRow size={44} />
      </div>
      <ChoiceRow x={1075} y={20} size={44} good={good} fade={false} />
    </div>
  );
};

// ---------- the cancel ladder ----------
type LRow = { blue: string; amber: string } | 'dots';
type Strike = { a: number; b: number; at: number };
const PW = 236;
const PH = 108;
const Ladder: React.FC<{ x: number; y: number; front: string; rows: LRow[]; rowAt: number[]; strikes: Strike[]; greenAt?: number; end?: number; pitch?: number; size?: number }> = ({ x, y, front, rows, rowAt, strikes, greenAt = INF, end = INF, pitch = 130, size = 46 }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, end - 8, 8);
  if (out <= 0) return null;
  const FX = 0;
  const BX = 120;
  const MX = BX + PW + 14;
  const AX = BX + PW + 64;
  const CX = AX + PW + 8;
  const last = rows.length - 1;
  const struckA = (i: number) => Math.min(...strikes.filter((s) => s.a === i).map((s) => s.at), INF);
  const struckB = (i: number) => Math.min(...strikes.filter((s) => s.b === i).map((s) => s.at), INF);
  const piece = (i: number, kind: 'blue' | 'amber', tex: string) => {
    const sAt = kind === 'blue' ? struckB(i) : struckA(i);
    const g = (kind === 'blue' && i === 0) || (kind === 'amber' && i === last);
    const p = ease(f, sAt, 10);
    const gl = g ? ease(f, greenAt, 14) : 0;
    const col = kind === 'blue' ? PLUS : MINUST;
    const bg = kind === 'blue' ? 'rgba(60,131,246,0.14)' : 'rgba(245,159,10,0.2)';
    const left = kind === 'blue' ? BX : AX;
    return (
      <div style={{ position: 'absolute', left, top: 0, width: PW, height: PH, boxSizing: 'border-box', borderRadius: 18, background: gl > 0.5 ? C.primarySoft : bg, border: gl > 0.5 ? `5px solid ${GRN}` : '5px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: gl > 0.5 ? `0 0 24px ${GRN}` : 'none' }}>
        <div style={{ opacity: 1 - 0.5 * p }}><Tex tex={tex} size={size} color={gl > 0.5 ? C.ink : col} /></div>
        {p > 0 && <div style={{ position: 'absolute', left: 8, top: PH / 2 - 5, width: (PW - 16) * p, height: 8, borderRadius: 5, background: RED, transform: 'rotate(-3deg)' }} />}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: out }}>
      {rows.map((r, i) => {
        const o = ease(f, rowAt[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 0, top: i * pitch, width: CX + 40, height: PH, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            {r === 'dots' ? (
              <div style={{ position: 'absolute', left: BX + PW / 2 - 20, top: 6, fontSize: 64, fontWeight: 900, color: C.muted }}>⋮</div>
            ) : (
              <>
                <div style={{ position: 'absolute', left: FX, top: 24 }}><Tex tex={front + T`\Big(`} size={size + 4} color={VIO} /></div>
                {piece(i, 'blue', r.blue)}
                <div style={{ position: 'absolute', left: MX, top: 26 }}><Tex tex="-" size={size + 8} /></div>
                {piece(i, 'amber', r.amber)}
                <div style={{ position: 'absolute', left: CX, top: 24 }}><Tex tex={T`\Big)`} size={size + 4} /></div>
              </>
            )}
          </div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0, width: CX + 60, height: rows.length * pitch, overflow: 'visible' }}>
        {strikes.map((s, k) => {
          const p = ease(f, s.at + 4, 10);
          if (p <= 0) return null;
          const x1 = AX + PW / 2;
          const y1 = s.a * pitch + PH;
          const x2 = BX + PW / 2;
          const y2 = s.b * pitch;
          const d = `M ${x1} ${y1} C ${x1} ${y1 + 26}, ${x2} ${y2 - 26}, ${x2} ${y2}`;
          return <path key={k} d={d} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" opacity={p} />;
        })}
      </svg>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 360, display: 'flex', justifyContent: 'center', ...fadeUp(f, 0, 8) }}>
        <SumRow size={64} marks={{ split: W(scene, 0, 'split them right'), strike: W(scene, 0, 'all but two'), glow: W(scene, 0, 'two pieces', 0.0) }} />
      </div>
      <Label x={960} y={560} start={W(scene, 0, 'eight messy')} size={52} color={C.muted}>8 fractions</Label>
    </>
  );
};

const QCard: React.FC<{ marks?: SumMarks; ghost?: boolean }> = ({ marks }) => (
  <div style={{ position: 'absolute', left: 60, top: 150, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
    <div style={{ fontSize: 56, fontWeight: 800 }}>What is</div>
    <SumRow size={56} marks={marks} />
    <div style={{ fontSize: 56, fontWeight: 800 }}>?</div>
  </div>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <QCard marks={{ hl: [at(scene, 1, 0.55), at(scene, 1, 0.8), INF, at(scene, 2, 0.45)] }} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, ...fadeUp(f, 4, 10) }}>
        <ChoiceRow x={470} y={470} size={64} pulse={[at(scene, 3, 0.2), at(scene, 3, 0.45), at(scene, 3, 0.75), at(scene, 4, 0.1), at(scene, 4, 0.6)]} fade={false} />
      </div>
    </>
  );
};

/** Tiny fraction tile for the "asked" scene. */
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  // three-in-a-row brackets under the shown bottoms, first numbers 1..8 with +1 hops
  const firsts = [1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <>
      <QStrip />
      <Win a={0} b={t(1)}>
        <Eq x={960} y={330} start={W(scene, 0, 'each bottom')} center tex={T`${P3(1, 2, 3)}\;,\;${P3(2, 3, 4)}\;,\;\cdots`} size={60} />
        <Label x={960} y={510} start={W(scene, 0, 'three numbers')} size={46} color={C.ink}>three in a row, multiplied</Label>
        <div style={{ position: 'absolute', left: 560, top: 610, display: 'flex', gap: 14, alignItems: 'center' }}>
          {firsts.slice(0, 4).map((n, i) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, W(scene, 0, 'goes up', 0.0) + i * 7, 8) }}>
              {i > 0 && <span style={{ color: VIO, fontSize: 38, fontWeight: 900 }}>+1</span>}
              <div style={{ width: 84, height: 84, borderRadius: 20, background: VIO, color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            </div>
          ))}
        </div>
        <Label x={960} y={725} start={W(scene, 0, 'goes up')} size={44} color={VIO}>the first number goes up by one</Label>
      </Win>
      <Win a={t(1)}>
        <div style={{ position: 'absolute', left: 160, top: 340, display: 'flex', gap: 18 }}>
          {firsts.map((n, i) => (
            <div key={n} style={{ width: 168, height: 150, borderRadius: 22, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: ease(f, W(scene, 1, 'starts at one') + i * 5, 8), transform: `translateY(${(1 - ease(f, W(scene, 1, 'starts at one') + i * 5, 10)) * 16}px)` }}>
              <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>starts</div>
              <div style={{ fontSize: 68, fontWeight: 900, color: VIO, lineHeight: 1 }}>{n}</div>
            </div>
          ))}
        </div>
        <Chip x={960} y={560} start={W(scene, 1, 'eight fractions')} color={GRN} center size={52}>8 fractions</Chip>
        <Chip x={960} y={680} start={W(scene, 1, 'exact sum')} color={VIO} center size={52}>exact sum</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={fadeUp(f, 2, 10)}>
        <div style={{ position: 'absolute', left: 60, top: 150, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 52, fontWeight: 800 }}>What is</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <SumRow size={48} />
            <div style={{ fontSize: 52, fontWeight: 800 }}>?</div>
          </div>
        </div>
      </div>
      <ChoiceRow x={60} y={490} size={52} wrap start={6} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----
const BOTTOMS: [number, number, number, number][] = [
  [1, 2, 3, 6], [2, 3, 4, 24], [3, 4, 5, 60], [4, 5, 6, 120], [5, 6, 7, 210], [6, 7, 8, 336], [7, 8, 9, 504], [8, 9, 10, 720],
];
const TOPS = [840, 210, 84, 42, 24, 15, 10, 7];
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const rowAt = [
    W(scene, 1, 'one times two'), W(scene, 1, 'two times three times four'), W(scene, 1, 'sixty', -0.02), W(scene, 1, 'one hundred twenty', -0.03),
    W(scene, 2, 'two hundred ten', -0.02), W(scene, 2, 'three hundred thirty', -0.02), W(scene, 2, 'five hundred four', -0.02), W(scene, 2, 'seven hundred twenty', -0.02),
  ];
  const RY = 350;
  const RP = 58;
  const topAt = [W(scene, 5, 'eight hundred forty'), W(scene, 5, 'two hundred ten'), W(scene, 5, 'eighty-four'), W(scene, 5, 'forty-two'), W(scene, 5, 'twenty-four'), W(scene, 5, 'fifteen'), W(scene, 5, ' ten and seven', 0.01), W(scene, 5, 'seven.', -0.01)];
  const PX = 1010;
  const PX2 = 1250;
  const okAt = W(scene, 6, 'divide evenly', -0.02);
  return (
    <>
      <QStrip good={t(7, 0.8)} />
      <Label x={290} y={278} start={t(0, 0.4)} size={40} color={C.muted} center>the bottoms</Label>
      {BOTTOMS.map(([a, b, c, v], i) => (
        <div key={i} style={{ position: 'absolute', left: 60, top: RY + i * RP, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: ease(f, rowAt[i], 10), transform: `translateY(${(1 - ease(f, rowAt[i], 12)) * 12}px)` }}>
          <div style={{ width: 250, textAlign: 'right' }}><Tex tex={i < 2 ? `${a}\\times${b}\\times${c}` : grey(`${a}\\times${b}\\times${c}`)} size={44} /></div>
          <Tex tex={T`=\;${i === 7 ? vc(v) : v}`} size={44} />
        </div>
      ))}
      <Label x={560} y={RY + 7 * RP + 2} start={W(scene, 3, 'seven hundred twenty')} end={t(3, 0.35)} size={38} color={VIO} center={false}>← biggest</Label>
      {/* column of tops */}
      <Label x={820} y={278} start={W(scene, 5, 'they differ')} size={40} color={C.muted} center>tops over 5040</Label>
      {TOPS.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: 720, width: 200, top: RY + i * RP, textAlign: 'center', fontSize: 44, fontWeight: 900, color: GRN, opacity: ease(f, topAt[i], 10), transform: `translateY(${(1 - ease(f, topAt[i], 12)) * 12}px)` }}>{v}</div>
      ))}
      <Mk ok x={940} y={RY + 3.2 * RP} start={okAt} />
      <Label x={1005} y={RY + 3.2 * RP + 4} start={okAt} size={36} color={GRN} center={false}>divides evenly</Label>
      {/* right panel: L3-L5 working */}
      <Eq x={PX} y={290} start={W(scene, 3, 'has no seven')} end={t(5)} tex={T`720 \div 7`} size={50} />
      <Mk x={PX + 250} y={294} start={W(scene, 3, 'has no seven', 0.05)} end={t(5)} />
      <Label x={PX + 320} y={296} start={W(scene, 3, 'has no seven', 0.05)} end={t(5)} size={38} color={RED} center={false}>doesn't divide</Label>
      <Eq x={PX} y={370} start={W(scene, 3, 'two hundred ten is')} end={t(5)} tex={T`210 = ${gc(7)} \times 30`} size={50} />
      <Chip x={PX} y={450} start={W(scene, 3, 'five thousand')} end={t(5)} color={VIO} size={50}>
        <Tex tex={T`7 \times 720 = 5040`} size={50} />
      </Chip>
      <Eq x={PX} y={580} start={W(scene, 4, 'six goes')} end={t(5)} tex={T`5040 \div 6 = 840`} size={50} />
      <Eq x={PX} y={675} start={W(scene, 4, 'so one over six')} end={t(5)} tex={T`\dfrac{1}{6} = \dfrac{840}{5040}`} size={54} />
      {/* L6-L7: the sum of tops, then simplify */}
      <Eq x={PX} y={280} start={W(scene, 6, 'add the tops')} end={t(7, 0.9)} tex={T`840+210+84+42`} size={44} />
      <Eq x={PX} y={330} start={W(scene, 6, 'add the tops')} end={t(7, 0.9)} tex={T`{}+24+15+10+7 = 1232`} size={44} />
      <Seq
        x={PX2}
        y={470}
        size={54}
        items={[
          { tex: T`\dfrac{1232}{5040}`, start: W(scene, 6, 'over five thousand', -0.02) },
          { tex: T`= \dfrac{77}{315}`, start: W(scene, 7, 'seventy-seven', -0.03) },
          { node: <div style={{ fontSize: 44, fontWeight: 900, color: VIO }}>÷ 16</div>, start: W(scene, 7, 'by sixteen') },
        ]}
      />
      <Seq
        x={PX2}
        y={620}
        size={58}
        items={[
          { tex: T`= \dfrac{11}{45}`, start: W(scene, 7, 'eleven over forty-five', -0.02), color: C.green },
          { node: <div style={{ fontSize: 44, fontWeight: 900, color: VIO }}>÷ 7</div>, start: W(scene, 7, 'by seven') },
        ]}
      />
      <Confetti x={1750} y={700} start={t(7, 0.8)} seed={7} />
      <Answer x={1750} y={700} value="C" start={t(7, 0.8)} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----
const RULE = T`${P3(1, 2, 3)} = \tfrac{1}{2}\Big(${P2(1, 2)} - ${P2(2, 3)}\Big)`;
const L8 = (scene: Scene) => [
  { blue: P2(1, 2), amber: P2(2, 3) },
  { blue: P2(2, 3), amber: P2(3, 4) },
  { blue: P2(3, 4), amber: P2(4, 5) },
  'dots' as const,
  { blue: P2(8, 9), amber: P2(9, 10) },
];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const crack = ease(f, t(0, 0.35), 20);
  const rows = L8(scene);
  const LX = 1010;
  return (
    <>
      {/* L1 */}
      <Chip x={960} y={170} start={t(0, 0.3)} end={t(1)} color={VIO} center size={54}>split each fraction into 2 pieces</Chip>
      <Win a={0} b={t(1)}>
        <div style={{ position: 'absolute', left: 960, top: 420, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ position: 'relative', background: C.card, borderRadius: 24, padding: '22px 40px', boxShadow: '0 4px 14px rgba(30,40,80,0.1)', transform: `translateX(${-crack * 70}px)` }}><Tex tex={P3(1, 2, 3)} size={64} /></div>
          <div style={{ fontSize: 64, fontWeight: 900, color: VIO, opacity: crack }}>→</div>
          <div style={{ display: 'flex', gap: 28, opacity: crack }}>
            <div style={{ background: 'rgba(60,131,246,0.14)', borderRadius: 24, padding: '22px 36px' }}><Tex tex={P2(1, 2)} size={60} color={PLUS} /></div>
            <div style={{ background: 'rgba(245,159,10,0.2)', borderRadius: 24, padding: '22px 36px' }}><Tex tex={P2(2, 3)} size={60} color={MINUST} /></div>
          </div>
        </div>
      </Win>
      {/* L2-L4 */}
      <Win a={t(1)} b={t(4)}>
        <Eq x={70} y={200} start={t(1, 0.0)} tex={T`${P2(2, 3)} - ${P2(3, 4)} = \dfrac{1}{6} - \dfrac{1}{12}`} size={56} />
        <Eq x={70} y={380} start={W(scene, 2, 'one over six is')} tex={T`= \dfrac{2}{12} - \dfrac{1}{12} = \dfrac{1}{12} = \dfrac{2}{24}`} size={56} />
        <Eq x={70} y={560} start={t(3, 0.0)} tex={T`\dfrac{2}{24} = ${vc(2)} \times ${P3(2, 3, 4)}`} size={56} />
        <Label x={760} y={590} start={W(scene, 3, 'twice')} size={46} color={VIO} center={false}>twice!</Label>
      </Win>
      {/* L5-L6 */}
      <Win a={t(4)} b={t(6)}>
        <Eq x={70} y={160} start={W(scene, 4, 'rewrite both')} tex={T`${P2(2, 3)} = \dfrac{1 \times ${vc(4)}}{2\times3\times ${vc(4)}}`} size={54} />
        <Eq x={70} y={330} start={W(scene, 4, 'the tops become')} tex={T`${P2(3, 4)} = \dfrac{1 \times ${vc(2)}}{${vc(2)}\times3\times4}`} size={54} />
      </Win>
      <Win a={t(5)} b={t(6)}>
        <Eq x={800} y={190} start={W(scene, 5, 'they differ')} tex={T`${vc(4)} - ${vc(2)} = 2`} size={56} />
        <Eq x={800} y={330} start={W(scene, 5, 'the gap between')} tex={T`${P3(vc(2), 3, vc(4))}`} size={56} />
        <Label x={1140} y={390} start={W(scene, 5, 'the gap between')} size={44} color={VIO} center={false}>gap 2</Label>
        <Eq x={70} y={560} start={W(scene, 5, 'every fraction')} tex={T`${P3(vc(1), 2, vc(3))} \;\;\cdots\;\; ${P3(vc(8), 9, vc(10))}`} size={52} />
        <Label x={860} y={620} start={W(scene, 5, 'every fraction', 0.1)} size={44} color={VIO} center={false}>gap 2</Label>
      </Win>
      {/* rule card L7-L13 */}
      <RuleCard x={40} y={150} start={t(6)} front={T`\tfrac12`} p3={[1, 2, 3]} a={[1, 2]} b={[2, 3]} labelAt={W(scene, 6, 'first two')} />
      <Ladder
        x={LX}
        y={170}
        front={T`\tfrac12`}
        rows={rows}
        rowAt={[t(7, 0.2), t(8, 0.0), t(9, 0.05), t(9, 0.2), t(9, 0.35)]}
        strikes={[
          { a: 0, b: 1, at: W(scene, 8, 'those two cancel') },
          { a: 1, b: 2, at: t(9, 0.3) },
          { a: 2, b: 4, at: t(9, 0.6) },
        ]}
        greenAt={W(scene, 9, 'only the very first')}
        end={t(10)}
      />
      {/* L11 survivors */}
      <Eq x={70} y={400} start={t(10, 0.0)} end={t(12)} tex={T`\tfrac12\Big(${gc(P2(1, 2))} - ${gc(P2(9, 10))}\Big)`} size={52} />
      <Eq x={70} y={570} start={W(scene, 10, 'which is one over two')} end={t(12)} tex={T`\tfrac12\Big(\dfrac{1}{2} - \dfrac{1}{90}\Big)`} size={52} />
      {/* L12 */}
      <Eq x={LX} y={170} start={W(scene, 11, 'one over two is')} end={t(12)} tex={T`\dfrac12 = \dfrac{45}{90}`} size={54} />
      <Eq x={LX} y={355} start={W(scene, 11, 'so the difference')} end={t(12)} tex={T`\dfrac{45}{90} - \dfrac{1}{90} = \dfrac{44}{90}`} size={54} />
      <Eq x={LX} y={540} start={W(scene, 11, 'times one over two')} end={t(12)} tex={T`\tfrac12 \times \dfrac{44}{90} = \dfrac{22}{90} = ${gc(T`\dfrac{11}{45}`)}`} size={54} />
      <Mk ok x={LX + 760} y={590} start={t(11, 0.85)} end={t(12)} />
      <Sequence from={t(11, 0.85)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {/* L13 */}
      <Chip x={960} y={420} start={t(12, 0.1)} color={VIO} center size={50}>telescoping</Chip>
      <Label x={960} y={540} start={W(scene, 12, 'long, or')} size={42} color={C.muted}>a long list, or huge bottoms</Label>
    </>
  );
};

// ----- Traps -----
const TrapTag: React.FC<{ letter: string; v: string; start: number; end: number }> = ({ letter, v, start, end }) => (
  <Chip x={50} y={160} start={start} end={end} color={RED} size={52}>
    <span style={{ fontSize: 40, color: C.muted }}>{letter}</span>
    <Tex tex={v} size={56} color={RED} />
  </Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const barX = 330;
  const steps = [0.34, 0.54, 0.68, 0.77, 0.83];
  const bw = (i: number) => {
    const a = t(1, 0.18 + i * 0.07);
    return steps[i] * 900 * ease(f, a, 10);
  };
  const barW = Math.max(...steps.map((s, i) => (f >= t(1, 0.18 + i * 0.07) ? s * 900 * ease(f, t(1, 0.18 + i * 0.07), 10) : 0)));
  void bw;
  return (
    <>
      {/* D */}
      <TrapTag letter="D" v={T`\dfrac14`} start={t(0)} end={t(2)} />
      <Seq
        x={330}
        y={150}
        end={t(2)}
        size={54}
        items={[
          { tex: T`\tfrac12\Big(\dfrac12 -`, start: t(0, 0.0) },
          { node: <div style={{ position: 'relative', opacity: f >= t(1, 0.0) ? 1 : 0.5 }}><Tex tex={T`\dfrac{1}{90}`} size={54} color={f >= t(1, 0.0) ? GRN : C.muted} />{f < t(1, 0.0) && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 7, background: RED, borderRadius: 4, transform: 'rotate(-6deg)' }} />}</div>, start: t(0, 0.0) },
          { tex: T`\Big)`, start: t(0, 0.0) },
        ]}
      />
      <Label x={680} y={235} start={W(scene, 0, 'dropped')} end={t(1)} size={40} color={RED} center={false}>dropped</Label>
      <Label x={680} y={235} start={W(scene, 1, 'never cancels')} end={t(2)} size={40} color={GRN} center={false}>never cancels</Label>
      <Eq x={330} y={340} start={W(scene, 0, 'one over two, times')} end={t(2)} tex={T`\dfrac12 \times \dfrac12 = \dfrac14`} size={54} />
      <Mk x={900} y={365} start={W(scene, 0, 'one over two, times', 0.05)} end={t(2)} />
      {/* L2 bar creeping toward 1/4 */}
      <Win a={t(1, 0.1)} b={t(2)}>
        <div style={{ position: 'absolute', left: barX, top: 600, width: 900, height: 70, borderRadius: 14, background: C.line }} />
        <div style={{ position: 'absolute', left: barX, top: 600, width: barW, height: 70, borderRadius: 14, background: GRN }} />
        <div style={{ position: 'absolute', left: barX + 900, top: 560, height: 150, borderLeft: `6px dashed ${C.ink}` }} />
        <div style={{ position: 'absolute', left: barX + 930, top: 580, }}><Tex tex={T`\dfrac14`} size={54} /></div>
        <Label x={barX + 450} y={695} start={t(1, 0.55)} size={44} color={C.muted}>never reaches</Label>
      </Win>
      {/* E */}
      <TrapTag letter="E" v={T`\dfrac{22}{45}`} start={t(2)} end={t(3)} />
      <Win a={t(2)} b={t(3)}>
        <div style={{ position: 'absolute', left: 340, top: 250, width: 130, height: 110, border: `6px dashed ${VIO}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.8 }}><Tex tex={T`\tfrac12`} size={56} color={VIO} /></div>
        <Label x={405} y={375} start={W(scene, 2, 'forgot')} size={36} color={VIO}>missing!</Label>
        <Eq x={500} y={250} start={W(scene, 2, 'forty-four over ninety')} tex={T`\dfrac12 - \dfrac{1}{90} = \dfrac{44}{90} = \dfrac{22}{45}`} size={54} />
        <Mk x={1650} y={265} start={W(scene, 2, 'simplified')} />
      </Win>
      {/* A */}
      <TrapTag letter="A" v={T`\dfrac{11}{90}`} start={t(3)} end={t(5)} />
      <Win a={t(3)} b={t(5)}>
        <Eq x={330} y={160} start={W(scene, 3, 'half of')} tex={T`\tfrac12 \times \dfrac{44}{90} = \dfrac{22}{90}`} size={54} />
        <Eq x={330} y={330} start={W(scene, 3, 'halve only')} tex={T`\dfrac{22}{90} \to \dfrac{11}{90}`} size={54} />
        <Label x={830} y={365} start={W(scene, 3, 'halve only')} size={44} color={RED} center={false}>÷ 2 on the top only</Label>
        <Mk x={1450} y={365} start={W(scene, 3, 'eleven over ninety.', 0.05)} />
      </Win>
      <Win a={t(4)} b={t(5)}>
        <Eq x={330} y={510} start={t(4, 0.0)} tex={T`\dfrac{11}{90} < \dfrac{15}{90} = \dfrac{1}{6}`} size={54} />
        <Label x={330} y={690} start={W(scene, 4, 'smaller than')} size={44} color={RED} center={false}>smaller than the first fraction alone</Label>
      </Win>
      {/* B */}
      <TrapTag letter="B" v={T`\dfrac{2}{9}`} start={t(5)} end={t(6)} />
      <Win a={t(5)} b={t(6)}>
        <Eq x={330} y={200} start={W(scene, 5, 'ten over forty-five')} tex={T`\dfrac{2}{9} = \dfrac{10}{45}`} size={58} />
        <Eq x={330} y={400} start={W(scene, 5, 'just short')} tex={T`\dfrac{10}{45} < \dfrac{11}{45}`} size={58} />
        <Label x={930} y={440} start={W(scene, 5, 'decoy')} size={44} color={RED} center={false}>too small</Label>
      </Win>
      {/* L8 */}
      <Win a={t(6)}>
        <Card x={160} y={260} w={1600} start={t(6)} pad="36px 50px" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 58, fontWeight: 900 }}>After you split and cancel, ask:</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 50, marginTop: 30 }}>
            <div style={{ opacity: ease(f, W(scene, 6, 'which pieces'), 10), background: C.primarySoft, border: `4px solid ${GRN}`, borderRadius: 24, padding: '14px 32px', fontSize: 50, fontWeight: 900, color: '#0a8f60' }}>which pieces DON'T cancel?</div>
            <div style={{ opacity: ease(f, W(scene, 6, 'number in front'), 10), background: C.violetSoft, border: `4px solid ${VIO}`, borderRadius: 24, padding: '14px 32px', fontSize: 50, fontWeight: 900, color: VIO }}>the number in front?</div>
          </div>
        </Card>
      </Win>
    </>
  );
};

// ----- Variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Card x={140} y={230} w={1640} start={2} pad="26px 40px">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', justifyContent: 'center' }}>
          <div style={{ fontSize: 50, fontWeight: 800 }}>What is</div>
          <div style={{ opacity: ease(f, W(scene, 0, 'one over one'), 10) }}><Tex tex={P3(1, 3, 5)} size={56} /></div>
          <div style={{ opacity: ease(f, W(scene, 0, 'plus one over three'), 10) }}><Tex tex={T`+ ${P3(3, 5, 7)}`} size={56} /></div>
          <div style={{ opacity: ease(f, W(scene, 1, 'plus one over five'), 10) }}><Tex tex={T`+ ${P3(5, 7, 9)}`} size={56} /></div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, justifyContent: 'center', marginTop: 20, opacity: ease(f, W(scene, 1, 'and plus one over seven'), 10) }}>
          <Tex tex={T`+ ${P3(7, 9, 11)} = \,?`} size={56} />
        </div>
      </Card>
      {void t}
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={200} w={1050} start={2} pad="30px 40px">
      <div style={{ fontSize: 46, fontWeight: 800, marginBottom: 6 }}>What is</div>
      <Tex tex={T`${P3(1, 3, 5)} + ${P3(3, 5, 7)}`} size={56} />
      <div style={{ height: 14 }} />
      <Tex tex={T`+ ${P3(5, 7, 9)} + ${P3(7, 9, 11)} = \,?`} size={56} />
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const rows: LRow[] = [
    { blue: P2(1, 3), amber: P2(3, 5) },
    { blue: P2(3, 5), amber: P2(5, 7) },
    { blue: P2(5, 7), amber: P2(7, 9) },
    { blue: P2(7, 9), amber: P2(9, 11) },
  ];
  const LX = 1010;
  const fade2 = t(2);
  return (
    <>
      <Eq x={70} y={160} start={0} tex={P3(vc(1), 3, vc(5))} size={60} />
      <Label x={440} y={235} start={W(scene, 0, 'differ by four')} size={44} color={VIO} center={false}>gap 4</Label>
      <RuleCard x={40} y={360} start={W(scene, 0, 'so each fraction')} front={T`\tfrac14`} p3={[1, 3, 5]} a={[1, 3]} b={[3, 5]} labelAt={W(scene, 0, 'times the difference')} />
      <Ladder
        x={LX}
        y={170}
        front={T`\tfrac14`}
        rows={rows}
        rowAt={[t(1, 0.05), t(1, 0.12), t(1, 0.19), t(1, 0.26)]}
        strikes={[
          { a: 0, b: 1, at: t(1, 0.14) },
          { a: 1, b: 2, at: t(1, 0.21) },
          { a: 2, b: 3, at: t(1, 0.28) },
        ]}
        greenAt={t(1, 0.34)}
        end={W(scene, 1, 'left over')}
        pitch={130}
      />
      <Eq x={LX} y={200} start={W(scene, 1, 'left over')} end={fade2} tex={T`\tfrac14\Big(${gc(P2(1, 3))} - ${gc(P2(9, 11))}\Big)`} size={52} />
      <Eq x={LX} y={400} start={W(scene, 1, 'which is one over three')} end={fade2} tex={T`= \tfrac14\Big(\dfrac13 - \dfrac{1}{99}\Big)`} size={52} />
      <Eq x={LX} y={170} start={t(2, 0.0)} tex={T`\dfrac13 = \dfrac{33}{99}`} size={56} />
      <Eq x={LX} y={345} start={W(scene, 2, 'so the difference')} tex={T`\dfrac{33}{99} - \dfrac{1}{99} = \dfrac{32}{99}`} size={56} />
      <Eq x={LX} y={530} start={W(scene, 3, 'times one over four')} tex={T`\tfrac14 \times \dfrac{32}{99} = ${gc(T`\dfrac{8}{99}`)}`} size={58} />
      <Confetti x={1620} y={600} start={t(3, 0.78)} seed={11} />
      <Chip x={1480} y={540} start={t(3, 0.78)} color={C.green} size={64}>
        <Tex tex={T`\dfrac{8}{99}`} size={64} />
      </Chip>
      <Sequence from={t(3, 0.78)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {void f}
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const rows: LRow[] = [
    { blue: P2(1, 2), amber: P2(2, 3) },
    { blue: P2(2, 3), amber: P2(3, 4) },
    'dots',
    { blue: P2(8, 9), amber: P2(9, 10) },
  ];
  return (
    <>
      <Ladder
        x={570}
        y={190}
        front={T`\tfrac12`}
        rows={rows}
        rowAt={[t(0, 0.1), t(0, 0.17), t(0, 0.24), t(0, 0.3)]}
        strikes={[
          { a: 0, b: 1, at: t(0, 0.42) },
          { a: 1, b: 3, at: t(0, 0.58) },
        ]}
        greenAt={t(0, 0.74)}
        end={t(1)}
      />
      <Win a={t(1)}>
        <Chip x={960} y={250} start={t(1, 0.0)} color={GRN} center size={60}>the two end pieces</Chip>
        <Chip x={960} y={440} start={W(scene, 1, 'number in front')} color={VIO} center size={60}>
          <span>the number in front</span>
          <span style={{ color: C.ink }}>=</span>
          <Tex tex={T`\dfrac{1}{\text{gap}}`} size={64} color={VIO} />
        </Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy splitting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the sum stacked, middle struck, the two ends glowing. No answer.
export const Thumb: React.FC = () => {
  const cell = (tex: string, kind: 'end' | 'mid') => (
    <div style={{ position: 'relative', padding: '4px 20px', borderRadius: 22 }}>
      <div style={{ opacity: kind === 'mid' ? 0.4 : 1, filter: kind === 'end' ? `drop-shadow(0 0 12px ${GRN})` : undefined }}><Tex tex={tex} size={50} /></div>
      {kind === 'mid' && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 12, background: RED, borderRadius: 6, transform: 'rotate(-5deg)' }} />}
    </div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Only 2', <span key="s" style={{ color: GRN }}>Survive?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 30 }}>
        {cell(SURV[0], 'end')}
        {cell(T`+ ${P3(2, 3, 4)}`, 'mid')}
        {cell(T`+ \cdots`, 'mid')}
        {cell(T`+ ${SURV[3]}`, 'end')}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
