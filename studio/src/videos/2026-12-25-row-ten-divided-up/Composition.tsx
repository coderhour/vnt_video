import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-row-ten-divided-up';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the picked number
const OK = C.green; // correct answer
const VIO = C.violet; // captain
const RED = C.red; // traps
const INK = C.ink;
const MUTE = C.muted;
const ORG = '#f59f0a'; // fraction bottoms

/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
type Part = [string | React.ReactNode, number];
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; beat?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF, beat,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff', dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- kids (shirts) ----------
type KSt = 'plain' | 'pick' | 'cap' | 'faint';
const STAR = (cx: number, cy: number, R: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? R : R * 0.45;
    return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
  }).join(' ');
const Kids: React.FC<{
  x0?: number; dx?: number; y?: number; r?: number; n?: number; start?: number; end?: number;
  state?: (i: number, f: number) => KSt; star?: [number, number][];
}> = ({ x0 = 160, dx = 160, y = 330, r = 46, n = 11, start = 0, end = INF, state = () => 'plain', star }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  let sx = 0;
  if (star && f >= star[0][0]) {
    let cur = star[0][1];
    let from = cur;
    let t = 1;
    for (let k = 1; k < star.length; k++) {
      if (f >= star[k][0]) { from = star[k - 1][1]; cur = star[k][1]; t = ease(f, star[k][0], 14); }
    }
    sx = x0 + dx * (from + (cur - from) * t);
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {Array.from({ length: n }, (_, i) => {
        const s = state(i, f);
        const cx = x0 + dx * i;
        const fill = s === 'pick' ? GRN : s === 'cap' ? VIO : s === 'faint' ? '#fff' : '#eef1fb';
        const stroke = s === 'pick' ? '#0a9966' : s === 'cap' ? '#5b43d6' : s === 'faint' ? '#c3c9d6' : '#9aa3b5';
        return (
          <g key={i}>
            <circle cx={cx} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={5} strokeDasharray={s === 'faint' ? '10 8' : undefined} />
            <path d={`M${cx - r * 0.45},${y - r * 0.85} Q${cx},${y - r * 0.5} ${cx + r * 0.45},${y - r * 0.85}`} fill="none" stroke={s === 'pick' || s === 'cap' ? '#fff' : stroke} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
          </g>
        );
      })}
      {star && f >= star[0][0] && (
        <g transform={`translate(0 ${-(1 - Math.min(1, pop(f, star[0][0]))) * 20})`} opacity={Math.min(1, pop(f, star[0][0]))}>
          <polygon points={STAR(sx, y - r * 1.55, r * 0.55)} fill="#f5b301" stroke="#c78a00" strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

// ---------- choices ----------
const CH = ['1024/11', '1023/10', '2047/11', '2048/11', '2047/10'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; starts?: number[]; greenAt?: number; end?: number; gap?: number }> = ({
  x, y, w, size = 54, starts, greenAt = INF, end = INF, gap = 18,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: 1 - ease(f, end - 7, 7) }}>
      {CH.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const s = starts ? starts[i] : -100;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})`, opacity: ease(f, s, 8), ...(s > f ? { transform: 'scale(0.9)' } : {}) }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span style={{ marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the sum ----------
const term = (n: number, k: number) => T`\dfrac{1}{${k + 1}}\dbinom{${n}}{${k}}`;
const SumRow: React.FC<{ n: number; size: number; m?: number[] }> = ({ n, size, m = [INF, INF, INF, INF, INF] }) => {
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
      {mk(m[0], <Tex tex={term(n, 0)} size={size} />)}
      <Tex tex="+" size={size} />
      {mk(m[1], <Tex tex={term(n, 1)} size={size} />)}
      <Tex tex="+" size={size} />
      {mk(m[2], <Tex tex={term(n, 2)} size={size} />)}
      <Tex tex="+" size={size} />
      {mk(m[3], <Tex tex={T`\cdots`} size={size} />)}
      <Tex tex="+" size={size} />
      {mk(m[4], <Tex tex={term(n, n)} size={size} />)}
    </div>
  );
};
const QCard: React.FC<{ n?: number; y?: number; size?: number; m?: number[]; h?: number }> = ({ n = 10, y = 140, size = 66, m, h = 290 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      <div style={{ fontSize: 42, fontWeight: 700, color: MUTE, marginBottom: 10 }}>What is the value of</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <SumRow n={n} size={size} m={m} />
        <Tex tex="?" size={size} />
      </div>
    </div>
  );
};

// ---------- the table ----------
const PASC = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
const RES = ['1', '5', '15', '30', '42', '42', '30', '15', '5', '1'];
const DONE = -100;
const COLX = (k: number) => 160 + 160 * k;
const KS11 = Array.from({ length: 11 }, (_, k) => k);
const GridRow: React.FC<{ y: number; items: (React.ReactNode | null)[]; at: number[]; box: number; h?: number; glow?: [number, number]; glowKs?: number[]; end?: number; hi?: [number, number][] }> = ({
  y, items, at: ats, box, h = 100, glow, glowKs = [], end = INF, hi = [],
}) => {
  const f = useCurrentFrame();
  if (f < box - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, box, 8) * (1 - ease(f, end - 7, 7)) }}>
      {items.map((it, k) => {
        if (it == null) return null;
        const g = glow && glowKs.includes(k) ? ease(f, glow[0], 10) * (1 - ease(f, glow[1] - 7, 7)) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: COLX(k) - 70, top: y - h / 2, width: 140, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 20, background: g > 0.02 ? `rgba(12,194,129,${0.16 * g})` : '#fff', border: `${4 + 2 * g}px solid ${g > 0.5 ? GRN : '#cfd4e2'}`, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: ease(f, ats[k], 8), transform: `translateY(${(1 - ease(f, ats[k], 10)) * 10}px)` }}>{it}</span>
          </div>
        );
      })}
    </div>
  );
};
const VLine: React.FC<{ x: number; y1: number; y2: number; start: number; end?: number }> = ({ x, y1, y2, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1) * p} stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="16 14" />
    </svg>
  );
};
const Table: React.FC<{ cS: number[]; dS?: number[]; rS?: number[]; start?: number; end?: number; glow?: [number, number]; counts?: boolean }> = ({
  cS, dS, rS, start = DONE, end = INF, glow, counts = true,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
        {KS11.map((k) => (
          <div key={k} style={{ position: 'absolute', left: COLX(k) - 70, top: 130, width: 140, textAlign: 'center', whiteSpace: 'nowrap', color: MUTE }}>
            <Tex tex={T`\dbinom{10}{${k}}`} size={48} color={MUTE} />
          </div>
        ))}
      </div>
      {counts && <GridRow y={335} items={PASC.map((v) => <span style={{ color: GRN }}>{v}</span>)} at={cS} box={start} end={end} />}
      {dS && <GridRow y={455} items={KS11.map((k) => <span style={{ color: ORG }}>÷ {k + 1}</span>)} at={dS} box={Math.min(...dS) - 4} end={end} />}
      {dS && rS && (
        <GridRow y={600} h={160} box={Math.min(...dS) - 4} at={rS} end={end} glow={glow} glowKs={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]}
          items={KS11.map((k) => (k < 10 ? <span>{RES[k]}</span> : <Tex tex={T`\dfrac{1}{\textcolor{#f59f0a}{11}}`} size={52} />))} />
      )}
    </>
  );
};
const PlusOne: React.FC<{ x: number; y: number; a: string; b: string; start: number; end?: number }> = ({ x, y, a, b, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const chip = (t: string, col: string) => <span style={{ background: col, color: '#fff', borderRadius: 999, padding: '0 22px', minWidth: 78, textAlign: 'center', display: 'inline-block' }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      {chip(a, GRN)}
      <span style={{ color: ORG }}>+1 →</span>
      {chip(b, ORG)}
    </div>
  );
};
const Head: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end = INF }) => (
  <Chip x={960} y={130} center start={start} end={end} color={RED} size={66}>
    <span>{letter}</span>
    <span>{val}</span>
  </Chip>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = scene.lines[1];
  const L2 = at(scene, 1);
  const gap = Math.max(4, Math.floor((l2.frames - 50) / 10));
  return (
    <>
      {KS11.map((k) => {
        const x = k < 6 ? 70 + 300 * k : 220 + 300 * (k - 6);
        const y = k < 6 ? 120 : 460;
        const st = L2 + 14 + k * gap;
        return (
          <div key={k}>
            <Card x={x} y={y} w={280} h={300} start={2 + k} color="#cfd4e2" />
            <div style={{ position: 'absolute', left: x, top: y + 34, width: 280, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, 2 + k, 8) }}>
              <Tex tex={term(10, k)} size={56} />
            </div>
            {k < 10 && <Chip x={x + 140} y={y + 232} center start={st} color={OK} size={48}>whole</Chip>}
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const m = [wf(scene, 0, 'one over one'), wf(scene, 0, 'plus one over two'), wf(scene, 1, 'plus one over three'), wf(scene, 1, 'and so on'), wf(scene, 1, 'one over eleven')];
  const st = [wf(scene, 2, 'choice a', -4), wf(scene, 2, 'choice b', -4), wf(scene, 3, 'choice c', -4), wf(scene, 3, 'choice d', -4), at(scene, 4)];
  return (
    <>
      <QCard y={140} m={m} />
      <Chip x={60} y={465} start={6} color={VIO} soft size={46}>AMC 10-style counting</Chip>
      <ChoiceRow x={60} y={590} w={1800} size={62} starts={st} gap={22} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const pick = wf(scene, 0, 'pick two');
  const j = wf(scene, 1, "it's always");
  return (
    <>
      <Win to={L[1] - 4}>
        <div style={{ position: 'absolute', left: 150, top: 130 }}><Tex tex={T`\dbinom{10}{2}`} size={100} color={GRN} /></div>
        <Label x={500} y={215} start={wf(scene, 0, 'ways to pick')} size={70} weight={900} color={INK}>pick 2 out of 10</Label>
        <Kids x0={240} dx={160} y={520} r={44} n={10} start={6} state={(i, g) => (g >= pick && (i === 2 || i === 7) ? 'pick' : 'plain')} />
      </Win>
      <Win from={L[1]} to={L[2] - 4}>
        <div style={{ position: 'absolute', left: 110, top: 130 }}><Tex tex={T`\dfrac{1}{\textcolor{#f59f0a}{3}}\dbinom{10}{\textcolor{#0cc281}{2}}`} size={96} /></div>
        <PlusOne x={110} y={520} a="2" b="3" start={wf(scene, 1, 'bottom') + 4} />
        <Label x={880} y={160} start={j} size={52} weight={800} color={MUTE}>the same +1 everywhere</Label>
        {[['first', '0', '1', 0], ['second', '1', '2', 1], ['last', '10', '11', 2]].map(([w, a, b, n]) => (
          <div key={String(w)}>
            <Label x={880} y={260 + 120 * Number(n)} start={j + 14 + 22 * Number(n)} size={56} weight={800}>{String(w)}</Label>
            <PlusOne x={1130} y={252 + 120 * Number(n)} a={String(a)} b={String(b)} start={j + 14 + 22 * Number(n)} />
          </div>
        ))}
      </Win>
      <Win from={L[2]}>
        <Label x={960} y={150} center start={L[2] + 4} size={72} weight={900}>eleven terms, one total: <span style={{ color: VIO }}>?</span></Label>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <SumRow n={10} size={72} />
        </div>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} size={54} h={250} />
    <ChoiceRow x={60} y={430} w={1290} size={50} gap={14} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.88)', transformOrigin: '1590px 838px' }}>
      <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />
    </div>
  </>
);

// ---------- solution 1 ----------
const Row1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const cS = KS11.map(() => INF);
  cS[0] = wf(scene, 1, 'one way');
  cS[1] = wf(scene, 1, 'ten ways');
  cS[2] = wf(scene, 2, 'forty-five');
  cS[3] = wf(scene, 3, 'one hundred twenty');
  cS[4] = wf(scene, 4, 'two hundred ten');
  cS[5] = wf(scene, 4, 'two hundred fifty-two');
  const back = wf(scene, 5, 'back down');
  [6, 7, 8, 9, 10].forEach((k, i) => { cS[k] = back + 8 + i * 12; });
  const six = wf(scene, 5, 'six kids');
  const four = wf(scene, 5, 'four');
  return (
    <>
      <Table cS={cS} start={4} />
      <VLine x={COLX(5)} y1={400} y2={460} start={wf(scene, 5, 'mirror')} />
      <Win from={L[2]} to={L[3] - 2}>
        <EqRow x={960} y={620} size={74} center parts={[[T`(10\times9)`, wf(scene, 2, 'ten times')], [T`\div2`, wf(scene, 2, 'twice')], [T`=45`, wf(scene, 2, 'forty-five')]]} lastColor={GRN} />
        <Label x={820} y={725} center start={wf(scene, 2, 'ninety')} end={wf(scene, 2, 'forty-five')} size={56} color={ORG}>= 90</Label>
        <Label x={960} y={750} center start={wf(scene, 2, 'twice')} size={50} weight={800} color={VIO}>Ann, Bo = Bo, Ann</Label>
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <EqRow x={960} y={620} size={70} center parts={[[T`(10\times9\times8)`, wf(scene, 3, 'ten times')], [T`\div6`, wf(scene, 3, 'over six')], [T`=120`, wf(scene, 3, 'one hundred twenty')]]} lastColor={GRN} />
        <Label x={960} y={750} center start={wf(scene, 3, 'orders')} size={52} weight={800} color={VIO}>3 × 2 × 1 = 6 orders</Label>
      </Win>
      <Win from={L[4]} to={L[5] - 2}>
        <EqRow x={960} y={610} size={64} center parts={[[T`(10\times9\times8\times7)\div24=210`, wf(scene, 4, 'four kids')]]} lastColor={GRN} />
        <EqRow x={960} y={710} size={64} center parts={[[T`(10\times9\times8\times7\times6)\div120=252`, wf(scene, 4, 'five kids')]]} lastColor={GRN} />
      </Win>
      <Win from={L[5]}>
        {Array.from({ length: 10 }, (_, i) => (
          <svg key={i} style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
            <circle cx={600 + 80 * i} cy={650} r={28} fill={i < 6 ? (f >= six + i * 3 ? GRN : '#eef1fb') : f >= four ? '#fff' : '#eef1fb'} stroke={i < 6 ? '#0a9966' : '#9aa3b5'} strokeWidth={5} strokeDasharray={i >= 6 && f >= four ? '8 6' : undefined} />
          </svg>
        ))}
        <Label x={960} y={740} center start={four} size={56} weight={900} color={INK}><span style={{ color: GRN }}>6 picked</span> | 4 left out</Label>
      </Win>
    </>
  );
};

const Divide: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const d0 = wf(scene, 0, 'divide by');
  const dS = KS11.map((k) => d0 + k * 5);
  const rS = KS11.map(() => INF);
  rS[0] = wf(scene, 0, 'one and five');
  rS[1] = wf(scene, 0, 'five', 0, 0);
  rS[2] = wf(scene, 1, 'is fifteen');
  rS[3] = wf(scene, 1, 'is thirty');
  rS[4] = wf(scene, 2, 'is forty-two');
  rS[5] = wf(scene, 2, 'forty-two again');
  rS[6] = wf(scene, 3, 'come thirty');
  rS[7] = wf(scene, 3, 'fifteen');
  rS[8] = wf(scene, 3, ' five,');
  rS[9] = wf(scene, 3, 'and one');
  rS[10] = wf(scene, 4, 'one over eleven');
  const wholeAt = wf(scene, 3, 'ten whole');
  const eq = (x: number, y: number, tex: string, a: number, e: number) => <EqRow x={x} y={y} size={56} center end={e} parts={[[tex, a]]} lastColor={INK} />;
  return (
    <>
      <Table cS={KS11.map(() => DONE)} dS={dS} rS={rS} glow={[wholeAt, INF]} />
      {eq(480, 740, T`1\div1=1`, wf(scene, 0, 'answers are'), L[1] - 2)}
      {eq(1440, 740, T`10\div2=5`, wf(scene, 0, 'and five', -6), L[1] - 2)}
      {eq(480, 740, T`45\div3=15`, wf(scene, 1, 'forty-five'), L[2] - 2)}
      {eq(1440, 740, T`120\div4=30`, wf(scene, 1, 'one hundred twenty'), L[2] - 2)}
      {eq(480, 740, T`210\div5=42`, wf(scene, 2, 'two hundred ten'), L[3] - 2)}
      {eq(1440, 740, T`252\div6=42`, wf(scene, 2, 'two hundred fifty-two'), L[3] - 2)}
      {eq(480, 700, T`210\div7=30`, wf(scene, 3, 'come thirty', -4), L[4] - 2)}
      {eq(1440, 700, T`120\div8=15`, wf(scene, 3, 'fifteen', -4), L[4] - 2)}
      {eq(480, 770, T`45\div9=5`, wf(scene, 3, ' five,', -4), L[4] - 2)}
      {eq(1440, 770, T`10\div10=1`, wf(scene, 3, 'and one', -4), L[4] - 2)}
      <VLine x={880} y1={130} y2={685} start={wf(scene, 3, 'mirror')} />
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const endD = lineEnd(scene, 3);
  const bracket = (k0: number, col: string, a: number, e: number, dashed = false) => (
    <div style={{ position: 'absolute', left: COLX(k0) - 84, top: 243, width: 800 + 8, height: 204, borderRadius: 26, border: `7px ${dashed ? 'dashed' : 'solid'} ${col}`, boxSizing: 'border-box', opacity: ease(f, a, 8) * (1 - ease(f, e - 7, 7)) }} />
  );
  const rS = KS11.map(() => DONE);
  return (
    <>
      <ChoiceRow x={60} y={130} w={1800} size={48} greenAt={endD} gap={16} />
      <Win to={L[2] - 2}>
        <GridRow y={345} h={160} box={DONE} at={rS} items={KS11.map((k) => (k < 10 ? <span>{RES[k]}</span> : <Tex tex={T`\dfrac{1}{\textcolor{#f59f0a}{11}}`} size={52} />))} />
        {bracket(0, GRN, wf(scene, 0, 'left side'), L[1])}
        {bracket(5, VIO, wf(scene, 1, 'double'), L[2] - 4, true)}
        <EqRow x={960} y={460} size={70} center parts={[[T`1+5+15+30+42`, wf(scene, 0, 'one, five')], [T`=93`, wf(scene, 0, 'make ninety-three')]]} lastColor={GRN} />
        <EqRow x={960} y={550} size={70} center start={L[1]} parts={[[T`2\times93=186`, wf(scene, 1, 'double')]]} lastColor={GRN} />
        <EqRow x={960} y={660} size={70} center start={L[1]} parts={[[T`186+\dfrac{1}{\textcolor{#f59f0a}{11}}`, wf(scene, 1, 'then add')]]} />
      </Win>
      <Win from={L[2] - 2} to={L[3] - 2}>
        <EqRow x={960} y={240} size={66} center parts={[[T`186+\dfrac{1}{\textcolor{#f59f0a}{11}}`, L[2] - 20]]} />
        <EqRow x={960} y={430} size={66} center lastColor={GRN} parts={[[T`186=\dfrac{186\times11}{\textcolor{#f59f0a}{11}}`, wf(scene, 2, 'one hundred eighty-six times')], [T`=\dfrac{2046}{\textcolor{#f59f0a}{11}}`, wf(scene, 2, 'two thousand forty-six')]]} />
        <EqRow x={960} y={620} size={66} center lastColor={GRN} parts={[[T`\dfrac{2046}{\textcolor{#f59f0a}{11}}+\dfrac{1}{\textcolor{#f59f0a}{11}}`, wf(scene, 2, 'one more')], [T`=\dfrac{2047}{\textcolor{#f59f0a}{11}}`, wf(scene, 2, 'two thousand forty-seven')]]} />
      </Win>
      <Win from={L[3] - 2}>
        <EqRow x={960} y={470} size={76} center beat={endD} lastColor={OK}
          parts={[[T`\dfrac{2046}{11}+\dfrac{1}{11}`, L[3] + 4], [T`=\dfrac{2047}{11}`, wf(scene, 3, 'two thousand forty-seven')]]} />
        <Answer x={1660} y={520} value="C" start={endD} chime={CHIME} />
        <Confetti x={1660} y={520} start={endD} seed={7} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const EQ1 = T`11\times\dbinom{10}{2}=\dbinom{11}{3}\times3`;
const Story: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const kcap = wf(scene, 2, 'eleven choices');
  const kmates = wf(scene, 2, 'ten choose two');
  const team = wf(scene, 3, 'team first');
  const hop = wf(scene, 3, 'becomes the captain');
  return (
    <>
      <Win to={L[1] - 2}>
        <GridRow y={300} h={120} box={DONE} at={KS11.map(() => DONE)} items={KS11.map((k) => (k < 10 ? <span>{RES[k]}</span> : null))} />
        <VLine x={880} y1={165} y2={400} start={4} />
        <Label x={960} y={520} center start={wf(scene, 0, 'clue')} size={130} weight={900} color={VIO}>why?</Label>
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <Kids y={330} start={L[1]} state={(i) => (i === 2 || i === 5 || i === 8 ? 'pick' : 'plain')} star={[[L[1] + 20, 5]]} />
        <Label x={960} y={470} center start={wf(scene, 1, 'team of three')} size={64} weight={900}>team of 3, <span style={{ color: VIO }}>1 captain</span></Label>
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <Kids y={330} start={L[2]} state={(i, g) => (i === 5 && g >= kcap ? 'cap' : (i === 2 || i === 8) && g >= kmates ? 'pick' : 'plain')} star={[[kcap, 5]]} />
        <Label x={960} y={410} center start={kcap} size={58} weight={900} color={VIO}>11 choices</Label>
        <Label x={960} y={475} center start={wf(scene, 2, 'then pick')} size={58} weight={900} color={GRN}>pick 2 of the other 10</Label>
        <EqRow x={960} y={560} size={80} center parts={[[T`11`, kcap], [T`\times\dbinom{10}{2}`, kmates]]} />
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <Kids y={330} start={L[3]} state={(i, g) => (g >= hop + 28 && i === 5 ? 'cap' : g >= team && (i === 2 || i === 5 || i === 8) ? 'pick' : 'plain')} star={[[hop, 2], [hop + 16, 8], [hop + 32, 5]]} />
        <EqRow x={960} y={470} size={90} center parts={[[T`\dbinom{11}{3}`, wf(scene, 3, 'eleven choose three')], [T`\times3`, hop + 30]]} />
      </Win>
      <Win from={L[4]}>
        <Kids y={330} start={L[4]} state={(i) => (i === 5 ? 'cap' : i === 2 || i === 8 ? 'pick' : 'plain')} star={[[L[4] - 4, 5]]} />
        <EqRow x={960} y={420} size={66} center parts={[[EQ1, L[4] + 4]]} />
        <EqRow x={520} y={640} size={62} center parts={[[T`11\times45=495`, wf(scene, 4, 'each one')]]} lastColor={GRN} />
        <EqRow x={1400} y={640} size={62} center parts={[[T`165\times3=495`, wf(scene, 4, 'each one')]]} lastColor={GRN} />
        <Label x={960} y={745} center start={wf(scene, 4, 'ninety-five')} size={52} weight={800} color={MUTE}>(11 × 10 × 9) ÷ 6 = 165</Label>
      </Win>
    </>
  );
};

const PIECES_OLD = [T`\dfrac{1}{\textcolor{#f59f0a}{1}}\dbinom{10}{0}`, T`\dfrac{1}{\textcolor{#f59f0a}{2}}\dbinom{10}{1}`, T`\dfrac{1}{\textcolor{#f59f0a}{3}}\dbinom{10}{2}`, T`\cdots`, T`\dfrac{1}{\textcolor{#f59f0a}{11}}\dbinom{10}{10}`];
const PIECES_NEW = [1, 2, 3, 0, 11].map((k) => (k ? T`\dfrac{\dbinom{11}{${k}}}{\textcolor{#f59f0a}{11}}` : T`\cdots`));
const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const e0 = lineEnd(scene, 0);
  const by3 = wf(scene, 0, 'by three');
  const by11 = wf(scene, 0, 'and by eleven');
  const sizes = Math.max(1, Math.floor((scene.lines[2].frames - 40) / 11));
  const order = [5, 2, 8, 0, 10, 3, 7, 1, 9, 4, 6];
  const nTeam = (g: number) => Math.max(0, Math.min(11, Math.floor((g - (L[2] + 14)) / sizes) + 1));
  const rank = (i: number) => order.indexOf(i);
  const st = L[3] + 24;
  const gap = Math.max(10, Math.floor((scene.lines[3].frames - 70) / 5));
  const pulse = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - wf(scene, 3, 'now all')) / 22)));
  const DEN = (a: string, b: string) => T`\dfrac{11\times\dbinom{10}{2}}{${a}}=\dfrac{\dbinom{11}{3}\times3}{${b}}`;
  return (
    <>
      <Win to={L[1] - 2}>
        <EqRow x={960} y={150} size={60} center parts={[[EQ1, 4]]} />
        <EqRow x={960} y={370} size={64} center end={by11 - 2} parts={[[DEN(T`\textcolor{#f59f0a}{3}`, T`\textcolor{#f59f0a}{3}`), by3]]} />
        <EqRow x={960} y={370} size={64} center end={e0 - 14} parts={[[DEN(T`3\times\textcolor{#f59f0a}{11}`, T`3\times\textcolor{#f59f0a}{11}`), by11]]} />
        <EqRow x={960} y={370} size={64} center parts={[[T`\dfrac{\cancel{11}\times\dbinom{10}{2}}{3\times\cancel{11}}=\dfrac{\dbinom{11}{3}\times\cancel{3}}{\cancel{3}\times11}`, e0 - 16]]} />
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={960} y={150} size={90} center parts={[[T`\dfrac{\dbinom{10}{2}}{\textcolor{#f59f0a}{3}}=\dfrac{\dbinom{11}{3}}{\textcolor{#f59f0a}{11}}`, L[1] + 4]]} />
        <EqRow x={560} y={660} size={66} center parts={[[T`45\div3=15`, wf(scene, 1, 'equals')]]} lastColor={GRN} />
        <EqRow x={1360} y={660} size={66} center parts={[[T`165\div11=15`, wf(scene, 1, 'both are')]]} lastColor={GRN} />
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <Kids y={330} start={L[2]} state={(i, g) => (i === 5 ? 'cap' : rank(i) < nTeam(g) ? 'pick' : 'plain')} star={[[L[2] + 6, 5]]} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', fontSize: 72, fontWeight: 900, opacity: f >= L[2] + 14 ? 1 : 0 }}>
          team of <span style={{ color: GRN }}>{Math.max(1, nTeam(f))}</span>
        </div>
      </Win>
      <Win from={L[3]}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', gap: 14, alignItems: 'center', whiteSpace: 'nowrap' }}>
          {PIECES_OLD.map((p, j) => (
            <span key={j} style={{ display: 'inline-flex', alignItems: 'center', gap: 14, opacity: f >= st + j * gap ? 0.3 : 1 }}>
              {j > 0 && <Tex tex="+" size={64} />}
              <Tex tex={p} size={64} />
            </span>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', gap: 14, alignItems: 'center', whiteSpace: 'nowrap', transform: `scale(${pulse})` }}>
          {PIECES_NEW.map((p, j) => (
            <span key={j} style={{ display: 'inline-flex', alignItems: 'center', gap: 14, opacity: ease(f, st + j * gap, 8), transform: `translateY(${(1 - ease(f, st + j * gap, 10)) * 14}px)` }}>
              {j > 0 && <Tex tex="+" size={64} />}
              <Tex tex={p} size={64} />
            </span>
          ))}
        </div>
      </Win>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const endC = lineEnd(scene, 3);
  const inout = wf(scene, 1, 'in or out');
  const stop = wf(scene, 1, 'two thousand forty-eight');
  const tog = (i: number, g: number): KSt => (g < inout ? 'plain' : Math.floor((Math.min(g, stop) - inout) / (9 + ((i * 5) % 6)) + i) % 2 === 0 ? 'pick' : 'faint');
  return (
    <>
      <Win to={L[1] - 2}>
        <EqRow x={960} y={250} size={110} center parts={[[T`\dfrac{\text{number of teams}}{\textcolor{#f59f0a}{11}}`, 6]]} />
        <Chip x={960} y={560} center start={wf(scene, 0, 'of any size')} color={VIO} soft size={56}>any size, 1 to 11</Chip>
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <Kids y={300} start={L[1]} state={tog} />
        {KS11.map((k) => (
          <Label key={k} x={COLX(k)} y={375} center start={inout + k * 5} size={50} weight={900} color={ORG}>×2</Label>
        ))}
        <EqRow x={960} y={560} size={110} center lastColor={OK} parts={[[T`2^{11}`, wf(scene, 1, 'two to the eleventh')], [T`=2048`, stop]]} />
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <Kids y={300} start={L[2]} state={() => 'faint'} />
        <Label x={960} y={400} center start={wf(scene, 2, 'everybody out')} size={60} weight={900} color={RED}>nobody: not a team</Label>
        <EqRow x={960} y={560} size={110} center lastColor={GRN} parts={[[T`2048-1`, wf(scene, 2, 'but one')], [T`=2047`, wf(scene, 2, 'take away one')]]} />
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <ChoiceRow x={60} y={130} w={1800} size={48} greenAt={endC} gap={16} />
        <EqRow x={820} y={380} size={150} center beat={endC} lastColor={OK} parts={[[T`\dfrac{2047}{\textcolor{#f59f0a}{11}}`, L[3] + 4]]} />
        <Answer x={1480} y={470} value="C" start={endC} chime={CHIME} />
        <Confetti x={1480} y={470} start={endC} seed={3} />
      </Win>
      <Win from={L[4]}>
        <Card x={260} y={280} w={1400} h={330} start={L[4] + 2} color={GRN} />
        <Label x={960} y={330} center start={L[4] + 8} size={90} weight={900}>Big counts?</Label>
        <Label x={960} y={450} center start={L[4] + 22} size={100} weight={900} color={VIO}>Add a captain.</Label>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  return (
    <>
      <Win from={L[0]} to={L[1] - 2}>
        <Head letter="D" val="2048/11" start={L[0] + 2} />
        <Label x={960} y={300} center start={wf(scene, 0, 'nobody')} size={64} weight={900} color={RED}>nobody's team still counted</Label>
        <EqRow x={960} y={470} size={100} center lastColor={OK} parts={[[T`2048-1`, wf(scene, 0, 'take away')], [T`=2047`, wf(scene, 0, 'in it')]]} />
      </Win>
      <Win from={L[1]} to={L[3] - 2}>
        <Head letter="A" val="1024/11" start={L[1] + 2} />
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={960} y={300} size={54} center parts={[[T`1+10+45+120+210+252+210+120+45+10+1`, wf(scene, 1, 'adding')]]} />
        <EqRow x={960} y={430} size={96} center lastColor={RED} parts={[[T`=2^{10}`, wf(scene, 1, 'two to the tenth')], [T`=1024`, wf(scene, 1, 'one thousand twenty-four')]]} />
        <Label x={960} y={580} center start={wf(scene, 1, 'one thousand twenty-four')} size={60} weight={800} color={MUTE}>then over 11</Label>
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <Kids y={340} start={L[2]} state={(i) => (i === 5 ? 'cap' : 'plain')} star={[[L[2] + 4, 5]]} />
        <Label x={960} y={460} center start={wf(scene, 2, 'eleventh kid')} size={60} weight={900} color={VIO}>the captain is kid number 11</Label>
        <EqRow x={960} y={580} size={100} center color={OK} lastColor={RED} parts={[[T`2^{11}`, wf(scene, 2, 'two to the eleventh')], [T`,\ \text{not }2^{10}`, wf(scene, 2, 'two to the eleventh', 10)]]} />
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <Head letter="E" val="2047/10 ✕" start={L[3] + 2} />
        <EqRow x={960} y={290} size={100} center parts={[[T`\dfrac{2047}{\textcolor{#ef4343}{10}}`, L[3] + 6]]} />
        <Label x={960} y={700} center start={wf(scene, 3, 'eleven choices')} size={64} weight={900} color={VIO}>11 choices for captain</Label>
      </Win>
      <Win from={L[4]}>
        <Head letter="B" val="1023/10" start={L[4] + 2} />
        <Kids x0={240} y={330} n={10} start={L[4] + 2} />
        <EqRow x={960} y={440} size={80} center lastColor={RED} parts={[[T`\dfrac{2^{10}-1}{10}`, wf(scene, 4, 'two to the tenth')], [T`=\dfrac{1023}{10}`, wf(scene, 4, 'over ten')]]} />
        <Label x={960} y={740} center start={wf(scene, 4, 'only ten kids')} size={54} weight={800} color={MUTE}>10 kids, but we need 11</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const m = [wf(scene, 0, 'one over one'), wf(scene, 0, 'plus one over two'), INF, wf(scene, 1, 'keep going'), wf(scene, 1, 'one over eight')];
  return <QCard n={7} y={260} m={m} h={290} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard n={7} y={120} h={250} size={54} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.88)', transformOrigin: '960px 838px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
    </div>
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const endV = lineEnd(scene, 3);
  const capAt = wf(scene, 0, 'plus one captain');
  return (
    <>
      <Win to={L[1] - 2}>
        <Kids n={8} x0={330} dx={180} y={330} start={4} state={(i, g) => (i === 7 && g >= capAt ? 'cap' : 'plain')} star={[[capAt, 7]]} />
        <Label x={960} y={520} center start={wf(scene, 0, 'makes eight')} size={96} weight={900}>7 + <span style={{ color: VIO }}>1</span> = 8 kids</Label>
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={960} y={300} size={86} center parts={[[T`\dfrac{\dbinom{8}{1}}{\textcolor{#f59f0a}{8}}+\dfrac{\dbinom{8}{2}}{\textcolor{#f59f0a}{8}}+\cdots+\dfrac{\dbinom{8}{8}}{\textcolor{#f59f0a}{8}}`, L[1] + 6]]} />
      </Win>
      <Win from={L[2]} to={L[3] - 2}>
        <EqRow x={960} y={280} size={120} center parts={[[T`2^8`, wf(scene, 2, 'two to the eighth')], [T`=256`, wf(scene, 2, 'two hundred fifty-six')]]} />
        <EqRow x={960} y={480} size={120} center lastColor={GRN} parts={[[T`256-1`, wf(scene, 2, 'without')], [T`=255`, wf(scene, 2, 'two hundred fifty-five')]]} />
      </Win>
      <Win from={L[3]}>
        <EqRow x={820} y={170} size={130} center beat={endV} lastColor={OK} parts={[[T`\dfrac{255}{\textcolor{#f59f0a}{8}}`, L[3] + 4]]} />
        <Label x={1300} y={200} start={endV} size={150} weight={900} color={OK}>✓</Label>
        <Confetti x={1360} y={300} start={endV} seed={9} />
        <Chime start={endV} />
        <EqRow x={960} y={640} size={66} center parts={[[T`1,\ \textcolor{#f59f0a}{\dfrac{7}{2}},\ 7,\ \textcolor{#f59f0a}{\dfrac{35}{4}},\ 7,\ \textcolor{#f59f0a}{\dfrac{7}{2}},\ 1,\ \textcolor{#f59f0a}{\dfrac{1}{8}}`, L[4] + 4]]} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  return (
    <>
      <Win to={L[1] - 2}>
        <EqRow x={500} y={250} size={110} center parts={[[T`\dfrac{\dbinom{10}{\textcolor{#0cc281}{2}}}{\textcolor{#f59f0a}{3}}`, 8]]} />
        <Label x={800} y={190} start={wf(scene, 0, 'one more')} size={64} weight={900} color={ORG}>+1</Label>
        <Svg><path d="M760 320 H1060 M1030 285 L1070 320 L1030 355" fill="none" stroke={ORG} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></Svg>
        <EqRow x={1380} y={250} size={110} center parts={[[T`\dfrac{\dbinom{11}{\textcolor{#0cc281}{3}}}{\textcolor{#f59f0a}{11}}`, wf(scene, 0, 'add a captain')]]} />
        <Svg><polygon points={STAR(1690, 300, 36)} fill="#f5b301" stroke="#c78a00" strokeWidth={3} strokeLinejoin="round" /></Svg>
        <Label x={1690} y={350} center start={wf(scene, 0, 'add a captain')} size={50} weight={900} color={VIO}>captain</Label>
      </Win>
      <Win from={L[1]}>
        <EqRow x={960} y={250} size={130} center parts={[[T`\dfrac{2^{11}-1}{\textcolor{#f59f0a}{11}}`, L[1] + 4]]} />
        <Label x={880} y={680} center start={wf(scene, 1, 'power of two')} size={56} weight={900} color={INK}>all teams</Label>
        <Label x={1380} y={680} center start={wf(scene, 1, 'take away')} size={56} weight={900} color={RED}>minus the empty one</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-row': Row1,
  'sol1-divide': Divide,
  'sol1-add': Add,
  'sol2-story': Story,
  'sol2-swap': Swap,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: two terms of the sum, no values, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Skip the', <span key="t" style={{ color: RED }}>Adding?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 40 }}>
      <Tex tex={T`\dfrac{1}{1}\dbinom{10}{0}`} size={74} />
      <Tex tex={T`+\dfrac{1}{2}\dbinom{10}{1}`} size={74} />
      <Tex tex={T`+\ \cdots`} size={74} />
    </div>
  </ThumbFrame>
);

export type { Scene };
