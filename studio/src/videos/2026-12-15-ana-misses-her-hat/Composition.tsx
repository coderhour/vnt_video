import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-ana-misses-her-hat';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/\s+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;



// ---------- the hat room ----------
const HC = ['#7b61ff', '#0cc281', '#f59f0a', '#3c83f6', '#ec6a9a', '#14b8c4', '#b9770e', '#84cc16', '#f97316', '#64748b'];
const GREY_HAT = '#b8bfd0';
const P1 = [3, 5, 2, 0, 4, 1, 8, 9, 6, 7]; // Ana (0) holds hat 3; exactly 2 others (2, 4) match
const P2 = [4, 0, 9, 7, 1, 6, 5, 3, 2, 8];
const P3 = [2, 7, 0, 1, 9, 5, 3, 6, 8, 4];
const P4 = [5, 1, 2, 0, 4, 3, 8, 9, 6, 7]; // Magnus (1) has his own hat, Ana holds hat 5

const Hat: React.FC<{ cx: number; base: number; color: string; s: number; scale?: number; q?: boolean }> = ({ cx, base, color, s, scale = 1, q = false }) => (
  <div style={{ position: 'absolute', left: cx - 44 * s, top: base - 50 * s, width: 88 * s, height: 50 * s, transform: `scale(${scale})`, transformOrigin: '50% 100%' }}>
    <div style={{ position: 'absolute', left: 16 * s, top: 0, width: 56 * s, height: 36 * s, borderRadius: `${18 * s}px ${18 * s}px 4px 4px`, background: color, border: '3px solid rgba(0,0,0,0.18)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />
    <div style={{ position: 'absolute', left: 0, top: 32 * s, width: 88 * s, height: 16 * s, borderRadius: 8 * s, background: color, border: '3px solid rgba(0,0,0,0.18)', boxSizing: 'border-box' }} />
  </div>
);

type HS = { hat?: number | 'q' | null; hatPop?: number; dim?: number; glow?: string | null; q?: boolean; label?: string; labelColor?: string; badge?: [string, string, number] | null };
const HeadView: React.FC<{ x: number; y: number; s?: number; owner: number; st: HS }> = ({ x, y, s = 1, owner, st }) => {
  const f = useCurrentFrame();
  const R = 48 * s;
  const hat = st.hat;
  return (
    <div style={{ opacity: st.dim ?? 1 }}>
      <div style={{ position: 'absolute', left: x - R, top: y - R, width: 2 * R, height: 2 * R, boxSizing: 'border-box', borderRadius: '50%', background: NEU, border: `${Math.max(6, 9 * s)}px solid ${HC[owner]}`, boxShadow: st.glow ? `0 0 22px 8px ${st.glow}` : '0 3px 10px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: MET }}>
        {st.q ? <span style={{ opacity: 0.6 + 0.4 * Math.sin(f / 5) }}>?</span> : null}
      </div>
      {hat !== null && hat !== undefined && (
        <Hat cx={x} base={y - R + 6 * s} s={s} color={hat === 'q' ? GREY_HAT : HC[hat]} q={hat === 'q'} scale={st.hatPop === undefined ? 1 : Math.min(1.1, pop(f, st.hatPop))} />
      )}
      {st.label && <div style={{ position: 'absolute', left: x - 90, width: 180, top: y + R + 4, textAlign: 'center', fontSize: 48, fontWeight: 900, color: st.labelColor ?? C.ink }}>{st.label}</div>}
      {st.badge && f >= st.badge[2] && (
        <div style={{ position: 'absolute', left: x + R * 0.55, top: y - R * 1.5, transform: `scale(${Math.min(1.1, pop(f, st.badge[2]))})`, background: '#fff', border: `4px solid ${st.badge[1]}`, color: st.badge[1], borderRadius: 999, padding: '0 16px', fontSize: 52, fontWeight: 900, lineHeight: 1.1 }}>{st.badge[0]}</div>
      )}
    </div>
  );
};
const tokPos = (i: number, n: number, cx: number, cy: number, s: number, rows = 2) => {
  const cols = n / rows;
  return { x: cx + ((i % cols) - (cols - 1) / 2) * 150 * s, y: cy + (Math.floor(i / cols) - (rows - 1) / 2) * 230 * s };
};
const Room: React.FC<{ cx: number; cy: number; s?: number; n?: number; rows?: number; st: (i: number, f: number) => HS }> = ({ cx, cy, s = 1, n = 10, rows = 2, st }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const p = tokPos(i, n, cx, cy, s, rows);
        return <HeadView key={i} x={p.x} y={p.y} s={s} owner={i} st={st(i, f)} />;
      })}
    </>
  );
};
/** A small heap of hats (one row of 5 or 4 per line). `hats` = owners still in the pile. */
const Pile: React.FC<{ x: number; y: number; hats: number[]; per?: number; start: number; end?: number; dim?: (o: number) => number }> = ({ x, y, hats, per = 5, start, end = INF, dim }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rows = Math.ceil(hats.length / per);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: per * 78 + 20, height: rows * 66 + 30, boxSizing: 'border-box', border: `5px solid ${MET}`, borderRadius: 24, background: '#fff' }} />
      {hats.map((o, k) => (
        <div key={o} style={{ opacity: dim ? dim(o) : 1 }}>
          <Hat cx={x + 50 + (k % per) * 78} base={y + 62 + Math.floor(k / per) * 66} s={0.8} color={HC[o]} />
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const FR = ['4/5', '8/9', '9/10', '1', '10/9'];
const FT = [T`\dfrac{4}{5}`, T`\dfrac{8}{9}`, T`\dfrac{9}{10}`, T`1`, T`\dfrac{10}{9}`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {FT.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Hl on={m1}>Ten students leave their hats in a pile</Hl>, and each student then takes one hat <Hl on={m2}>at random, with all ways equally likely</Hl>. Given that <Hl on={m3} color={VT}>Ana did not get her own hat</Hl>, what is <Hl on={m4}>the expected number of students who got their own hat</Hl>?
    </div>
  );
};
const BigCircle: React.FC<{ x: number; y: number; start: number; d?: number; children: React.ReactNode }> = ({ x, y, start, d = 300, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{children}</div>
  );
};

type Sc = Scene;
const wd = (s: Sc) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  return (
    <>
      <Room cx={760} cy={490} st={(i) => ({ hat: P1[i], q: i > 0 })} />
      <Chip x={60} y={330} start={w(0, "else's")} color={RED} soft size={48}>✗ not hers</Chip>
      <Chip x={1420} y={420} start={w(0, 'can you')} color={VIO} size={60}>Can you?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wd(scene);
  const k = ease(f, 0, 26);
  const pulses = [w(5, 'four over five'), w(5, 'eight over nine'), w(5, 'nine over ten'), w(5, 'one or'), w(5, 'ten over nine')];
  const ana = w(3, 'ana');
  return (
    <>
      <Room cx={760 - 480 * k} cy={490 - 160 * k} s={1 - 0.4 * k} st={(i, fr) => ({ hat: P1[i], glow: i === 0 && fr >= ana && fr < ana + 60 ? VIO : null })} />
      <QCard x={560} y={150} w={1320} sz={48} m1={w(1, 'ten students')} m2={w(2, 'at random')} m3={ana} m4={w(4, 'expected')} />
      <ChoiceRow x={100} y={640} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  const flips = [w(0, 'replayed'), w(0, 'many many', 0, -10), w(0, 'times')];
  const perms = [P1, P2, P3];
  return (
    <>
      <Room cx={400} cy={480} s={0.8} st={(i, fr) => {
        let k = 0;
        flips.forEach((s0, j) => { if (fr >= s0) k = j; });
        return { hat: perms[k][i], hatPop: flips[k] <= fr ? flips[k] : undefined };
      }} />
      <Label x={900} y={150} center={false} size={52} weight={900} color={VIO} start={0}>What we know</Label>
      <Label x={900} y={235} center={false} w={940} size={48} weight={700} start={w(0, 'expected number')}>Expected number = the average count over many, many shuffles</Label>
      <Card x={880} y={430} w={980} h={330} color={GRN} start={w(1, 'key tool')} />
      <Label x={920} y={452} center={false} w={900} size={52} weight={900} color={GRN} start={w(1, 'key tool')}>Key tool</Label>
      <Label x={920} y={530} center={false} w={900} size={52} weight={800} start={w(1, 'sum of')}>expected count = sum of each student&apos;s chance</Label>
      <Eq x={920} y={660} size={56} start={w(1, 'chance')} tex={T`\text{chance}_1+\cdots+\text{chance}_{10}`} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={630} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one student at a time ----------
const Sol1Ulric: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  const L5 = at(scene, 4);
  const zero = w(0, 'zero');
  const nine = w(1, 'other nine');
  const magnus = w(1, 'magnus');
  const hat1 = w(2, 'so one');
  const own = w(3, 'own hat');
  const pilePre = w(2, 'one hat');
  const nineLeft = w(3, 'then');
  const oneHers = w(3, 'one over nine');
  const f = useCurrentFrame();
  const pileHats = f >= own ? [0, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <>
      <Room cx={470} cy={470} st={(i, fr) => {
        if (i === 0) return { hat: P4[0], label: 'Ana', labelColor: VIO, dim: fr >= w(0, 'she') ? 0.45 : 1, badge: fr >= zero ? ['0', C.ink, zero] : fr >= w(0, 'missed') ? ['✗', RED, w(0, 'missed')] : null };
        if (i === 1) return { hat: fr >= hat1 ? 1 : null, hatPop: hat1, label: fr >= magnus ? 'Magnus' : undefined, labelColor: OK, glow: fr >= magnus ? OK : fr >= nine && fr < magnus ? AMB : null };
        return { hat: null, glow: fr >= nine && fr < magnus ? AMB : null };
      }} />
      <EqSplit x={960} y={130} size={48} parts={[[W('Ana:'), w(0, 'her chance')], [T`0`, zero]]} />
      <Label x={960} y={190} center={false} size={48} weight={800} color={C.muted} start={nine}>9 others, all alike</Label>
      <EqSplit x={960} y={250} size={48} parts={[[W("Magnus's own hat:"), w(2, 'magnus')], [T`\dfrac{1}{10}`, hat1]]} />
      <EqSplit x={960} y={390} size={48} parts={[[W('Ana matches too:'), w(3, 'then')], [T`\dfrac{1}{9}`, oneHers]]} />
      <Pile x={1480} y={690} hats={pileHats} start={pilePre} end={L5} dim={(o) => (f >= oneHers && o !== 0 ? 0.3 : 1)} />
      <Label x={1480} y={590} center={false} size={48} weight={800} start={pilePre} end={nineLeft}>1 hat out of 10</Label>
      <Label x={1480} y={590} center={false} size={48} weight={800} start={nineLeft} end={L5}>9 hats left</Label>
      <Label x={1480} y={640} center={false} size={48} weight={800} color={VIO} start={oneHers} end={L5}>1 is hers</Label>
      <EqSplit x={960} y={530} size={48} parts={[[T`\dfrac{1}{10}`, w(4, 'one over ten')], [T`\times\dfrac{1}{9}`, w(4, 'times')], [T`=\dfrac{1}{90}`, w(4, 'is one')]]} />
      <Chip x={1460} y={540} start={w(4, 'both')} color={GRN} soft size={48}>both ✓</Chip>
      <EqSplit x={960} y={670} size={48} parts={[[T`\dfrac{1}{10}`, w(5, 'one over ten')], [T`-\dfrac{1}{90}`, w(5, 'minus')], [T`=\dfrac{8}{90}`, w(5, 'is eight')]]} />
      <Chip x={60} y={720} start={w(5, 'magnus')} color={GRN} soft size={48}>Magnus ✓ AND Ana ✗</Chip>
    </>
  );
};

const Magnifier: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}>
      <circle cx={48} cy={48} r={34} fill="#fff" stroke={VIO} strokeWidth={10} />
      <line x1={74} y1={74} x2={110} y2={110} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

const Sol1Zoom: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  const f = useCurrentFrame();
  return (
    <>
      <Room cx={470} cy={440} st={(i) => (i === 0 ? { hat: P4[0], label: 'Ana', labelColor: VIO, badge: ['✗', RED, 0] } : i === 1 ? { hat: 1, label: 'Magnus', labelColor: OK } : { hat: null })} />
      <Magnifier x={60} y={720} start={w(0, 'already')} />
      <Label x={200} y={715} center={false} w={720} size={48} weight={800} color={VIO} start={w(0, 'already')}>We only look at shuffles where Ana missed</Label>
      <EqSplit x={960} y={150} size={56} parts={[[W('Ana misses:'), w(0, 'ana')], [T`\dfrac{9}{10}`, w(0, 'nine over ten')]]} />
      <EqSplit x={960} y={290} size={56} parts={[[T`\dfrac{8}{90}`, w(1, 'eight over ninety')], [T`\div\dfrac{9}{10}`, w(1, 'by nine over ten')]]} />
      <EqSplit x={960} y={455} size={56} parts={[[T`\dfrac{8}{90}`, w(2, 'eight over ninety')], [T`\times\dfrac{10}{9}`, w(2, 'times ten over nine')], [T`=\dfrac{80}{810}`, w(2, 'eighty over eight')]]} />
      <EqSplit x={960} y={620} size={56} parts={[[T`\dfrac{80}{810}=`, w(2, "that's")], [T`\dfrac{8}{81}`, w(2, 'eight over eighty-one')]]} />
      <div style={{ position: 'absolute', left: 1480, top: 560, display: 'flex', alignItems: 'center', gap: 20, border: `4px solid ${OK}`, borderRadius: 24, padding: '16px 28px', background: '#fff', opacity: ease(f, w(2, 'eighty-one'), 8) }}>
        <span style={{ fontFamily: 'Nunito, sans-serif', fontSize: 48, fontWeight: 900, color: OK }}>Magnus:</span>
        <Tex tex={T`\dfrac{8}{81}`} size={56} color={OK} />
      </div>
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  const end = lineEnd(scene, 2);
  const b = w(2, 'eight');
  const c0 = w(0, 'same chance');
  const f = useCurrentFrame();
  return (
    <>
      <Room cx={960} cy={215} rows={1} st={(i) => (i === 0 ? { hat: null, label: 'Ana', labelColor: VIO, dim: 0.45 } : { hat: null })} />
      {Array.from({ length: 9 }, (_, k) => {
        const p = tokPos(k + 1, 10, 960, 215, 1, 1);
        const st = c0 + k * 5;
        if (f < st) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: p.x - 62, top: p.y + 54, width: 124, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `4px solid ${OK}`, borderRadius: 22, padding: '2px 0', transform: `scale(${Math.min(1, pop(f, st))})`, opacity: ease(f, st, 6) }}>
            <Tex tex={T`\dfrac{8}{81}`} size={48} color={OK} />
          </div>
        );
      })}
      <EqSplit x={100} y={440} size={56} parts={[[T`9\times`, w(0, 'nine times')], [T`\dfrac{8}{81}`, w(0, 'eight over eighty-one')], [T`=\dfrac{72}{81}`, w(1, 'seventy-two')], [T`=\dfrac{72\div9}{81\div9}`, w(1, 'by nine')]]} />
      <ChoiceRow x={100} y={640} greenAt={b} />
      <BigCircle x={1600} y={570} d={260} start={b}><Tex tex={T`\dfrac{8}{9}`} size={84} color="#fff" /></BigCircle>
      <Confetti x={1600} y={570} start={b} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: two worlds ----------
const Panel: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number }> = ({ x, y, w, h, color, start, end = INF }) => (
  <Card x={x} y={y} w={w} h={h} start={start} end={end} color={color} />
);
const Sol2: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  return (
    <>
      <Win from={0} to={L5}>
        <EqSplit x={100} y={140} size={56} parts={[[T`10\times`, w(0, 'ten')], [T`\dfrac{1}{10}`, w(0, 'one over ten')], [T`=1`, w(0, 'to one')]]} />
        <Label x={640} y={175} center={false} size={48} weight={800} color={C.muted} start={w(0, 'ignore')}>no news: the plain average</Label>
        <Panel x={60} y={300} w={870} h={535} color={GRN} start={L2} />
        <Label x={100} y={315} center={false} size={48} weight={900} color={GRN} start={w(1, 'world one')}>World 1: Ana matches</Label>
        <EqSplit x={100} y={375} size={56} parts={[[W('chance'), w(1, 'chance')], [T`\dfrac{1}{10}`, w(1, 'one over ten')]]} />
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, w(1, 'her own hat'), 10) }}>
          <HeadView x={780} y={450} s={0.9} owner={0} st={{ hat: 0 }} />
        </div>
        <EqSplit x={100} y={525} size={56} parts={[[T`9\times`, w(2, 'other nine')], [T`\dfrac{1}{9}`, w(2, 'nine hats')], [T`=1`, w(2, 'one more')]]} />
        <EqSplit x={100} y={690} size={56} parts={[[T`1+1=`, w(2, 'on average')], [T`2`, w(2, 'two')]]} lastColor={GRN} />
        <Panel x={990} y={300} w={870} h={535} color={VIO} start={w(3, 'world')} />
        <Label x={1030} y={315} center={false} size={48} weight={900} color={VIO} start={w(3, 'world')}>World 2: Ana misses</Label>
        <EqSplit x={1030} y={375} size={56} parts={[[W('chance'), w(3, 'chance')], [T`\dfrac{9}{10}`, w(3, 'nine over ten')]]} />
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, w(3, 'misses'), 10) }}>
          <HeadView x={1710} y={450} s={0.9} owner={0} st={{ hat: 5, badge: ['✗', RED, w(3, 'misses')] }} />
        </div>
        <EqSplit x={1030} y={560} size={56} parts={[[W('average:'), w(3, 'average')], [T`${vc('x')}`, w(3, 'x')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={100} y={150} size={56} parts={[[T`\dfrac{1}{10}\times2`, w(4, 'one over ten times two')], [T`+\dfrac{9}{10}\times ${vc('x')}`, w(4, 'plus')], [T`=1`, w(4, 'equal')]]} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={100} y={335} size={56} parts={[[T`\dfrac{1}{10}\times2=`, w(5, 'one over ten times two')], [T`\dfrac{1}{5}`, w(5, 'one over five')]]} />
        <EqSplit x={100} y={495} size={56} parts={[[T`1-\dfrac{1}{5}`, w(5, 'from one')], [T`=\dfrac{9}{10}\times ${vc('x')}`, w(5, 'nine over ten')], [T`=\dfrac{4}{5}`, w(5, 'four over five')]]} />
      </Win>
      <Win from={L7} to={INF}>
        <EqSplit x={100} y={335} size={56} parts={[[T`${vc('x')}=\dfrac{4}{5}`, w(6, 'four over five')], [T`\times\dfrac{10}{9}`, w(6, 'times')], [T`=\dfrac{40}{45}`, w(6, 'forty')]]} />
        <EqSplit x={100} y={495} size={56} parts={[[T`\dfrac{40}{45}=`, w(6, 'eight over nine')], [T`\dfrac{8}{9}`, w(6, 'eight over nine')], [T`✓`, w(6, 'again')]]} lastColor={OK} />
        <Chip x={1100} y={355} start={w(6, 'divide')} color={VIO} soft size={48}><Tex tex={T`\div\dfrac{9}{10}`} size={56} color={VIO} /></Chip>
      </Win>
      <Chip x={960} y={715} center start={L8} color={VIO} soft size={48}>When the plain average is easy and one world is a smaller copy</Chip>
    </>
  );
};

// ---------- traps ----------
const TC = [{ x: 40, y: 118 }, { x: 980, y: 118 }, { x: 40, y: 458 }, { x: 980, y: 458 }];
const TW = 880, TH = 330;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wd(scene);
  const starts = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 6)];
  const op = (k: number) => {
    const cur = f >= starts[3] ? 3 : f >= starts[2] ? 2 : f >= starts[1] ? 1 : 0;
    return cur === k ? 1 : 0.45;
  };
  const hdr = (k: number, txt: string, s0: number, strikeAt: number) => (
    <>
      <Chip x={TC[k].x + 460} y={TC[k].y + 50} start={s0} color={RED} soft size={48}>{txt}</Chip>
      <Strike x={TC[k].x + 536} y={TC[k].y + 88} w={130} start={strikeAt} />
    </>
  );
  const xo = (k: number) => TC[k].x + 30;
  const yo = (k: number) => TC[k].y;
  return (
    <>
      {/* C: 9/10 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[0] ? op(0) : 0 }}>
        <Card x={TC[0].x} y={TC[0].y} w={TW} h={TH} start={starts[0]} />
        {hdr(0, 'C  9/10', w(0, 'choice c'), w(1, 'drops'))}
        <EqSplit x={xo(0)} y={yo(0) + 30} size={56} parts={[[T`9\times`, w(0, 'nine others')], [T`\dfrac{1}{10}`, w(0, 'one over ten')], [T`=\dfrac{9}{10}`, w(0, 'ten', 0, 0, 1)]]} />
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, w(1, 'ana'), 8) }}>
          <HeadView x={TC[0].x + 722} y={yo(0) + 120} s={0.7} owner={0} st={{ hat: 1, label: f >= w(1, "magnus's") ? "Magnus's?" : undefined, labelColor: OK }} />
        </div>
        <EqSplit x={xo(0)} y={yo(0) + 160} size={56} parts={[[T`\dfrac{8}{81}<\dfrac{1}{10}`, w(1, 'drops')]]} />
        <Label x={xo(0) + 400} y={yo(0) + 215} center={false} size={48} weight={800} color={RED} start={w(1, 'chance')}>his chance drops</Label>
      </div>
      {/* D: 1 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[1] ? op(1) : 0 }}>
        <Card x={TC[1].x} y={TC[1].y} w={TW} h={TH} start={starts[1]} />
        {hdr(1, 'D  1', w(2, 'choice d'), INF)}
        <EqSplit x={xo(1)} y={yo(1) + 30} size={56} parts={[[T`9\times`, w(2, 'each other')], [T`\dfrac{1}{9}`, w(2, 'one of nine')], [T`=1`, w(2, 'as if')]]} />
        <Label x={xo(1)} y={yo(1) + 200} center={false} w={820} size={48} weight={800} color={RED} start={w(2, 'as if')} end={at(scene, 3)}>as if Ana&apos;s hat left the pile</Label>
        <Pile x={TC[1].x + 600} y={yo(1) + 95} hats={[0, 3, 7]} per={3} start={w(3, 'still in the pile')} />
        <EqSplit x={xo(1)} y={yo(1) + 160} size={56} parts={[[T`\dfrac{8}{81}`, w(3, 'eight over eighty-one')], [W('not'), w(3, 'not')], [T`\dfrac{1}{9}`, w(3, 'one over nine')]]} />
        <Label x={xo(1) + 560} y={yo(1) + 180} center={false} size={72} weight={900} color={RED} start={w(3, 'one over nine')}>✗</Label>
      </div>
      {/* A: 4/5 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[2] ? op(2) : 0 }}>
        <Card x={TC[2].x} y={TC[2].y} w={TW} h={TH} start={starts[2]} />
        {hdr(2, 'A  4/5', w(4, 'four'), w(5, 'divide'))}
        <Win from={starts[2]} to={at(scene, 5)}>
          {Array.from({ length: 9 }, (_, k) => {
            const st = w(4, 'eight over ninety') + k * 3;
            return f < st ? null : (
              <div key={k} style={{ position: 'absolute', left: xo(2) + (k % 5) * 168, top: yo(2) + 150 + Math.floor(k / 5) * 90, width: 150, textAlign: 'center', border: `4px solid ${RED}`, borderRadius: 20, background: '#fff', color: RED, fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, st))})` }}>8/90</div>
            );
          })}
        </Win>
        <EqSplit x={xo(2)} y={yo(2) + 30} size={56} parts={[[T`9\times`, w(5, 'nine times')], [T`\dfrac{8}{90}`, w(5, 'eight over ninety')], [T`=\dfrac{4}{5}`, w(5, 'four over five')]]} />
        <EqSplit x={xo(2)} y={yo(2) + 186} size={56} parts={[[W('missing'), w(5, 'divide')], [T`\div\dfrac{9}{10}`, w(5, 'nine over ten')]]} color={OK} />
      </div>
      {/* E: 10/9 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[3] ? op(3) : 0 }}>
        <Card x={TC[3].x} y={TC[3].y} w={TW} h={TH} start={starts[3]} />
        {hdr(3, 'E  10/9', w(6, 'choice e'), w(7, 'takes'))}
        <Label x={TC[3].x + 570} y={TC[3].y + 225} center={false} size={48} weight={800} color={RED} start={w(7, 'takes')}>it can&apos;t rise</Label>
        <Win from={starts[3]} to={at(scene, 7)}>
          <EqSplit x={xo(3)} y={yo(3) + 30} size={56} parts={[[T`1\div\dfrac{9}{10}`, w(6, 'one')], [T`=\dfrac{10}{9}`, w(6, 'nine over ten')]]} color={RED} />
        </Win>
        <EqSplit x={xo(3)} y={yo(3) + 30} size={56} parts={[[W('Ana:'), w(7, 'ana')], [T`\dfrac{1}{10}\to0`, w(7, 'zero')]]} />
        <EqSplit x={xo(3)} y={yo(3) + 160} size={56} parts={[[W('Magnus:'), w(7, 'each')], [T`\dfrac{1}{10}\to\dfrac{8}{81}`, w(7, 'drops', 0, 0, 1)]]} />
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  return (
    <>
      <Room cx={450} cy={470} n={8} st={(i) => (i === 0 ? { hat: 5, label: 'Ana', labelColor: VIO, badge: ['✗', RED, w(1, 'did not')] } : { hat: 'q' })} />
      <Chip x={960} y={170} start={0} color={GRN} size={50}>Your turn!</Chip>
      <Label x={960} y={290} center={false} w={880} size={52} weight={800} start={w(0, 'eight students')}>8 students, Ana did not get her own hat. Expected number of students with their own hat?</Label>
      <Pile x={1000} y={650} hats={[0, 1, 2, 3, 4, 5, 6, 7]} per={4} start={w(0, 'their eight')} />
      <Label x={1340} y={680} center={false} size={48} weight={800} color={C.muted} start={w(0, 'their eight')}>pile of 8</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 290, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4 }}>
      8 students, Ana did not get her own hat. Expected number of students with their own hat?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  const end = lineEnd(scene, 5);
  const L2 = at(scene, 1);
  return (
    <>
      <EqSplit x={100} y={150} size={56} parts={[[T`8\times`, w(0, 'eight times')], [T`\dfrac{1}{8}`, w(0, 'one over eight')], [T`=1`, w(0, 'which is')]]} />
      <Card x={60} y={320} w={870} h={305} color={GRN} start={L2} />
      <Label x={100} y={335} center={false} size={48} weight={900} color={GRN} start={w(1, 'matches')}>World 1: Ana matches</Label>
      <EqSplit x={100} y={395} size={56} parts={[[W('chance'), w(1, 'chance')], [T`\dfrac{1}{8}`, w(1, 'one over eight')]]} />
      <Label x={100} y={555} center={false} size={48} weight={800} start={w(1, 'seven')}>other 7 add 1 more →</Label>
      <Label x={690} y={540} center={false} size={64} weight={900} color={GRN} start={w(1, 'two')}>2</Label>
      <EqSplit x={980} y={150} size={56} parts={[[T`\dfrac{1}{8}\times2`, w(2, 'one over eight times two')], [T`+\dfrac{7}{8}\times${vc('x')}`, w(2, 'plus')], [T`=1`, w(2, 'equals')]]} />
      <EqSplit x={980} y={310} size={56} parts={[[T`\dfrac{1}{8}\times2=\dfrac{1}{4}`, w(3, 'one over four')]]} />
      <EqSplit x={980} y={470} size={56} parts={[[T`1-\dfrac{1}{4}`, w(3, 'take')], [T`=\dfrac{7}{8}\times${vc('x')}`, w(3, 'seven over eight times')], [T`=\dfrac{3}{4}`, w(3, 'three over four')]]} />
      <EqSplit x={980} y={630} size={56} parts={[[T`${vc('x')}=\dfrac{3}{4}`, w(4, 'divide')], [T`\div\dfrac{7}{8}`, w(4, 'seven over eight')]]} />
      <BigCircle x={1720} y={470} d={210} start={w(5, 'six')}><Tex tex={T`\dfrac{6}{7}`} size={70} color="#fff" /></BigCircle>
      <Confetti x={1720} y={470} start={w(5, 'six')} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = wd(scene);
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={220} start={w(0, 'big idea')} end={L2} size={74} weight={900} color={GRN}>Expected count</Label>
      <Label x={960} y={330} start={w(0, 'sum of')} end={L2} size={64} weight={800}>= the sum of each person&apos;s chance</Label>
      <Chip x={960} y={500} center start={w(0, 'even after')} end={L2} color={VIO} soft size={62}>even after news arrives</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy hat hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ulric': Sol1Ulric,
  'sol1-zoom': Sol1Zoom,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hat room, Ana in the wrong hat, "?" hats on the rest. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Got', <span key="u" style={{ color: RED }}>Theirs?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Room cx={330} cy={290} s={0.95} st={(i) => (i === 0 ? { hat: 3, glow: VIO, badge: ['✗', RED, -20] } : { hat: 'q', q: true })} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void Mark;
void AMB;
void GRN;
