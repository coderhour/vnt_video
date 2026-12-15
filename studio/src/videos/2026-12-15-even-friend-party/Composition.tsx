import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-even-friend-party';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const FAINT = '#c9cedb';
const GREY = '#8a91a0';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const CheckMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- the party graph ----------
const PT = (n: number, k: number, cx: number, cy: number, R: number): [number, number] => {
  const a0 = n === 4 ? -135 : -90;
  const a = ((a0 + (360 * k) / n) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
type E = { a: number; b: number; s: number; e?: number; c?: string; w?: number; dash?: boolean; o?: number; d?: number };
type Bd = { k: number; v: string; s: number; e?: number; tone?: 'ok' | 'red' | 'amb' };
type Tg = { a: number; b: number; s: number; e?: number; on: boolean; t?: number };
type Xm = { a: number; b: number; s: number; t?: number };
const pairsOf = (ks: number[]) => ks.flatMap((a, i) => ks.slice(i + 1).map((b) => [a, b] as [number, number]));
const mk = (pairs: [number, number][], c?: string, w?: number, s = -999): E[] => pairs.map(([a, b]) => ({ a, b, s, c, w }));
const LOOP6: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];
const EX: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [4, 5]];
const FORCED: [number, number][] = [[0, 1], [0, 5]];
const TONE = { ok: OK, red: RED, amb: AMB };

const Party: React.FC<{
  n?: number; cx: number; cy: number; R: number; r?: number; edges?: E[]; badges?: Bd[]; togs?: Tg[]; xs?: Xm[];
  celine?: boolean; labels?: boolean; faces?: boolean; op?: (k: number, f: number) => number; W?: number; H?: number; frame?: number;
  start?: number; end?: number; pulse?: number; clabel?: number; bR?: number;
}> = ({ n = 6, cx, cy, R, r = 44, edges = [], badges = [], togs = [], xs = [], celine = false, labels = true, faces = false, op, W: Wd = 1920, H = 1080, frame, start = -999, end = INF, pulse = INF, clabel = -999, bR = 34 }) => {
  const f0 = useCurrentFrame();
  const f = frame ?? f0;
  const P = range(n).map((k) => PT(n, k, cx, cy, R));
  const vis = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  if (f < start || f >= end) return null;
  const mid = (a: number, b: number, t = 0.5): [number, number] => [P[a][0] + (P[b][0] - P[a][0]) * t, P[a][1] + (P[b][1] - P[a][1]) * t];
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: vis, overflow: 'visible' }} width={Wd} height={H} viewBox={`0 0 ${Wd} ${H}`}>
      {edges.map((e, i) => {
        if (f < e.s || f >= (e.e ?? INF)) return null;
        const p = ease(f, e.s, e.d ?? 10);
        const [x1, y1] = P[e.a];
        const [x2, y2] = P[e.b];
        return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={e.c ?? INK} strokeWidth={e.w ?? 7} strokeLinecap={e.dash ? 'butt' : 'round'} strokeDasharray={e.dash ? '16 14' : undefined} opacity={(e.o ?? 1) * (1 - ease(f, (e.e ?? INF) - 7, 7))} />;
      })}
      {togs.map((g, i) => {
        if (f < g.s || f >= (g.e ?? INF)) return null;
        const [x, y] = mid(g.a, g.b, g.t ?? 0.5);
        const sc = pop(f, g.s);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`} opacity={1 - ease(f, (g.e ?? INF) - 7, 7)}>
            <rect x={-26} y={-14} width={52} height={28} rx={14} fill={g.on ? GRN : '#e3e6ee'} stroke={g.on ? GRN : GREY} strokeWidth={3} />
            <circle cx={g.on ? 12 : -12} cy={0} r={10} fill="#fff" />
          </g>
        );
      })}
      {xs.map((m, i) => {
        if (f < m.s) return null;
        const [x, y] = mid(m.a, m.b, m.t ?? 0.5);
        const sc = pop(f, m.s);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={26} fill="#fff" />
            <path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke={RED} strokeWidth={8} strokeLinecap="round" />
          </g>
        );
      })}
      {P.map(([x, y], k) => {
        const o = op ? op(k, f) : 1;
        const isC = celine && k === 0;
        const lab = celine ? String(k) : String(k + 1);
        return (
          <g key={k} opacity={o}>
            <circle cx={x} cy={y} r={r} fill="#fff" stroke={isC ? GRN : INK} strokeWidth={isC ? 7 : 4} />
            {labels && !isC && <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={INK}>{lab}</text>}
            {((isC && celine) || (faces && r >= 30)) && (
              <g transform={`translate(${x} ${y})`}>
                <circle cx={-r * 0.32} cy={-r * 0.2} r={r * 0.09} fill={INK} />
                <circle cx={r * 0.32} cy={-r * 0.2} r={r * 0.09} fill={INK} />
                <path d={`M${-r * 0.4} ${r * 0.18} Q0 ${r * 0.6} ${r * 0.4} ${r * 0.18}`} stroke={INK} strokeWidth={r * 0.1} fill="none" strokeLinecap="round" />
              </g>
            )}
            {isC && celine && (
              <text x={x} y={y - r - 26} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={GRN} opacity={ease(f, clabel, 10)} transform={`translate(0 0) scale(${1 + 0.14 * pl})`} style={{ transformOrigin: `${x}px ${y - r - 26}px`, transformBox: 'view-box' }}>Celine</text>
            )}
          </g>
        );
      })}
      {badges.map((b, i) => {
        if (f < b.s || f >= (b.e ?? INF)) return null;
        const [x, y] = P[b.k];
        let dx = x - cx, dy = y - cy;
        const L = Math.hypot(dx, dy) || 1;
        dx /= L; dy /= L;
        const off = r + bR + 6;
        let bx = x + dx * off, by = y + dy * off;
        if (celine && b.k === 0) { bx = x + off + 4 + (b.v.length > 2 ? 18 + b.v.length * 13.5 - bR : 0); by = y - 6; }
        const sc = pop(f, b.s);
        const wide = b.v.length > 2;
        const bw = wide ? 18 + b.v.length * 27 : bR * 2;
        return (
          <g key={i} transform={`translate(${bx} ${by}) scale(${sc})`}>
            <rect x={-bw / 2} y={-bR} width={bw} height={bR * 2} rx={bR} fill={TONE[b.tone ?? 'ok']} />
            <text y={3} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill="#fff">{b.v}</text>
          </g>
        );
      })}
    </svg>
  );
};

/** Tiny yes/no switches in a grid. */
const Board: React.FC<{ x: number; y: number; start: number; end?: number; cols?: number; n?: number; gap?: number; on?: boolean[] }> = ({ x, y, start, end = INF, cols = 5, n = 10, gap = 24, on = [true, false, true, true, false, false, true, false, true, true] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {range(n).map((i) => {
        const s = start + i * 3;
        const col = i % cols, row = Math.floor(i / cols);
        return (
          <div key={i} style={{ position: 'absolute', left: col * (92 + gap), top: row * (56 + gap), width: 92, height: 52, borderRadius: 26, boxSizing: 'border-box', background: on[i] ? GRN : '#e3e6ee', border: `4px solid ${on[i] ? GRN : GREY}`, transform: `scale(${pop(f, s)})`, opacity: ease(f, s, 6) }}>
            <div style={{ position: 'absolute', top: 5, left: on[i] ? 44 : 4, width: 34, height: 34, borderRadius: 17, background: '#fff' }} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choices ----------
const mkm = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m?: number[] }> = ({ x = 60, y = 140, w, sz = 48, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mkm(g(0), 'Six people')} are at a party. {mkm(g(1), 'Each pair of them either are friends or are not')}, so there are {mkm(g(2), <Tex tex={T`2^{15}`} size={sz} />)} possible friendship patterns. In how many of these patterns does {mkm(g(3), 'every person have an even number of friends')}? {mkm(g(4), '(Zero counts as even.)')}
    </div>
  );
};
const CHOICES = ['32', '512', '1024', '2048', '4096'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, boxSizing: 'border-box', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? GRN : C.line}`, borderRadius: 20, padding: '8px 22px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${(1 + 0.12 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            {c}
            {green && (
              <svg width={44} height={44} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill="#fff" /><path d="M15 28 L24 37 L40 19" stroke={OK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const loop = LOOP6.map(([a, b], i) => ({ a, b, s: 4 + i * 6 }));
  return (
    <>
      <Party cx={960} cy={400} R={240} celine edges={loop} clabel={wf(scene, 0, "celine's", 0, -2)} pulse={wf(scene, 0, "celine's")} />
      <Chip x={960} y={725} center start={wf(scene, 0, 'guess')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['thirty-two', 'five hundred twelve', 'one thousand twenty-four', 'two thousand forty-eight', 'four thousand ninety-six'].map((p, i) => wf(scene, 5, i === 1 ? 'five' : i === 2 ? 'one' : i === 3 ? 'two' : i === 4 ? 'four' : p));
  const l3 = wf(scene, 2, 'friends');
  const edges: E[] = [
    ...LOOP6.map(([a, b]) => ({ a, b, s: -50 })),
    { a: 0, b: 3, s: l3, e: wf(scene, 2, 'or'), c: GRN, w: 8 },
    { a: 0, b: 3, s: wf(scene, 2, 'not'), e: wf(scene, 2, 'not') + 36, c: FAINT, dash: true, w: 6 },
  ];
  return (
    <>
      <Party cx={960 - 520 * k} cy={400 + 30 * k} R={240 - 50 * k} celine edges={edges} clabel={-50} />
      <QCard x={900} y={130} w={980} m={[wf(scene, 1, 'six people'), wf(scene, 2, 'each pair'), wf(scene, 3, 'fifteenth'), wf(scene, 4, 'every person'), wf(scene, 4, 'zero')]} />
      <ChoiceRow x={100} y={745} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = wf(scene, 0, 'fifteen', 0, -14);
  const all = pairsOf(range(6)).map(([a, b], j) => ({ a, b, s: base + j * 3, c: FAINT, w: 5 }));
  const cnt = Math.max(0, Math.min(15, Math.floor((f - base) / 3) + 1));
  const yes = wf(scene, 0, 'yes'), no = wf(scene, 0, 'no');
  const on = f < no;
  const z = wf(scene, 1, 'zero'), t2 = wf(scene, 1, 'two'), t4 = wf(scene, 1, 'four');
  return (
    <>
      <Party cx={440} cy={430} R={190} celine edges={all} clabel={-50} />
      {f >= base && <div style={{ position: 'absolute', left: 140, width: 600, top: 700, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GRN }}>{cnt} pairs</div>}
      <Label x={1410} y={150} start={0} size={56} color={GREY}>What we know</Label>
      <EqSplit x={1410} y={240} center parts={[[T`\dfrac{6 \times 5}{2} =`, wf(scene, 0, 'six', 0, 0, 1) - 4], [T`15`, wf(scene, 0, 'two') + 8]]} size={72} lastColor={GRN} />
      {f >= yes - 6 && (
        <div style={{ position: 'absolute', left: 1410, top: 440, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900, opacity: ease(f, yes - 6, 8) }}>
          <span style={{ color: on ? OK : GREY }}>yes</span>
          <div style={{ position: 'relative', width: 150, height: 80, borderRadius: 40, background: on ? GRN : '#e3e6ee', border: `5px solid ${on ? GRN : GREY}`, boxSizing: 'border-box' }}>
            <div style={{ position: 'absolute', top: 6, left: on ? 76 : 6, width: 56, height: 56, borderRadius: 28, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
          </div>
          <span style={{ color: !on ? RED : GREY }}>no</span>
        </div>
      )}
      <EqSplit x={1410} y={580} center parts={[[W('most friends:'), wf(scene, 1, 'more')], [T`5`, wf(scene, 1, 'five')]]} size={66} lastColor={GRN} />
      <Label x={1130} y={700} start={wf(scene, 1, 'even')} size={56} color={GRN}>even:</Label>
      {[[z, 0, 1290], [t2, 2, 1420], [t4, 4, 1550]].map(([s, v, x]) => (
        <Chip key={v} x={x} y={684} start={s} color={OK} size={64}>{v}</Chip>
      ))}
    </>
  );
};

const MiniSix: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => <Party n={6} cx={cx} cy={cy} R={70} r={15} labels={false} edges={mk(LOOP6, INK, 5)} />;

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} />
    <ChoiceRow x={60} y={650} />
    <MiniSix cx={1520} cy={205} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: leave Celine out ----------
const GUEST_PAIRS = pairsOf([1, 2, 3, 4, 5]);
const SolFree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = wf(scene, 1, 'the', 0, 0);
  const faint = GUEST_PAIRS.map(([a, b], j) => ({ a, b, s: l2 + j * 4, c: FAINT, w: 5 }));
  const cnt = Math.max(0, Math.min(10, Math.floor((f - l2) / 4) + 1));
  const celineStart = wf(scene, 1, 'celine');
  const togs: Tg[] = GUEST_PAIRS.map(([a, b], j) => ({ a, b, s: wf(scene, 2, 'pick') + 2 + j * 4, on: j % 3 !== 1, t: a === 1 && b === 4 ? 0.3 : a === 2 && b === 5 ? 0.7 : 0.5 }));
  return (
    <>
      <Party cx={640} cy={450} R={240} celine edges={faint} togs={togs} clabel={-50} op={(k, ff) => (k === 0 ? 1 - 0.7 * ease(ff, celineStart, 12) : 1)} />
      <Label x={705} y={185} center={false} start={celineStart + 4} size={52} color={GREY}>later</Label>
      <Chip x={1250} y={150} center start={wf(scene, 0, 'pick')} color={GREY} size={56}>free</Chip>
      <Chip x={1570} y={150} center start={wf(scene, 0, 'rest')} color={VIO} size={56}>forced</Chip>
      <EqSplit x={1440} y={290} center size={72} lastColor={GRN} parts={[[T`\dfrac{5 \times 4}{2} =`, wf(scene, 1, 'five', 0, 0, 1) - 4], [T`10`, wf(scene, 1, 'two') + 8]]} />
      {f >= l2 && <Label x={640} y={758} start={l2} size={56} color={GREY}>{cnt} pairs</Label>}
      <EqSplit x={1440} y={590} center size={72} parts={[[T`\underbrace{2 \times 2 \times \cdots \times 2}_{10\text{ twos}}`, wf(scene, 2, 'two')], [T`= 2^{10}`, wf(scene, 2, 'tenth') - 4]]} />
    </>
  );
};

const SolForced: SceneComponent = ({ scene }) => {
  const ex = EX.map(([a, b], i) => ({ a, b, s: 4 + i * 7, c: INK }));
  const c1 = wf(scene, 1, 'celine', 0, -6), c5 = wf(scene, 2, 'needs');
  const three = wf(scene, 0, 'three'), four = wf(scene, 1, 'four');
  const two = wf(scene, 2, 'two');
  const edges: E[] = [
    ...ex,
    { a: 0, b: 1, s: c1, c: VIO, w: 9, d: 14 },
    { a: 0, b: 5, s: c5, c: VIO, w: 9, d: 14 },
    ...[2, 3, 4].map((b) => ({ a: 0, b, s: wf(scene, 3, 'no'), c: GREY, w: 6, dash: true, d: 14 })),
  ];
  const badges: Bd[] = [
    { k: 1, v: '3', s: three, e: four, tone: 'red' },
    { k: 1, v: '4', s: four, tone: 'ok' },
    { k: 5, v: '1', s: wf(scene, 2, 'one'), e: c5 + 18, tone: 'red' },
    { k: 5, v: '2', s: c5 + 18, tone: 'ok' },
    ...[2, 3, 4].map((k) => ({ k, v: '2', s: two + (k - 2) * 4, tone: 'ok' as const })),
  ];
  const xs = [2, 3, 4].map((b) => ({ a: 0, b, s: wf(scene, 3, 'no') + 14, t: 0.3 }));
  return (
    <>
      <Party cx={640} cy={450} R={240} celine edges={edges} badges={badges} xs={xs} clabel={-50} op={(k) => (k === 0 ? 0.3 : 1)} />
      <Label x={985} y={252} center={false} start={wf(scene, 0, 'odd')} end={four} size={56} color={RED}>odd</Label>
      <Chip x={1440} y={560} center start={wf(scene, 3, 'every')} color={VIO} soft size={52}>every link to Celine: forced</Chip>
    </>
  );
};

const ALL7: [number, number][] = [...EX, ...FORCED];
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const edges: E[] = [...mk(EX, INK), ...mk(FORCED, VIO, 9)];
  const cs = wf(scene, 0, 'celine');
  const e3 = wf(scene, 2, 'even', 0, 0, 1);
  const badges: Bd[] = [
    { k: 1, v: '4', s: -50, tone: 'ok' },
    ...[2, 3, 4, 5].map((k) => ({ k, v: '2', s: -50, tone: 'ok' as const })),
    { k: 0, v: '2', s: wf(scene, 0, 'two'), e: e3, tone: 'amb' },
    { k: 0, v: 'even', s: e3, tone: 'ok' },
  ];
  // +1 tokens: first two friendships one at a time, then the rest all at once
  const t0 = wf(scene, 1, 'each');
  const times = [t0, t0 + 22, ...range(5).map(() => t0 + 46)];
  const P = range(6).map((k) => PT(6, k, 640, 450, 240));
  return (
    <>
      <Party cx={640} cy={450} R={240} celine edges={edges} badges={badges} clabel={-50} op={(k, ff) => (k === 0 ? 0.3 + 0.7 * ease(ff, cs - 6, 12) : 1)} />
      {f >= cs + 18 && f < e3 && <Label x={790} y={176} center={false} start={cs + 18} size={64} color={AMB}>?</Label>}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        {ALL7.map(([a, b], i) => {
          const t = f - times[i];
          if (t < 0 || t > 40) return null;
          const [x1, y1] = P[a], [x2, y2] = P[b];
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          const q = Math.min(1, t / 22);
          const fl = Math.sin(Math.PI * Math.min(1, t / 18));
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={AMB} strokeWidth={6 + 10 * fl} strokeLinecap="round" opacity={fl} />
              {[P[a], P[b]].map(([ex0, ey0], j) => {
                const [ox, oy] = j === 0 ? P[b] : P[a];
                const dd = Math.hypot(ex0 - ox, ey0 - oy) || 1;
                const ex = ex0 + ((ex0 - ox) / dd) * 56, ey = ey0 + ((ey0 - oy) / dd) * 56;
                return (
                <text key={j} x={mx + (ex - mx) * q} y={my + (ey - my) * q - 6 * q} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={AMB} stroke="#fff" strokeWidth={8} paintOrder="stroke" opacity={1 - Math.max(0, (t - 26) / 14)}>+1</text>
                );
              })}
            </g>
          );
        })}
      </svg>
      <Label x={1430} y={150} start={wf(scene, 0, 'always')} size={60} color={VIO}>always even?</Label>
      <Label x={1000} y={250} center={false} start={wf(scene, 1, 'add')} size={56}>total of all counts</Label>
      <Eq x={1000} y={320} start={wf(scene, 1, 'twice')} tex={T`= 2 \times \text{friendships}`} size={66} />
      <Chip x={1000} y={420} start={wf(scene, 1, 'even')} color={OK} size={56}>even</Chip>
      <Chip x={1000} y={520} start={wf(scene, 2, 'five')} color={VIO} soft size={52}>5 guests</Chip>
      <Label x={1000} y={610} center={false} start={wf(scene, 2, 'all')} size={52} color={OK}>even + even + even + even + even</Label>
      <Label x={1000} y={680} center={false} start={wf(scene, 2, "celine's")} size={52}>+ Celine<span style={{ color: e3 <= f ? OK : INK }}>{f >= e3 ? ' = even' : ''}</span></Label>
    </>
  );
};

const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; both?: number }> = ({ x1, x2, y, start, both = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  const b = ease(f, both, 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
      {p > 0.9 && <path d={`M${x2 - 34} ${y - 30} L${x2} ${y} L${x2 - 34} ${y + 30}`} stroke={VIO} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {b > 0 && <path d={`M${x1 + 34} ${y - 30} L${x1} ${y} L${x1 + 34} ${y + 30}`} stroke={VIO} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={b} />}
    </svg>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const a = wf(scene, 0, 'good');
  return (
    <>
      <Board x={110} y={290} start={wf(scene, 0, 'free')} gap={14} />
      <Arrow x1={700} x2={900} y={330} start={wf(scene, 0, 'and')} both={wf(scene, 0, 'comes')} />
      <Party cx={1360} cy={340} R={150} r={30} labels={false} faces edges={[...mk(EX, INK, 6, a + 6), ...mk(FORCED, VIO, 8, a + 14)]} start={a} />
      <Eq x={960} y={560} center start={wf(scene, 1, 'two')} end={wf(scene, 1, 'tenth')} tex={T`2`} size={96} />
      <Eq x={960} y={560} center start={wf(scene, 1, 'tenth')} end={L3} tex={T`2^{10}`} size={96} />
      <Eq x={960} y={560} center start={L3} tex={T`2^{10} = 1024`} size={104} color={OK} />
      <ChoiceRow x={100} y={760} greenAt={L3 + 2} />
      <Confetti x={960} y={600} start={L3} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: smaller parties ----------
const Panel: React.FC<{ cx: number; cy: number; w: number; h: number; start: number; end?: number; color?: string; label?: string; lcolor?: string; children?: React.ReactNode }> = ({ cx, cy, w, h, start, end = INF, color = '#cfd4e2', label, lcolor = INK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2 + (1 - ease(f, start, 12)) * 20, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.07)' }} />
      {label && <div style={{ position: 'absolute', left: cx - w / 2, width: w, top: cy + h / 2 - 66, textAlign: 'center', fontSize: 48, fontWeight: 900, color: lcolor, whiteSpace: 'nowrap' }}>{label}</div>}
      {children}
    </div>
  );
};
const without = (n: number, k: number) => pairsOf(range(n).filter((i) => i !== k));
const LOOP4: [number, number][][] = [[[0, 1], [1, 2], [2, 3], [3, 0]], [[0, 1], [1, 3], [3, 2], [2, 0]], [[0, 2], [2, 1], [1, 3], [3, 0]]];

const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const s2 = (n: number, cx: number, cy: number, R: number, edges: [number, number][], extra: Partial<React.ComponentProps<typeof Party>> = {}) => (
    <Party n={n} cx={cx} cy={cy} R={R} r={n === 3 ? 24 : 20} labels={false} edges={mk(edges, INK, 7)} {...extra} />
  );
  const tri = [[0, 1], [1, 2], [2, 0]] as [number, number][];
  return (
    <>
      <Chip x={960} y={96} center start={wf(scene, 0, 'smaller')} color={VIO} size={56}>small parties</Chip>
      {/* L2: three people */}
      <Panel cx={700} cy={410} w={420} h={400} start={wf(scene, 1, 'nobody')} end={L3} label="no lines">{s2(3, 700, 380, 100, [])}</Panel>
      <Panel cx={1220} cy={410} w={420} h={400} start={wf(scene, 1, 'all')} end={L3} label="all 3 lines" color={GRN}>{s2(3, 1220, 380, 100, tri)}</Panel>
      <Label x={960} y={660} start={wf(scene, 1, 'two')} end={L3} size={72} color={OK} weight={900}>2 patterns</Label>
      {/* L3: four people */}
      <Panel cx={240} cy={395} w={330} h={340} start={wf(scene, 2, 'nobody')} end={L4} label="no lines">{s2(4, 240, 365, 85, [])}</Panel>
      {range(4).map((k) => (
        <Panel key={k} cx={600 + k * 360} cy={395} w={330} h={340} start={wf(scene, 2, 'a', 0, 0) + k * 13} end={L4} color={GRN}>
          {s2(4, 600 + k * 360, 395, 85, without(4, k), { op: (kk: number) => (kk === k ? 0.25 : 1) })}
        </Panel>
      ))}
      <Label x={240} y={600} start={wf(scene, 2, 'one')} end={L4} size={80} color={OK} weight={900}>1</Label>
      <Label x={1140} y={600} start={wf(scene, 2, 'triangle')} end={L4} size={56}>triangle of 3</Label>
      <Label x={1140} y={680} start={wf(scene, 2, 'four', 0, 0, 1)} end={L4} size={80} color={OK} weight={900}>4</Label>
      {/* L4: loops of four */}
      {LOOP4.map((ed, k) => (
        <Panel key={k} cx={260 + k * 390} cy={395} w={330} h={340} start={wf(scene, 3, 'loop') + k * 20} end={L5} color={GRN}>
          {s2(4, 260 + k * 390, 395, 85, ed)}
        </Panel>
      ))}
      <Label x={650} y={600} start={wf(scene, 3, 'three')} end={L5} size={80} color={OK} weight={900}>3</Label>
      <Panel cx={1560} cy={395} w={330} h={340} start={wf(scene, 3, 'all', 0, 0, 1)} end={L5} color={RED}>
        <Party n={4} cx={1560} cy={395} R={85} r={20} labels={false} edges={mk(pairsOf(range(4)), INK, 6)} badges={range(4).map((k) => ({ k, v: '3', s: wf(scene, 3, 'three', 0, 0, 1), tone: 'red' as const }))} bR={30} />
        <Strike x={1420} y={395} w={280} start={wf(scene, 3, 'odd')} />
      </Panel>
      <Label x={1560} y={600} start={wf(scene, 3, 'odd')} end={L5} size={64} color={RED} weight={900}>odd</Label>
      {/* L5 */}
      <EqSplit x={960} y={380} center size={120} lastColor={OK} parts={[[T`1`, wf(scene, 4, 'one')], [T`+\,4`, wf(scene, 4, 'four')], [T`+\,3`, wf(scene, 4, 'three')], [T`=`, wf(scene, 4, 'makes')], [T`8`, wf(scene, 4, 'eight')]]} />
    </>
  );
};

const Row3: React.FC<{ y: number; start: number; n: number; left: number }> = ({ y, start, n, left }) => (
  <>
    <Party n={n} cx={190} cy={y + 50} R={n === 3 ? 38 : n === 4 ? 42 : 48} r={n === 6 ? 11 : 13} labels={false} edges={mk(without(n, left), INK, 5)} start={start} op={(k) => (k === left ? 0.25 : 1)} />
  </>
);

const Sol2Pattern: SceneComponent = ({ scene }) => {
  const r1 = wf(scene, 0, 'two'), r2 = wf(scene, 0, 'three');
  const Y = [230, 360, 490];
  const cell = (x: number, y: number, s: number, children: React.ReactNode, color: string = INK, size = 64) => (
    <Label x={x} y={y} center={false} start={s} size={size} color={color} weight={900}>{children}</Label>
  );
  return (
    <>
      <Label x={330} y={125} center={false} start={0} size={48} color={GREY}>people</Label>
      <Label x={620} y={125} center={false} start={0} size={48} color={GREY}>leave one out: pairs</Label>
      <Label x={1400} y={125} center={false} start={0} size={48} color={GREY}>patterns</Label>
      <Row3 y={Y[0]} start={r1} n={3} left={0} />
      <Row3 y={Y[1]} start={r2} n={4} left={0} />
      <Row3 y={Y[2]} start={wf(scene, 2, 'six')} n={6} left={0} />
      {cell(340, Y[0] + 20, r1, '3')}
      {cell(620, Y[0] + 20, wf(scene, 0, 'one', 0, 0, 1), '1 pair')}
      {cell(340, Y[1] + 20, r2, '4')}
      {cell(620, Y[1] + 20, wf(scene, 0, 'three', 0, 0, 1), '3 pairs')}
      {cell(340, Y[2] + 20, wf(scene, 2, 'six'), '6')}
      {cell(620, Y[2] + 20, wf(scene, 2, 'five'), '5 left:', GREY)}
      {cell(850, Y[2] + 20, wf(scene, 2, 'ten'), '10 pairs')}
      <EqSplit x={1400} y={Y[0] + 8} size={70} parts={[[T`2^{1} =`, wf(scene, 1, 'two')], [T`2`, wf(scene, 1, 'two', 0, 0, 1)]]} />
      <EqSplit x={1400} y={Y[1] + 8} size={70} parts={[[T`2^{3} =`, wf(scene, 1, 'two', 0, 0, 2)], [T`8`, wf(scene, 1, 'eight')]]} />
      <CheckMark x={1700} y={Y[0] + 18} start={wf(scene, 1, 'two', 0, 0, 1) + 10} />
      <CheckMark x={1700} y={Y[1] + 18} start={wf(scene, 1, 'eight') + 10} />
      <Eq x={1400} y={Y[2] + 8} start={wf(scene, 2, 'two')} tex={T`2^{10}`} size={70} color={OK} />
      <Chip x={960} y={650} center start={wf(scene, 3, 'when')} end={INF} color={VIO} size={52}>When to use it</Chip>
      <Label x={960} y={738} start={wf(scene, 3, 'too')} size={52} color={INK}>Too big to list? Start small and find the pattern.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const chipC = (x: number, y: number, s: number, t: string, end = INF) => <Chip x={x} y={y} start={s} end={end} color={RED} size={72}>{t}</Chip>;
  const tags = ['1 even', '2 even', '3 even', '4 even', '5 even', 'Celine even'];
  const celineFree = wf(scene, 1, 'free');
  return (
    <>
      {/* card 512 */}
      <Card x={160} y={130} w={1600} h={650} start={0} end={L4} />
      {chipC(200, 160, wf(scene, 0, 'five'), '512', L4)}
      <Strike x={200} y={205} w={190} start={wf(scene, 2, 'so')} end={L4} />
      <Eq x={200} y={290} start={wf(scene, 0, 'two')} end={L4} tex={T`2^{15} \div 2^{6}`} size={72} />
      {range(6).map((i) => (
        <Chip key={i} x={200 + i * 128} y={400} start={wf(scene, 0, 'cut') + Math.round((i * (wf(scene, 0, 'times') - wf(scene, 0, 'cut') - 14)) / 5)} end={L4} color={RED} soft size={50}>÷2</Chip>
      ))}
      <Eq x={200} y={510} start={wf(scene, 0, 'times') + 14} end={L4} tex={T`2^{9} = 512`} size={72} color={RED} />
      {tags.map((t, i) => {
        const s = i < 5 ? wf(scene, 1, 'six') + i * 14 : wf(scene, 1, 'separate');
        const x = 1030 + (i % 2) * 300, y = 170 + Math.floor(i / 2) * 95;
        return (
          <Chip key={i} x={x} y={y} start={s} end={L4} color={i === 5 && f >= celineFree ? GRN : INK} soft size={50}>{t}</Chip>
        );
      })}
      <Chip x={1330} y={440} start={celineFree} end={L3} color={OK} size={50}>free</Chip>
      <Eq x={1000} y={520} start={wf(scene, 2, 'fifteen')} end={L4} tex={T`15 - 5 = 10`} size={72} />
      <Eq x={1000} y={630} start={wf(scene, 2, 'two')} end={L4} tex={T`2^{10}`} size={72} color={OK} />
      {/* card 32 */}
      <Card x={160} y={130} w={1600} h={650} start={L4} end={L5} />
      {chipC(200, 160, L4, '32', L5)}
      <Strike x={200} y={205} w={135} start={wf(scene, 3, 'ten')} end={L5} />
      <Eq x={200} y={290} start={wf(scene, 3, 'five', 0, 0, 1)} end={L5} tex={T`2^{5} = 32`} size={72} color={RED} />
      <Chip x={200} y={440} start={wf(scene, 3, 'pairs')} end={L5} color={RED} soft size={56}>5 pairs?</Chip>
      <Chip x={200} y={570} start={wf(scene, 3, 'ten')} end={L5} color={OK} size={56}>10 pairs</Chip>
      <Party n={5} cx={1250} cy={440} R={150} r={20} labels={false} edges={mk(pairsOf(range(5)), INK, 5)} start={wf(scene, 3, 'ten')} end={L5} />
      {/* cards 2048 and 4096 */}
      <Card x={160} y={130} w={740} h={330} start={L5} />
      <Card x={1020} y={130} w={740} h={330} start={L5} />
      {chipC(240, 160, L5, '2048')}
      {chipC(1100, 160, wf(scene, 4, 'four'), '4096')}
      <Label x={530} y={290} start={wf(scene, 4, 'too')} size={60} color={RED}>too many</Label>
      <Label x={1390} y={290} start={wf(scene, 4, 'too')} size={60} color={RED}>too many</Label>
      <Strike x={240} y={205} w={225} start={wf(scene, 5, 'more')} />
      <Strike x={1100} y={205} w={225} start={wf(scene, 5, 'more')} />
      <Board x={200} y={540} start={wf(scene, 5, 'ten')} gap={14} />
      <Arrow x1={770} x2={1000} y={600} start={wf(scene, 5, 'set')} />
      <Chip x={1060} y={560} start={wf(scene, 5, 'one')} color={OK} size={72}>≤ 1024</Chip>
    </>
  );
};
// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const loop5 = range(5).map((k) => ({ a: k, b: (k + 1) % 5, s: 8 + k * 6 }));
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 190, width: 800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
        <Mark on={wf(scene, 0, 'five')}>Five people.</Mark> In how many friendship patterns does everyone have an even number of friends?
      </div>
      <Party n={5} cx={1250} cy={450} R={210} edges={loop5} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, width: 800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      <b>Five people.</b> In how many friendship patterns does everyone have an even number of friends?
    </div>
    <Party n={5} cx={1060} cy={450} R={150} r={32} edges={mk(range(5).map((k) => [k, (k + 1) % 5] as [number, number]), INK, 7)} labels={false} faces />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const base = wf(scene, 0, 'other');
  const fourPairs = pairsOf([1, 2, 3, 4]);
  const cnt = Math.max(0, Math.min(6, Math.floor((f - base) / 6) + 1));
  const chosen: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3]];
  const edges: E[] = [
    ...fourPairs.map(([a, b], j) => ({ a, b, s: base + j * 6, c: FAINT, w: 5, e: wf(scene, 1, 'choose') + 30 })),
    ...chosen.map(([a, b], j) => ({ a, b, s: wf(scene, 1, 'choose') + 30 + j * 5, c: INK })),
    ...[1, 4].map((b) => ({ a: 0, b, s: wf(scene, 1, 'forced'), c: VIO, w: 9, d: 14 })),
  ];
  const togs: Tg[] = fourPairs.map(([a, b], j) => ({ a, b, s: wf(scene, 1, 'choose') + j * 4, e: wf(scene, 1, 'choose') + 30, on: chosen.some(([x, y]) => x === a && y === b), t: a === 1 && b === 4 ? 0.3 : a === 2 && b === 3 ? 0.5 : 0.5 }));
  const badges: Bd[] = [{ k: 0, v: 'even', s: wf(scene, 1, 'even'), tone: 'ok' }];
  return (
    <>
      <Party n={5} cx={620} cy={450} R={240} edges={edges} togs={togs} badges={badges} op={(k, ff) => (k === 0 ? 1 - 0.7 * ease(ff, wf(scene, 0, 'one'), 12) * (1 - ease(ff, wf(scene, 1, 'forced'), 12)) : 1)} />
      <Label x={690} y={185} center={false} start={wf(scene, 0, 'one')} end={wf(scene, 1, 'forced')} size={52} color={GREY}>later</Label>
      <EqSplit x={1400} y={190} center size={72} lastColor={GRN} parts={[[T`\dfrac{4 \times 3}{2} =`, wf(scene, 0, 'four', 0, 0, 1) - 4], [T`6`, wf(scene, 0, 'two') + 8]]} />
      {f >= base && f < L2 && <Label x={1400} y={410} start={base} size={56} color={GREY}>{cnt} pairs</Label>}
      <Label x={1400} y={400} start={wf(scene, 1, 'six')} size={56} color={GRN}>6 free choices</Label>
      <Chip x={1400} y={490} center start={wf(scene, 1, 'forced')} color={VIO} soft size={52}>links to her: forced</Chip>
      <Eq x={1400} y={600} center start={wf(scene, 2, 'two')} end={L4} tex={T`2^{6}`} size={96} />
      <Eq x={1400} y={600} center start={L4} tex={T`2^{6} = 64`} size={96} color={OK} />
      <Chip x={1400} y={760} center start={L4 + 4} color={OK} size={64}>64 patterns</Chip>
      <Confetti x={1400} y={650} start={L4} seed={6} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const card = (s: number, e: number, y: number, children: React.ReactNode) => (
    <Win from={s} to={e}>
      <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 50px', textAlign: 'center', fontSize: 66, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
    </Win>
  );
  return (
    <>
      {card(wf(scene, 0, 'choose', 0, -10), L2 + 20, 280, <><span style={{ color: GRN }}>Choose what's free.</span><br />Let the rules force the rest.</>)}
      {card(wf(scene, 1, 'check', 0, -4), L3, 280, <>Check the last rule: a total that counts everything twice is <span style={{ color: OK }}>even</span>.</>)}
      <SignOff start={at(scene, 2, 0.1)} text="Keep hunting for free choices!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-free': SolFree,
  'sol1-forced': SolForced,
  'sol1-check': SolCheck,
  'sol1-count': SolCount,
  sol2: Sol2,
  'sol2-pattern': Sol2Pattern,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the party, every guest with 2 friends. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Six Guests.', <span key="u" style={{ color: VIO }}>Your Guess?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Party cx={330} cy={310} R={165} r={40} W={660} H={620} frame={1000} celine labels={false} faces edges={mk(LOOP6, INK, 9)} badges={range(6).map((k) => ({ k, v: '2', s: -50, tone: 'ok' as const }))} clabel={-50} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
