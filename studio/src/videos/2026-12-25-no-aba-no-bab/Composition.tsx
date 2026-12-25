import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-no-aba-no-bab';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // match / copy
const OK = C.green;
const VIO = C.violet; // switch
const RED = C.red; // forbidden / traps
const INK = C.ink;
const MUTE = C.muted;
const AMB = C.amber; // bead A
const BLU = C.blue; // bead B
const MAIN = 'ABBAAABBBBBA';
const BX = (i: number) => 245 + 130 * i;
const CX = (n: number, pitch = 130, mid = 960) => (i: number) => mid + (i - (n - 1) / 2) * pitch;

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
const EqRow: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; beat?: number }> = ({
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

// ---------- beads ----------
type Ring = { i: number; color: string; start: number; end?: number };
const Beads: React.FC<{
  s: string; x: (i: number) => number; y: number; r?: number; start?: number; stagger?: number; letters?: number; end?: number;
  rings?: Ring[]; thread?: boolean; gone?: (i: number) => number; op?: (i: number, f: number) => number; at?: (i: number) => number;
}> = ({ s, x, y, r = 48, start = 0, stagger = 0, letters = 0, end = INF, rings = [], thread = true, gone, op, at: atFn }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const n = s.length;
  const st = (i: number) => (atFn ? atFn(i) : start + stagger * i);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      {thread && n > 1 && <line x1={x(0)} y1={y} x2={x(n - 1)} y2={y} stroke="#d5d9e6" strokeWidth={6} strokeLinecap="round" opacity={ease(f, st(0), 8)} />}
      {[...s].map((ch, i) => {
        const g = gone ? 1 - ease(f, gone(i), 12) : 1;
        const p = Math.min(1.1, pop(f, st(i))) * g;
        if (p <= 0.01) return null;
        const q = ch === '?';
        const o = op ? op(i, f) : 1;
        return (
          <g key={i} transform={`translate(${x(i)} ${y}) scale(${p})`} opacity={o}>
            <circle r={r} fill={q ? '#fff' : ch === 'A' ? AMB : BLU} stroke={q ? '#b8bfd0' : 'rgba(0,0,0,0.12)'} strokeWidth={q ? 6 : 3} strokeDasharray={q ? '12 10' : undefined} />
            {(q || letters < INF) && (
              <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={Math.round(r * 1.08)} fontWeight={900} fill={q ? '#b8bfd0' : '#fff'} opacity={q ? 1 : ease(f, letters, 8)} style={{ fontFamily: 'inherit' }}>{ch}</text>
            )}
          </g>
        );
      })}
      {rings.map((rg, k) => {
        if (f < rg.start || f >= (rg.end ?? INF)) return null;
        const e = ease(f, rg.start, 8) * (1 - ease(f, (rg.end ?? INF) - 7, 7));
        return <circle key={k} cx={x(rg.i)} cy={y} r={r + 12} fill="none" stroke={rg.color} strokeWidth={9} opacity={e} />;
      })}
    </svg>
  );
};
/** letters in coloured circles, for the lists */
const Str: React.FC<{ x: number; y: number; s: string; start: number; end?: number; d?: number; pre?: string; bad?: boolean; xAt?: number; green?: boolean }> = ({
  x, y, s, start, end = INF, d = 72, pre, bad, xAt, green,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const bc = bad ? RED : green ? GRN : 'transparent';
  return (
    <div style={{ position: 'absolute', left: x, top: y - d / 2 - 8, display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 999, border: `5px ${bad && xAt === undefined ? 'dashed' : 'solid'} ${bc}`, background: bad || green ? '#fff' : 'transparent', transform: `scale(${Math.min(1.08, p)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      {pre && <span style={{ fontSize: 56, fontWeight: 900, color: MUTE, marginRight: 4 }}>{pre}</span>}
      {[...s].map((ch, i) => (
        <span key={i} style={{ width: d, height: d, borderRadius: '50%', background: ch === 'A' ? AMB : BLU, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</span>
      ))}
      {bad && xAt !== undefined && <XMarkInline start={xAt} />}
    </div>
  );
};
const XMarkInline: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const p = Math.min(1, ease(f, start, 8));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: p }} viewBox="0 0 100 40" preserveAspectRatio="none">
      <line x1="4" y1="4" x2="96" y2="36" stroke={RED} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <line x1="96" y1="4" x2="4" y2="36" stroke={RED} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
};
const STAR = (cx: number, cy: number, R: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? R : R * 0.45;
    return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`;
  }).join(' ');
const Star: React.FC<{ x: number; y: number; R?: number; start: number; end?: number; num?: string }> = ({ x, y, R = 40, start, end = INF, num }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${x} ${y}) scale(${p}) translate(${-x} ${-y})`}>
        <polygon points={STAR(x, y, R)} fill={VIO} stroke="#5b43d6" strokeWidth={3} strokeLinejoin="round" />
        {num && <text x={x} y={y + 4} textAnchor="middle" dominantBaseline="central" fontSize={Math.round(R * 0.9)} fontWeight={900} fill="#fff">{num}</text>}
      </g>
    </svg>
  );
};
const Dot: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; color?: string }> = ({ x, y, r = 14, start, end = INF, color = '#aeb4c4' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <circle cx={x} cy={y} r={r * Math.min(1.1, pop(f, start))} fill={color} />
    </svg>
  );
};
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color: string; up?: boolean; label?: string; size?: number; dy?: number }> = ({
  x1, x2, y, start, end = INF, color, up = false, label, size = 46, dy = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = up ? 14 : -14;
  const e = ease(f, start, 14) * (1 - ease(f, end - 7, 7));
  const w = (x2 - x1) * ease(f, start, 14);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: e }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <path d={`M${x1} ${y + t} V${y} H${x1 + w} V${y + t}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label && <Label x={(x1 + x2) / 2} y={up ? y - 62 - dy : y + 14 + dy} center start={start + 6} end={end} size={size} color={color} weight={900}>{label}</Label>}
    </>
  );
};
const Arrow: React.FC<{ d: string; color: string; start: number; end?: number; w?: number }> = ({ d, color, start, end = INF, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cell: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string; bw?: number; children?: React.ReactNode; fs?: number; color?: string; showAt?: number }> = ({
  x, y, w, h, start, end = INF, border = '#cfd4e2', fill = '#fff', bw = 4, children, fs = 52, color = INK, showAt,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sa = showAt ?? start;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: fill, border: `${bw}px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {children != null && <span style={{ opacity: ease(f, sa, 6), transform: `scale(${sa > f ? 0.8 : Math.min(1.12, pop(f, sa))})` }}>{children}</span>}
    </div>
  );
};

// ---------- prompt card & choices ----------
const CHV = ['233', '288', '466', '754', '932'];
const Choices5: React.FC<{ x: number; y: number; w: number; size?: number; gap?: number; lit?: number[]; greenAt?: number; end?: number }> = ({ x, y, w, size = 60, gap = 20, lit = [-100, -100, -100, -100, -100], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: 1 - ease(f, end - 7, 7) }}>
      {CHV.map((v, i) => {
        const green = i === 2 && f >= greenAt;
        const lp = ease(f, lit[i], 8);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: 0.3 + 0.7 * lp, transform: `scale(${green ? Math.min(1.12, pop(f, greenAt)) : 0.94 + 0.06 * lp})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span>{v}</span>
            {green ? <span style={{ marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const PromptCard: React.FC<{ y?: number; size?: number; h?: number; m?: number[] }> = ({ y = 110, size = 54, h = 200, m = [INF, INF] }) => {
  const f = useCurrentFrame();
  const mk = (on: number, t: string) => (on >= INF ? <span>{t}</span> : <Mark on={on}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      How many strings of 12 letters, each A or B, contain neither {mk(m[0], 'ABA')} nor {mk(m[1], 'BAB')} as 3 letters in a row?
    </div>
  );
};

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, 6, scene.lines[0].frames - 14);
  const alone = wf(scene, 1, 'alone');
  return (
    <>
      <Beads s={MAIN} x={BX} y={430} letters={INF} start={-30} />
      {f > 6 && sw < 1 && (
        <div style={{ position: 'absolute', left: 150 + sw * 1620 - 70, top: 340, width: 140, height: 180, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.8), rgba(255,255,255,0))', opacity: Math.sin(Math.PI * sw) }} />
      )}
      <Chip x={960} y={540} center start={wf(scene, 0, '12 beads')} color={VIO} soft size={56}>12 beads</Chip>
      <Beads s="ABA" x={(i) => 860 + 100 * i} y={720} letters={INF} start={alone - 8} rings={[{ i: 1, color: RED, start: alone + 6 }]} />
      <XMark x={960} y={720} r={46} start={alone + 6} />
      <Chip x={1380} y={690} center start={wf(scene, 1, 'how many')} color={GRN} size={56}>rows = ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const lit = [wf(scene, 2, 'choice a', -4), wf(scene, 2, 'choice b', -4), wf(scene, 2, 'choice c', -4), wf(scene, 3, 'choice d', -4), wf(scene, 3, 'choice e', -4)];
  return (
    <>
      <PromptCard m={[wf(scene, 1, 'aba'), wf(scene, 1, 'bab')]} />
      <Label x={960} y={345} center start={wf(scene, 0, 'a string')} size={50} weight={800} color={VIO}>A string = 12 letters in a row</Label>
      <Beads s={MAIN} x={BX} y={510} letters={wf(scene, 0, 'a for amber')} start={-30} />
      <Choices5 x={60} y={640} w={1800} size={62} gap={20} lit={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const stuck = wf(scene, 1, 'stuck alone');
  const bab = wf(scene, 1, 'bab');
  const bk = (a: number, b: number) => [BX(a) - 54, BX(b) + 54] as const;
  return (
    <>
      <Beads s={MAIN} x={BX} y={380} letters={0} start={-30} />
      <Win from={L[1]} to={L[2] - 2}>
        <Beads s="ABA" x={(i) => 520 + 110 * i} y={680} start={L[1] + 4} rings={[{ i: 1, color: RED, start: stuck }]} />
        <XMark x={810} y={680} r={52} start={stuck} />
        <Beads s="BAB" x={(i) => 1170 + 110 * i} y={680} start={bab - 8} rings={[{ i: 1, color: RED, start: bab }]} />
        <XMark x={1460} y={680} r={52} start={bab} />
      </Win>
      <Win from={L[2]}>
        <Bracket x1={bk(1, 2)[0]} x2={bk(1, 2)[1]} y={450} start={L[2] + 6} color={GRN} />
        <Bracket x1={bk(3, 5)[0]} x2={bk(3, 5)[1]} y={450} start={L[2] + 20} color={GRN} />
        <Bracket x1={bk(6, 10)[0]} x2={bk(6, 10)[1]} y={450} start={L[2] + 34} color={GRN} />
        <Label x={960} y={500} center start={L[2] + 44} size={50} color={GRN} weight={900}>every inside bead has a same-letter neighbor</Label>
      </Win>
      <Beads s={MAIN} x={BX} y={380} letters={-100} start={-30} thread={false} rings={[{ i: 0, color: VIO, start: L[3] + 6 }, { i: 11, color: VIO, start: wf(scene, 3, 'last') }]} />
      <Label x={960} y={620} center start={L[3] + 10} size={58} color={VIO} weight={900}>alone is OK at the ends</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <PromptCard y={110} size={46} h={170} />
    <Choices5 x={60} y={330} w={1230} size={54} gap={18} />
    <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Small: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  const s8 = ['AAA', 'AAB', 'ABA', 'ABB', 'BAA', 'BAB', 'BBA', 'BBB'];
  const t8 = wf(scene, 2, 'make 8');
  const cross = wf(scene, 2, 'cross out');
  return (
    <>
      <Beads s={MAIN} x={BX} y={430} letters={0} start={-30} thread={false} gone={(i) => (i === 0 ? INF : wf(scene, 0, 'tiny', -10 + 4 * (11 - i)))} end={L[1] + 10} />
      <Label x={245} y={510} center start={wf(scene, 0, 'tiny')} end={L[1]} size={50} color={MUTE}>1 letter</Label>
      <Str x={100} y={210} s="A" start={wf(scene, 1, 'one letter')} />
      <Str x={220} y={210} s="B" start={wf(scene, 1, 'one letter', 8)} />
      <Label x={340} y={170} start={wf(scene, 1, 'one letter', 8)} size={70} color={MUTE}>→</Label>
      <Label x={430} y={166} start={wf(scene, 1, '2 good')} size={80} weight={900} color={GRN}>2</Label>
      {['AA', 'AB', 'BA', 'BB'].map((s, k) => (
        <Str key={s} x={100 + 190 * k} y={330} s={s} start={wf(scene, 1, 'with 2 letters', 6 * k)} />
      ))}
      <Label x={880} y={290} start={wf(scene, 1, 'with 2 letters', 24)} size={70} color={MUTE}>→</Label>
      <Label x={970} y={286} start={wf(scene, 1, 'all 4')} size={80} weight={900} color={GRN}>4</Label>
      {s8.map((s, k) => {
        const bad = s === 'ABA' || s === 'BAB';
        return <Str key={s} x={100 + 300 * (k % 4)} y={500 + 110 * Math.floor(k / 4)} s={s} start={t8 + 5 * k} bad={bad} xAt={bad ? cross : undefined} />;
      })}
      <EqRow x={1380} y={500} size={96} parts={[[T`8`, t8 + 6], [T`-\,2`, cross], [T`=\,6`, wf(scene, 2, 'and 6')]]} lastColor={GRN} />
    </>
  );
};

const Copy: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const P = (i: number) => 160 + 130 * i;
  const slide = wf(scene, 1, 'copy its last');
  const f = useCurrentFrame();
  const sp = ease(f, slide, 22);
  return (
    <>
      <Win to={L[1] - 2}>
        <div style={{ position: 'absolute', left: 190, top: 230, width: 740, height: 230, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderRadius: 30, background: '#fff', opacity: ease(f, wf(scene, 0, 'match'), 10) }} />
        <Str x={230} y={340} s="AA" pre="…" start={wf(scene, 0, 'match')} />
        <Str x={560} y={340} s="BB" pre="…" start={wf(scene, 0, 'match', 6)} />
        <Chip x={560} y={500} center start={wf(scene, 0, 'match', 4)} color={GRN} size={56}>match</Chip>
        <div style={{ position: 'absolute', left: 990, top: 230, width: 740, height: 230, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 30, background: '#fff', opacity: ease(f, wf(scene, 0, 'switch'), 10) }} />
        <Str x={1030} y={340} s="AB" pre="…" start={wf(scene, 0, 'switch')} />
        <Str x={1360} y={340} s="BA" pre="…" start={wf(scene, 0, 'switch', 6)} />
        <Chip x={1360} y={500} center start={wf(scene, 0, 'switch', 4)} color={VIO} size={56}>switch</Chip>
      </Win>
      <Win from={L[1]} to={L[3] - 2}>
        <Beads s="ABBA" x={P} y={330} start={L[1] + 4} stagger={4} />
        <Label x={P(0)} y={405} start={L[1] + 20} end={L[2]} size={46} color={MUTE}>a good string</Label>
        {f >= slide && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
            <g transform={`translate(${P(3) + 130 * sp} 330) scale(${Math.min(1.1, pop(f, slide))})`}>
              <circle r={48} fill={AMB} stroke={GRN} strokeWidth={9} />
              <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={52} fontWeight={900} fill="#fff">A</text>
            </g>
          </svg>
        )}
        <Label x={P(4)} y={392} center start={slide + 20} end={L[2]} size={46} color={GRN} weight={900}>copy</Label>
        <Bracket x1={P(2) - 54} x2={P(4) + 54} y={390} start={L[2] + 6} color={GRN} label="ends in a match" />
        <Beads s="ABA" x={(i) => 1150 + 100 * i} y={310} r={42} start={L[2] + 10} />
        <XMark x={1420} y={310} r={34} start={L[2] + 14} />
        <Bracket x1={1250 - 48} x2={1350 + 48} y={365} start={L[2] + 22} color={VIO} label="switch" size={44} />
        <Beads s="BAB" x={(i) => 1150 + 100 * i} y={520} r={42} start={L[2] + 16} />
        <XMark x={1420} y={520} r={34} start={L[2] + 20} />
        <Bracket x1={1250 - 48} x2={1350 + 48} y={575} start={L[2] + 28} color={VIO} label="switch" size={44} />
      </Win>
      <Win from={L[3]}>
        <Beads s="ABBAA" x={P} y={330} start={-30} />
        <EqRow x={960} y={540} center size={64} parts={[[T`\textcolor{#0cc281}{\text{match endings for }n\text{ letters}}`, L[3] + 6]]} />
        <EqRow x={960} y={650} center size={64} parts={[[T`=\ \text{count for }n-1\text{ letters}`, wf(scene, 3, 'one letter back', -10)]]} />
        <Arrow d="M410 690 H330 V585 H395 M368 560 L398 585 L368 610" color={GRN} start={wf(scene, 3, 'one letter back', -10)} />
      </Win>
    </>
  );
};

const Switch: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const P = (i: number) => 690 + 130 * i;
  const mustMatch = wf(scene, 0, 'must match');
  const Q = (i: number) => 560 + 130 * i;
  const t = (k: number) => 110 * k;
  const beat = wf(scene, 4, 'new count');
  return (
    <>
      <Win to={L[1] - 2}>
        <Svg>
          {[0, 1, 2, 3].map((i) => (i === 1 && f >= mustMatch ? null : (
            <g key={i} transform={`translate(${P(i)} 400) scale(${Math.min(1.1, pop(f, 4 + 4 * i))})`}>
              <circle r={48} fill={i === 2 ? AMB : i === 3 ? BLU : '#fff'} stroke={i < 2 ? '#b8bfd0' : 'rgba(0,0,0,0.12)'} strokeWidth={i < 2 ? 6 : 3} strokeDasharray={i < 2 ? '12 10' : undefined} />
              <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={52} fontWeight={900} fill={i < 2 ? '#b8bfd0' : '#fff'}>{i === 2 ? 'A' : i === 3 ? 'B' : '?'}</text>
            </g>
          )))}
          {f >= mustMatch && (
            <g transform={`translate(${P(1)} 400) scale(${Math.min(1.1, pop(f, mustMatch))})`}>
              <circle r={48} fill={AMB} stroke={GRN} strokeWidth={9} />
              <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={52} fontWeight={900} fill="#fff">A</text>
            </g>
          )}
        </Svg>
        <Bracket x1={P(2) - 54} x2={P(3) + 54} y={470} start={wf(scene, 0, 'case two')} color={VIO} label="switch" />
        <Bracket x1={P(1) - 54} x2={P(2) + 54} y={332} up start={wf(scene, 0, 'next-to-last')} color={GRN} label="must match: A A" />
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        {[['ABA', 520, 810], ['BAB', 1160, 1450]].map(([s, x, xx]) => (
          <div key={s as string}>
            <Beads s={s as string} x={(i) => (x as number) + 110 * i} y={410} start={L[1] + 8} rings={[{ i: 1, color: RED, start: wf(scene, 1, 'switch twice') }]} />
            <XMark x={xx as number} y={410} r={52} start={wf(scene, 1, 'switch twice') } />
            {[0, 1].map((k) => <Star key={k} x={(x as number) + 55 + 110 * k} y={500} R={30} start={wf(scene, 1, 'switch twice', 4 * k)} />)}
          </div>
        ))}
        <Label x={960} y={600} center start={wf(scene, 1, 'switch twice')} size={52} color={RED} weight={900}>two switches in a row</Label>
      </Win>
      <Win from={L[2]} to={L[4] - 2}>
        <Beads s="ABB" x={Q} y={380} start={-30} />
        <Beads s="ABBB" x={Q} y={380} r={48} at={(i) => (i < 3 ? -30 : wf(scene, 2, 'copy its last'))} rings={[{ i: 3, color: GRN, start: wf(scene, 2, 'copy its last') }]} end={L[3] - 2} />
        <Beads s="ABBBA" x={Q} y={380} at={(i) => (i < 4 ? -30 : wf(scene, 2, 'then switch'))} rings={[{ i: 3, color: GRN, start: wf(scene, 2, 'copy its last') }, { i: 4, color: VIO, start: wf(scene, 2, 'then switch') }]} />
        <Label x={Q(3)} y={262} center start={wf(scene, 2, 'copy its last')} size={50} color={GRN} weight={900}>copy</Label>
        <Label x={Q(4)} y={445} center start={wf(scene, 2, 'then switch')} size={50} color={VIO} weight={900}>switch</Label>
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <EqRow x={960} y={560} center size={64} parts={[[T`\textcolor{#7b61ff}{\text{switch endings for }n\text{ letters}}`, L[3] + 6]]} />
        <EqRow x={960} y={670} center size={64} parts={[[T`=\ \text{count for }n-2\text{ letters}`, wf(scene, 3, '2 letters back', -10)]]} />
        <Arrow d="M395 710 H315 V605 H380 M353 580 L383 605 L353 630" color={VIO} start={wf(scene, 3, '2 letters back', -10)} />
      </Win>
      <Win from={L[4]}>
        <Chip x={600} y={190} center start={wf(scene, 4, 'sum')} color={GRN} size={54}>count for n − 1</Chip>
        <Chip x={1320} y={190} center start={wf(scene, 4, 'sum', 6)} color={VIO} size={54}>count for n − 2</Chip>
        <Arrow d="M600 270 C600 380 760 400 880 440 M840 410 L885 442 L832 458" color={GRN} start={wf(scene, 4, 'add the 2')} w={12} />
        <Arrow d="M1320 270 C1320 380 1160 400 1040 440 M1080 410 L1035 442 L1088 458" color={VIO} start={wf(scene, 4, 'add the 2', 6)} w={12} />
        <div style={{ position: 'absolute', left: 960, top: 490, transform: `translate(-50%,-50%) scale(${(1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22)))) * Math.min(1, pop(f, beat))})`, background: INK, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, beat, 6) }}>new count</div>
        <EqRow x={960} y={620} center size={72} parts={[[T`\text{new count}=`, wf(scene, 4, 'new count')], [T`\textcolor{#0cc281}{\text{last count}}`, wf(scene, 4, 'sum')], [T`+`, wf(scene, 4, 'sum', 4)], [T`\textcolor{#7b61ff}{\text{the one before it}}`, wf(scene, 4, 'sum', 8)]]} />
      </Win>
    </>
  );
};

const V12 = [2, 4, 6, 10, 16, 26, 42, 68, 110, 178, 288, 466];
const TX = (i: number) => 217 + 135 * i;
const TOP = 310;
const VAL = 420;
const Table: React.FC<{ ap: number[]; start?: number; end?: number; ringAt?: number; pulse?: number; greenAt?: number }> = ({ ap, start = -100, end = INF, ringAt, pulse, greenAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={960} y={130} center start={start} end={end} size={46} color={MUTE} weight={700}>top: letters · bottom: good strings</Label>
      {V12.map((v, i) => (
        <div key={i}>
          <Cell x={TX(i)} y={TOP} w={125} h={80} start={start} end={end} fill="#eef0f7" fs={50}>{i + 1}</Cell>
          <Cell x={TX(i)} y={VAL} w={125} h={96} start={start} end={end} showAt={ap[i]} fs={54}
            border={i === 11 && greenAt !== undefined && f >= greenAt ? OK : i === 11 && pulse !== undefined && f >= pulse ? GRN : i === 10 && ringAt !== undefined && f >= ringAt ? RED : '#cfd4e2'}
            bw={i === 11 && pulse !== undefined && f >= pulse ? 4 + 4 * Math.abs(Math.sin((f - pulse) / 6)) : 4}
            color={i === 11 && greenAt !== undefined && f >= greenAt ? OK : INK}>
            {ap[i] < INF ? v : null}
          </Cell>
        </div>
      ))}
    </>
  );
};
const Steps: React.FC<{ c: number; start: number; end?: number }> = ({ c, start, end = INF }) => (
  <>
    <Arrow d={`M${TX(c - 1)} 476 Q${(TX(c - 1) + TX(c)) / 2} 560 ${TX(c) - 8} 482 M${TX(c) - 30} 500 L${TX(c) - 8} 482 L${TX(c) + 6} 508`} color={GRN} start={start} end={end} />
    <Arrow d={`M${TX(c - 2)} 476 Q${(TX(c - 2) + TX(c)) / 2} 640 ${TX(c) + 8} 486 M${TX(c) - 14} 520 L${TX(c) + 8} 486 L${TX(c) + 26} 514`} color={VIO} start={start + 6} end={end} />
    <Label x={TX(c) + 72} y={486} start={start + 8} end={end} size={40} color={GRN} weight={900}>copy</Label>
    <Label x={(TX(c - 2) + TX(c)) / 2} y={590} center start={start + 12} end={end} size={40} color={VIO} weight={900}>copy, switch</Label>
  </>
);
const TableScene: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const ap: number[] = Array(12).fill(INF);
  ap[0] = -100;
  ap[1] = -100;
  ap[2] = wf(scene, 0, '= 6');
  ap[3] = wf(scene, 1, '10');
  ap[4] = wf(scene, 1, '16');
  ap[5] = wf(scene, 2, '26');
  ap[6] = wf(scene, 2, '42');
  ap[7] = wf(scene, 2, '68');
  ap[8] = wf(scene, 2, '110');
  ap[9] = wf(scene, 3, '178');
  ap[10] = wf(scene, 3, '288');
  const endC = lineEnd(scene, 5);
  ap[11] = wf(scene, 5, '466');
  const six = ['AAA', 'AAB', 'ABB', 'BAA', 'BBA', 'BBB'];
  const sums: [number, string][] = [5, 6, 7, 8, 9, 10].map((c) => [c, T`\textcolor{#0cc281}{${V12[c - 1]}}+\textcolor{#7b61ff}{${V12[c - 2]}}`]);
  return (
    <>
      <Table ap={ap} ringAt={wf(scene, 3, '11 letters')} pulse={L[4] + 40} greenAt={endC} />
      <Steps c={2} start={L[0] + 20} end={L[1] - 2} />
      <Steps c={3} start={wf(scene, 1, '4 letters')} end={wf(scene, 1, '5 letters')} />
      <Steps c={4} start={wf(scene, 1, '5 letters')} end={L[2] - 2} />
      <Steps c={11} start={L[4] + 12} end={endC - 4} />
      <Win to={L[1] - 2}>
        {six.map((s, k) => <Str key={s} x={100 + 300 * (k % 3)} y={700 + 90 * Math.floor(k / 3)} s={s} start={L[0] + 30 + 5 * k} />)}
        <Label x={1180} y={742} start={wf(scene, 0, 'matches')} size={64} color={OK} weight={900}>✓ matches!</Label>
        <EqRow x={1250} y={640} size={86} parts={[[T`\textcolor{#0cc281}{4}`, wf(scene, 0, '4')], [T`+\ \textcolor{#7b61ff}{2}`, wf(scene, 0, '2')], [T`=\,6`, ap[2]]]} />
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <EqRow x={960} y={690} center size={86} parts={[[T`\textcolor{#0cc281}{6}+\textcolor{#7b61ff}{4}`, wf(scene, 1, '4 letters')], [T`=\,10`, ap[3]]]} end={wf(scene, 1, '5 letters')} />
        <EqRow x={960} y={690} center size={86} parts={[[T`\textcolor{#0cc281}{10}+\textcolor{#7b61ff}{6}`, wf(scene, 1, '5 letters')], [T`=\,16`, ap[4]]]} />
      </Win>
      {sums.map(([c, t], k) => {
        const when = (c <= 8 ? wf(scene, 2, String(V12[c])) : wf(scene, 3, String(V12[c]))) - 12;
        const nxt = k + 1 < sums.length ? (sums[k + 1][0] <= 8 ? wf(scene, 2, String(V12[sums[k + 1][0]])) : wf(scene, 3, String(V12[sums[k + 1][0]]))) - 12 + 4 : L[4] + 4;
        return (
          <Win key={t} from={when} to={nxt}>
            <EqRow x={820} y={690} center size={86} lastColor={OK} parts={[[t, when], [T`=\,${V12[c]}`, when + 12]]} />
          </Win>
        );
      })}
      <Win from={L[4]}>
        <EqRow x={820} y={690} center size={86} lastColor={OK} parts={[[T`\textcolor{#0cc281}{288}+\textcolor{#7b61ff}{178}`, L[4] + 8], [T`=\,466`, wf(scene, 5, '466')]]} />
      </Win>
      <Answer x={1640} y={720} value="C" start={endC} chime={CHIME} />
      <Confetti x={1640} y={720} start={endC} seed={5} />
    </>
  );
};

// ---------- solution 2 ----------
const GX = (i: number) => 310 + 130 * i;
const MK = [false, false, false, true, false, false, false, true, false, false, false]; // gaps 4 and 8
const Code: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const S1 = 'AAAABBBBAAAA';
  const S2 = 'BBBBAAAABBBB';
  const readT = (i: number) => L[4] + 16 + Math.round((i * (scene.lines[4].frames - 36)) / 11);
  return (
    <>
      <Beads s={S1} x={BX} y={430} start={-30} op={(i, g) => (g >= L[4] + 2 && g < L[4] + 8 ? 1 : i === 0 || g < L[4] ? 1 : g < readT(i - 1) ? 0 : 1)} />
      {MK.map((_, i) => (
        <Label key={i} x={GX(i)} y={595} center start={L[0] + 14 + i * Math.round((scene.lines[0].frames - 50) / 11)} end={L[2]} size={48} color={MUTE} weight={800}>{i + 1}</Label>
      ))}
      {MK.map((star, i) => {
        const when = L[1] + 14 + i * Math.round((scene.lines[1].frames - 40) / 11);
        return star ? <Star key={i} x={GX(i)} y={535} R={40} start={when} /> : <Dot key={i} x={GX(i)} y={535} r={13} start={when} />;
      })}
      <Win from={L[2]} to={L[3] - 2}>
        <Beads s="ABA" x={(i) => 460 + 100 * i} y={740} r={42} start={L[2] + 6} />
        <Star x={510} y={822} R={26} start={wf(scene, 2, 'stars')} />
        <Star x={610} y={822} R={26} start={wf(scene, 2, 'stars', 6)} />
        <XMark x={740} y={740} r={34} start={wf(scene, 2, 'stars') + 4} />
        <Beads s="BAB" x={(i) => 1160 + 100 * i} y={740} r={42} start={wf(scene, 2, 'bab', -16)} />
        <Star x={1210} y={822} R={26} start={wf(scene, 2, 'bab')} />
        <Star x={1310} y={822} R={26} start={wf(scene, 2, 'bab', 6)} />
        <XMark x={1440} y={740} r={34} start={wf(scene, 2, 'bab') + 4} />
      </Win>
      <Win from={L[3]} to={L[4] - 2}>
        <Chip x={960} y={680} center start={L[3] + 8} color={VIO} size={58}>no two stars side by side</Chip>
      </Win>
      <Win from={L[4]}>
        {MK.map((star, i) => (star ? <Star key={i} x={GX(i)} y={535} R={40} start={-100} /> : <Dot key={i} x={GX(i)} y={535} r={13} start={-100} />))}
        {f >= L[4] && MK.map((_, i) => (f >= readT(i - 1) - 6 && f < readT(i - 1) + 14 && i >= 0 ? <Ring key={i} x={GX(i)} y={535} /> : null))}
      </Win>
      <Win from={L[5]}>
        <Beads s={S2} x={BX} y={740} start={L[5] + 6} stagger={5} />
        <Chip x={960} y={235} center start={wf(scene, 5, 'double')} color={GRN} size={58}>× 2 first letters</Chip>
        <Label x={960} y={610} center start={L[5] + 4} size={46} color={MUTE}>same marks, first letter B</Label>
      </Win>
    </>
  );
};
const Ring: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <Svg><circle cx={x} cy={y} r={50} fill="none" stroke={GRN} strokeWidth={7} /></Svg>
);

const SEAT = (j: number) => 260 + 140 * j;
const DOT = (i: number) => 330 + 140 * i;
const ROWS = [
  [0, 11, 12, '', '1'], [1, 10, 11, '11', '11'], [2, 9, 10, T`(10\times9)/2`, '45'], [3, 8, 9, T`(9\times8\times7)/6`, '84'],
  [4, 7, 8, T`(8\times7\times6\times5)/24`, '70'], [5, 6, 7, T`(7\times6\times5\times4\times3)/120`, '21'], [6, 5, 6, '', '1'],
] as const;
const RX = [140, 280, 410, 760, 1150];
const RY = (k: number) => 235 + 72 * k;
const Count: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const sw = wf(scene, 2, 'swapping');
  const sp = ease(f, sw, 22);
  const sx = (a: number, b: number) => SEAT(a) + (SEAT(b) - SEAT(a)) * sp;
  const rowAt: [number, number][] = [
    [wf(scene, 4, 'no stars'), wf(scene, 4, 'one pattern')], [wf(scene, 4, 'one star'), wf(scene, 4, '11 patterns')], [wf(scene, 4, '2 stars'), wf(scene, 4, '45 patterns')],
    [wf(scene, 5, '3 stars'), wf(scene, 5, '84')], [wf(scene, 6, '4 stars'), wf(scene, 6, '70')], [wf(scene, 6, '5 stars'), wf(scene, 6, '21')], [wf(scene, 7, '6 stars'), wf(scene, 7, 'one pattern')],
  ];
  const cell = (txt: React.ReactNode, x: number, y: number, st: number, color = INK, w = 120) => (
    <Cell key={`${x}-${y}`} x={x} y={y} w={w} h={66} start={st} fill="transparent" border="transparent" fs={50} color={color}>{txt}</Cell>
  );
  const heads = ['stars', 'dots', 'seats', 'working', 'patterns'];
  return (
    <>
      <Win to={L[3] - 2}>
        {Array.from({ length: 10 }, (_, j) => (
          <div key={j}>
            <Cell x={SEAT(j)} y={430} w={104} h={104} start={L[0] + 14 + 4 * j} fill="#fff" border="#b8bfd0" bw={5} />
            <Label x={SEAT(j)} y={500} center start={L[0] + 40 + 3 * j} size={44} color={MUTE} weight={700}>{j + 1}</Label>
          </div>
        ))}
        {Array.from({ length: 9 }, (_, i) => <Dot key={i} x={DOT(i)} y={430} r={15} start={wf(scene, 0, '9 dots') + 3 * i} />)}
        <Label x={960} y={290} center start={wf(scene, 0, '9 dots')} size={54} color={MUTE} weight={800}>9 dots · 10 seats</Label>
        <Win from={L[1]} to={L[2] - 2}>{null}</Win>
      </Win>
      <Win from={L[1] - 2} to={L[3] - 2}>
        {f < sw
          ? <>
              <Star x={SEAT(3)} y={430} R={44} start={L[1] + 10} num="1" />
              <Star x={SEAT(6)} y={430} R={44} start={wf(scene, 1, 'then')} num="2" />
            </>
          : <>
              <Star x={sx(3, 6)} y={430} R={44} start={-100} num="1" />
              <Star x={sx(6, 3)} y={430} R={44} start={-100} num="2" />
            </>}
        <EqRow x={960} y={620} center size={86} parts={[[T`10\times9`, wf(scene, 1, '10 choices')]]} end={sw - 4} />
        <EqRow x={960} y={620} center size={86} lastColor={OK} parts={[[T`\dfrac{10\times9}{2}`, sw], [T`=\,45`, wf(scene, 2, '45')]]} />
      </Win>
      <Win from={L[3]}>
        {heads.map((h, k) => <Label key={h} x={RX[k]} y={130} center start={L[3] + 6 + 4 * k} size={46} color={MUTE} weight={800}>{h}</Label>)}
        {ROWS.map((r, k) => {
          const [a, b] = rowAt[k];
          return (
            <div key={k}>
              {cell(r[0], RX[0], RY(k) + 20, a)}
              {cell(r[1], RX[1], RY(k) + 20, a, MUTE)}
              {cell(r[2], RX[2], RY(k) + 20, a, VIO)}
              {r[3] !== '' && <Cell x={RX[3]} y={RY(k) + 20} w={560} h={66} start={a + 4} fill="transparent" border="transparent" fs={46} color={INK}>{r[3].startsWith('(') ? <Tex tex={r[3]} size={46} /> : r[3]}</Cell>}
              {cell(r[4], RX[4], RY(k) + 20, b, GRN, 150)}
            </div>
          );
        })}
        <Label x={90} y={RY(7)} start={wf(scene, 7, '7 stars')} size={48} color={MUTE} weight={700}>7 stars · 4 dots · 5 seats</Label>
        <XMark x={780} y={RY(7) + 27} r={28} w={10} start={wf(scene, 7, '5 seats')} />
        {/* orders side notes */}
        <Label x={1280} y={RY(2) - 9} start={wf(scene, 5, 'divide by 6')} size={44} color={VIO} weight={800}>3 stars, 6 orders:</Label>
        {['123', '132', '213', '231', '312', '321'].map((o, k) => (
          <Label key={o} x={1280 + 105 * k} y={RY(3) - 9} start={wf(scene, 5, '6 orders') + 4 * k} size={48} color={INK} weight={900}>{o}</Label>
        ))}
        <Label x={1280} y={RY(4) - 9} start={wf(scene, 6, '4 stars')} size={48} color={VIO} weight={800}>4×3×2×1 = 24</Label>
        <Label x={1280} y={RY(5) - 9} start={wf(scene, 6, '5 stars')} size={48} color={VIO} weight={800}>5×4×3×2×1 = 120</Label>
      </Win>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = [0, 1].map((i) => at(scene, i));
  const e233 = wf(scene, 0, '233');
  return (
    <>
      <Win to={L[1] - 2}>
        <EqRow x={960} y={260} center size={84} lastColor={GRN}
          parts={[[T`1`, 6], [T`+\,11`, 16], [T`+\,45`, 26], [T`+\,84`, 36], [T`+\,70`, 46], [T`+\,21`, 56], [T`+\,1`, 66], [T`=\,233`, e233]]} />
        <EqRow x={800} y={450} center size={96} lastColor={OK} parts={[[T`2\times233`, wf(scene, 0, 'double')], [T`=\,466`, wf(scene, 0, '466')]]} />
        <Chip x={1520} y={455} center start={wf(scene, 0, 'again')} color={OK} size={50}>✓ same as Solution 1</Chip>
      </Win>
      <Win from={L[1]}>
        <Chip x={960} y={300} center start={wf(scene, 1, 'growing')} color={GRN} size={56}>Grow: fast for long strings</Chip>
        <Chip x={960} y={450} center start={wf(scene, 1, 'stars')} color={VIO} size={56}>Stars: a fixed number of switches</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; start: number; end?: number; children: React.ReactNode }> = ({ letter, start, end = INF, children }) => (
  <Win from={start} to={end}>
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(26px)' }}>
    <div style={{ position: 'absolute', left: 260, top: 100, width: 1400, height: 690, boxSizing: 'border-box', background: '#fff', border: `8px solid ${RED}`, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }} />
    <Chip x={300} y={122} start={start + 2} color={RED} size={54}>Choice {letter}</Chip>
    {children}
    </div>
  </Win>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const tbl = (cols: [number, string | null][], x0: number, ringIdx: number, ringAt: number, st: number, ringColor = RED) =>
    cols.map(([n, v], k) => (
      <div key={n}>
        <Cell x={x0 + 220 * k} y={250} w={170} h={90} start={st} fill="#eef0f7" fs={54}>{n}</Cell>
        <Cell x={x0 + 220 * k} y={380} w={170} h={110} start={st} showAt={st + 4 * k} fs={60} border={k === ringIdx && f >= ringAt ? ringColor : '#cfd4e2'} bw={k === ringIdx && f >= ringAt ? 10 : 4}>{v}</Cell>
      </div>
    ));
  return (
    <>
      <TrapCard letter="A" start={L[0]} end={L[1] - 2}>
        <Cell x={660} y={330} w={460} h={230} start={L[0] + 8} border={GRN} bw={8}>{''}</Cell>
        <Label x={660} y={236} center start={L[0] + 10} size={52} color={GRN} weight={900}>starts with A</Label>
        <Label x={660} y={310} center start={wf(scene, 0, '233')} size={110} weight={900}>233</Label>
        <Cell x={1260} y={330} w={460} h={230} start={wf(scene, 0, 'both starts', -20)} fill="#f1f2f6" border="#cfd4e2" bw={6}>{''}</Cell>
        <Label x={1260} y={236} center start={wf(scene, 0, 'both starts', -20)} size={52} color={MUTE} weight={900}>starts with B</Label>
        <Label x={1260} y={310} center start={wf(scene, 0, 'both starts', -20)} size={110} weight={900} color="#c3c8d6">233</Label>
        <EqRow x={960} y={560} center size={110} parts={[[T`233+233`, wf(scene, 0, 'both starts')]]} />
      </TrapCard>
      <TrapCard letter="B" start={L[1]} end={L[2] - 2}>
        {tbl([[10, '178'], [11, '288'], [12, null]], 740, 1, wf(scene, 1, 'early'), L[1] + 6)}
        <Label x={960} y={540} center start={wf(scene, 1, 'early')} size={70} color={RED} weight={900}>288 · 11 letters</Label>
        <Label x={960} y={640} center start={wf(scene, 1, 'early')} size={52} color={MUTE}>one step early</Label>
      </TrapCard>
      <TrapCard letter="D" start={L[2]} end={L[3] - 2}>
        {tbl([[11, '288'], [12, '466'], [13, '754']], 740, 2, wf(scene, 2, 'too far'), L[2] + 6)}
        <EqRow x={960} y={560} center size={96} lastColor={RED} parts={[[T`466+288`, L[2] + 12], [T`=\,754`, wf(scene, 2, '754')]]} />
        <Label x={960} y={700} center start={wf(scene, 2, '13 letters')} size={52} color={RED} weight={900}>column 13: one step too far</Label>
      </TrapCard>
      <TrapCard letter="E" start={L[3]}>
        <EqRow x={960} y={235} center size={100} lastColor={RED} parts={[[T`2\times466`, L[3] + 12], [T`=\,932`, wf(scene, 3, '932')]]} />
        <Cell x={560} y={515} w={180} h={110} start={wf(scene, 3, 'both first')} showAt={wf(scene, 3, 'both first')} fs={60}>2</Cell>
        <Label x={560} y={390} center start={wf(scene, 3, 'both first')} size={46} color={MUTE}>1 letter</Label>
        <Arrow d="M670 515 H830 M800 485 L832 515 L800 545" color={VIO} start={wf(scene, 3, 'already') - 6} />
        <Str x={880} y={515} s="A" start={wf(scene, 3, 'already')} />
        <Str x={1010} y={515} s="B" start={wf(scene, 3, 'already', 6)} />
        <Label x={960} y={630} center start={wf(scene, 3, 'already')} size={52} color={GRN} weight={900}>both first letters are already counted</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VP = (i: number) => 180 + 130 * i;
const Variant: SceneComponent = ({ scene }) => {
  const L = [0, 1].map((i) => at(scene, i));
  return (
    <>
      <Beads s="AB????????" x={VP} y={400} start={L[0] + 6} stagger={4} />
      <Label x={960} y={250} center start={L[0] + 6} size={54} color={MUTE} weight={800}>10 letters</Label>
      <Win from={L[1]}>
        <Beads s="ABA" x={(i) => 560 + 100 * i} y={640} r={42} start={L[1] + 8} />
        <XMark x={850} y={640} r={36} start={L[1] + 12} />
        <Beads s="BAB" x={(i) => 1160 + 100 * i} y={640} r={42} start={L[1] + 12} />
        <XMark x={1450} y={640} r={36} start={L[1] + 16} />
        <Chip x={960} y={750} center start={wf(scene, 1, 'how many')} color={GRN} size={56}>strings = ?</Chip>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1200, height: 170, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      10 letters, each A or B, and the string must begin with AB. No ABA or BAB. How many strings?
    </div>
    <Beads s="AB????????" x={(i) => 140 + 112 * i} y={520} r={44} start={-30} />
    <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />
  </>
);
const VX = (c: number) => 200 + 195 * (c - 2);
const VarAns: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const endV = lineEnd(scene, 4);
  const vals: Record<number, number> = { 2: 1, 3: 1, 4: 2, 5: 3, 6: 5, 7: 8, 8: 13, 9: 21, 10: 34 };
  const st: Record<number, number> = {
    2: L[0] + 24, 3: L[1] + 90, 4: wf(scene, 3, '2,'), 5: wf(scene, 3, '3,'), 6: wf(scene, 3, '5,'), 7: wf(scene, 3, '8,'), 8: wf(scene, 3, '13,'), 9: wf(scene, 3, '21,'), 10: endV,
  };
  const f = useCurrentFrame();
  const arrows = (c: number, s: number, e = INF) => (
    <>
      <Arrow d={`M${VX(c - 1)} 476 Q${(VX(c - 1) + VX(c)) / 2} 550 ${VX(c) - 10} 482`} color={GRN} start={s} end={e} />
      <Arrow d={`M${VX(c - 2)} 476 Q${(VX(c - 2) + VX(c)) / 2} 620 ${VX(c) + 10} 486`} color={VIO} start={s + 6} end={e} />
    </>
  );
  return (
    <>
      <Label x={960} y={150} center start={L[0]} size={46} color={MUTE} weight={700}>top: letters · bottom: strings that begin with AB</Label>
      {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => (
        <div key={c}>
          <Cell x={VX(c)} y={260} w={170} h={80} start={L[0] + 4} fill="#eef0f7" fs={50}>{c}</Cell>
          <Cell x={VX(c)} y={400} w={170} h={110} start={L[0] + 4} showAt={st[c]} fs={58} color={c === 10 && f >= endV ? OK : INK} border={c === 10 && f >= endV ? OK : '#cfd4e2'}>
            {st[c] < INF && f >= st[c] ? vals[c] : null}
          </Cell>
        </div>
      ))}
      <Win from={L[0]} to={L[1] - 2}>
        <Str x={VX(2) - 70} y={620} s="AB" start={L[0] + 24} />
      </Win>
      <Win from={L[1]} to={L[2] - 2}>
        <Str x={VX(3) - 140} y={620} s="ABA" start={L[1] + 6} bad xAt={wf(scene, 1, 'aba')} />
        <Str x={VX(3) + 120 - 140} y={720} s="ABB" start={wf(scene, 1, 'still just one', -10)} green />
      </Win>
      {arrows(4, L[2] + 20, L[3] - 2)}
      <Win from={L[2]} to={L[3] - 2}>
        <EqRow x={960} y={680} center size={96} parts={[[T`\textcolor{#0cc281}{1}+\textcolor{#7b61ff}{1}`, L[2] + 20]]} />
      </Win>
      <Win from={L[4]}>
        <EqRow x={960} y={680} center size={100} lastColor={OK} parts={[[T`\textcolor{#7b61ff}{13}+\textcolor{#0cc281}{21}`, wf(scene, 4, '13')], [T`=\,34`, endV]]} />
        {arrows(10, L[4] + 4)}
        <Confetti x={VX(10)} y={400} start={endV} seed={7} />
        <Chime start={endV} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  return (
    <>
      <Beads s={MAIN} x={BX} y={380} letters={0} start={-30}
        rings={[{ i: 10, color: GRN, start: wf(scene, 0, 'end') }, { i: 11, color: GRN, start: wf(scene, 0, 'end', 4) }]} end={L[2]} />
      <Label x={960} y={470} center start={wf(scene, 0, 'end')} end={L[2]} size={54} color={GRN} weight={900}>look at the END</Label>
      <Win from={L[1]} to={L[2]}>
        <Chip x={560} y={560} center start={wf(scene, 1, 'copy')} color={GRN} size={56}>copy</Chip>
        <Chip x={1230} y={560} center start={wf(scene, 1, 'copy then')} color={VIO} size={56}>copy, switch</Chip>
        <EqRow x={960} y={660} center size={72} parts={[[T`\text{new}=\textcolor{#0cc281}{\text{last}}+\textcolor{#7b61ff}{\text{one before}}`, wf(scene, 1, 'added')]]} />
        <Label x={960} y={760} center start={wf(scene, 1, 'added')} size={40} color={MUTE} weight={700}>for this rule</Label>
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
  'sol1-small': Small,
  'sol1-copy': Copy,
  'sol1-switch': Switch,
  'sol1-table': TableScene,
  'sol2-code': Code,
  'sol2-count': Count,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: a snake of 12 beads, one bead breaks the rule; no numbers, no choices.
const TS = 'AABBBABBAAAA';
export const Thumb: React.FC = () => {
  const px = (i: number) => (i < 6 ? 60 + 100 * i : 60 + 100 * (11 - i));
  const py = (i: number) => (i < 6 ? 60 : 210);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find the', <span key="r" style={{ color: RED }}>rule-</span>, <span key="b" style={{ color: RED }}>breaker</span>]}>
      <svg width={660} height={280} viewBox="0 0 660 280">
        <path d={`M${px(0)} ${py(0)} H${px(5)} C${px(5) + 90} ${py(5)} ${px(5) + 90} ${py(6)} ${px(6)} ${py(6)} H${px(11)}`} fill="none" stroke="#c7ccdb" strokeWidth={10} strokeLinecap="round" />
        {[...TS].map((ch, i) => (
          <g key={i} transform={`translate(${px(i)} ${py(i)})`}>
            <circle r={46} fill={ch === 'A' ? AMB : BLU} stroke="rgba(0,0,0,0.12)" strokeWidth={3} />
            <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={54} fontWeight={900} fill="#fff">{ch}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
