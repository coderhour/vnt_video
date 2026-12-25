import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-climbing-digits-to-999';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const UP = C.primary; // climbing
const DN = C.violet; // falling
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa3b5';
const NEU = '#e8eaf1';

/** Scene-relative frame of a phrase in line i, estimated from its position in the text (no word timings). */
const plain = (s: Scene, i: number) => s.lines[i].text.toLowerCase().replace(/<[^>]*>/g, '');
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const tx = plain(s, i);
  let idx = -1;
  for (let k = 0; k <= nth; k++) idx = tx.indexOf(phrase.toLowerCase(), idx + 1);
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const l = s.lines[i];
  return l.from + Math.round((l.frames * 0.88 * idx) / tx.length) + off;
};
/** Frames of phrases in order (each searched after the previous one). */
const wfs = (s: Scene, i: number, phrases: string[]) => {
  const tx = plain(s, i);
  const l = s.lines[i];
  let cur = 0;
  return phrases.map((p) => {
    const idx = tx.indexOf(p.toLowerCase(), cur);
    if (idx < 0) throw new Error(`phrase "${p}" not in line ${i} of ${s.id}`);
    cur = idx + 1;
    return l.from + Math.round((l.frames * 0.88 * idx) / tx.length);
  });
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;
const spread = (a: number[], g = 8) => a.reduce<number[]>((o, v, i) => [...o, i ? Math.max(v, o[i - 1] + g) : v], []);
const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

const tc = (col: string, s: string | number) => T`\textcolor{${col}}{${s}}`;
const rc = (s: string | number) => tc(RED, s);
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: [number, number] }> = ({ x, y, w, h, start, end = INF, color = RED, dim }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = dim ? 1 - 0.55 * ease(f, dim[0], 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round mark: green check or red cross. */
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number }> = ({ x, y, start, end = INF, ok = true, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = ok ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={size} height={size} viewBox="0 0 90 90">
        <circle cx={45} cy={45} r={45} fill={col} />
        {ok ? <path d="M24 46 L38 60 L66 30" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M28 28 L62 62 M62 28 L28 62" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />}
      </svg>
    </div>
  );
};

// ---------- the digit staircase ----------
const TW = 110, TG = 12, TH = 100, BU = 40, SH = TH + 9 * BU;
const Stair: React.FC<{ digits: number[]; cx: number; base: number; scale?: number; color?: string; start?: number; end?: number; at?: number[]; hot?: number; hotAt?: number; tie?: number; cross?: number; crossSize?: number; base0?: boolean }> = ({
  digits, cx, base, scale = 1, color = UP, start, end = INF, at: ats, hot = -1, hotAt = INF, tie = INF, cross = INF, crossSize = 140, base0 = false,
}) => {
  const f = useCurrentFrame();
  const st = start ?? (ats ? ats[0] : 0);
  if ((f < st - 1 && !base0) || f >= end) return null;
  const n = digits.length;
  const Wd = n * TW + (n - 1) * TG;
  const o = (base0 ? 1 : ease(f, st, 8)) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: cx - Wd / 2, top: base - SH, width: Wd, height: SH, transformOrigin: '50% 100%', transform: `scale(${scale})`, opacity: o }}>
      <div style={{ position: 'absolute', left: -14, right: -14, bottom: -8, height: 8, borderRadius: 4, background: '#d5d9e4' }} />
      {digits.map((d, i) => {
        const s = ats ? ats[i] : st;
        if (f < s) return null;
        const bh = d === 0 ? 8 : d * BU;
        const isHot = hot === i && f >= hotAt;
        return (
          <div key={i} style={{ position: 'absolute', left: i * (TW + TG), bottom: 0, width: TW, height: bh + TH, transformOrigin: '50% 100%', transform: `scaleY(${Math.min(1.06, pop(f, s))})`, opacity: ease(f, s, 6) }}>
            <div style={{ height: TH, boxSizing: 'border-box', borderRadius: 20, background: color, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: isHot ? `8px solid ${AMB}` : 'none', boxShadow: isHot ? `0 0 22px ${AMB}` : 'none' }}>{d}</div>
            <div style={{ height: bh, background: color, opacity: 0.42, borderRadius: '0 0 8px 8px' }} />
          </div>
        );
      })}
      {f >= tie && (
        <>
          <div style={{ position: 'absolute', left: 0, top: -30, width: Wd, height: 22, boxSizing: 'border-box', borderTop: `8px solid ${RED}`, borderLeft: `8px solid ${RED}`, borderRight: `8px solid ${RED}`, opacity: ease(f, tie, 10) }} />
          <div style={{ position: 'absolute', left: 0, top: -100, width: Wd, textAlign: 'center', fontSize: 60, fontWeight: 900, color: RED, opacity: ease(f, tie, 10) }}>tie</div>
        </>
      )}
      {f >= cross && (
        <div style={{ position: 'absolute', left: Wd / 2 - crossSize / 2, top: 110 - (crossSize - 140) / 2, width: crossSize, height: crossSize, transform: `scale(${pop(f, cross)}) rotate(-8deg)` }}>
          <svg width={crossSize} height={crossSize} viewBox="0 0 90 90">
            <circle cx={45} cy={45} r={43} fill="#fff" stroke={RED} strokeWidth={6} />
            <path d="M26 26 L64 64 M64 26 L26 64" stroke={RED} strokeWidth={10} fill="none" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
};
/** Highlighted words inside the question card. */
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>
  );
};
const UPSOFT = 'rgba(12, 194, 129, 0.28)';
const DNSOFT = 'rgba(123, 97, 255, 0.24)';
const CHOICES = ['84', '120', '128', '129', '130'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? DN : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- shared pieces ----------
/** Tally tiles, top right: how many climbers of each length. */
const Tally: React.FC<{ at1?: number; at2?: number; at3?: number }> = ({ at1 = INF, at2 = INF, at3 = INF }) => {
  const f = useCurrentFrame();
  const items: [string, string, number][] = [['1 digit', '9', at1], ['2 digits', '36', at2], ['3 digits', '84', at3]];
  return (
    <div style={{ position: 'absolute', right: 40, top: 118, display: 'flex', gap: 16 }}>
      {items.map(([l, v, s]) => (
        <div key={l} style={{ opacity: ease(f, s, 8), transform: `scale(${f >= s ? Math.min(1.1, pop(f, s)) : 0})`, background: '#fff', border: `4px solid ${UP}`, borderRadius: 999, padding: '4px 22px', fontSize: 44, fontWeight: 900, color: UP, whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontWeight: 800, marginRight: 10 }}>{l}</span>{v}
        </div>
      ))}
    </div>
  );
};

/** Rows of two-digit climbers, one per first digit d = 1..8, with a count at the end of each row. */
const PX = 100, PY = 215, PP = 72;
const Rows: React.FC<{ showAt: (d: number) => number; fadeAt?: (d: number) => number; countAt?: (d: number) => number; hotAt?: number; end?: number }> = ({ showAt, fadeAt = () => INF, countAt = () => INF, hotAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((d) => {
        const s = showAt(d);
        const faded = f >= fadeAt(d);
        const n = 9 - d;
        return (
          <div key={d} style={{ position: 'absolute', left: PX, top: PY + (d - 1) * PP, height: PP - 8, display: 'flex', gap: 8, alignItems: 'center', opacity: faded ? 0.28 : 1, whiteSpace: 'nowrap' }}>
            {Array.from({ length: n }, (_, k) => {
              const num = d * 10 + d + 1 + k;
              const hot = d === 8 && f >= hotAt;
              return (
                <span key={k} style={{ opacity: ease(f, s + 3 * k, 6), transform: `scale(${f >= s + 3 * k ? Math.min(1.1, pop(f, s + 3 * k)) : 0})`, background: hot ? AMB : faded ? NEU : UP, color: faded ? C.muted : '#fff', borderRadius: 14, padding: '0 12px', fontSize: 44, fontWeight: 900, height: PP - 14, display: 'flex', alignItems: 'center' }}>{num}</span>
              );
            })}
            <span style={{ position: 'absolute', left: 800 - PX, opacity: ease(f, countAt(d), 8), fontSize: 50, fontWeight: 900, color: UP }}>{n}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Bag of digit tiles; st returns per-tile state. */
const CW = 90, CG = 14;
type CardSt = { liftAt?: number; glow?: boolean; dim?: boolean; lockAt?: number; strikeAt?: number };
const Cards: React.FC<{ lo: 0 | 1; y?: number; start?: number; end?: number; st?: (f: number, d: number) => CardSt }> = ({ lo, y = 135, start = 0, end = INF, st }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = 10 - lo;
  const x0 = (1920 - (n * CW + (n - 1) * CG)) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: n }, (_, i) => {
        const d = i + lo;
        const s = st ? st(f, d) : {};
        const lift = s.liftAt !== undefined ? 70 * ease(f, s.liftAt, 10) : 0;
        const locked = s.lockAt !== undefined && f >= s.lockAt;
        const hot = lift > 5 || s.glow;
        return (
          <div key={d} style={{ position: 'absolute', left: x0 + i * (CW + CG), top: y + lift, width: CW, height: 110, boxSizing: 'border-box', borderRadius: 18, background: locked ? AMB : NEU, color: locked ? '#fff' : C.ink, border: `6px solid ${hot || locked ? AMB : '#cfd4e2'}`, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s.dim ? 0.3 : 1, boxShadow: hot ? `0 0 14px ${AMB}` : 'none' }}>
            {d}
            {s.strikeAt !== undefined && f >= s.strikeAt && <div style={{ position: 'absolute', left: -8, top: 48, width: CW + 4, height: 10, borderRadius: 5, background: RED, transform: `rotate(-35deg) scaleX(${ease(f, s.strikeAt, 10)})` }} />}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers from <Hl on={m1} color="rgba(245,159,10,0.3)">1 to 999</Hl> have digits that <Hl on={m2} color={UPSOFT}>get bigger from left to right</Hl>? <Hl on={m3} color="rgba(245,159,10,0.3)">One-digit numbers count.</Hl>
    </div>
  );
};

const FlowChip: React.FC<{ start: number; color: string; text: string }> = ({ start, color, text }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ opacity: ease(f, start, 8), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})`, background: '#fff', color, border: `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</span>
  );
};

/** A small digit square (for rows of 1-9 / 0-9). */
const Mini: React.FC<{ x: number; y: number; d: number; start: number; end?: number; color?: string; strike?: boolean; size?: number }> = ({ x, y, d, start, end = INF, color = NEU, strike = false, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: 14, background: color, color: color === NEU ? C.ink : '#fff', border: color === NEU ? '4px solid #cfd4e2' : 'none', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {d}
      {strike && <div style={{ position: 'absolute', left: -4, top: size / 2 - 5, width: size + 8, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const [a, b, c] = wfs(scene, 0, ['twenty-five', 'fifty-two', 'count']);
  return (
    <>
      <Stair digits={[2, 5]} color={UP} cx={480} base={640} scale={1.15} at={[a - 2, a + 8]} base0 />
      <Label x={480} y={668} start={a + 14} size={58} color={UP} weight={900}>25: up</Label>
      <Stair digits={[5, 2]} color={GREY} cx={1000} base={640} scale={1.15} at={[b - 2, b + 8]} />
      <Label x={1000} y={668} start={b + 14} size={58} color={GREY} weight={900}>52: down</Label>
      <Chip x={1330} y={420} start={c} color={AMB} size={64}>? climbers</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'eighty-four'), wf(scene, 3, 'one hundred twenty,'), wf(scene, 3, 'one hundred twenty-eight'), wf(scene, 3, 'one hundred twenty-nine'), wf(scene, 3, 'one hundred thirty')];
  return (
    <>
      <QCard y={170} w={1800} sz={58} m1={wf(scene, 1, 'from one')} m2={wf(scene, 2, 'bigger')} m3={wf(scene, 2, 'one-digit')} />
      <ChoiceRow x={120} y={560} size={64} pulses={pulses} start={at(scene, 3)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const [s7, s48, s259] = wfs(scene, 0, ['seven', 'forty-eight', 'two hundred']);
  const L1 = at(scene, 1);
  const [t55, tbig] = wfs(scene, 1, ['fifty-five', 'bigger']);
  return (
    <>
      <Stair digits={[7]} color={UP} cx={380} base={760} scale={0.85} start={s7} end={L1} />
      <Tick x={380} y={370} start={s7 + 16} end={L1} size={80} />
      <Stair digits={[4, 8]} color={UP} cx={960} base={760} scale={0.85} at={[s48, s48 + 8]} end={L1} />
      <Tick x={890} y={330} start={s48 + 24} end={L1} size={80} />
      <Stair digits={[2, 5, 9]} color={UP} cx={1500} base={760} scale={0.85} at={[s259, s259 + 8, s259 + 16]} end={L1} />
      <Tick x={1440} y={290} start={s259 + 32} end={L1} size={80} />
      <Stair digits={[5, 5]} color={GREY} cx={620} base={760} scale={1} start={t55} />
      <Strike x={510} y={505} w={220} start={t55 + 30} />
      <Label x={1330} y={380} start={wf(scene, 1, 'five isn')} size={96} weight={900} color={C.ink}>5 &gt; 5 ?</Label>
      <Tick x={1330} y={560} ok={false} start={tbig + 6} size={110} />
      <Label x={960} y={160} start={wf(scene, 1, 'each digit')} size={56} color={UP} weight={900}>Each digit must beat the one before it</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={500} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two digits ----------
const SolTwo: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const [n1, n9, tn] = wfs(scene, 0, ['one to nine', 'nine.', "that's nine"]);
  const one = Array.from({ length: 9 }, (_, k) => Math.round(n1 + ((n9 - n1) * k) / 8));
  const [r1, tw9, eight] = wfs(scene, 1, ['the second', 'two to nine', "that's eight"]);
  const [r2, last, e89] = wfs(scene, 2, ['start with two', 'just', 'eighty-nine']);
  const rowAt = (d: number) => (d === 1 ? tw9 : lerp(r2, last, (d - 2) / 6));
  const sums = wfs(scene, 3, ['eight plus', 'thirty-six']);
  const [zr, zf, zo] = wfs(scene, 4, ["can't lead", 'bigger', 'so it']);
  return (
    <>
      <Tally at1={tn} at2={sums[1]} />
      <Stair digits={[1, 2, 3, 4, 5, 6, 7, 8, 9]} color={UP} cx={760} base={790} scale={0.7} at={one} end={L1} />
      <Stair digits={[1, 2]} color={UP} cx={1450} base={620} scale={0.7} start={wf(scene, 1, 'first digit')} end={L2} />
      <Rows showAt={(d) => rowAt(d)} countAt={(d) => (d === 1 ? eight : rowAt(d) + 8)} hotAt={e89} end={L4} />
      <EqSplit x={940} y={300} end={L4} parts={[[T`8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 =`, sums[0]], [tc(UP, '36'), sums[1]]]} size={48} />
      {/* L4: zero */}
      <Stair digits={[0, 5]} color={GREY} cx={560} base={740} scale={0.9} start={wf(scene, 4, 'zero')} />
      <Tick x={760} y={640} ok={false} start={zr + 30} size={90} />
      <Label x={560} y={300} start={zr} size={54} color={RED} weight={900}>05 is just 5</Label>
      <Stair digits={[5, 0]} color={GREY} cx={1300} base={740} scale={0.9} start={zf} />
      <Tick x={1500} y={640} ok={false} start={zf + 40} size={90} />
      <Label x={1300} y={300} start={zf} size={54} color={RED} weight={900}>50 falls</Label>
      <Chip x={990} y={560} center start={zo} color={RED} size={56}>0 is out</Chip>
    </>
  );
};

// ---------- solution 1: three digits ----------
const SolThree: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const [one, twoNine] = wfs(scene, 0, ['start with one', 'two to nine']);
  const [top, seven] = wfs(scene, 1, ['top row', 'seven plus']);
  const e2 = wf(scene, 2, 'two');
  const e21 = wf(scene, 2, 'that leaves');
  const tb = wfs(scene, 3, ['fifteen', 'ten', 'six', 'three', 'and one', 'seven hundred']);
  const sum = wfs(scene, 4, ['add all', 'eighty-four']);
  const rows = [28, 21, 15, 10, 6, 3, 1];
  const tAt = [L3, L3 + 6, ...tb.slice(0, 5)];
  const slot = (i: number): React.CSSProperties => ({ width: 130, height: 130, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px ${i === 0 ? 'solid' : 'dashed'} ${UP}`, color: UP, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' });
  const f = useCurrentFrame();
  return (
    <>
      <Tally at1={0} at2={0} at3={sum[1]} />
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 960 - 225, top: 300, display: 'flex', gap: 30, opacity: ease(f, one - 6, 8) }}>
          {[0, 1, 2].map((i) => <div key={i} style={slot(i)}>{i === 0 && f >= one ? 1 : ''}</div>)}
        </div>
        <Chip x={1090} y={470} center start={twoNine} color={UP} soft size={54}>2 to 9</Chip>
      </Win>
      <Rows showAt={() => L1 - 4} fadeAt={(d) => (d === 1 ? top : d === 2 ? e2 : INF)} countAt={() => L1} end={L3} />
      <EqSplit x={940} y={300} end={L2} parts={[[T`7 + 6 + 5 + 4 + 3 + 2 + 1 =`, seven], [tc(UP, '28'), wf(scene, 1, 'twenty-eight')]]} size={48} />
      <EqSplit x={940} y={300} end={L3} parts={[[T`6 + 5 + 4 + 3 + 2 + 1 =`, L2 + 2], [tc(UP, '21'), e21]]} size={48} />
      {/* L4: table by first digit */}
      {rows.map((v, k) => (
        <Label key={k} x={140} y={215 + k * 84} center={false} start={tAt[k]} end={L4 + 400} color={k === 6 ? AMB : UP} size={54} weight={900}>
          <span style={{ color: C.muted }}>first digit {k + 1} →</span> {v}
        </Label>
      ))}
      <Stair digits={[7, 8, 9]} color={UP} cx={1250} base={720} scale={0.8} start={tb[5]} end={L4} />
      <Label x={1250} y={740} start={tb[5] + 20} end={L4} size={64} weight={900} color={AMB}>789</Label>
      <EqSplit x={780} y={330} parts={[[T`28 + 21 + 15 + 10 + 6 + 3 + 1 =`, sum[0]], [tc(UP, '84'), sum[1]]]} size={56} />
    </>
  );
};

// ---------- solution 1: total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Tally at1={0} at2={0} at3={0} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
        <Tex tex={T`9 + 36 + 84 =`} size={110} />
        {f < L1 ? <Tex tex="?" size={110} color={AMB} /> : <span style={{ transform: `scale(${Math.min(1.1, pop(f, L1))})` }}><Tex tex="129" size={110} color={OK} /></span>}
      </div>
      <ChoiceRow x={330} y={560} size={64} greenAt={end} start={4} />
      <Confetti x={1500} y={420} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sets of digits ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L2 = L(2), L3 = L(3), L4 = L(4), L5 = L(5), L6 = L(6), L7 = L(7), L8 = L(8);
  const lift = wfs(scene, 0, ['eight', 'two', 'five']); // picks 8, 2, 5
  const liftOf: Record<number, number> = { 8: lift[0], 2: lift[1], 5: lift[2] };
  const up = spread(wfs(scene, 1, ['two,', 'five,', 'eight.']).map((v) => v + 6), 10);
  const cardSt = (ff: number, d: number): CardSt => {
    if (ff < L(1) + 10) return liftOf[d] !== undefined ? { liftAt: liftOf[d] } : {};
    if (ff < L2 + 20) return [2, 5, 8].includes(d) ? { glow: true } : { dim: true };
    return {};
  };
  const orders = ['285', '528', '582', '825', '852'];
  const oAt = [wf(scene, 1, 'only one order') + 30];
  const sets1 = wf(scene, 2, 'sets of one');
  const [nine3, eight3, s72] = wfs(scene, 3, ['nine', 'eight', "seventy-two"]);
  const halve = wf(scene, 4, 'halve');
  const [i4, t36] = [wf(scene, 4, 'two then five'), wf(scene, 4, 'thirty-six')];
  const [a5, b5, c5, d5] = wfs(scene, 5, ['nine times', 'eight', 'seven', 'five hundred']);
  const [six, div6, e84] = wfs(scene, 6, ['six orders', 'divide', 'eighty-four']);
  const ords6 = ['258', '285', '528', '582', '825', '852'];
  const sum = wfs(scene, 7, ['nine plus', 'one hundred']);
  return (
    <>
      <Tally at1={sets1 + 20} at2={t36} at3={e84} />
      <Cards lo={1} y={215} end={L7} st={cardSt} />
      <Label x={960} y={420} start={wf(scene, 0, 'three different')} end={L(1)} size={54} color={AMB}>3 different digits</Label>
      {/* L1: one climbing order */}
      <Stair digits={[2, 5, 8]} color={UP} cx={520} base={800} scale={0.75} at={up} end={L2} />
      <Label x={520} y={400} start={up[2] + 10} end={L2} size={56} color={UP} weight={900}>the only climb</Label>
      {orders.map((o, k) => <Chip key={o} x={980 + (k % 3) * 230} y={520 + Math.floor(k / 3) * 115} start={oAt[0] + k * 6} end={L2} color={GREY} soft size={52}>{o}</Chip>)}
      <Label x={1210} y={430} start={oAt[0]} end={L2} size={54} color={GREY} weight={900}>these fall or zigzag</Label>
      {/* L2: one digit */}
      <Chip x={100} y={440} end={L7} start={sets1} color={UP} soft size={54}>1 digit: 9 sets</Chip>
      {/* L3 */}
      <EqSplit x={100} y={560} end={L7} parts={[[T`9`, nine3], [T`{}\times 8 =`, eight3], [tc(UP, '72'), s72]]} size={60} />
      {/* L4 */}
      <EqSplit x={1000} y={470} end={L5} parts={[[T`\{2, 5\} = \{5, 2\}`, i4]]} size={60} />
      <EqSplit x={100} y={660} end={L7} parts={[[T`72 \div 2 =`, halve], [tc(UP, '36'), t36]]} size={60} />
      {/* L5 */}
      <EqSplit x={1000} y={450} end={L7} parts={[[T`9`, a5], [T`{}\times 8`, b5], [T`{}\times 7 =`, c5], [tc(AMB, '504'), d5]]} size={60} />
      {/* L6 */}
      {ords6.map((o, k) => <Label key={o} x={1000 + (k % 3) * 220} y={560 + Math.floor(k / 3) * 80} center={false} start={six + k * 6} end={L7} color={AMB} size={50} weight={900}>{o}</Label>)}
      <EqSplit x={100} y={760} end={L7} parts={[[T`3 \times 2 \times 1 = 6`, wf(scene, 6, 'three times')]]} size={60} />
      <EqSplit x={1000} y={740} end={L7} parts={[[T`504 \div 6 =`, div6], [tc(UP, '84'), e84]]} size={60} />
      {/* L7 */}
      <EqSplit x={960} y={330} center parts={[[T`9 + 36 + 84 =`, sum[0]], [tc(OK, '129'), sum[1]]]} size={100} />
      <Tick x={1700} y={380} start={sum[1] + 20} size={100} />
      {/* L8 */}
      <Chip x={960} y={560} center start={wf(scene, 8, 'when the order')} color={AMB} size={60}>Order fixed → count the sets</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = [0, 1, 2, 3].map((i) => at(scene, i));
  const GX = [60, 990], GY = [135, 495], CWD = 870, CHT = 340;
  const pos = [[GX[0], GY[0]], [GX[1], GY[0]], [GX[0], GY[1]], [GX[1], GY[1]]];
  const val = ['84', '120', '130', '128'];
  const letters = ['A', 'B', 'E', 'C'];
  const vAt = [wf(scene, 0, 'eighty-four'), wf(scene, 1, 'one hundred twenty'), wf(scene, 2, 'one hundred thirty'), wf(scene, 3, 'one hundred twenty-eight')];
  const dimOf = (i: number) => (i < 3 ? 1 - 0.55 * ease(f, S[i + 1], 10) : 1);
  const G = (i: number, children: React.ReactNode) => <div style={{ position: 'absolute', inset: 0, opacity: dimOf(i) }}>{children}</div>;
  const out = wf(scene, 1, 'leaves out');
  const zero = wf(scene, 2, 'zero');
  const one = wf(scene, 2, 'starts at one');
  const full = wf(scene, 3, 'nine,');
  return (
    <>
      {pos.map(([x, y], i) => (
        <div key={i}>
          {G(i, (
            <>
              <Card x={x} y={y} w={CWD} h={CHT} start={vAt[i] - 4} color={RED} />
              <Label x={x + 36} y={y + 16} center={false} start={vAt[i]} size={64} weight={900} color={RED}>{letters[i]} · {val[i]}</Label>
            </>
          ))}
        </div>
      ))}
      {G(0, (
        <>
          <Chip x={GX[0] + 36} y={GY[0] + 105} start={wf(scene, 0, 'three-digit')} color={UP} size={54}>3-digit only: 84</Chip>
          <Chip x={GX[0] + 36} y={GY[0] + 210} start={wf(scene, 0, 'only')} color={GREY} soft size={50}>1- and 2-digit: left out</Chip>
        </>
      ))}
      {G(1, (
        <>
          <EqSplit x={GX[1] + 36} y={GY[0] + 95} parts={[[T`36 + 84 = 120`, wf(scene, 1, 'adds')]]} size={60} />
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d, k) => <Mini key={d} x={GX[1] + 36 + k * 76} y={GY[0] + 190} d={d} start={out + k * 3} color={NEU} size={64} strike={f >= out + 30} />)}
          <Label x={GX[1] + 36} y={GY[0] + 262} center={false} start={out + 24} size={48} color={RED}>1 to 9 left out</Label>
        </>
      ))}
      {G(2, (
        <>
          {Array.from({ length: 10 }, (_, d) => <Mini key={d} x={GX[0] + 36 + d * 76} y={GY[1] + 92} d={d} start={d === 0 ? zero : zero - 20} color={d === 0 ? AMB : NEU} size={64} />)}
          <EqSplit x={GX[0] + 36} y={GY[1] + 165} parts={[[T`129 + 1 = 130`, zero + 10]]} size={60} />
          <Label x={GX[0] + 36} y={GY[1] + 252} center={false} start={one} size={48} color={RED}>the list starts at 1</Label>
        </>
      ))}
      <EqSplit x={GX[1] + 36} y={GY[1] + 92} parts={[[T`129 - 1 = 128`, wf(scene, 3, 'one short')]]} size={60} />
      <EqSplit x={GX[1] + 36} y={GY[1] + 175} parts={[[T`9`, full + 10], [T`{}+ 36`, full + 26], [T`{}+ 84 =`, full + 42], [tc(UP, '129'), full + 58]]} size={60} />
      <Label x={GX[1] + 36} y={GY[1] + 252} center={false} start={wf(scene, 3, 'nothing drops')} size={48} color={RED}>nothing is missing</Label>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ y: number; sz: number; w: number; hl?: number }> = ({ y, sz, w, hl = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers from 1 to 999 have digits that <Hl on={hl} color={DNSOFT}>shrink from left to right</Hl>? One-digit numbers count again.
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const sh = wf(scene, 0, 'shrink');
  return (
    <>
      <Chip x={60} y={140} start={0} color={DN} size={56}>Your turn!</Chip>
      <VQ y={250} sz={58} w={1800} hl={sh} />
      <Stair digits={[5, 2]} color={DN} cx={960} base={800} scale={0.9} at={[sh, sh + 12]} />
      <Label x={1160} y={560} center={false} start={sh + 24} size={64} color={DN} weight={900}>52 falls</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={DN} size={52}>Your turn!</Chip>
    <VQ y={230} sz={48} w={1240} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 6);
  const nine1 = wf(scene, 0, 'nine numbers');
  const [zer, sev, ten] = wfs(scene, 1, ['zero', 'seventy', 'ten digits']);
  const lz = spread(wfs(scene, 2, ['biggest', 'zero never', 'every set']), 14);
  const cardSt = (ff: number, d: number): CardSt => {
    if (ff >= L2 && ff < L3 + 30) {
      const k = [9, 4, 0].indexOf(d);
      return k >= 0 ? { liftAt: L2 + 20 + k * 14 } : {};
    }
    return {};
  };
  const [x1, x2, x3] = wfs(scene, 3, ['ten times', 'nine', 'forty-five']);
  const [a, b, c, d7] = wfs(scene, 4, ['ten times', 'nine times', 'eight', 'seven hundred']);
  const div = wf(scene, 4, 'divide');
  const [s9, s45, s120] = wfs(scene, 5, ['nine plus', 'forty-five', 'one hundred']);
  const ans = at(scene, 6);
  return (
    <>
      <Cards lo={0} y={130} start={ten - 10} st={cardSt} />
      <Chip x={100} y={370} start={nine1} color={DN} soft size={54}>1 digit: 9</Chip>
      {/* L2 */}
      <Stair digits={[7, 0]} color={DN} cx={1350} base={780} scale={0.8} at={[sev, zer]} end={L2} hot={1} hotAt={zer + 6} />
      <Label x={1480} y={560} center={false} start={sev + 16} end={L2} size={80} weight={900} color={DN}>70</Label>
      {/* L3 */}
      <Stair digits={[9, 4, 0]} color={DN} cx={1400} base={780} scale={0.8} at={[L2 + 20, L2 + 34, L2 + 48]} />
      <Label x={1580} y={620} center={false} start={L2 + 60} size={80} weight={900} color={DN}>940</Label>
      <Label x={1650} y={350} start={lz[1]} size={48} color={RED} weight={900}>0 never leads</Label>
      {/* L4 */}
      <EqSplit x={100} y={470} parts={[[T`10`, x1], [T`{}\times 9`, x2], [T`{}\div 2 =`, x2 + 20], [tc(DN, '45'), x3]]} size={56} />
      {/* L5 */}
      <EqSplit x={100} y={560} parts={[[T`10`, a], [T`{}\times 9`, b], [T`{}\times 8 =`, c], [tc(AMB, '720'), d7]]} size={56} />
      <EqSplit x={100} y={650} parts={[[T`720 \div 6 =`, div], [tc(DN, '120'), div + 40]]} size={56} />
      {/* L6 */}
      <EqSplit x={100} y={740} parts={[[T`9 + 45 + 120 =`, s9], [T`?`, s9 + 30]]} size={64} end={ans} />
      <EqSplit x={100} y={740} parts={[[T`9 + 45 + 120 =`, ans], [tc(OK, '174'), ans + 4]]} size={64} />
      <Chip x={820} y={745} start={ans + 8} color={OK} size={54}>174 numbers</Chip>
      <Confetti x={1000} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const [a, b, c] = wfs(scene, 0, ['when digits', 'each set', 'one number']);
  const t = wfs(scene, 1, ['for each', 'then add']);
  return (
    <>
      <Win from={0} to={at(scene, 1)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'center' }}>
          <FlowChip start={b} color={AMB} text="a set of digits" />
          <span style={{ fontSize: 56, fontWeight: 900 }}>→</span>
          <FlowChip start={c} color={UP} text="1 climbing number" />
        </div>
        <Stair digits={[2, 5, 8]} color={UP} cx={960} base={800} scale={0.8} start={a} />
      </Win>
      <Win from={at(scene, 1)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, whiteSpace: 'nowrap' }}>
          <FlowChip start={t[0]} color={UP} text="1 digit: 9" />
          <span style={{ fontSize: 64, fontWeight: 900 }}>+</span>
          <FlowChip start={t[0] + 20} color={UP} text="2 digits: 36" />
          <span style={{ fontSize: 64, fontWeight: 900 }}>+</span>
          <FlowChip start={t[0] + 40} color={UP} text="3 digits: 84" />
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy reading!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-two': SolTwo,
  'sol1-three': SolThree,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three digit tiles climbing (2, 5, 9) and a big "?". No answer, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Spot the</span>, <span key="b"><span style={{ color: RED }}>Climbers!</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Stair digits={[2, 5, 9]} color={UP} cx={300} base={520} scale={0.95} start={-20} />
      <div style={{ position: 'absolute', right: 10, top: 20, fontSize: 220, fontWeight: 900, color: AMB, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
