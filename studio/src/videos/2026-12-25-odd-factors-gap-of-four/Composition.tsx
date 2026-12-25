import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-odd-factors-gap-of-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // first factor x + y
const VIO = '#7b61ff'; // second factor x + 5y
const ORG = '#f59e0b'; // gap 4y
const OK = C.green;
const RED = '#ef4343';
const cg = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const cv = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const co = (s: string) => T`\textcolor{#f59e0b}{${s}}`;
const cr = (s: string) => T`\textcolor{#ef4343}{${s}}`;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Straight horizontal bracket with a label above it. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = C.ink, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xe = lerp(x1, x2, ease(f, start, 14));
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + 16} L${x1},${y} L${xe},${y} M${xe},${y + 16} L${xe},${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={fade(f, start, end)} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 10, transform: 'translate(-50%, -100%)', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <Ov>
      <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={p}>
        <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
        <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
      </g>
    </Ov>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <Ov>
      <path d={`M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}`} fill="none" stroke={OK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </Ov>
  );
};


// ---------- shared pieces ----------
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = (p) => (
  <Label {...p} />
);

const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)) }}>{children}</div>;
};

/** Colored soft box with a Tex label. */
const TagBox: React.FC<{ x: number; y: number; tex: string; color: string; start: number; end?: number; size?: number; w?: number; center?: boolean }> = ({ x, y, tex, color, start, end = INF, size = 52, w, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, background: '#fff', border: `6px solid ${color}`, borderRadius: 22, padding: '4px 22px', whiteSpace: 'nowrap', opacity: fade(f, start, end), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- shared pieces ----------
const CHOICES = ['15', '20', '28', '30', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; litAt?: number; lit?: number; size?: number }> = ({ x, y, starts, litAt = INF, lit = 3, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const on = i === lit && f >= litAt;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.73, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

const EQ = T`x^2+6xy+5y^2=2025`;
const EQ96 = T`x^2+6xy+5y^2=96`;
const QCard: React.FC<{ eq: string; narrow?: boolean; tp: number; te: number; mk?: number; children: React.ReactNode }> = ({ eq, narrow = false, tp, te, mk = INF, children }) => {
  const f = useCurrentFrame();
  const w = narrow ? 1290 : 1720;
  const x = narrow ? 60 : 100;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 120, width: w, height: 400, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, Math.min(tp, te) - 4, 10) }} />
      <div style={{ position: 'absolute', left: x + 50, top: 150, width: w - 100, fontSize: 48, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, tp, 10) }}>{children}</div>
      <div style={{ position: 'absolute', left: x, top: 350, width: w, textAlign: 'center', ...fadeUp(f, te, 10) }}>
        <span style={{ fontSize: 80 }}><Mark on={mk}><Tex tex={eq} size={80} /></Mark></span>
      </div>
    </>
  );
};
const QText: React.FC<{ u1?: number; u2?: number }> = ({ u1 = INF, u2 = INF }) => {
  const f = useCurrentFrame();
  const u = (s: number): React.CSSProperties => ({ textDecoration: f >= s ? 'underline' : 'none', textDecorationColor: ORG, textDecorationThickness: 7, textUnderlineOffset: 8 });
  return (
    <>
      How many <span style={u(u1)}>ordered pairs</span> (x, y) of <span style={u(u2)}>integers</span> satisfy this equation?
    </>
  );
};

/** (x+y)(x+5y) in two coloured boxes. k scales the row. */
const Fac: React.FC<{ x: number; y: number; k: number; start: number; end?: number; tagAt?: number; tags?: [string, string]; tail?: string }> = ({ x, y, k, start, end = INF, tagAt = INF, tags = ['first', 'second'], tail = '=2025' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const box = (w: number, tex: string, col: string, bg: string, tag: string) => (
    <div style={{ position: 'relative', width: w, height: 100 * k, boxSizing: 'border-box', border: `${6 * k}px solid ${col}`, background: bg, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={64 * k} color={col} />
      {f >= tagAt && <div style={{ position: 'absolute', left: '50%', top: 100 * k + 4, transform: `translateX(-50%) scale(${pop(f, tagAt)})`, background: col, color: '#fff', borderRadius: 999, padding: '0 26px', fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>{tag}</div>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22 * k, opacity: fade(f, start, end), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})`, transformOrigin: '0 50%' }}>
      {box(300 * k, T`(x+y)`, GRN, 'rgba(12,194,129,0.14)', tags[0])}
      {box(400 * k, T`(x+5y)`, VIO, 'rgba(123,97,255,0.14)', tags[1])}
      <Tex tex={tail} size={64 * k} />
    </div>
  );
};

/** A strip of full 4-blocks plus leftover unit squares. */
const Blocks: React.FC<{ x: number; y: number; full: number; left: number; color: string; u?: number; start: number; end?: number; leftOut?: number }> = ({ x, y, full, left, color, u = 40, start, end = INF, leftOut = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bw = 4 * u + 12;
  const out = ease(f, leftOut, 14);
  const unit = (px: number, key: string, col: string, dy = 0, o = 1) => (
    <div key={key} style={{ position: 'absolute', left: px, top: dy, width: u, height: u, boxSizing: 'border-box', borderRadius: 8, background: `${col}55`, border: `4px solid ${col}`, opacity: o }} />
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: u, opacity: ease(f, start, 10) }}>
      {Array.from({ length: full }, (_, b) => (
        <div key={b}>
          <div style={{ position: 'absolute', left: b * (bw + 14) - 6, top: -6, width: bw + 12, height: u + 12, boxSizing: 'border-box', border: `3px solid ${C.ink}`, borderRadius: 14 }} />
          {[0, 1, 2, 3].map((i) => unit(b * (bw + 14) + i * (u + 4), `u${b}${i}`, color))}
        </div>
      ))}
      {Array.from({ length: left }, (_, j) => unit(full * (bw + 14) + j * (u + 4), `l${j}`, out > 0 ? RED : color, 70 * out, 1 - out))}
    </div>
  );
};

const circ = (cx: number, cy: number, col: string, st: number, f: number, ok: boolean) => (f >= st ? (
  <svg width={64} height={64} viewBox="0 0 46 46" style={{ position: 'absolute', left: cx - 32, top: cy - 32, transform: `scale(${pop(f, st)})` }}>
    <circle cx={23} cy={23} r={23} fill={col} />
    <path d={ok ? 'M12 24 L20 32 L35 15' : 'M14 14 L32 32 M32 14 L14 32'} stroke="#fff" strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
) : null);

// ---------- intro ----------
const STEPS: [number, number][] = [[3, 675], [5, 405], [25, 81]];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const k = f < S(0, 0.34) ? 0 : f < S(0, 0.67) ? 1 : 2;
  const [a, b] = STEPS[k];
  const card = (v: number, col: string) => (
    <div style={{ minWidth: 230, height: 130, boxSizing: 'border-box', padding: '0 34px', border: `8px solid ${col}`, background: '#fff', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, color: col, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>{v}</div>
  );
  return (
    <>
      <Eq x={960} y={50} center tex="2025" start={-99} size={140} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, fontSize: 88, fontWeight: 900 }}>
        {card(a, GRN)}<span>×</span>{card(b, VIO)}
      </div>
      <Eq x={960} y={430} center tex={T`675-3=672=4\times168`} start={S(1, 0.1)} size={64} />
      <Eq x={960} y={540} center tex={T`405-5=400=4\times100`} start={S(1, 0.4)} size={64} />
      <Eq x={960} y={650} center tex={T`81-25=56=4\times14`} start={S(1, 0.7)} size={64} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard eq={EQ} tp={-99} te={-99} mk={S(1, 0.4)}><QText u1={S(0, 0.45)} u2={S(0, 0.8)} /></QCard>
      <ChoiceRow x={150} y={620} starts={[S(2, 0.05), S(2, 0.25), S(2, 0.45), S(2, 0.65), S(2, 0.85)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const nx = (v: number) => 960 + 190 * v;
  return (
    <>
      <Eq x={960} y={90} center tex={EQ} start={-99} size={72} />
      <Pill x={960} y={230} center start={S(0, 0.1)} color={C.ink} size={52} soft>all integers</Pill>
      <Ov>
        <line x1={nx(-4.4)} y1={400} x2={nx(4.4)} y2={400} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => {
          const st = v < 0 ? S(0, 0.2 + (v + 4) * 0.06) : v === 0 ? S(0, 0.6) : S(0, 0.7 + v * 0.06);
          const col = v < 0 ? VIO : v === 0 ? ORG : GRN;
          return f >= st ? <circle key={v} cx={nx(v)} cy={400} r={22 * pop(f, st)} fill={col} /> : null;
        })}
      </Ov>
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
        <Label key={v} x={nx(v)} y={440} center start={v < 0 ? S(0, 0.2 + (v + 4) * 0.06) : v === 0 ? S(0, 0.6) : S(0, 0.7 + v * 0.06)} size={52} color={C.ink}>{v < 0 ? `−${-v}` : String(v)}</Label>
      ))}
      <Eq x={520} y={590} center tex={T`(x,y)=(1,2)`} start={S(1, 0.3)} size={64} />
      <Eq x={960} y={585} center tex={T`\ne`} start={S(1, 0.45)} size={96} />
      <Eq x={1400} y={590} center tex={T`(x,y)=(2,1)`} start={S(1, 0.55)} size={64} />
      <Pill x={960} y={740} center start={S(1, 0.75)} color={C.ink} size={46} soft>order matters: just an example</Pill>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard eq={EQ} narrow tp={-99} te={-99}><QText /></QCard>
    <ChoiceRow x={60} y={600} starts={[-99, -99, -99, -99, -99]} size={48} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard eq={EQ96} narrow tp={-99} te={-99}>How many ordered pairs (x, y) of integers?</QCard>
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: factor ----------
const Sol1Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l2 = S(2, 0);
  const piece = (x: number, y: number, w: number, h: number, col: string, st: number) => (f >= st ? (
    <div key={`${x}-${y}`} style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: `${col}33`, border: `4px solid ${col}`, borderRadius: 6, opacity: ease(f, st, 10) }} />
  ) : null);
  return (
    <>
      <Eq x={100} y={140} tex={T`x^2+6x+5`} start={S(0, 0.25)} end={l2} size={80} />
      <Pill x={100} y={265} start={S(0, 0.6)} end={l2} color={C.muted} size={48} soft>imagine y = 1</Pill>
      <Eq x={100} y={380} tex={T`1\times5=5`} start={S(1, 0.15)} end={l2} size={72} />
      <Eq x={560} y={380} tex={T`1+5=6`} start={S(1, 0.4)} end={l2} size={72} />
      <Eq x={680} y={140} tex={T`=(x+1)(x+5)`} start={S(1, 0.65)} end={l2} size={80} />
      <Eq x={100} y={140} tex={T`x^2+6xy+5y^2=${cg('(x+y)')}${cv('(x+5y)')}`} start={S(2, 0.1)} size={64} />
      <Tick x={1300} y={178} start={S(3, 0.9)} r={30} />
      {piece(1040, 330, 240, 240, C.muted, S(3, 0.05))}
      <Eq x={1160} y={450} center tex={T`x^2`} start={S(3, 0.05)} size={72} />
      {[0, 1, 2, 3, 4].map((i) => piece(1280 + 56 * i, 330, 56, 240, VIO, S(3, 0.15 + 0.04 * i)))}
      {piece(1040, 570, 240, 56, GRN, S(3, 0.35))}
      {[0, 1, 2, 3, 4].map((i) => piece(1280 + 56 * i, 570, 56, 56, ORG, S(3, 0.45 + 0.04 * i)))}
      <Brace x1={1040} x2={1560} y={318} start={S(3, 0.3)} color={VIO} label={<Tex tex={T`x+5y`} size={56} color={VIO} />} />
      <Eq x={1420} y={450} center tex={T`5xy`} start={S(3, 0.3)} size={56} color={VIO} />
      <Eq x={985} y={575} center tex={T`xy`} start={S(3, 0.4)} size={56} color={GRN} />
      <Ov>
        <path d="M1585,330 L1600,330 L1600,626 L1585,626" fill="none" stroke={GRN} strokeWidth={6} strokeLinecap="round" opacity={ease(f, S(3, 0.2), 12)} />
        <path d="M1280,645 L1280,660 L1560,660 L1560,645" fill="none" stroke={ORG} strokeWidth={6} strokeLinecap="round" opacity={ease(f, S(3, 0.5), 12)} />
      </Ov>
      <Eq x={1420} y={672} center tex={T`5y^2`} start={S(3, 0.5)} size={56} color={ORG} />
      <Eq x={1625} y={420} tex={T`x+y`} start={S(3, 0.2)} size={60} color={GRN} />
      <Eq x={100} y={520} tex={T`5xy+xy=6xy`} start={S(3, 0.55)} size={80} />
      <Label x={560} y={760} start={S(3, 0.2)} size={42} color={C.muted}>picture: positive sizes; the algebra works for all integers</Label>
    </>
  );
};

// ---------- solution 1: back to x and y ----------
const Sol1Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l5 = S(5, 0);
  const pulse = f >= l5 ? 1 + 0.06 * Math.sin(((f - l5) / 30) * Math.PI * 3) : 1;
  const tx = T`(\textcolor{#ef4343}{\cancel{x}}+5y)-(\textcolor{#ef4343}{\cancel{x}}+y)=${co('4y')}`;
  return (
    <>
      <Fac x={120} y={135} k={0.85} start={-99} tagAt={S(0, 0.3)} />
      <Eq x={120} y={320} tex={T`(x+5y)-(x+y)=4y`} start={S(1, 0.1)} end={S(1, 0.55)} size={72} />
      <Eq x={120} y={320} tex={tx} start={S(1, 0.55)} size={72} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: '350px 480px' }}>
        <TagBox x={100} y={430} tex={T`y=\dfrac{\text{second}-\text{first}}{4}`} color={ORG} start={S(2, 0.1)} size={60} />
      </div>
      <TagBox x={1000} y={450} tex={T`x=\text{first}-y`} color={GRN} start={S(2, 0.5)} size={60} />
      <Fade to={l5}>
        <Eq x={100} y={650} tex={T`3\times675=2025`} start={S(3, 0.1)} size={56} />
        <Eq x={620} y={650} tex={T`675-3=672`} start={S(3, 0.4)} size={56} />
        <Eq x={1120} y={650} tex={T`y=672\div4=168`} start={S(3, 0.7)} size={56} color={ORG} />
        <Eq x={100} y={760} tex={T`x=3-168=-165`} start={S(4, 0.15)} size={56} />
        <TagBox x={760} y={750} tex={T`(-165,168)`} color={GRN} start={S(4, 0.5)} size={56} />
        <Tick x={1220} y={795} start={S(4, 0.75)} r={30} />
      </Fade>
      <Pill x={790} y={470} start={S(5, 0.15)} color={ORG} size={52}>÷ 4</Pill>
      <Eq x={100} y={650} tex={T`y=\dfrac{\text{gap }6}{4}=1.5`} start={S(5, 0.35)} size={72} />
      <Cross x={820} y={710} start={S(5, 0.6)} />
      <Pill x={940} y={680} start={S(5, 0.65)} color={RED} size={52}>would be lost</Pill>
    </>
  );
};

// ---------- solution 1: why the gap is a multiple of 4 ----------
const Sol1Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l3 = S(3, 0), l5 = S(5, 0);
  const col2 = (x0: number, left: number, st: number, lab: string) => (
    <>
      <Pill x={x0} y={130} start={st} end={l5} color={C.ink} size={56} soft>{lab}</Pill>
      <Blocks x={x0} y={250} full={2} left={left} color={GRN} u={34} start={st} end={l5} leftOut={S(3, 0.5)} />
      <Blocks x={x0} y={330} full={3} left={left} color={VIO} u={34} start={st} end={l5} leftOut={S(3, 0.5)} />
    </>
  );
  return (
    <>
      <Fade to={l3}>
        <Eq x={100} y={125} tex={T`\text{first}\times\text{second}=2025`} start={-99} size={60} />
        <Pill x={1050} y={127} start={S(0, 0.15)} color={C.ink} size={44} soft>both positive, both odd</Pill>
        <Label x={100} y={238} start={S(0, 0.3)} size={48} color={GRN}>first</Label>
        <Label x={100} y={338} start={S(0, 0.3)} size={48} color={VIO}>second</Label>
        <Blocks x={330} y={240} full={3} left={1} color={GRN} start={S(0, 0.3)} />
        <Blocks x={330} y={340} full={3} left={3} color={VIO} start={S(0, 0.45)} />
        <Pill x={1130} y={232} start={S(0, 0.7)} color={GRN} size={46}>leaves 1</Pill>
        <Pill x={1130} y={332} start={S(0, 0.85)} color={VIO} size={46}>leaves 3</Pill>
        <Eq x={100} y={470} tex={T`(4a+1)(4b+3)=4(\dots)+3`} start={S(1, 0.1)} size={64} />
        <TagBox x={100} y={580} tex={T`1\times3=3`} color={ORG} start={S(1, 0.5)} size={56} />
        <Pill x={1330} y={475} start={S(1, 0.7)} color={ORG} size={46}>leaves 3</Pill>
        <Cross x={1230} y={505} start={S(2, 0.6)} r={36} />
        <Eq x={100} y={720} tex={T`2025=2024+1`} start={S(2, 0.1)} size={64} />
        <Eq x={780} y={720} tex={T`2024=4\times506`} start={S(2, 0.4)} size={64} />
        <Pill x={1400} y={728} start={S(2, 0.7)} color={OK} size={46}>leaves 1</Pill>
      </Fade>
      <Fade from={l3} to={l5}>
        {col2(100, 1, S(3, 0.1), '1 and 1')}
        {col2(1000, 3, S(3, 0.1), '3 and 3')}
        <Label x={380} y={420} center start={S(3, 0.7)} size={46} color={C.ink}>only full 4-blocks left</Label>
        <Label x={1300} y={420} center start={S(3, 0.8)} size={46} color={C.ink}>only full 4-blocks left</Label>
        <div style={{ position: 'absolute', left: 260, top: 520, width: 1400, height: 130, boxSizing: 'border-box', background: '#fff', border: `8px solid ${OK}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 56, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', transform: `scale(${pop(f, S(4, 0.15))})`, opacity: f >= S(4, 0.15) ? 1 : 0, boxShadow: '0 14px 40px rgba(33,196,93,0.25)' }}>
          gap = multiple of 4, so y is always an integer
        </div>
      </Fade>
      <Fade to={l5}><Tick x={1700} y={585} start={S(4, 0.5)} r={34} /></Fade>
      <Fade from={l5}>
        <Eq x={100} y={250} tex={T`(-3)\times(-675)=2025`} start={S(5, 0.1)} size={64} />
        <Eq x={100} y={400} tex={T`-675-(-3)=-672=4\times(-168)`} start={S(5, 0.4)} size={64} />
        <Tick x={1400} y={445} start={S(5, 0.8)} r={34} />
      </Fade>
    </>
  );
};

// ---------- solution 1: counting ----------
const DIV = [1, 3, 5, 9, 15, 25, 27, 45, 75, 81, 135, 225, 405, 675, 2025];
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l4 = S(4, 0), l5 = S(5, 0);
  const chip = (v: number, i: number, st: number, neg: boolean) => (
    <div key={`${neg}${v}`} style={{ ...fadeUp(f, st, 8), background: '#fff', border: `4px solid ${neg ? RED : GRN}`, borderRadius: 14, padding: neg ? '2px 10px' : '2px 14px', fontSize: 48, fontWeight: 800, color: neg ? RED : C.ink, whiteSpace: 'nowrap' }}>{neg ? '−' : ''}{v}</div>
  );
  return (
    <>
      <Eq x={100} y={125} tex={T`2025=3^4\times5^2`} start={S(0, 0.3)} size={80} />
      <Fade to={l5}>
        <Fade to={l4}>
        <Eq x={120} y={245} tex={T`3^4`} start={S(1, 0.05)} size={64} color={GRN} />
        <Eq x={120} y={365} tex={T`5^2`} start={S(1, 0.4)} size={64} color={VIO} />
        {[0, 1, 2, 3, 4].map((i) => <TagBox key={`a${i}`} x={330 + 130 * i} y={240} tex={`${i}`} color={GRN} start={S(1, 0.1 + i * 0.07)} size={56} w={110} />)}
        {[0, 1, 2].map((i) => <TagBox key={`b${i}`} x={330 + 130 * i} y={360} tex={`${i}`} color={VIO} start={S(1, 0.45 + i * 0.07)} size={56} w={110} />)}
        <Pill x={1050} y={245} start={S(1, 0.35)} color={GRN} size={46} soft>5 choices</Pill>
        <Pill x={780} y={365} start={S(1, 0.8)} color={VIO} size={46} soft>3 choices</Pill>
        </Fade>
        <Fade to={l4}>
          <Eq x={100} y={440} tex={T`5\times3=15`} start={S(2, 0.1)} size={90} />
          <Eq x={780} y={450} tex={T`675\to3`} start={S(2, 0.45)} size={72} />
          <Pill x={1150} y={460} start={S(2, 0.55)} color={VIO} size={48}>forced</Pill>
          <Pill x={1500} y={460} start={S(3, 0.6)} color={RED} size={56}>+ 15</Pill>
        </Fade>
        <div style={{ position: 'absolute', left: 100, top: 560, display: 'flex', gap: 10 }}>{DIV.map((v, i) => chip(v, i, S(2, 0.55 + i * 0.03), false))}</div>
        <div style={{ position: 'absolute', left: 100, top: 680, width: 1700, display: 'flex', flexWrap: 'wrap', gap: 8 }}>{DIV.map((v, i) => chip(v, i, S(3, 0.1 + i * 0.04), true))}</div>
      </Fade>
      <Eq x={100} y={330} tex={T`15+15=`} start={l4 + 4} size={130} />
      <Label x={820} y={330} start={l4 + 4} end={l5} size={130} color={C.muted} weight={900}>?</Label>
      <Fade from={l5}>
        <Eq x={820} y={330} tex="30" start={l5 + 2} size={130} color={OK} />
        <ChoiceRow x={150} y={620} starts={[-99, -99, -99, -99, -99]} litAt={l5 + 6} lit={3} />
      </Fade>
      <Chime start={at(scene, 5, 0.85)} />
    </>
  );
};

// ---------- solution 2: complete the square ----------
const Sol2Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const O = { x: 1180, y: 730 }, A = { x: 1540, y: 730 }, B = { x: 1180, y: 506 };
  const p = ease(f, S(4, 0.1), 20);
  return (
    <>
      <Eq x={100} y={130} tex={T`(x+3y)^2`} start={S(0, 0.3)} size={80} />
      <Eq x={560} y={130} tex={T`=x^2+6xy+9y^2`} start={S(1, 0.2)} size={72} />
      <Pill x={1250} y={140} start={S(1, 0.4)} end={S(3, 0)} color={ORG} size={50} soft>9y² vs 5y²</Pill>
      <Eq x={100} y={260} tex={T`x^2+6xy+5y^2=(x+3y)^2-4y^2`} start={S(1, 0.6)} size={64} />
      <Eq x={100} y={380} tex={T`(x+3y)^2-4y^2=2025`} start={S(2, 0.1)} size={64} />
      <Eq x={100} y={480} tex={T`(x+3y)^2=2025+4y^2`} start={S(2, 0.4)} size={64} />
      <Eq x={100} y={580} tex={T`(x+3y)^2=45^2+(2y)^2`} start={S(2, 0.7)} size={64} />
      <Pill x={1250} y={380} start={S(3, 0.3)} end={S(4, 0)} color={C.ink} size={56} soft><Tex tex={T`c^2=a^2+b^2`} size={56} /></Pill>
      <Ov>
        {p > 0 && (
          <>
            <path d={`M${O.x},${O.y} L${lerp(O.x, A.x, p)},${O.y}`} stroke={C.ink} strokeWidth={9} strokeLinecap="round" fill="none" />
            <path d={`M${O.x},${O.y} L${O.x},${lerp(O.y, B.y, p)}`} stroke={ORG} strokeWidth={9} strokeLinecap="round" fill="none" />
            <path d={`M${B.x},${B.y} L${lerp(B.x, A.x, p)},${lerp(B.y, A.y, p)}`} stroke={C.blue} strokeWidth={9} strokeLinecap="round" fill="none" opacity={p} />
            <path d={`M${O.x + 36},${O.y} L${O.x + 36},${O.y - 36} L${O.x},${O.y - 36}`} stroke={C.ink} strokeWidth={5} fill="none" opacity={p} />
          </>
        )}
      </Ov>
      <Label x={1360} y={742} center start={S(4, 0.4)} size={52} color={C.ink}>45</Label>
      <Eq x={1100} y={600} center tex={T`|2y|`} start={S(4, 0.55)} size={56} color={ORG} />
      <Eq x={1560} y={560} tex={T`|x+3y|`} start={S(4, 0.7)} size={56} color={C.blue} />
      <Pill x={1180} y={420} start={S(4, 0.85)} color={C.ink} size={44} soft>signs ignored</Pill>
    </>
  );
};

// ---------- solution 2: the seven triangles ----------
const L2P: [string, string, string, string][] = [
  ['1 · 2025', '1012', '1013', '506'], ['3 · 675', '336', '339', '168'], ['5 · 405', '200', '205', '100'], ['9 · 225', '108', '117', '54'],
  ['15 · 135', '60', '75', '30'], ['25 · 81', '28', '53', '14'], ['27 · 75', '24', '51', '12'],
];
const Sol2List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l4 = S(4, 0), l5 = S(5, 0);
  const O = { x: 1450, y: 770 }, A = { x: 1720, y: 770 }, B = { x: 1450, y: 602 };
  const flat = ease(f, S(4, 0.45), 20);
  const by = lerp(B.y, O.y, flat);
  const col = (x: number, y: number, s: string, st: number, color = C.ink, end = INF) => <Label key={`${x}${y}${s}`} x={x} y={y} start={st} end={end} size={48} color={color}>{s}</Label>;
  const glow = f >= S(2, 0.05);
  return (
    <>
      <Fade to={l5}>
        <Fade to={l4}><Label x={1250} y={140} start={S(0, 0.05)} size={48} color={C.blue}>h = hypotenuse = |x+3y|</Label></Fade>
        <Eq x={100} y={130} tex={T`h^2-(2y)^2=45^2`} start={S(0, 0.2)} size={60} />
        <Eq x={100} y={210} tex={T`(h-2y)(h+2y)=2025`} start={S(0, 0.55)} size={60} />
        <Eq x={100} y={290} tex={T`\text{gap}=(h+2y)-(h-2y)=2\cdot(2y)`} start={S(1, 0.1)} size={56} />
        {col(100, 375, 'pair', S(1, 0.3), C.muted)}{col(540, 375, '2y', S(1, 0.3), glow ? ORG : C.muted)}{col(880, 375, 'h', S(1, 0.3), C.muted)}{col(1080, 375, 'y', S(2, 0.2), ORG)}
        <Fade to={l4}>
          {L2P.map(([pr, a, h, y], i) => (
            <div key={pr}>
              {col(100, 435 + 58 * i, pr, S(1, 0.4 + i * 0.08))}
              {col(540, 435 + 58 * i, a, S(1, 0.4 + i * 0.08), glow ? ORG : C.ink)}
              {col(880, 435 + 58 * i, h, S(1, 0.4 + i * 0.08))}
              {col(1080, 435 + 58 * i, y, S(2, 0.25 + i * 0.07), ORG)}
            </div>
          ))}
        </Fade>
        <Fade from={S(4, 0.1)}>{col(100, 435, '45 · 45', S(4, 0.15))}{col(540, 435, '0', S(4, 0.15), ORG)}{col(880, 435, '45', S(4, 0.15))}{col(1080, 435, '0', S(4, 0.35), ORG)}</Fade>
        <Fade to={S(3, 0)}>
          <Label x={1250} y={290} start={S(2, 0.45)} size={44} color={C.ink}>y whole,</Label>
          <Label x={1250} y={345} start={S(2, 0.45)} size={44} color={C.ink}>so x = ±h − 3y is whole</Label>
        </Fade>
        <Pill x={1250} y={290} start={S(3, 0.1)} end={l4} color={ORG} size={48} soft>y = ±14, x + 3y = ±53</Pill>
        <Eq x={1250} y={205} tex={T`x=53-3\times14=11`} start={S(3, 0.3)} end={l4} size={52} />
        {[['(11, 14)', 1250, 370], ['(−95, 14)', 1560, 370], ['(95, −14)', 1250, 445], ['(−11, −14)', 1560, 445]].map(([t, x, y], i) => (
          <Label key={t as string} x={x as number} y={y as number} start={S(3, 0.35 + i * 0.1)} end={l4} size={52} color={C.ink}>{t}</Label>
        ))}
        <Eq x={1250} y={520} tex={T`7\times4=28`} start={S(3, 0.85)} end={l4} size={64} />
        {[['(45, 0)', 1250], ['(−45, 0)', 1560]].map(([t, x], i) => (
          <Label key={t as string} x={x as number} y={370} start={S(4, 0.3 + i * 0.15)} size={52} color={C.ink}>{t}</Label>
        ))}
        <Ov>
          {f >= S(3, 0.2) && (
            <>
              <path d={`M${O.x},${O.y} L${A.x},${O.y}`} stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none" />
              <path d={`M${O.x},${O.y} L${O.x},${by}`} stroke={ORG} strokeWidth={8} strokeLinecap="round" fill="none" />
              <path d={`M${O.x},${by} L${A.x},${A.y}`} stroke={C.blue} strokeWidth={8} strokeLinecap="round" fill="none" />
            </>
          )}
        </Ov>
        <Label x={1585} y={780} center start={S(3, 0.3)} size={48} color={C.ink}>45</Label>
        <Label x={1395} y={660} center start={S(3, 0.4)} end={S(4, 0.5)} size={48} color={ORG}>28</Label>
        <Label x={1640} y={640} start={S(3, 0.5)} end={S(4, 0.45)} size={48} color={C.blue}>53</Label>
      </Fade>
      <Fade from={l5}>
        <Eq x={100} y={260} tex={T`28+2=30`} start={S(5, 0.1)} size={120} />
        <Tick x={950} y={320} start={S(5, 0.6)} r={40} />
        <Pill x={100} y={520} start={S(6, 0.1)} color={GRN} size={54}>Factoring: faster here</Pill>
        <Pill x={100} y={640} start={S(6, 0.4)} color={C.blue} size={54}>Complete the square: factors hard to spot</Pill>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const dash = (x: number, y: number, t: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: y, border: `5px dashed ${RED}`, borderRadius: 18, padding: '2px 18px', background: 'rgba(239,67,67,0.06)', opacity: ease(f, st, 10), whiteSpace: 'nowrap' }}><Tex tex={t} size={52} color={RED} /></div>
  );
  const cards = [
    { x: 70, y: 120, l: 'A', v: '15', st: S(0, 0), body: (y: number) => (
      <>
        <Label x={110} y={y + 95} start={S(0, 0.25)} size={46} color={C.ink}>positive factors only</Label>
        <Eq x={110} y={y + 150} tex={T`5\times3=15`} start={S(0, 0.45)} size={64} />
        {f >= S(0, 0.7) && dash(110, y + 235, T`(-3)\times(-675)`, S(0, 0.7))}
      </>
    ) },
    { x: 990, y: 120, l: 'B', v: '20', st: S(1, 0), body: (y: number) => (
      <>
        <Eq x={1030} y={y + 100} tex={T`3^4\times5`} start={S(1, 0.15)} size={60} color={RED} />
        <Label x={1330} y={y + 112} start={S(1, 0.3)} size={44} color={RED}>one 5 missing</Label>
        <Eq x={1030} y={y + 172} tex={T`3^4\times5^2`} start={S(1, 0.45)} size={56} color={OK} />
        <Eq x={1030} y={y + 255} tex={T`5\times2=10`} start={S(1, 0.55)} size={56} />
        <Eq x={1420} y={y + 255} tex={T`10\times2=20`} start={S(1, 0.8)} size={56} />
      </>
    ) },
    { x: 70, y: 490, l: 'C', v: '28', st: S(2, 0), body: (y: number) => (
      <>
        <Eq x={110} y={y + 105} tex={T`30-2=28`} start={S(2, 0.25)} size={64} />
        {f >= S(2, 0.5) && dash(110, y + 210, T`(45,0)`, S(2, 0.5))}
        {f >= S(2, 0.65) && dash(420, y + 210, T`(-45,0)`, S(2, 0.65))}
      </>
    ) },
    { x: 990, y: 490, l: 'E', v: '60', st: S(3, 0), body: (y: number) => (
      <>
        <Eq x={1030} y={y + 105} tex={T`30\times2=60`} start={S(3, 0.2)} size={64} />
        <Label x={1030} y={y + 205} start={S(3, 0.55)} size={44} color={C.ink}>3 × 675 and 675 × 3 are already</Label>
        <Label x={1030} y={y + 257} start={S(3, 0.55)} size={44} color={C.ink}>both in the 30</Label>
      </>
    ) },
  ];
  return (
    <>
      {cards.map((c, i) => {
        if (f < c.st) return null;
        const o = 1 - 0.55 * ease(f, i < 3 ? cards[i + 1].st : INF, 10);
        return (
          <div key={c.l} style={{ position: 'absolute', inset: 0, opacity: o * ease(f, c.st, 8) }}>
            <div style={{ position: 'absolute', left: c.x, top: c.y, width: 860, height: 340, boxSizing: 'border-box', background: '#fff', border: `7px solid ${RED}`, borderRadius: 30, boxShadow: '0 8px 28px rgba(239,67,67,0.14)' }} />
            <Pill x={c.x + 30} y={c.y + 20} start={c.st} color={RED} size={52}>{c.l} · {c.v}</Pill>
            {c.body(c.y)}
          </div>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const VarQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard eq={EQ96} tp={S(1, 0.0)} te={S(0, 0.3)}>How many ordered pairs (x, y) of integers?</QCard>
      <Pill x={960} y={640} center start={S(0, 0.15)} color={VIO} size={72}>Your turn!</Pill>
    </>
  );
};

// ---------- variant solution ----------
const VP: [number, number, number][] = [[1, 96, 95], [2, 48, 46], [3, 32, 29], [4, 24, 20], [6, 16, 10], [8, 12, 4]];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const vx = (i: number) => 120 + 280 * i;
  const gapAt = [S(1, 0.15), S(1, 0.45), S(1, 0.75), S(2, 0.15), S(2, 0.55), S(3, 0.2)];
  const good = [false, false, false, true, false, true];
  const l5 = S(5, 0);
  const out: [string, string][][] = [
    [['(4, 24)', '(−1, 5)'], ['(24, 4)', '(29, −5)'], ['(−4, −24)', '(1, −5)'], ['(−24, −4)', '(−29, 5)']],
    [['(8, 12)', '(7, 1)'], ['(12, 8)', '(13, −1)'], ['(−8, −12)', '(−7, −1)'], ['(−12, −8)', '(−13, 1)']],
  ];
  return (
    <>
      <Eq x={100} y={115} tex={T`${cg('(x+y)')}${cv('(x+5y)')}=96`} start={S(0, 0.1)} size={72} />
      <Fade to={l5}>
        {VP.map(([a, b, g], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: vx(i), top: 250, width: 250, height: 110, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.ink}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, S(0, 0.25 + i * 0.1))})`, opacity: f >= S(0, 0.25 + i * 0.1) ? 1 : 0 }}>{a} · {b}</div>
            <Label x={vx(i) + 125} y={385} center start={gapAt[i]} size={52} color={good[i] ? OK : RED}>gap {g}</Label>
            {circ(vx(i) + 125, 500, good[i] ? OK : RED, gapAt[i] + 6, f, good[i])}
          </div>
        ))}
        <Pill x={1300} y={100} start={S(3, 0.5)} color={OK} size={52} soft>2 pairs</Pill>
        {out.map((row, r) => row.map(([fa, xy], i) => (
          <div key={`${r}${i}`} style={{ position: 'absolute', left: 60 + 450 * i, top: 550 + 145 * r, width: 430, height: 135, boxSizing: 'border-box', background: '#fff', border: `5px solid ${r === 0 ? GRN : VIO}`, borderRadius: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...fadeUp(f, S(4, 0.05 + r * 0.45 + i * 0.1), 10) }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{fa}</div>
            <Tex tex={xy.replace(/−/g, '-')} size={56} />
          </div>
        )))}
      </Fade>
      <Fade from={l5}>
        <Eq x={140} y={330} tex={T`2\times4=${cg('8')}`} start={S(5, 0.1)} size={140} />
        <Badge x={1300} y={420} value="8" start={S(5, 0.85)} r={110} />
      </Fade>
      <Chime start={at(scene, 5, 0.85)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fac x={160} y={130} k={1} start={-99} />
      <Pill x={160} y={330} start={S(0, 0.4)} color={GRN} size={52} soft>+ +</Pill>
      <Pill x={420} y={330} start={S(0, 0.6)} color={RED} size={52} soft>− −</Pill>
      <Eq x={160} y={460} tex={T`y=\dfrac{\text{gap}}{4}`} start={S(1, 0.1)} size={72} color={ORG} />
      <Eq x={700} y={480} tex={T`x=\text{first}-y`} start={S(1, 0.3)} size={72} />
      <Pill x={1250} y={480} start={S(1, 0.55)} color={C.ink} size={52} soft>integers?</Pill>
      <Tick x={1630} y={520} start={S(1, 0.8)} r={36} />
      <SignOff start={S(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-factor': Sol1Factor,
  'sol1-back': Sol1Back,
  'sol1-four': Sol1Four,
  'sol1-count': Sol1Count,
  'sol2-square': Sol2Square,
  'sol2-list': Sol2List,
  traps: Traps,
  variant: VarQ,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a rectangle of area 2025 with ? on two sides. No answer, no equation, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count Every', <span key="u" style={{ color: RED }}>Pair?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ fontSize: 96, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 460, height: 262, boxSizing: 'border-box', background: '#fff', border: `9px solid ${C.ink}`, borderRadius: 14, boxShadow: '0 10px 36px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900 }}>2025</div>
        <div style={{ fontSize: 96, fontWeight: 900, color: GRN, lineHeight: 1 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
