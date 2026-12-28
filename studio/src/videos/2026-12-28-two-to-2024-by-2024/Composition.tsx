import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Badge, Card, Chime, Fx, NEVER, Pl, RED, Row as PRow, SLATE, SLUG, Say, TICK } from './parts';
import WORDS from './words.json';

// x of a centred row is its centre; the left-aligned rows sit at x 80 / 1000 / 1060 / 1260
const Row: React.FC<React.ComponentProps<typeof PRow>> = (p) => <PRow {...p} center={p.center ?? ![80, 1000, 1060, 1260].includes(p.x)} />;

export { SLUG };

const r = String.raw;
const T8 = '#0cc281';
const T11 = '#7b61ff';
const T23 = '#f59e0b';
const OKG = C.green;
const GREYT = '#9aa0ad';
const COL: Record<number, string> = { 8: T8, 11: T11, 23: T23 };
const c8 = (s: string) => `{\\color{${T8}}${s}}`;
const c11 = (s: string) => `{\\color{${T11}}${s}}`;
const c23 = (s: string) => `{\\color{${T23}}${s}}`;
const cOK = (s: string) => `{\\color{${OKG}}${s}}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i: its `skip`-th word, `off` frames later; `nth` = which occurrence. Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mk = (scene: Scene) => ({
  w: (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth),
  t: (i: number, p = 0) => at(scene, i, p),
  end: (i: number) => lineEnd(scene, i),
});

// ---------- small building blocks ----------
const Bx: React.FC<{ x: number; y: number; w: number; h: number; text?: React.ReactNode; border: string; fill?: string; color?: string; size?: number; start?: number; out?: number; dashed?: boolean; glow?: string }> = ({ x, y, w, h, text, border, fill = '#fff', color = C.ink, size = 60, start = -100, out, dashed, glow }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: `6px ${dashed ? 'dashed' : 'solid'} ${border}`, background: dashed ? 'transparent' : fill, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: s.transform as string, boxShadow: glow ? `0 0 0 9px ${glow}` : undefined }}>
      {text}
    </div>
  );
};

/** Text that fades in at frame `at` inside a box that is already there. */
const Late: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 6) }}>{children}</span>;
};

/** Colored pill centred on cx. Dark text on amber. */
const Chp: React.FC<{ cx: number; y: number; color: string; start?: number; out?: number; size?: number; ring?: boolean; children: React.ReactNode }> = ({ cx, y, color, start = -100, out, size = 48, ring, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const dark = color === T23;
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${p})`, opacity: o }}>
      <div style={{ background: color, color: dark ? C.ink : '#fff', borderRadius: 999, padding: `${size * 0.15}px ${size * 0.6}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: ring ? `0 0 0 9px ${color}55` : undefined }}>{children}</div>
    </div>
  );
};

const DOCKX = [1100, 1370, 1665];
const DK = [8, 11, 23];
/** Finished clue chips docked top right (below the badge). */
const Dock: React.FC<{ vals: string[]; starts?: number[]; out?: number; ok?: boolean }> = ({ vals, starts = [], out, ok }) => (
  <>
    {vals.map((v, i) => (
      <Chp key={i} cx={DOCKX[i]} y={125} color={ok ? OKG : COL[DK[i]]} start={starts[i] ?? -100} out={out} size={48}>
        ÷{DK[i]} → {v}
        {ok ? ' ✓' : ''}
      </Chp>
    ))}
  </>
);

/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; out?: number; color?: string }> = ({ x, y, parts, size = 60, center = false, out, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < parts[0][1] || o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: /^(\+|\\times)/.test(t) ? -14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^(\+|\\times)/.test(t) ? `{}${t}` : t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

// ---------- the doubling wheel ----------
type WheelP = { color: string; dark?: boolean; label: string; labelSize?: number; arrow?: string; loop: number[]; cx?: number; cy?: number; R?: number; nr?: number; fs?: number; starts: number[]; retStart: number; hi?: { k: number; start: number }; plain?: boolean; inside?: boolean };
const Wheel: React.FC<WheelP> = ({ color, dark, label, labelSize = 96, arrow = '×2', loop, cx = 620, cy = 480, R = 250, nr = 46, fs = 48, starts, retStart, hi, plain, inside }) => {
  const f = useCurrentFrame();
  const n = loop.length;
  const sr = inside ? R - nr - 46 : R + nr + 44; // radius of the step numbers
  const P = (k: number): [number, number] => [cx + R * Math.sin((2 * Math.PI * k) / n), cy - R * Math.cos((2 * Math.PI * k) / n)];
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
      {!plain && <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={labelSize} fontWeight={900} fill={color} opacity={0.9 * ease(f, starts[0], 10)}>{label}</text>}
      {loop.map((_, k) => {
        const k2 = (k + 1) % n;
        const [x1, y1] = P(k);
        const [x2, y2] = P(k2);
        const L = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / L;
        const uy = (y2 - y1) / L;
        const g = nr + 6;
        const ax = x1 + ux * g;
        const ay = y1 + uy * g;
        const bx = x2 - ux * (g + 4);
        const by = y2 - uy * (g + 4);
        const o = ease(f, k < n - 1 ? starts[k2] : retStart, 10);
        if (o <= 0.01) return null;
        const hx = bx - ux * 16;
        const hy = by - uy * 16;
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const dx = cx - mx;
        const dy = cy - my;
        const dl = Math.hypot(dx, dy) || 1;
        return (
          <g key={k} opacity={o}>
            <line x1={ax} y1={ay} x2={hx} y2={hy} stroke={color} strokeWidth={plain ? 4 : 6} strokeLinecap="round" />
            <polygon points={`${bx},${by} ${hx - uy * 10},${hy + ux * 10} ${hx + uy * 10},${hy - ux * 10}`} fill={color} />
            {k === 0 && !plain && arrow && (
              <text x={mx + (dx / dl) * 44} y={my + (dy / dl) * 44} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={color}>{arrow}</text>
            )}
          </g>
        );
      })}
      {loop.map((v, k) => {
        const [x, y] = P(k);
        const s = ease(f, starts[k], 10);
        if (s <= 0.01) return null;
        const hp = hi && hi.k === k ? ease(f, hi.start, 10) : 0;
        const on = hp > 0.5;
        const sx = cx + sr * Math.sin((2 * Math.PI * k) / n);
        const sy = cy - sr * Math.cos((2 * Math.PI * k) / n);
        return (
          <g key={k} opacity={s} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * s}) translate(${-x} ${-y})`}>
            {hp > 0 && <circle cx={x} cy={y} r={nr + 12} fill="none" stroke={color} strokeWidth={8} opacity={hp * 0.5} />}
            <circle cx={x} cy={y} r={nr} fill={plain ? `${color}55` : on ? color : '#fff'} stroke={color} strokeWidth={6} />
            {!plain && <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={on && !dark ? '#fff' : C.ink}>{v}</text>}
            {!plain && <text x={sx} y={sy} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={SLATE}>{k + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' });
const QP: React.FC<{ size?: number; m0?: number; m0b?: number }> = ({ size = 54, m0 = NEVER, m0b = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5 }}>
      What is the remainder when <span style={hl(ease(f, m0, 18))}><Tex tex="2^{2024}" size={size} /></span> is divided by <span style={hl(ease(f, m0b, 18))}><Tex tex="2024" size={size} /></span>?
    </div>
  );
};
const CH = ['16', '24', '93', '1288', '1864'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number; lit?: number; litAt?: number; said?: number[] }> = ({ x, y, start, size = 60, w = 320, gap = 24, lit = -1, litAt = NEVER, said }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const on = i === lit && f >= litAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: on ? OKG : C.card, color: on ? '#fff' : C.ink, border: `5px solid ${said && f >= said[i] && f < said[i] + 36 ? C.blue : 'transparent'}`, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.62), marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {on ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const f = useCurrentFrame();
  const p0 = w(0, 'remainder');
  const away = w(1, 'check', 0, -6);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 200, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36 }}>
        <Tex tex={r`2^{2024}\div 2024\to`} size={112} />
        <span style={{ fontSize: 100, fontWeight: 900, color: f >= p0 ? C.blue : C.muted }}>remainder ?</span>
      </div>
      <Bx x={290} y={470} w={560} h={190} text="odd?" border={C.muted} size={100} start={w(0, 'odd')} out={away} />
      <Bx x={1070} y={470} w={560} h={190} text="even?" border={C.muted} size={100} start={w(0, 'even')} out={away} />
      <Pl cx={960} y={720} start={away + 4} color={SLATE} size={56}>check later</Pl>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Card x={100} y={130} w={1720} start={-4}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={58} m0={w(0, 'power')} m0b={w(1, 'by')} />
        </div>
      </Card>
      <Chs x={112} y={500} start={() => 0} said={[w(2, 'sixteen'), w(2, 'twenty four'), w(2, 'ninety three'), w(3, 'one'), w(3, 'and one', 1)]} />
      <Say x={960} y={720} w={1000} start={w(4, 'hi')} size={72} weight={900} color={C.blue} align="center">Hi, I'm Vantee.</Say>
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Card x={100} y={122} w={1720}>
        <div style={{ padding: '8px 40px' }}>
          <QP size={54} />
        </div>
      </Card>
      <Chs x={307} y={240} start={() => -100} size={48} w={250} gap={14} />
      <Row x={960} y={352} tex={r`2\times 2\times 2\times\cdots\times 2`} size={72} start={4} />
      <Fx start={w(0, 'twos', 0, -10)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 607 446 L 607 464 L 1313 464 L 1313 446 M 960 464 L 960 480" fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        </svg>
      </Fx>
      <Pl cx={960} y={482} start={w(0, 'twos')} color={SLATE} size={48}>2024 twos</Pl>
      <Pl cx={1330} y={482} start={w(0, 'six')} color={C.blue} size={48}>610 digits</Pl>
      <Pl cx={700} y={590} start={w(1, 'take')} color={SLATE} size={48}>− 2024 again and again</Pl>
      <Pl cx={1280} y={590} start={w(1, "what's")} color={C.blue} size={48}>remainder ?</Pl>
      <Bx x={260} y={696} w={1400} h={36} border={C.line} fill={C.card} start={w(1, 'often')} />
      <Say x={260} y={740} w={200} start={w(1, 'often')} size={52} weight={900} align="center">0</Say>
      <Say x={1660} y={740} w={200} start={w(1, 'often')} size={52} weight={900} align="center">2023</Say>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={130} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={50} />
      </div>
    </Card>
    <Chs x={80} y={460} start={() => -100} size={48} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== s1-plan ==============================
const Plan: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const f = useCurrentFrame();
  const sx = [480, 960, 1440];
  const nums = [w(1, 'eight'), w(1, 'eleven'), w(1, 'twenty three')];
  const gone = w(3, 'so', 0, -2);
  return (
    <>
      <Bx x={410} y={130} w={1100} h={120} text="2024" border={C.ink} size={80} start={4} out={w(0, 'into')} />
      {DK.map((m, i) => (
        <Bx key={m} x={sx[i] - 170} y={130} w={340} h={120} text={f >= nums[i] ? <Late at={nums[i]}>{m}</Late> : '?'} border={COL[m]} fill={COL[m]} color={m === 23 ? C.ink : '#fff'} size={80} start={w(0, 'three') + i * 6} out={gone} />
      ))}
      <Parts x={960} y={290} center size={60} out={gone} parts={[[r`2024 =`, w(1, 'two')], [c8('8'), nums[0]], [`\\times ${c11('11')}`, nums[1] - 4], [`\\times ${c23('23')}`, nums[2]]]} />
      <Parts x={960} y={400} center size={56} out={gone} parts={[[r`2024 =`, w(2, 'two')], [`${c8('8')}\\times 253`, w(2, 'eights', 0, -12)], [`= ${c11('11')}\\times 184`, w(2, 'elevens', 0, -12)], [`= ${c23('23')}\\times 88`, w(2, 'twenty threes', 0, -12)]]} />
      <Row x={480} y={150} tex="2^{2024}" size={84} start={w(3, 'big')} />
      <Say x={1440} y={150} w={600} start={w(3, 'our')} size={66} weight={900} align="center">our answer</Say>
      {DK.map((m, i) => (
        <div key={m}>
          <Chp cx={480} y={330 + i * 110} color={COL[m]} start={w(3, 'leave') + i * 6} size={52}>÷{m} → ?</Chp>
          <Chp cx={1440} y={330 + i * 110} color={COL[m]} start={w(3, 'leave') + i * 6 + 3} size={52}>÷{m} → ?</Chp>
        </div>
      ))}
      <Pl cx={960} y={440} start={w(3, 'same')} color={OKG} size={56}>same</Pl>
    </>
  );
};

// ============================== s1-eight ==============================
const Eight: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const f = useCurrentFrame();
  const NX = [480, 820, 1160];
  const NY = 420;
  const a1 = w(0, 'four');
  const a2 = w(0, 'then eight');
  const zero = w(0, 'leaves zero', 1);
  const loopAt = w(1, 'again');
  const lp = ease(f, loopAt, 12);
  const pulse = f >= loopAt ? 1 + 0.06 * Math.max(0, Math.sin((f - loopAt) / 5)) : 1;
  const node = (k: number, txt: React.ReactNode, at0: number) => (
    <Bx key={k} x={NX[k] - 80} y={NY - 70} w={160} h={140} text={txt} border={T8} size={80} start={at0} />
  );
  return (
    <>
      <Dock vals={['0']} starts={[w(1, 'leaves zero', 1)]} />
      <Say x={960} y={215} w={1200} start={w(0, 'start')} size={56} color={T8} align="center">÷8: double, keep the remainder</Say>
      {node(0, '2', w(0, 'two'))}
      {node(1, '4', a1 - 4)}
      {node(2, f >= zero ? '0' : '8', a2)}
      <Fx start={a1 - 4}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 575 420 L 715 420" stroke={T8} strokeWidth={8} strokeLinecap="round" />
          <polygon points="725,420 700,406 700,434" fill={T8} />
          <text x={650} y={375} textAnchor="middle" fontSize={48} fontWeight={900} fill={T8}>×2</text>
        </svg>
      </Fx>
      <Fx start={a2}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 915 420 L 1055 420" stroke={T8} strokeWidth={8} strokeLinecap="round" />
          <polygon points="1065,420 1040,406 1040,434" fill={T8} />
          <text x={990} y={375} textAnchor="middle" fontSize={48} fontWeight={900} fill={T8}>×2</text>
        </svg>
      </Fx>
      {lp > 0.01 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lp, pointerEvents: 'none' }}>
          <g transform={`translate(1300 420) scale(${pulse}) translate(-1300 -420)`}>
            <path d="M 1245 385 C 1400 300, 1400 540, 1247 455" fill="none" stroke={T8} strokeWidth={8} strokeLinecap="round" />
            <polygon points="1241,452 1266,444 1255,470" fill={T8} />
            <text x={1420} y={420} textAnchor="start" dominantBaseline="central" fontSize={48} fontWeight={900} fill={T8}>×2</text>
          </g>
        </svg>
      )}
      <Row x={960} y={600} tex={`${c8('8')} = 1\\times 8 + 0`} size={64} start={a2 + 6} />
      <Say x={960} y={720} w={1400} start={w(1, 'forever')} size={56} weight={900} align="center">step 2024 is still 0</Say>
    </>
  );
};

// ============================== s1-eleven ==============================
const L11 = [2, 4, 8, 5, 10, 9, 7, 3, 6, 1];
const Eleven: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const s0 = w(0, 'takes');
  return (
    <>
      <Dock vals={['0', '5']} starts={[-100, w(2, 'leaves five', 1)]} />
      <Say x={1000} y={235} w={860} start={w(0, 'eleven')} size={56} color={T11}>÷11: ten steps to reach 1</Say>
      <Wheel color={T11} label="÷11" loop={L11} starts={L11.map((_, k) => (k === 0 ? w(0, 'eleven') : s0 + (k - 1) * 6))} retStart={w(0, 'so')} hi={{ k: 3, start: w(1, 'step') }} />
      <Parts x={1000} y={345} size={60} parts={[[r`2024 =`, w(1, 'two')], [r`202\times 10`, w(1, 'hundred') + 4], [r`+ 4`, w(1, 'plus')]]} />
      <Parts x={1000} y={475} size={60} parts={[[r`2^4 =`, w(2, 'two')], [r`16 =`, w(2, 'sixteen')], [r`11 + 5`, w(2, 'and', 0, -6)]]} />
      <Say x={1000} y={605} w={860} start={w(2, 'five')} size={52} weight={900}>step 4 → leaves 5</Say>
    </>
  );
};

// ============================== s1-twentythree ==============================
const L23 = [2, 4, 8, 16, 9, 18, 13, 3, 6, 12, 1];
const TwentyThree: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const s0 = w(0, 'takes');
  return (
    <>
      <Dock vals={['0', '5', '1']} starts={[-100, -100, w(2, 'leaves one', 1)]} />
      <Say x={1000} y={235} w={860} start={w(0, 'twenty three')} size={56} color={T23}>÷23: eleven steps to reach 1</Say>
      <Wheel color={T23} dark label="÷23" loop={L23} starts={L23.map((_, k) => (k === 0 ? w(0, 'twenty three') : s0 + (k - 1) * 6))} retStart={w(0, 'reach', 0, 14)} hi={{ k: 10, start: w(2, 'last') }} />
      <Row x={1000} y={345} tex={r`2^{11} = 2048 = 89\times 23 + 1`} size={56} start={w(0, 'one', 0, 0)} />
      <Parts x={1000} y={475} size={60} parts={[[r`2024 =`, w(1, 'two')], [r`184\times 11`, w(1, 'one')]]} />
      <Say x={1000} y={605} w={860} start={w(2, 'last')} size={52} weight={900}>step 11 → leaves 1</Say>
    </>
  );
};

// ============================== s1-match ==============================
const MX = [220, 550, 880, 1210, 1540];
const MN = ['1', '24', '47', '70', '93'];
const Match: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const nAt = [w(0, 'one', 0, -4), w(0, 'twenty four', 0, -4), w(0, 'forty seven', 0, -4), w(2, 'four jumps', 0, -4), w(2, 'ninety three', 0, -6)];
  return (
    <>
      <Chp cx={480} y={125} color={T8} start={-100} size={56}>÷8 → 0</Chp>
      <Chp cx={960} y={125} color={T11} start={-100} size={56}>÷11 → 5</Chp>
      <Chp cx={1440} y={125} color={T23} start={-100} size={56} ring>÷23 → 1</Chp>
      {MX.map((x, i) => (
        <Bx key={i} x={x - 90} y={310} w={180} h={110} text={MN[i]} border={i === 4 ? C.ink : C.ink} size={64} start={nAt[i]} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Say key={i} x={(MX[i] + MX[i + 1]) / 2} y={332} w={160} start={nAt[i + 1]} size={48} weight={900} color={T23} align="center">+23</Say>
      ))}
      <Bx x={MX[3] - 90} y={310} w={180} h={110} text="…" border={C.muted} color={C.muted} size={64} start={w(0, 'so')} out={nAt[3]} dashed />
      {[0, 1, 2].map((i) => (
        <Badge key={i} cx={MX[i] + 95} cy={305} start={nAt[i] + 8} color={T23} text="✓" d={60} />
      ))}
      <Badge cx={MX[3] + 95} cy={305} start={nAt[3] + 8} color={T23} text="✓" d={60} />
      <Badge cx={MX[4] + 95} cy={305} start={nAt[4] + 8} color={T23} text="✓" d={60} />
      <Chp cx={960} y={450} color={T23} start={w(0, 'twenty three', 0, 4)} size={48}>each one: ÷23 → 1</Chp>
      <Parts x={960} y={690} center size={64} parts={[[r`23 =`, w(1, 'twenty three')], [`2\\times ${c11('11')}`, w(1, 'two')], [r`+ 1`, w(1, 'plus')]]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Chp key={i} cx={MX[i]} y={570} color={T11} start={[w(1, 'remainder'), w(1, 'goes'), w(1, 'up'), w(2, 'four jumps', 0, 6), w(2, 'ninety three', 0, 10)][i]} size={48} ring={i === 4}>÷11 → {i + 1}</Chp>
      ))}
      <Badge cx={MX[4] - 95} cy={305} start={w(2, 'ninety three', 0, 16)} color={T11} text="✓" d={60} />
    </>
  );
};

// ============================== s1-jump ==============================
const JN = [93, 346, 599, 852, 1105, 1358, 1611, 1864];
const JR = [5, 2, 7, 4, 1, 6, 3, 0];
const jx = (j: number) => 190 + 220 * j;
const Jump: SceneComponent = ({ scene }) => {
  const { w, end } = mk(scene);
  const f = useCurrentFrame();
  const remAt = [w(0, 'five'), w(3, 'two'), w(3, 'seven'), w(3, 'four'), w(3, 'one'), w(3, 'six'), w(3, 'three'), w(3, 'zero')];
  const reveal = w(5, 'one');
  const fillAt = (j: number) => (j === 0 ? -100 : j === 7 ? reveal + 4 : w(5, 'remainder') + (j - 1) * 8);
  return (
    <>
      <Chs x={310} y={125} start={() => -100} size={48} w={250} gap={14} lit={4} litAt={reveal + 4} />
      {JN.map((n, j) => {
        const shown = j === 0 ? -100 : remAt[j] - 6;
        const filled = f >= fillAt(j);
        const last = j === 7;
        return (
          <div key={j}>
            <Bx x={jx(j) - 90} y={344} w={180} h={110} text={filled ? n : ''} border={filled && last ? OKG : filled ? C.ink : C.muted} fill={filled && last ? OKG : '#fff'} color={filled && last ? '#fff' : C.ink} size={56} start={shown} dashed={!filled} />
            <Chp cx={jx(j)} y={479} color={T8} start={remAt[j]} size={52}>{JR[j]}</Chp>
          </div>
        );
      })}
      {JN.slice(1).map((_, i) => {
        const j = i + 1;
        const x1 = jx(j - 1) + 30;
        const x2 = jx(j) - 30;
        return (
          <Fx key={j} start={remAt[j] - 6}>
            <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 14, width: 1920, height: 1080 }}>
              <path d={`M ${x1} 320 Q ${(x1 + x2) / 2} 240 ${x2} 320`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
              <polygon points={`${x2},320 ${x2 - 20},310 ${x2 - 14},332`} fill={C.ink} />
              <text x={(x1 + x2) / 2} y={262} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>+253</text>
            </svg>
          </Fx>
        );
      })}
      <Chp cx={jx(7)} y={576} color={C.blue} start={w(0, 'want')} size={48}>want 0</Chp>
      <Say x={80} y={576} w={600} start={w(0, 'five')} size={48} weight={900}>↑ remainder ÷8</Say>
      <Row x={960} y={662} tex={r`93 = 11\times 8 + 5`} size={60} start={w(0, 'leaves')} out={w(1, 'which', 0, -4)} />
      <Row x={960} y={662} tex={r`253 = 11\times 23`} size={60} start={w(1, 'which')} out={scene.lines[2].from - 2} />
      <Chp cx={560} y={754} color={T11} start={w(1, 'both')} size={48} out={scene.lines[3].from - 2}>÷11 stays 5</Chp>
      <Chp cx={1060} y={754} color={T23} start={w(1, 'still')} size={48} out={scene.lines[3].from - 2}>÷23 stays 1</Chp>
      <Row x={960} y={662} tex={r`253 = 31\times 8 + 5`} size={60} start={w(2, 'thirty one', 0, -6)} out={scene.lines[3].from - 2} />
      <Row x={960} y={662} tex={r`5 + 5 = 10 \to \text{leaves } 2`} size={60} start={remAt[1]} out={w(4, 'seven', 0, -2)} />
      <Row x={960} y={662} tex={r`7\times 253 = 1771`} size={60} start={w(4, 'seven')} out={scene.lines[5].from} />
      <Parts x={960} y={662} center size={64} parts={[[r`1771 + 93 =`, w(5, 'add')], [cOK('1864'), reveal]]} />
      <Row x={760} y={754} tex={r`{\color{#9aa0ad}1864 + 2024 = 3888}`} size={56} start={w(6, 'next')} />
      <Chp cx={1250} y={754} color={GREYT} start={w(6, 'so')} size={48}>too big</Chp>
      <Chime at={end(5)} />
    </>
  );
};

// ============================== s2-chunks ==============================
const Chunks: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const f = useCurrentFrame();
  const gone = scene.lines[2].from - 2;
  const turn = w(3, 'twenty four', 0, -4);
  const bx = [440, 810, 1180];
  return (
    <>
      <Parts x={960} y={150} center size={60} parts={[[r`2^{11}`, w(0, 'eleventh')], [r`= 2048`, w(0, 'two', 0, 0, 1)], [r`= 2024 + 24`, w(0, 'that')], [r`\to \text{leaves } 24`, w(0, 'leaves')]]} />
      <Row x={960} y={275} tex={r`2048\times 2048 = (2024 + 24)\times 2048`} size={56} start={w(1, 'multiply')} out={gone} />
      <Pl cx={960} y={385} start={w(1, 'swap')} color={C.blue} size={52} out={gone}>swap 2048 for 24</Pl>
      <Row x={960} y={490} tex={r`= \underbrace{2024\times 2048}_{\displaystyle\text{multiple of } 2024} + 24\times 2048`} size={56} start={w(1, 'remainder')} out={gone} />
      <Parts x={960} y={275} center size={60} parts={[[r`2024 =`, w(2, 'two')], [r`184\times 11`, w(2, 'one')]]} />
      {bx.map((x, i) => (
        <Bx key={i} x={x - 160} y={400} w={320} h={110} text={f >= turn ? <Late at={turn}>24</Late> : <Late at={w(2, 'eleven')}>eleven 2s</Late>} border={f >= turn ? C.blue : C.ink} size={56} start={w(2, 'groups') + i * 5} />
      ))}
      <Say x={1400} y={395} w={200} start={w(2, 'groups', 0, 16)} size={80} weight={900} color={C.muted}>…</Say>
      <Pl cx={960} y={560} start={w(2, 'groups')} color={SLATE} size={52}>184 groups</Pl>
      <Row x={960} y={680} tex={r`24^{184}`} size={100} start={turn + 10} />
    </>
  );
};

// ============================== s2-loop ==============================
const L24 = [24, 576, 1680, 1864, 208, 944, 392, 1312, 1128, 760];
const Loop24: SceneComponent = ({ scene }) => {
  const { w, end } = mk(scene);
  const s5 = w(2, 'keep');
  const starts = [-100, w(0, 'five hundred'), w(0, 'one', 0, 0, 0), w(1, 'one'), s5, s5 + 6, s5 + 12, s5 + 18, s5 + 24, s5 + 30];
  const o1 = scene.lines[1].from - 2;
  const o2 = scene.lines[2].from - 2;
  const o3 = scene.lines[3].from - 2;
  return (
    <>
      <Wheel color={C.blue} label="×24" labelSize={88} arrow="" loop={L24} cy={485} R={278} nr={65} fs={48} inside starts={starts} retStart={w(2, 'again')} hi={{ k: 3, start: w(3, 'step', 0, 4) }} />
      <Parts x={1000} y={170} size={56} out={o1} parts={[[r`24\times 24 = 576`, w(0, 'five hundred')]]} />
      <Parts x={1000} y={280} size={56} out={o1} parts={[[r`576\times 24 = 13824`, w(0, 'three')]]} />
      <Parts x={1000} y={390} size={56} out={o1} parts={[[r`13824 = 6\times 2024 + 1680`, w(0, 'one')]]} />
      <Parts x={1000} y={170} size={56} out={o2} parts={[[r`1680\times 24 = 40320`, w(1, 'four')]]} />
      <Parts x={1000} y={280} size={56} out={o2} parts={[[r`40320 = 19\times 2024 + 1864`, w(1, 'one')]]} />
      <Parts x={1000} y={170} size={56} out={o3} parts={[[r`760\times 24 = 18240`, w(2, 'step')]]} />
      <Parts x={1000} y={280} size={56} out={o3} parts={[[r`18240 = 9\times 2024 + 24`, w(2, 'twenty four')]]} />
      <Parts x={1000} y={170} size={60} parts={[[r`184 = 18\times 10 + 4`, w(3, 'eighteen', 0, -10)]]} />
      <Pl cx={1400} y={290} start={w(3, 'same')} color={OKG} size={60}>E  1864 ✓</Pl>
      <Pl cx={1400} y={560} start={w(4, 'close')} color={C.blue} size={52}>2048 is close to 2024</Pl>
      <Chime at={end(3)} />
    </>
  );
};

// ============================== traps ==============================
type Cell = { txt: string; st: 'ok' | 'bad' | 'grey'; at: number };
const TX = 80;
const TY = 130;
const TW = [340, 260, 260, 260];
const ROWH = 92;
const TRow: React.FC<{ i: number; label: string; start: number; cells: Cell[]; need?: boolean }> = ({ i, label, start, cells, need }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  if ((s.opacity as number) <= 0.01) return null;
  const col = (st: Cell['st']) => (st === 'ok' ? OKG : st === 'bad' ? RED : GREYT);
  return (
    <div style={{ position: 'absolute', left: TX, top: TY + 66 + i * ROWH, width: TW.reduce((a, b) => a + b, 0), height: ROWH - 8, display: 'flex', alignItems: 'center', boxSizing: 'border-box', borderRadius: 16, background: need ? C.violetSoft : '#fff', border: `3px solid ${need ? 'transparent' : C.line}`, fontSize: 54, fontWeight: 900, opacity: s.opacity, transform: s.transform as string, whiteSpace: 'nowrap' }}>
      <div style={{ width: TW[0], textAlign: 'center', color: need ? C.violet : C.ink }}>{label}</div>
      {cells.map((c, k) => (
        <div key={k} style={{ width: TW[k + 1], textAlign: 'center', color: need ? C.violet : col(c.st), opacity: ease(f, c.at, 8) }}>
          {c.txt}
          {c.st === 'ok' ? ' ✓' : c.st === 'bad' ? ' ✗' : ''}
        </div>
      ))}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const f = useCurrentFrame();
  const hs = fadeUp(f, 6);
  const ry = (i: number) => TY + 66 + i * ROWH - 2;
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: TW.reduce((a, b) => a + b, 0), height: 62, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, borderBottom: `4px solid ${C.line}`, opacity: hs.opacity, transform: hs.transform as string }}>
        <div style={{ width: TW[0], textAlign: 'center', color: C.muted }}>choice</div>
        {DK.map((m, i) => (
          <div key={m} style={{ width: TW[i + 1], textAlign: 'center', color: COL[m] }}>÷{m}</div>
        ))}
      </div>
      <TRow i={0} label="need" need start={w(0, 'need', 0, -8)} cells={[{ txt: '0', st: 'grey', at: w(0, 'zero') }, { txt: '5', st: 'grey', at: w(0, 'five') }, { txt: '1', st: 'grey', at: w(0, 'and one', 1) }]} />
      <TRow i={1} label="A  16" start={w(1, 'a')} cells={[{ txt: '0', st: 'ok', at: w(1, 'eight') }, { txt: '5', st: 'ok', at: w(1, 'eleven') }, { txt: '16', st: 'bad', at: w(1, 'leaves') }]} />
      <TRow i={2} label="B  24" start={w(2, 'b')} cells={[{ txt: '0', st: 'ok', at: w(2, 'eight') }, { txt: '2', st: 'bad', at: w(2, 'leaves') }, { txt: '1', st: 'ok', at: w(2, 'twenty three') }]} />
      <TRow i={3} label="C  93" start={w(3, 'c')} cells={[{ txt: '5', st: 'bad', at: w(3, 'forgot') }, { txt: '5', st: 'ok', at: w(3, 'get') }, { txt: '1', st: 'ok', at: w(3, 'get', 0, 8) }]} />
      <TRow i={4} label="D  1288" start={w(5, 'd')} cells={[{ txt: '0', st: 'ok', at: w(5, 'd', 0, 10) }, { txt: '1', st: 'bad', at: w(5, 'one') }, { txt: '0', st: 'bad', at: w(5, 'zero') }]} />
      <Row x={1260} y={ry(1) + 4} tex={r`16 = 2\times 8`} size={56} start={w(1, 'eight')} out={scene.lines[4].from - 2} />
      <Row x={1260} y={ry(2) + 4} tex={r`24 = 11\times 2 + 2`} size={56} start={w(2, 'leaves')} out={scene.lines[4].from - 2} />
      <Row x={1260} y={ry(3) + 4} tex={r`93 = 11\times 8 + 5`} size={56} start={w(3, 'forgot')} out={scene.lines[4].from - 2} />
      <Row x={1260} y={ry(4) + 4} tex={r`1288 = 117\times 11 + 1`} size={52} start={w(5, 'one')} />
      <Row x={1260} y={ry(4) + 84} tex={r`1288 = 56\times 23`} size={52} start={w(5, 'zero')} />
      <Bx x={1260} y={260} w={260} h={110} text="odd ✗" border={RED} color={RED} size={60} start={w(4, 'odd')} />
      <Bx x={1560} y={260} w={260} h={110} text="even ✓" border={OKG} color={OKG} size={60} start={w(4, 'even', 0, 0, 3)} />
      <Pl cx={1540} y={400} start={w(4, 'even', 0, 0, 0)} color={SLATE} size={48}>even − even = even</Pl>
    </>
  );
};

// ============================== variant ==============================
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start}>
    <div style={{ padding: '24px 40px', textAlign: 'center' }}>
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex={r`2^{{\color{#3b82f6}1000}}\div 2024\to \text{remainder ?}`} size={size} /></span>
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const f = useCurrentFrame();
  const WX = [340, 960, 1580];
  const a = w(1, 'eight');
  const wheels = [L11, L23];
  const bases = [w(1, 'clues', 0, 8), w(1, 'clues', 0, 18)];
  const lp = ease(f, w(1, 'clues'), 12);
  return (
    <>
      <VCard x={260} y={130} w={1400} size={88} start={w(0, 'power')} />
      {lp > 0.01 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lp }}>
          {[180, 310, 440].map((x) => <circle key={x} cx={x} cy={560} r={30} fill={`${T8}55`} stroke={T8} strokeWidth={6} />)}
          {[217, 347].map((x) => (
            <g key={x}>
              <line x1={x} y1={560} x2={x + 38} y2={560} stroke={T8} strokeWidth={5} strokeLinecap="round" />
              <polygon points={`${x + 56},560 ${x + 38},550 ${x + 38},570`} fill={T8} />
            </g>
          ))}
          <path d="M 470 538 C 560 480, 560 640, 486 590" fill="none" stroke={T8} strokeWidth={5} strokeLinecap="round" />
          <polygon points="470,581 491,580 482,599" fill={T8} />
        </svg>
      )}
      <Chp cx={WX[0]} y={740} color={T8} start={a} size={48}>stays 0</Chp>
      {wheels.map((L, i) => (
        <div key={i}>
          <Wheel color={i === 0 ? T11 : T23} label="" loop={L} cx={WX[i + 1]} cy={560} R={130} nr={[16, 14][i]} starts={L.map((_, k) => bases[i] + k * 2)} retStart={bases[i] + L.length * 2 + 6} plain />
          <Chp cx={WX[i + 1]} y={740} color={i === 0 ? T11 : T23} start={w(1, i === 0 ? 'eleven' : 'twenty three')} size={48}>{L.length} steps</Chp>
        </div>
      ))}
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={200} w={1130} size={60} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VX = [190, 410, 630, 850, 1070];
const VN = ['12', '265', '518', '771', '1024'];
const VR = [4, 1, 6, 3, 0];
const VSol: SceneComponent = ({ scene }) => {
  const { w, end } = mk(scene);
  const f = useCurrentFrame();
  const o3 = scene.lines[3].from;
  const remAt = [w(3, 'leaves four', 1), w(3, 'one'), w(3, 'six'), w(3, 'three'), w(3, 'zero')];
  const fillAt = (j: number) => (j === 0 ? w(2, 'twelve') : j === 4 ? w(4, 'get one', 1) - 2 : w(4, 'jumps') + (j - 1) * 12);
  return (
    <>
      <Dock vals={['0', '1', '12']} starts={[w(0, 'leaves zero', 1), w(0, 'leaves one', 1), w(1, 'twelve')]} />
      <Row x={80} y={130} tex={r`1000 = 100\times 10`} size={56} start={w(0, 'exactly')} out={o3} />
      <Row x={80} y={215} tex={r`1000 = 90\times 11 + 10`} size={56} start={w(1, 'ninety')} out={o3} />
      <Row x={80} y={300} tex={r`12 = 11 + 1`} size={56} start={w(2, 'twelve')} out={o3} />
      <Wheel color={T23} dark label="÷23" labelSize={72} loop={L23} arrow="" inside cx={1560} cy={525} R={250} nr={42} fs={48} starts={L23.map((_, k) => w(1, 'one', 0, 6 + k * 3))} retStart={w(1, 'one', 0, 42)} hi={{ k: 9, start: w(1, 'step') }} />
      {VN.map((n, j) => {
        const filled = f >= fillAt(j);
        const last = j === 4;
        return (
          <div key={j}>
            <Bx x={VX[j] - 90} y={500} w={180} h={110} text={filled ? n : ''} border={filled && last ? OKG : filled ? C.ink : C.muted} fill={filled && last ? OKG : '#fff'} color={filled && last ? '#fff' : C.ink} size={56} start={j === 0 ? w(2, 'twelve') : remAt[j] - 6} dashed={!filled} />
            <Chp cx={VX[j]} y={630} color={T8} start={remAt[j]} size={52}>{VR[j]}</Chp>
          </div>
        );
      })}
      <Badge cx={VX[0] - 95} cy={495} start={w(2, 'eleven')} color={T11} text="✓" d={60} />
      <Badge cx={VX[0] + 95} cy={495} start={w(2, 'twelve') + 8} color={T23} text="✓" d={60} />
      {[1, 2, 3, 4].map((j) => (
        <Fx key={j} start={remAt[j] - 6}>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
            <path d={`M ${VX[j - 1] + 30} 490 Q ${(VX[j - 1] + VX[j]) / 2} 410 ${VX[j] - 30} 490`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            <polygon points={`${VX[j] - 30},490 ${VX[j] - 50},480 ${VX[j] - 44},502`} fill={C.ink} />
            <text x={(VX[j - 1] + VX[j]) / 2} y={430} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>+253</text>
          </svg>
        </Fx>
      ))}
      <Row x={80} y={130} tex={r`4\times 253 = 1012`} size={56} start={w(4, 'four')} />
      <Parts x={80} y={215} size={56} parts={[[r`1012 + 12 =`, w(4, 'add')], [cOK('1024'), w(4, 'get one', 1) - 2]]} />
      <Pl cx={640} y={730} start={w(4, 'get one', 1) - 2} color={OKG} size={56}>remainder 1024</Pl>
      <Chime at={end(4)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const { w, t } = mk(scene);
  const f = useCurrentFrame();
  const bx = (v: number) => 260 + 1400 * (v / 2023);
  return (
    <>
      <Card x={160} y={130} w={1600} h={150} start={t(0, 0.1)} color={C.violet}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={`2024 = ${c8('8')}\\cdot ${c11('11')}\\cdot ${c23('23')}`} size={84} />
        </div>
      </Card>
      <Say x={960} y={290} w={100} start={w(0, 'find')} size={64} weight={900} color={C.muted} align="center">↓</Say>
      <Chp cx={480} y={380} color={T8} start={w(0, 'each')} size={60}>÷8 → 0</Chp>
      <Chp cx={960} y={380} color={T11} start={w(0, 'each', 0, 6)} size={60}>÷11 → 5</Chp>
      <Chp cx={1440} y={380} color={T23} start={w(0, 'each', 0, 12)} size={60}>÷23 → 1</Chp>
      <Bx x={260} y={620} w={1400} h={36} border={C.line} fill={C.card} start={w(1, 'then')} />
      <Say x={260} y={670} w={200} start={w(1, 'then')} size={52} weight={900} align="center">0</Say>
      <Say x={1660} y={670} w={200} start={w(1, 'then')} size={52} weight={900} align="center">2023</Say>
      <div style={{ position: 'absolute', left: bx(1864) - 12, top: 605, width: 24, height: 66, borderRadius: 12, background: OKG, opacity: ease(f, w(1, 'fits'), 10) }} />
      <Pl cx={bx(1864)} y={520} start={w(1, 'fits')} color={OKG} size={64}>1864</Pl>
      <Pl cx={960} y={760} start={w(1, 'all')} color={OKG} size={56}>fits all three ✓</Pl>
      <SignOff start={w(2, 'happy')} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-plan': Plan,
  's1-eight': Eight,
  's1-eleven': Eleven,
  's1-twentythree': TwentyThree,
  's1-match': Match,
  's1-jump': Jump,
  's2-chunks': Chunks,
  's2-loop': Loop24,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Odd or</span>, <span key="b" style={{ color: C.red }}>Even?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex="2^{2024}" size={220} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 10 }}>
        <div style={{ background: T23, color: C.ink, borderRadius: 999, padding: '4px 36px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>÷ 2024</div>
        <div style={{ width: 130, height: 130, boxSizing: 'border-box', border: `8px dashed ${C.violet}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: C.violet }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
