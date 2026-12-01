import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, StageSize } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-11-30-equal-output-fifth-powers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GA = '#0cc281'; // a
const GB = '#7b61ff'; // b
const GC = '#f59e0b'; // c
const RED = C.red;
const OK = C.green;
const MUT = C.muted;
const KCOL = C.ink;
const CH = [GA, GB, GC];
const CHL = ['a', 'b', 'c'];

const win = (f: number, start: number, end = INF, dur = 8) => ease(f, start, dur) * (1 - ease(f, end - dur, dur));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; y2?: number; moveAt?: number }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, y2, moveAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const yy = y2 === undefined ? y : y + (y2 - y) * ease(f, moveAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 44, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, background: bg, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** A pinned clue chip (white pill with a green outline) holding maths. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; color?: string; size?: number }> = ({ x, y, start, end = INF, tex, color = GA, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '4px 26px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** A token that flies from one point to another and fades into the target. */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; tex: string; color?: string; size?: number }> = ({ from, to, start, dur = 22, tex, color = GA, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + dur + 6) return null;
  const p = ease(f, start, dur);
  const o = interpolate(f, [start, start + 4, start + dur, start + dur + 6], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 60, opacity: o, background: color, borderRadius: 18, padding: '0 18px', color: '#fff', whiteSpace: 'nowrap', transform: `scale(${1 - 0.2 * p})` }}>
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

const Num: React.FC<{ x: number; y: number; n: string; start: number; color?: string }> = ({ x, y, n, start, color = GB }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: '50%', background: color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>
      {n}
    </div>
  );
};

const CHOICES = ['−15', '−5', '5', '9', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; ok?: { i: number; at: number } }> = ({ x, y, start, pulse, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        const good = ok && ok.i === i && f >= ok.at;
        return (
          <div key={i} style={{ position: 'relative', background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, start(i), 10), transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${1 + 0.12 * pl})` }}>
            <span style={{ color: good ? '#fff' : MUT, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {good && <span style={{ position: 'absolute', right: -14, top: -26, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the machine ----------
type MachineProps = {
  cx: number;
  cy: number;
  s?: number;
  label?: string;
  inAt?: number[]; // a ghost chip slides into the box at these frames
  outAt?: number[]; // three k's pop out at these frames ...
  mergeAt?: number; // ... and merge into one here
  fade?: boolean;
  markAt?: number;
  pulseOut?: number;
};
const Machine: React.FC<MachineProps> = ({ cx, cy, s = 1, label = 'x³ − 3x', inAt, outAt, mergeAt = INF, fade = false, markAt = INF, pulseOut = INF }) => {
  const f = useCurrentFrame();
  const o = fade ? ease(f, 0, 10) : 1;
  const bw = 300 * s;
  const bh = 220 * s;
  const chipX = cx - 330 * s;
  const outX = cx + 330 * s;
  const r = 42 * s;
  const ys = [-120 * s, 0, 120 * s];
  const boxPulse = inAt ? inAt.reduce((m, t) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t - 12) / 10)))), 0) : 0;
  const mk = ease(f, markAt, 14);
  const trio = outAt !== undefined;
  const restOut = !trio || f >= mergeAt + 12;
  const offs = [-110 * s, 0, 110 * s];
  return (
    <>
      <Stage>
        <g opacity={o}>
          {ys.map((dy, i) => (
            <g key={i}>
              <line x1={chipX + r + 6} y1={cy + dy} x2={cx - bw / 2 - 16} y2={cy + dy * 0.45} stroke={CH[i]} strokeWidth={6 * s} strokeLinecap="round" opacity={0.8} />
              <polygon points={`${cx - bw / 2 - 4},${cy + dy * 0.45} ${cx - bw / 2 - 26},${cy + dy * 0.45 - 12 * s} ${cx - bw / 2 - 26},${cy + dy * 0.45 + 12 * s}`} fill={CH[i]} />
              <circle cx={chipX} cy={cy + dy} r={r} fill={CH[i]} />
              <text x={chipX} y={cy + dy + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60 * s} fill="#fff">{CHL[i]}</text>
            </g>
          ))}
          <rect x={cx - bw / 2 - 6 * boxPulse} y={cy - bh / 2 - 6 * boxPulse} width={bw + 12 * boxPulse} height={bh + 12 * boxPulse} rx={34 * s} fill="#fff" stroke={C.ink} strokeWidth={7 * s} />
          <rect x={cx - bw / 2 + 14 * s} y={cy - bh / 2 + 14 * s} width={bw - 28 * s} height={bh - 28 * s} rx={22 * s} fill={C.violetSoft} />
          {mk > 0 && <rect x={cx - bw / 2 + 4} y={cy - 54 * s} width={bw - 8} height={108 * s} rx={20 * s} fill="none" stroke={GA} strokeWidth={9} opacity={mk} />}
          <text x={cx} y={cy + 4} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={72 * s} fill={C.ink}>{label}</text>
          <line x1={cx + bw / 2 + 16} y1={cy} x2={outX - r - 30 * s} y2={cy} stroke={C.ink} strokeWidth={6 * s} strokeLinecap="round" opacity={0.8} />
          <polygon points={`${outX - r - 6},${cy} ${outX - r - 30 * s},${cy - 12 * s} ${outX - r - 30 * s},${cy + 12 * s}`} fill={C.ink} />
          {restOut && (
            <g transform={`translate(${outX} ${cy}) scale(${1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseOut) / 14)))})`}>
              <circle r={r + 4 * s} fill={KCOL} />
              <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64 * s} fill="#fff">k</text>
            </g>
          )}
        </g>
      </Stage>
      {inAt && (
        <Stage>
          {inAt.map((t, i) => {
            if (f < t || f > t + 16) return null;
            const p = ease(f, t, 14);
            const x = chipX + (cx - chipX) * p;
            const y = cy + ys[i] * (1 - p);
            return (
              <g key={i} opacity={1 - ease(f, t + 10, 6)}>
                <circle cx={x} cy={y} r={r * (1 - 0.35 * p)} fill={CH[i]} />
                <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60 * s * (1 - 0.35 * p)} fill="#fff">{CHL[i]}</text>
              </g>
            );
          })}
        </Stage>
      )}
      {trio && (
        <Stage>
          {outAt!.map((t, i) => {
            if (f < t) return null;
            const p = pop(f, t);
            const m = ease(f, mergeAt, 12);
            const dy = offs[i] * (1 - m);
            const op = i === 1 ? 1 : 1 - m;
            if (f >= mergeAt + 12) return null;
            const x = cx + bw / 2 + (outX - cx - bw / 2) * Math.min(1, ease(f, t, 12));
            return (
              <g key={i} opacity={op} transform={`translate(${x} ${cy + dy}) scale(${p})`}>
                <circle r={r + 4 * s} fill={KCOL} />
                <text y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64 * s} fill="#fff">k</text>
              </g>
            );
          })}
        </Stage>
      )}
    </>
  );
};

// ---------- the graph y = x^3 - 3x ----------
const ROOTS = [-1.532089, -0.347296, 1.879385];
const DOT_OFF: [number, number][] = [[-38, -40], [40, -40], [-38, -40]];
const Graph: React.FC<{
  cx: number;
  cy: number;
  u: number;
  v: number;
  drawAt?: number;
  lineAt?: number;
  dotAt?: number[];
  pulseAt?: number;
  sw?: number;
  fs?: number;
  dotR?: number;
}> = ({ cx, cy, u, v, drawAt = 0, lineAt = 0, dotAt = [0, 0, 0], pulseAt = INF, sw = 7, fs = 54, dotR = 17 }) => {
  const f = useCurrentFrame();
  const X = (x: number) => cx + u * x;
  const Y = (y: number) => cy - v * y;
  let d = '';
  for (let i = 0; i <= 230; i++) {
    const x = -2.3 + (4.6 * i) / 230;
    d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(x * x * x - 3 * x).toFixed(1)} `;
  }
  const dp = 1 - ease(f, drawAt, 40);
  const lp = ease(f, lineAt, 14);
  const clipId = `gclip-${Math.round(cx)}-${Math.round(cy)}`;
  const pl = pulseAt < INF ? Math.max(0, Math.sin(((f - pulseAt) / 20) * Math.PI * 2)) * (f >= pulseAt && f < pulseAt + 60 ? 1 : 0) : 0;
  return (
    <Stage>
      <defs>
        <clipPath id={clipId}>
          <rect x={X(-2.4)} y={Y(3)} width={u * 4.8} height={v * 6} />
        </clipPath>
      </defs>
      <rect x={X(-2.55)} y={Y(3.3)} width={u * 5.1 + 150 * (fs / 54)} height={v * 6.6} rx={30} fill="#fff" opacity={0.9 * ease(f, drawAt - 6, 10)} />
      <g opacity={ease(f, drawAt - 6, 10)}>
        <line x1={X(-2.45)} y1={Y(0)} x2={X(2.45)} y2={Y(0)} stroke={MUT} strokeWidth={sw * 0.5} strokeLinecap="round" />
        <line x1={X(0)} y1={Y(-3.15)} x2={X(0)} y2={Y(3.15)} stroke={MUT} strokeWidth={sw * 0.5} strokeLinecap="round" />
        <polygon points={`${X(2.5)},${Y(0)} ${X(2.5) - 16},${Y(0) - 9} ${X(2.5) - 16},${Y(0) + 9}`} fill={MUT} />
        <polygon points={`${X(0)},${Y(3.2)} ${X(0) - 9},${Y(3.2) + 16} ${X(0) + 9},${Y(3.2) + 16}`} fill={MUT} />
      </g>
      <g clipPath={`url(#${clipId})`}>
        <path d={d} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={dp} />
      </g>
      {lp > 0 && (
        <g opacity={lp}>
          <line x1={X(-2.3)} y1={Y(1)} x2={X(-2.3) + (X(2.3) - X(-2.3)) * lp} y2={Y(1)} stroke={RED} strokeWidth={sw * 0.8} strokeDasharray={`${sw * 2.4} ${sw * 1.8}`} strokeLinecap="round" />
          <text x={X(2.3) + 14} y={Y(1) + 2} dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={RED}>y = k</text>
        </g>
      )}
      {ROOTS.map((rx, i) => {
        const t = dotAt[i];
        if (f < t) return null;
        const p = pop(f, t);
        return (
          <g key={i}>
            <circle cx={X(rx)} cy={Y(1)} r={(dotR + 9 * pl) * p} fill={CH[i]} stroke="#fff" strokeWidth={4} />
            <text x={X(rx) + DOT_OFF[i][0] * (fs / 54)} y={Y(1) + DOT_OFF[i][1] * (fs / 54)} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs * (1 + 0.2 * pl)} fill={CH[i]} opacity={Math.min(1, p)}>{CHL[i]}</text>
          </g>
        );
      })}
    </Stage>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 860, top: 110, width: 1000, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      <div style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3 }}>Distinct real numbers a, b, c, none of them 0, give the same output:</div>
      <div style={{ margin: '8px 0' }}>
        <Tex tex={T`a^3-3a = b^3-3b = c^3-3c`} size={52} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 42, fontWeight: 600 }}>
        What is <Tex tex={T`\dfrac{a^5+b^5+c^5}{abc}`} size={58} /> ?
      </div>
    </div>
  );
};
const VCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  return (
    <div style={{ position: 'absolute', left: 860, top: 150, width: 1000, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>A new machine: cube a number, subtract six times it. Distinct real numbers a, b, c give the same output:</div>
      <div style={{ margin: '10px 0' }}>
        <Tex tex={T`a^3-6a = b^3-6b = c^3-6c`} size={52} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 44, fontWeight: 600 }}>
        What is <Tex tex={T`a^4+b^4+c^4`} size={58} /> ?
      </div>
    </div>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} />
    <ChoiceRow x={860} y={560} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={430} y={560} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard start={0} />
    <Countdown scene={scene} seconds={5} x={430} y={560} tick={TICK} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Machine cx={960} cy={400} s={1.3} inAt={[L(0, 0.28), L(0, 0.52), L(0, 0.76)]} outAt={[L(1, 0.2), L(1, 0.4), L(1, 0.6)]} mergeAt={L(1, 0.78)} />
      <Label x={960} y={680} start={L(1, 0.85)} size={56} center color={C.ink}>same machine, same output</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Machine cx={460} cy={260} s={0.82} markAt={L(1, 0.35)} />
      <Eq x={80} y={450} start={L(0, 0.1)} tex={T`a^3-3a = b^3-3b = c^3-3c`} size={56} />
      <Label x={80} y={560} start={L(2, 0.5)} size={46} color={GB}>distinct · real · none of them 0</Label>
      <Card x={960} y={140} w={880} h={290} start={L(0, 0.3)} color={GA} />
      <div style={{ position: 'absolute', left: 1000, top: 180, display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 800, opacity: ease(useCurrentFrame(), L(0, 0.35), 12) }}>
        <Tex tex={T`\dfrac{a^5+b^5+c^5}{abc}`} size={76} /> <span style={{ fontSize: 60 }}>= ?</span>
      </div>
      <ChoiceRow x={300} y={680} start={(i) => L(4, 0.02 + i * 0.03)} pulse={(i) => L(4, 0.1 + i * 0.17)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={80} y={140} start={L(0, 0.3)} tex={T`a^3-3a = k`} size={62} />
      <Eq x={80} y={240} start={L(0, 0.55)} tex={T`b^3-3b = k`} size={62} />
      <Eq x={80} y={340} start={L(0, 0.8)} tex={T`c^3-3c = k`} size={62} />
      <Graph cx={1360} cy={440} u={130} v={80} drawAt={L(0, 0.3)} lineAt={L(0, 0.5)} dotAt={[L(0, 0.65), L(0, 0.75), L(0, 0.85)]} />
      <Label x={1100} y={715} start={L(1, 0.1)} size={44} color={MUT}>we never learn a, b, c</Label>
      <Card x={60} y={520} w={760} h={250} start={L(1, 0.5)} color={GA} width={8} />
      <div style={{ position: 'absolute', left: 100, top: 545, opacity: ease(f, L(1, 0.5), 10), display: 'flex', alignItems: 'center', gap: 20 }}>
        <Tex tex={T`\dfrac{a^5+b^5+c^5}{abc}`} size={72} />
        <span style={{ fontSize: 52, fontWeight: 900, color: GA }}>goal</span>
      </div>
    </>
  );
};

// ---------- sol1-factor ----------
const SolFactor: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={120} y={140} start={L(0, 0.15)} tex={T`a^3-3a = b^3-3b`} size={64} />
      <Eq x={120} y={260} start={L(1, 0.2)} tex={T`a^3-b^3 = 3(a-b)`} size={64} />
      <Label x={840} y={272} start={L(1, 0.45)} size={44} color={MUT}>the −3a and −3b moved across</Label>
      <Eq x={120} y={380} start={L(2, 0.2)} end={L(3, 0.2)} tex={T`\color{#7b61ff}{(a-b)}(a^2+ab+b^2) = 3\color{#7b61ff}{(a-b)}`} size={64} />
      <Eq x={120} y={380} start={L(3, 0.2)} tex={T`\cancel{(a-b)}(a^2+ab+b^2) = 3\cancel{(a-b)}`} size={64} />
      <Badge x={1250} y={392} start={L(3, 0.45)} bg={GB} size={46}>a ≠ b</Badge>
      <Num x={100} y={560} n="1" start={L(4, 0.2)} />
      <Card x={190} y={540} w={620} h={110} start={L(4, 0.15)} color={GA} width={8} />
      <Eq x={230} y={555} start={L(4, 0.2)} tex={T`a^2+ab+b^2 = 3`} size={62} />
      <Num x={100} y={700} n="2" start={L(5, 0.4)} />
      <Eq x={190} y={695} start={L(5, 0.4)} tex={T`b^2+bc+c^2 = 3`} size={62} />
    </>
  );
};

// ---------- sol1-sums ----------
const SolSums: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = L(3, 0.97);
  const B = L(6, 0);
  return (
    <>
      <Chip x={1280} y={130} start={L(3, 0.6)} tex={T`a+b+c = 0`} />
      <Chip x={1280} y={250} start={L(5, 0.85)} tex={T`ab+bc+ca = -3`} />
      <Chip x={1280} y={370} start={L(6, 0.85)} tex={T`a^2+b^2+c^2 = 6`} />
      {/* L0-L3 */}
      <Eq x={100} y={140} start={L(0, 0.05)} end={L(0, 0.45)} tex={T`(a^2+ab+b^2) - (b^2+bc+c^2) = 3 - 3`} size={54} />
      <Eq x={100} y={140} start={L(0, 0.45)} end={A} tex={T`(a^2+ab+\cancel{b^2}) - (\cancel{b^2}+bc+c^2) = 0`} size={54} />
      <Eq x={100} y={260} start={L(1, 0.2)} end={A} tex={T`a^2-c^2+ab-bc = 0`} size={60} />
      <Eq x={100} y={380} start={L(2, 0.25)} end={A} tex={T`(a-c)(a+b+c) = 0`} size={60} />
      <Badge x={780} y={392} start={L(3, 0.1)} end={A} bg={GB} size={46}>a ≠ c</Badge>
      <Card x={80} y={510} w={470} h={110} start={L(3, 0.45)} end={A} color={GA} width={8} />
      <Eq x={120} y={525} start={L(3, 0.5)} end={A} tex={T`a+b+c = 0`} size={64} />
      {/* L4-L5 */}
      <Eq x={100} y={150} start={L(4, 0.1)} end={B} tex={T`c = -a-b`} size={60} color={GC} />
      <Eq x={100} y={270} start={L(4, 0.45)} end={B} tex={T`ab+bc+ca = ab+c(a+b)`} size={58} />
      <Eq x={100} y={390} start={L(4, 0.8)} end={B} tex={T`\qquad\ = ab-(a+b)^2`} size={58} />
      <Eq x={100} y={510} start={L(5, 0.2)} end={B} tex={T`\qquad\ = -(a^2+ab+b^2)`} size={58} />
      <Eq x={100} y={630} start={L(5, 0.6)} end={B} tex={T`\qquad\ = -3`} size={62} color={GA} />
      <Label x={560} y={640} start={L(5, 0.62)} end={B} size={44} color={MUT}>① says the bracket is 3</Label>
      {/* L6 */}
      <Eq x={100} y={170} start={L(6, 0.05)} tex={T`(a+b+c)^2 = a^2+b^2+c^2+2(ab+bc+ca)`} size={48} color={MUT} />
      <Eq x={100} y={330} start={L(6, 0.3)} tex={T`a^2+b^2+c^2 = 0^2-2(-3) = 6`} size={62} />
    </>
  );
};

// ---------- sol1-abc ----------
const SolAbc: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={1300} y={130} start={0} tex={T`a+b+c = 0`} size={50} />
      <Chip x={1300} y={250} start={0} tex={T`ab+bc+ca = -3`} size={50} />
      <Chip x={1300} y={370} start={0} tex={T`a^2+b^2+c^2 = 6`} size={50} />
      <Chip x={1300} y={490} start={L(4, 0.75)} tex={T`abc = k`} size={56} />
      <Eq x={100} y={140} start={L(0, 0.15)} end={L(1, 0.05)} tex={T`(a^3+b^3+c^3) - 3(a+b+c) = 3k`} size={52} />
      <Eq x={100} y={235} start={L(0, 0.45)} end={L(1, 0.05)} tex={T`(a^3+b^3+c^3) - 3\cdot 0 = 3k`} size={52} />
      <Eq x={100} y={345} start={L(0, 0.7)} tex={T`a^3+b^3+c^3 = 3k`} size={56} y2={285} moveAt={L(1, 0)} color={GA} />
      <Card x={80} y={130} w={1130} h={130} start={L(1, 0.15)} color={GB} />
      <Eq x={120} y={150} start={L(1, 0.2)} tex={T`a+b+c=0 \;\Rightarrow\; a^3+b^3+c^3 = 3abc`} size={54} />
      <Eq x={100} y={450} start={L(2, 0.1)} end={L(4, 0.1)} tex={T`(a+b)^3 = a^3+3a^2b+3ab^2+b^3`} size={48} color={MUT} />
      <Eq x={100} y={540} start={L(2, 0.35)} end={L(4, 0.1)} tex={T`a^3+b^3+c^3 = a^3+b^3-(a+b)^3`} size={52} />
      <Eq x={100} y={625} start={L(2, 0.6)} end={L(4, 0.1)} tex={T`\qquad\qquad\ \ \ = -3ab(a+b)`} size={52} />
      <Eq x={100} y={715} start={L(3, 0.45)} tex={T`\qquad\qquad\ \ \ = 3ab\cdot c = 3abc`} size={56} y2={450} moveAt={L(4, 0.1)} />
      <Label x={980} y={730} start={L(3, 0.1)} end={L(4, 0.1)} size={46} color={GC}>and −(a+b) is just c</Label>
      <Eq x={100} y={560} start={L(4, 0.25)} tex={T`3abc = 3k \;\Rightarrow\; abc = k`} size={52} />
      <Label x={900} y={575} start={L(4, 0.55)} size={48} color={MUT}>k ≠ 0</Label>
    </>
  );
};

// ---------- sol1-fifth ----------
const SolFifth: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={1280} y={130} start={0} tex={T`a^3+b^3+c^3 = 3k`} size={48} />
      <Chip x={1280} y={235} start={0} tex={T`a^2+b^2+c^2 = 6`} size={48} />
      <Eq x={100} y={130} start={L(0, 0.25)} tex={T`a^3 = 3a + k`} size={60} />
      <Eq x={100} y={230} start={L(1, 0.3)} tex={T`a^5 = a^2\cdot a^3 = a^2(3a+k)`} size={60} />
      <Eq x={100} y={330} start={L(2, 0.2)} tex={T`\qquad\ = 3a^3+ka^2`} size={60} />
      <Label x={800} y={345} start={L(2, 0.6)} size={44} color={MUT}>same for b and c</Label>
      <Eq x={100} y={430} start={L(3, 0.05)} tex={T`a^5+b^5+c^5 = 3(a^3+b^3+c^3)+k(a^2+b^2+c^2)`} size={48} />
      <Fly from={[1560, 140]} to={[220, 520]} start={L(3, 0.2)} tex={T`3k`} color={GA} />
      <Fly from={[1560, 245]} to={[500, 520]} start={L(3, 0.34)} tex={T`6`} color={GB} />
      <Eq x={100} y={510} start={L(3, 0.55)} tex={T`\qquad\qquad\ \ \ = 3(3k)+k(6) = 15k`} size={56} />
      <Eq x={100} y={595} start={L(4, 0.25)} tex={T`\dfrac{15k}{k}`} size={64} />
      <Eq x={100} y={595} start={L(5, 0.15)} tex={T`\dfrac{15k}{k} = 15`} size={64} color={OK} />
      <ChoiceRow x={300} y={760} start={() => 0} ok={{ i: 4, at: L(5, 0.8) }} />
      <Chime start={L(5, 0.85)} />
      {f > L(5, 0.8) && <Label x={900} y={640} start={L(5, 0.8)} size={56} color={OK}>choice E</Label>}
    </>
  );
};

// ---------- sol2-vieta ----------
const SolVieta: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const arr = (hl: 0 | 1 | 2 | 3) => {
    const c2 = hl === 1 ? T`\color{#21c45d}` : '';
    const c1 = hl === 2 ? T`\color{#7b61ff}` : '';
    const c0 = hl === 3 ? T`\color{#f59e0b}` : '';
    return T`\begin{array}{cccc} t^3 & {${c2}-(a+b+c)\,t^2} & {${c1}+(ab+bc+ca)\,t} & {${c0}-abc} \\ t^3 & {${c2}+0\,t^2} & {${c1}-3\,t} & {${c0}-k} \end{array}`;
  };
  return (
    <>
      <Graph cx={1540} cy={420} u={92} v={72} drawAt={0} lineAt={0} dotAt={[0, 0, 0]} pulseAt={L(1, 0.2)} fs={46} />
      <Eq x={100} y={120} start={L(0, 0.25)} tex={T`t^3-3t-k = 0`} size={62} />
      <Label x={1330} y={720} start={L(1, 0.35)} size={48} color={GB} w={780}>at most 3 roots</Label>
      <Eq x={100} y={215} start={L(2, 0.1)} tex={T`(t-a)(t-b)(t-c) =`} size={52} />
      <Eq x={60} y={290} start={L(2, 0.15)} end={L(2, 0.55)} tex={arr(0)} size={48} />
      <Eq x={60} y={290} start={L(2, 0.55)} end={L(3, 0.1)} tex={arr(1)} size={48} />
      <Eq x={60} y={290} start={L(3, 0.1)} end={L(3, 0.55)} tex={arr(2)} size={48} />
      <Eq x={60} y={290} start={L(3, 0.55)} tex={arr(3)} size={48} />
      <Label x={100} y={470} start={L(2, 0.7)} size={40} color={MUT}>match column by column</Label>
      <Chip x={100} y={540} start={L(2, 0.8)} tex={T`a+b+c = 0`} color={OK} size={54} />
      <Chip x={100} y={640} start={L(3, 0.3)} tex={T`ab+bc+ca = -3`} color={GB} size={54} />
      <Chip x={100} y={740} start={L(3, 0.75)} tex={T`abc = k`} color={GC} size={54} />
    </>
  );
};

// ---------- sol2-ladder ----------
const RUNG_Y = [790, 665, 540, 415, 290, 165];
const RX = 220;
const RW = 470;
const RH = 84;
const Ladder: React.FC<{ vals: (string | null)[]; shows: number[]; arrows?: { to: number; at: number }[]; hl?: number; hlAt?: number }> = ({ vals, shows, arrows = [], hl = -1, hlAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <line x1={RX + 40} y1={RUNG_Y[0] + RH / 2} x2={RX + 40} y2={RUNG_Y[5] - RH / 2} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        <line x1={RX + RW - 40} y1={RUNG_Y[0] + RH / 2} x2={RX + RW - 40} y2={RUNG_Y[5] - RH / 2} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        {arrows.map((a, k) => {
          const p = ease(f, a.at, 16);
          if (p <= 0) return null;
          const tY = RUNG_Y[a.to];
          return [2, 3].map((dn, j) => {
            const sY = RUNG_Y[a.to - dn];
            const off = j === 0 ? 70 : 125;
            const col = j === 0 ? GB : GA;
            const x0 = RX - 6;
            const d = `M ${x0} ${sY} C ${x0 - off * 1.3} ${sY}, ${x0 - off * 1.3} ${tY}, ${x0 - 12} ${tY}`;
            return (
              <g key={`${k}-${j}`} opacity={p}>
                <path d={d} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
                <polygon points={`${x0},${tY} ${x0 - 22},${tY - 13} ${x0 - 22},${tY + 13}`} fill={col} opacity={ease(f, a.at + 10, 6)} />
              </g>
            );
          });
        })}
      </Stage>
      {RUNG_Y.map((y, n) => {
        const s = shows[n];
        const g = hl === n ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hlAt) / 20))) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: RX, top: y - RH / 2, width: RW, height: RH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${vals[n] && f >= s ? GA : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * g})` }}>
            <Tex tex={T`S_${n}`} size={50} />
            <span style={{ opacity: f >= s ? 1 : 0, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Tex tex="=" size={50} />
              <Tex tex={vals[n] ?? '?'} size={54} color={n === 5 && f >= s ? OK : C.ink} />
            </span>
          </div>
        );
      })}
    </>
  );
};

const SolLadder: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = ['3', '0', '6', '3k', '18', '15k'];
  const shows = [L(1, 0.3), L(1, 0.5), L(1, 0.7), L(2, 0.75), L(3, 0.75), L(4, 0.75)];
  return (
    <>
      <Ladder vals={vals} shows={[shows[0], shows[1], shows[2], shows[3], shows[4], shows[5]]} arrows={[{ to: 3, at: L(2, 0.1) }, { to: 4, at: L(3, 0.1) }, { to: 5, at: L(4, 0.1) }]} hl={5} hlAt={L(4, 0.8)} />
      <Eq x={800} y={110} start={L(0, 0.15)} tex={T`S_n = a^n+b^n+c^n`} size={52} color={MUT} />
      <Card x={780} y={200} w={1090} h={120} start={L(0, 0.45)} color={GB} width={7} />
      <Eq x={820} y={220} start={L(0, 0.5)} tex={T`S_n = 3\,S_{n-2} + k\,S_{n-3}`} size={62} />
      <Label x={1380} y={330} start={L(0, 0.75)} size={48} color={MUT}>(from a³ = 3a + k)</Label>
      <Eq x={800} y={380} start={L(1, 0.35)} end={L(5, 0.1)} tex={T`S_0=3,\;\; S_1=0,\;\; S_2=6`} size={56} />
      <Eq x={800} y={470} start={L(2, 0.15)} end={L(5, 0.1)} tex={T`S_3 = 3\cdot 0 + k\cdot 3 = 3k`} size={56} />
      <Eq x={800} y={560} start={L(3, 0.15)} end={L(5, 0.1)} tex={T`S_4 = 3\cdot 6 + k\cdot 0 = 18`} size={56} />
      <Eq x={800} y={650} start={L(4, 0.15)} tex={T`S_5 = 3\cdot 3k + k\cdot 6 = 15k`} size={56} />
      <Badge x={1590} y={740} start={L(4, 0.8)} bg={OK} size={50}>15 again!</Badge>
      <Chime start={L(4, 0.88)} volume={0.2} />
      <Card x={800} y={400} w={1040} h={190} start={L(5, 0.2)} color={GA} width={8} />
      <Label x={830} y={425} start={L(5, 0.3)} size={50} w={980} color={C.ink}>Pick it when equal outputs put all the numbers in one cubic.</Label>
      {f > 0 && null}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; lines: { tex: string; at: number; color?: string; dy?: number }[] }> = ({ x, y, start, head, lines }) => (
  <>
    <Card x={x} y={y} w={870} h={340} start={start} color={RED} />
    <Label x={x + 36} y={y + 18} start={start + 4} size={50} color={RED} weight={900}>{head}</Label>
    {lines.map((l, i) => (
      <Eq key={i} x={x + 36} y={y + (l.dy ?? 98 + i * 76)} start={l.at} tex={l.tex} size={50} color={l.color ?? C.ink} />
    ))}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={50} y={120} start={L(0, 0.02)} head="A  −15" lines={[
        { tex: T`\text{machine } a^3+3a`, at: L(0, 0.12) },
        { tex: T`ab+bc+ca = 3,\;\; S_2 = -6`, at: L(0, 0.45) },
        { tex: T`-3\cdot 3k + k(-6) = -15k`, at: L(0, 0.75), color: RED },
      ]} />
      <TrapCard x={980} y={120} start={L(1, 0.02)} head="D  9" lines={[
        { tex: T`S_5 = 3\cdot 3k \;\cancel{+\,k\cdot 6}`, at: L(1, 0.12) },
        { tex: T`= 9k`, at: L(1, 0.45) },
        { tex: T`9k \div k = 9`, at: L(1, 0.75), color: RED },
      ]} />
      <TrapCard x={50} y={490} start={L(2, 0.02)} head="C  5" lines={[
        { tex: T`\dfrac{15k}{3k} = 5`, at: L(2, 0.2), color: RED },
        { tex: T`abc = k,\ \text{not } 3k`, at: L(2, 0.55), dy: 240 },
      ]} />
      <TrapCard x={980} y={490} start={L(3, 0.02)} head="B  −5" lines={[
        { tex: T`\dfrac{-15k}{3k} = -5`, at: L(3, 0.2), color: RED },
        { tex: T`\text{both slips}`, at: L(3, 0.55), dy: 240 },
      ]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Machine cx={470} cy={260} s={0.85} label="x³ − 6x" />
      <Eq x={90} y={470} start={L(1, 0.15)} tex={T`a^3-6a = b^3-6b = c^3-6c`} size={56} />
      <Label x={90} y={580} start={L(1, 0.55)} size={46} color={GB}>distinct · real</Label>
      <Card x={80} y={670} w={760} h={130} start={L(2, 0.15)} color={GA} width={8} />
      <div style={{ position: 'absolute', left: 130, top: 690, opacity: ease(f, L(2, 0.2), 10) }}>
        <Tex tex={T`a^4+b^4+c^4 = ?`} size={68} />
      </div>
    </>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={100} y={140} start={L(0, 0.2)} tex={T`a+b+c = 0, \quad ab+bc+ca = -6`} size={58} />
      <Eq x={100} y={260} start={L(1, 0.25)} tex={T`a^2+b^2+c^2 = 0^2-2(-6) = 12`} size={58} />
      <Eq x={100} y={380} start={L(2, 0.2)} tex={T`a^4 = a\cdot a^3 = a(6a+k) = 6a^2+ka`} size={58} />
      <Eq x={100} y={500} start={L(3, 0.2)} tex={T`a^4+b^4+c^4 = 6(12)+k(0)`} size={58} />
      <Eq x={100} y={620} start={L(4, 0.15)} tex={T`= 72`} size={66} color={OK} />
      <Badge x={1420} y={150} start={L(4, 0.3)} bg={OK} size={110} center>72</Badge>
      <Badge x={1420} y={340} start={L(4, 0.6)} bg={GB} size={56} center>no k!</Badge>
      <Chime start={L(4, 0.82)} />
    </>
  );
};

// ---------- recap ----------
const LadderIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <svg width={170} height={155} viewBox="0 0 220 200" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: ease(f, start, 8) }}>
      <line x1={40} y1={10} x2={40} y2={190} stroke={GB} strokeWidth={12} strokeLinecap="round" />
      <line x1={180} y1={10} x2={180} y2={190} stroke={GB} strokeWidth={12} strokeLinecap="round" />
      {[40, 90, 140, 185].map((yy) => <line key={yy} x1={40} y1={yy - 10} x2={180} y2={yy - 10} stroke={GA} strokeWidth={14} strokeLinecap="round" />)}
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Machine cx={460} cy={260} s={0.82} pulseOut={L(0, 0.5)} />
      <Graph cx={1440} cy={380} u={125} v={78} drawAt={0} lineAt={0} dotAt={[0, 0, 0]} pulseAt={L(0, 0.55)} />
      <Label x={100} y={400} start={L(0, 0.6)} size={50} color={C.ink} w={820}>equal outputs: roots of one cubic</Label>
      <Chip x={100} y={490} start={L(1, 0.2)} tex={T`a+b+c = 0`} size={52} />
      <Chip x={100} y={595} start={L(1, 0.5)} tex={T`ab+bc+ca = -3`} size={52} />
      <Chip x={100} y={700} start={L(1, 0.8)} tex={T`abc = k`} size={52} color={GC} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-factor': SolFactor,
  'sol1-sums': SolSums,
  'sol1-abc': SolAbc,
  'sol1-fifth': SolFifth,
  'sol2-vieta': SolVieta,
  'sol2-ladder': SolLadder,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the curve, the dashed y = k, dots a, b, c, and the fraction. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['3 Inputs,', <span key="t" style={{ color: RED }}>1 Output</span>]}>
    <div style={{ position: 'relative', width: 650, height: 600 }}>
      <StageSize.Provider value={[650, 600]}>
        <Graph cx={245} cy={385} u={88} v={55} drawAt={-100} lineAt={-100} dotAt={[-100, -100, -100]} sw={10} fs={60} dotR={20} />
      </StageSize.Provider>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={T`\dfrac{a^5+b^5+c^5}{abc} = ?`} size={62} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
