import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-boys-join-girls-leave';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const BOY = '#0cc281'; // boys = green, girls = violet everywhere
const GIRL = '#7b61ff';
const BOY_SOFT = 'rgba(12, 194, 129, 0.16)';
const GIRL_SOFT = 'rgba(123, 97, 255, 0.16)';
const GREY = '#aab0bd';
const INF = 1e9;

// ---------- timing ----------
const strip = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
/** Frame (scene-relative) near where `word` is spoken in line i (estimated from its place in the text). */
const W = (scene: Scene, i: number, word: string, off = 0.03) => {
  const l = scene.lines[i];
  const t = strip(l.text).toLowerCase();
  const k = t.indexOf(word.toLowerCase());
  const frac = k < 0 ? 0.5 : k / t.length;
  return l.from + Math.round(l.frames * Math.min(0.96, Math.max(0, frac + off)));
};

// ---------- layout helpers ----------
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)), transform: `translateY(${(1 - ease(f, a, 12)) * 14}px)` }}>{children}</div>;
};

/** One line of maths (KaTeX) that fades in at `start` and out at `end`. */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: React.ReactNode; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {typeof tex === 'string' ? <Tex tex={tex} size={size} color={color} /> : tex}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, center = true, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 52, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ background: C.card, border: `4px solid ${color}`, borderRadius: 22, padding: '8px 28px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
        {children}
      </div>
    </div>
  );
};

/** A strike-through "no 11 inside" bubble. */
const NoBubble: React.FC<{ x: number; y: number; start: number; end?: number; tex: string }> = ({ x, y, start, end = INF, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start + 8, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, background: C.card, border: `5px solid ${C.red}`, borderRadius: 999, padding: '4px 34px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={58} color={C.red} />
      <div style={{ position: 'absolute', left: 14, top: '50%', height: 8, width: `calc(${p * 100}% - 28px)`, background: C.red, borderRadius: 4, transform: 'rotate(-8deg)' }} />
    </div>
  );
};


// ---------- parts bar ----------
const PartsBar: React.FC<{ x: number; y: number; bw: number; nR: number; nB: number; label: 'k' | 'y' | 'part'; start: number; step?: number; end?: number }> = ({ x, y, bw, nR, nB, label, start, step = 5, end = INF }) => {
  const f = useCurrentFrame();
  const bh = bw * 0.82;
  const fade = 1 - ease(f, end - 7, 7);
  if (fade <= 0) return null;
  return (
    <g opacity={fade}>
      {Array.from({ length: nR + nB }, (_, i) => {
        const s = pop(f, start + i * step);
        if (s <= 0.01) return null;
        const red = i < nR;
        const cx = x + bw * i + bw / 2;
        const cy = y + bh / 2;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`}>
            <rect x={-bw / 2 + 4} y={-bh / 2} width={bw - 8} height={bh} rx={14} fill={red ? BOY_SOFT : GIRL_SOFT} stroke={red ? BOY : GIRL} strokeWidth={6} />
            {label === 'part' ? (
              <rect x={-bw * 0.17} y={-bw * 0.17} width={bw * 0.34} height={bw * 0.34} rx={5} fill={GREY} />
            ) : (
              <text y={4} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontStyle="italic" fontWeight={900} fontSize={bw * 0.55} fill={VIO}>
                {label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** A small arrow (svg). */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (p <= 0.01) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * ease(f, start, 12);
  const ey = y1 + (y2 - y1) * ease(f, start, 12);
  const h = 20;
  return (
    <g opacity={Math.min(1, p * 2)} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y1} x2={ex} y2={ey} />
      <path d={`M ${ex - h * Math.cos(a - 0.5)} ${ey - h * Math.sin(a - 0.5)} L ${ex} ${ey} L ${ex - h * Math.cos(a + 0.5)} ${ey - h * Math.sin(a + 0.5)}`} />
    </g>
  );
};


// ---------- kids (pictures, not to scale) ----------
const Kid: React.FC<{ x: number; y: number; s?: number; girl?: boolean; o?: number }> = ({ x, y, s = 1, girl = false, o = 1 }) => {
  const col = girl ? GIRL : BOY;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle cx={0} cy={-62} r={24} fill={col} />
      {girl ? <path d="M -24 -4 L 0 -34 L 24 -4 L 34 52 L -34 52 Z" fill={col} /> : <rect x={-24} y={-32} width={48} height={84} rx={22} fill={col} />}
      <circle cx={-8} cy={-64} r={3.5} fill="#fff" />
      <circle cx={8} cy={-64} r={3.5} fill="#fff" />
    </g>
  );
};

const Boxed: React.FC<{ tex: string; size?: number }> = ({ tex, size = 64 }) => (
  <span style={{ display: 'inline-block', border: `6px solid ${VIO}`, borderRadius: 18, padding: '6px 26px' }}>
    <Tex tex={tex} size={size} color={VIO} />
  </span>
);

// ---------- question text ----------
const PROMPT = 'A class had boys and girls in the ratio 3 : 4. Then some boys joined the class, and twice as many girls left it. Now the ratio of boys to girls is 3 : 2. The class had fewer than 50 students at first. How many students are in the class now?';
const VARIANT = "A choir's boys and girls are in the ratio 3 : 5. Some boys join, and twice as many girls leave. Now boys and girls are equal. It had fewer than 40 kids at first. How many are there now?";

const PromptCard: React.FC<{ marks?: [number, number, number, number] }> = ({ marks }) => {
  const M = (i: number, t: React.ReactNode) => (marks ? <Mark on={marks[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 600, lineHeight: 1.3 }}>
      A class had boys and girls in the ratio {M(0, '3 : 4')}. Then {M(1, 'some boys joined')} the class, and {M(1, 'twice as many girls left')} it. Now the ratio of boys to girls is {M(2, '3 : 2')}. The class had {M(3, 'fewer than 50')} students at first. How many students are in the class <b>now</b>?
    </div>
  );
};

const CHOICES = ['21', '25', '28', '31', '35'];

// ---------- scenes ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const lane = (i: number, girl: boolean) => {
    const p = ((f * 3.2 + i * 330) % 990) / 990; // 0..1 along the walk
    const x = girl ? 1010 + p * 900 : 80 + p * 770;
    const o = girl ? Math.min(1, p * 6) * (1 - Math.max(0, (p - 0.9) * 10)) : Math.min(1, p * 6) * Math.min(1, (1 - p) * 6);
    return <Kid key={`${girl}${i}`} x={x} y={560} s={1.25} girl={girl} o={o} />;
  };
  return (
    <>
      <Stage>
        <rect x={850} y={190} width={220} height={440} rx={14} fill="#fff" stroke={GREY} strokeWidth={12} />
        <path d="M 850 190 L 790 215 L 790 655 L 850 630 Z" fill={GREY} opacity={0.55} />
        {[0, 1, 2].map((i) => lane(i, false))}
        {[0, 1, 2].map((i) => lane(i, true))}
        <line x1={60} y1={640} x2={1860} y2={640} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        <text x={960} y={160} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={VIO} opacity={ease(f, 20, 14)}>
          ?
        </text>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 5, 0.85)) / 24)) * Math.PI);
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <PromptCard marks={[at(scene, 1, 0.55), at(scene, 2, 0.1), at(scene, 3, 0.55), at(scene, 4, 0.2)]} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '960px 520px', transform: `scale(${pulse})`, ...fadeUp(f, at(scene, 5, 0), 10) }}>
        <Choices x={570} y={470} start={() => at(scene, 5, 0)} items={CHOICES} />
      </div>
      <Chip x={110} y={580} start={at(scene, 1, 0.7)} color={VIO} size={44}>
        boys : girls = 3 : 4
      </Chip>
      <Chip x={1010} y={580} start={at(scene, 3, 0.6)} color={VIO} size={44}>
        boys : girls = 3 : 2
      </Chip>
      <Stage>
        <Kid x={150} y={770} s={0.8} o={ease(f, at(scene, 2, 0.25), 10)} />
        <Arrow x1={215} y1={760} x2={330} y2={760} start={at(scene, 2, 0.3)} color={BOY} />
        <Kid x={1060} y={770} s={0.8} girl o={ease(f, at(scene, 2, 0.6), 10)} />
        <Kid x={1150} y={770} s={0.8} girl o={ease(f, at(scene, 2, 0.6), 10)} />
        <Arrow x1={1210} y1={760} x2={1320} y2={760} start={at(scene, 2, 0.65)} color={GIRL} />
      </Stage>
      <Label x={350} y={735} start={at(scene, 2, 0.3)} size={42} color={BOY} center={false}>
        some boys in
      </Label>
      <Label x={1340} y={735} start={at(scene, 2, 0.65)} size={42} color={GIRL} center={false}>
        twice as many girls out
      </Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '12px 30px', fontSize: 36, fontWeight: 700, lineHeight: 1.3, color: '#555', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 8) }}>
        {PROMPT}
      </div>
      <Stage>
        <Kid x={560} y={520} s={1.3} o={ease(f, at(scene, 0, 0.2), 10)} />
        <Arrow x1={560} y1={365} x2={560} y2={395} start={at(scene, 0, 0.3)} color={BOY} />
        <Kid x={1260} y={520} s={1.3} girl o={ease(f, at(scene, 0, 0.55), 10)} />
        <Kid x={1380} y={520} s={1.3} girl o={ease(f, at(scene, 0, 0.55), 10)} />
        <Arrow x1={1320} y1={605} x2={1320} y2={690} start={at(scene, 0, 0.7)} color={GIRL} />
      </Stage>
      <Label x={560} y={295} start={at(scene, 0, 0.3)} size={50} color={BOY}>
        1 boy in
      </Label>
      <Label x={1320} y={700} start={at(scene, 0, 0.7)} size={50} color={GIRL}>
        2 girls out
      </Label>
      <Chip x={250} y={700} start={at(scene, 1, 0.1)} color={C.muted} size={46}>
        at first
      </Chip>
      <Chip x={700} y={700} start={at(scene, 1, 0.3)} color={C.green} size={52}>
        NOW
      </Chip>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1130, fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>{variant ? VARIANT : PROMPT}</div>
      {!variant && <Choices x={80} y={620} start={() => 10} items={CHOICES} />}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Setup: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const bw = 104;
  const bx = 110;
  const RX = 1010;
  return (
    <>
      <Stage>
        <PartsBar x={bx} y={190} bw={bw} nR={3} nB={4} label="k" start={t(0, 0.55)} />
        <Arrow x1={bx + 1.5 * bw} y1={365} x2={bx + 1.5 * bw} y2={305} start={t(2, 0.3)} color={BOY} />
        <Arrow x1={bx + 5 * bw} y1={305} x2={bx + 5 * bw} y2={365} start={t(2, 0.6)} color={GIRL} />
      </Stage>
      <Label x={bx} y={310} start={t(0, 0.65)} end={t(2)} size={42} color={VIO} center={false}>
        each group = k kids
      </Label>
      <Eq x={bx + 1.5 * bw} y={375} start={t(2, 0.3)} center tex="+x" size={64} color={BOY} />
      <Eq x={bx + 5 * bw} y={375} start={t(2, 0.6)} center tex="-2x" size={64} color={GIRL} />
      <Label x={bx + 1.5 * bw} y={470} start={t(2, 0.35)} size={40} color={BOY}>
        x boys in
      </Label>
      <Label x={bx + 5 * bw} y={470} start={t(2, 0.65)} size={40} color={GIRL}>
        2x girls out
      </Label>
      <Eq x={RX} y={170} start={t(1, 0.25)} tex="\text{boys} = 3k" />
      <Eq x={RX} y={260} start={t(1, 0.5)} tex="\text{girls} = 4k" />
      <Eq x={RX} y={350} start={t(1, 0.75)} tex="\text{total} = 7k" />
      <Eq x={RX} y={520} start={t(3, 0.35)} tex="\text{boys now} = 3k + x" />
      <Eq x={RX} y={610} start={t(3, 0.7)} tex="\text{girls now} = 4k - 2x" />
    </>
  );
};

const Sol1Equation: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Eq x={110} y={150} start={t(0, 0.1)} tex="\text{boys} : \text{girls} = 3 : 2" size={60} />
      <Eq x={110} y={270} start={t(0, 0.6)} tex="2(3k + x) = 3(4k - 2x)" size={64} />
      <Eq x={110} y={400} start={t(1, 0.22)} tex="6k + 2x = 12k - 6x" size={64} />
      <Eq x={110} y={530} start={t(2, 0.47)} tex="8x = 6k" size={64} />
      <Eq x={110} y={660} start={t(2, 0.82)} tex={<Boxed tex="4x = 3k" />} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const L2 = t(2);
  const L3 = t(3);
  const L4 = t(4);
  const L5 = t(5);
  return (
    <>
      <Win a={0} b={L2}>
        <Eq x={110} y={150} start={t(0, 0.05)} tex={<Boxed tex="4x = 3k" />} />
        <Chip x={110} y={290} start={t(0, 0.3)} color={VIO} size={46}>
          3k is a multiple of 4
        </Chip>
        <Chip x={110} y={395} start={t(0, 0.6)} color={VIO} size={46}>
          4 and 3 share no factor above 1
        </Chip>
        <Eq x={110} y={500} start={t(0, 0.85)} tex="k = 4, 8, 12, \ldots" size={60} color={VIO} />
        <Eq x={110} y={590} start={t(1, 0.3)} tex="7 \times 8 = 56 > 50" size={58} color={C.red} />
        <Label x={760} y={595} start={t(1, 0.55)} size={56} color={C.red} center={false}>
          ✗
        </Label>
        <Eq x={110} y={690} start={t(1, 0.8)} tex={<Boxed tex="k = 4" size={58} />} />
      </Win>
      <Win a={L2} b={L3}>
        <Eq x={110} y={170} start={t(2, 0.1)} tex="4x = 12" size={64} />
        <Eq x={110} y={290} start={t(2, 0.35)} tex="x = 3" size={64} color={BOY} />
        <Label x={110} y={420} start={t(2, 0.6)} size={52} color={BOY} center={false}>
          3 boys joined
        </Label>
        <Label x={110} y={520} start={t(2, 0.85)} size={52} color={GIRL} center={false}>
          6 girls left
        </Label>
      </Win>
      <Win a={L3} b={L4}>
        <Eq x={110} y={150} start={t(3, 0.05)} tex="12 + 3 = 15 \text{ boys}" size={60} />
        <Eq x={110} y={260} start={t(3, 0.35)} tex="16 - 6 = 10 \text{ girls}" size={60} />
        <Eq x={110} y={390} start={t(3, 0.7)} tex="15 : 10 = 3 : 2" size={64} />
        <Eq x={1080} y={150} start={t(3, 0.05)} tex="3 \times 4 = 12" size={50} color={C.muted} />
        <Eq x={1080} y={260} start={t(3, 0.35)} tex="4 \times 4 = 16" size={50} color={C.muted} />
        <Check x={820} y={400} start={t(3, 0.85)}>
          <span style={{ opacity: 0 }}>.</span>
        </Check>
      </Win>
      <Eq x={110} y={250} start={t(4, 0.3)} end={L5} tex="15 + 10 = \,?" size={84} />
      <Eq x={110} y={250} start={L5} tex="15 + 10 = 25" size={84} color={C.green} />
      <Confetti x={1450} y={560} start={t(5, 0.95)} seed={7} />
      <Answer x={1450} y={560} value="B" start={t(5, 0.95)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L2 = t(2);
  const L4 = t(4);
  const L5 = t(5);
  return (
    <>
      <Stage>
        <g opacity={1 - ease(f, L2 - 7, 7)}>
          <Kid x={150} y={260} s={0.9} o={ease(f, t(0, 0.1), 10)} />
          <Kid x={150} y={400} s={0.9} girl o={ease(f, t(0, 0.55), 10)} />
        </g>
      </Stage>
      <Label x={250} y={215} start={t(0, 0.1)} end={L2} size={54} color={BOY} center={false}>
        boy = 2 points
      </Label>
      <Label x={250} y={355} start={t(0, 0.55)} end={L2} size={54} color={GIRL} center={false}>
        girl = 1 point
      </Label>
      <Eq x={110} y={510} start={t(1, 0.15)} end={L2} tex="+1 \text{ boy} = +2" size={60} color={BOY} />
      <Eq x={110} y={610} start={t(1, 0.5)} end={L2} tex="-2 \text{ girls} = -2" size={60} color={GIRL} />
      <Chip x={110} y={720} start={t(1, 0.85)} end={L2} color={C.green} size={52}>
        points never change
      </Chip>
      <Stage>
        <PartsBar x={110} y={180} bw={80} nR={3} nB={4} label="k" start={L2 + 2} end={L4} />
        <PartsBar x={110} y={330} bw={80} nR={3} nB={2} label="y" start={t(3, 0.05)} end={L4} />
      </Stage>
      <Eq x={800} y={170} start={t(2, 0.3)} end={L4} tex="3k \times 2 = 6k" size={54} />
      <Eq x={800} y={255} start={t(2, 0.55)} end={L4} tex="4k \times 1 = 4k" size={54} />
      <Eq x={800} y={340} start={t(2, 0.8)} end={L4} tex="6k + 4k = 10k" size={54} />
      <Eq x={800} y={470} start={t(3, 0.3)} end={L4} tex="3y \times 2 = 6y" size={54} />
      <Eq x={800} y={555} start={t(3, 0.55)} end={L4} tex="2y \times 1 = 2y" size={54} />
      <Eq x={800} y={640} start={t(3, 0.8)} end={L4} tex="6y + 2y = 8y" size={54} />
      <Eq x={960} y={150} start={t(4, 0.15)} end={L5} center tex="10k = 8y" size={84} color={VIO} />
      <Eq x={140} y={290} start={t(4, 0.4)} end={L5} tex="5k = 4y" size={64} />
      <Chip x={140} y={420} start={t(4, 0.6)} end={L5} color={VIO} size={46}>
        4 and 5 share no factor above 1
      </Chip>
      <Chip x={140} y={540} start={t(4, 0.82)} end={L5} color={VIO} size={46}>
        so 4 goes into k
      </Chip>
      <Eq x={140} y={170} start={t(5, 0.12)} tex="k = 4" size={60} />
      <Eq x={140} y={270} start={t(5, 0.3)} tex="4y = 5 \times 4 = 20" size={60} />
      <Eq x={140} y={370} start={t(5, 0.5)} tex="y = 5" size={60} />
      <Eq x={140} y={490} start={t(5, 0.75)} tex="3y + 2y = 5 \times 5 = 25" size={64} color={C.green} />
      <Chip x={960} y={700} start={t(6, 0.2)} color={VIO} center size={44}>
        fixed rate (1 in, 2 out)? look for what never changes
      </Chip>
    </>
  );
};

// ---------- traps ----------
const ROWS: { ch: string; v: string }[] = [
  { ch: 'A', v: '21' },
  { ch: 'B', v: '25' },
  { ch: 'C', v: '28' },
  { ch: 'D', v: '31' },
  { ch: 'E', v: '35' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const TX = 100;
  const TY = 310;
  const RH = 96;
  const cross = (i: number, at_: number) =>
    f >= at_ && <div style={{ position: 'absolute', left: 1750, top: TY + i * RH - 6, fontSize: 60, fontWeight: 900, color: C.red, transform: `scale(${pop(f, at_)})` }}>✗</div>;
  return (
    <>
      <Stage>
        <PartsBar x={110} y={160} bw={100} nR={3} nB={2} label="part" start={t(0, 0.1)} />
      </Stage>
      <Chip x={720} y={180} start={t(0, 0.6)} color={VIO} size={46}>
        5 equal parts: a multiple of 5
      </Chip>
      {ROWS.map((r, i) => {
        const y = TY + i * RH;
        return (
          <div key={r.ch} style={{ position: 'absolute', left: TX, top: y, width: 220, background: C.card, borderRadius: 18, padding: '6px 24px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, t(0, 0.2 + i * 0.1), 10) }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{r.ch}</span>
            {r.v}
          </div>
        );
      })}
      <Eq x={400} y={TY + RH - 2} start={t(0, 0.85)} tex="25 = 5 \times 5" size={48} color={C.green} />
      <Eq x={400} y={TY - 2} start={t(1, 0.35)} tex="21 \div 5 \text{ is not whole}" size={48} color={C.red} />
      {cross(0, t(1, 0.7))}
      <Eq x={400} y={TY + 2 * RH - 2} start={t(2, 0.35)} tex="12 + 16 = 28" size={48} />
      <Label x={940} y={TY + 2 * RH + 2} start={t(2, 0.6)} size={44} color={C.red} center={false}>
        at first, before anyone moved
      </Label>
      {cross(2, t(2, 0.85))}
      <Eq x={400} y={TY + 3 * RH - 2} start={t(3, 0.45)} tex="15 \text{ now} + 16 \text{ before}" size={48} />
      <Label x={1180} y={TY + 3 * RH + 2} start={t(3, 0.7)} size={44} color={C.red} center={false}>
        two moments
      </Label>
      {cross(3, t(3, 0.9))}
      <Eq x={400} y={TY + 4 * RH - 2} start={t(4, 0.25)} tex="21 + 14 = 35" size={48} />
      <Eq x={880} y={TY + 4 * RH - 2} start={t(4, 0.5)} tex="42 + 14 = 56 \text{ points}" size={48} />
      <Eq x={1450} y={TY + 4 * RH - 2} start={t(4, 0.85)} tex="\neq 10k" size={48} color={C.red} />
      {cross(4, t(4, 0.95))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, 0, 10) }}>
        A choir's boys and girls are in the ratio 3 : 5. Some boys join, and <b style={{ color: VIO }}>twice as many</b> girls leave.
        {f >= t(1, 0) && (
          <div style={{ marginTop: 12, ...fadeUp(f, t(1, 0), 10) }}>
            Now boys and girls are equal. It had fewer than 40 kids at first. How many are there now?
          </div>
        )}
      </div>
      <Chip x={110} y={560} start={t(0, 0.4)} color={VIO} size={46}>
        boys : girls = 3 : 5
      </Chip>
      <Chip x={110} y={680} start={t(0, 0.7)} color={VIO} size={44}>
        some boys in, twice as many girls out
      </Chip>
      <Chip x={1010} y={560} start={t(1, 0.2)} color={VIO} size={46}>
        boys = girls
      </Chip>
      <Chip x={1010} y={680} start={t(1, 0.55)} color={VIO} size={44}>
        fewer than 40 at first
      </Chip>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L2 = t(2);
  const L3 = t(3);
  const L4 = t(4);
  return (
    <>
      <Win a={0} b={L2}>
        <Stage>
          <PartsBar x={110} y={180} bw={80} nR={3} nB={5} label="k" start={t(0, 0.4)} />
        </Stage>
        <Label x={110} y={290} start={t(0, 0.1)} size={44} color={C.muted} center={false}>
          boy = 2 points, girl = 1 point
        </Label>
        <Eq x={110} y={380} start={t(0, 0.55)} tex="3k \times 2 = 6k" size={54} />
        <Eq x={110} y={470} start={t(0, 0.7)} tex="5k \times 1 = 5k" size={54} />
        <Eq x={110} y={560} start={t(0, 0.88)} tex="6k + 5k = 11k" size={54} />
        <Eq x={900} y={380} start={t(1, 0.3)} tex="y \times 2 + y = 3y" size={54} />
        <Eq x={900} y={500} start={t(1, 0.7)} tex={<Boxed tex="11k = 3y" size={60} />} />
      </Win>
      <Win a={L2} b={L3}>
        <Chip x={110} y={150} start={t(2, 0.15)} color={VIO} size={46}>
          3 does not go into 11, so it goes into k
        </Chip>
        <Eq x={110} y={270} start={t(2, 0.4)} tex="k = 3, 6, \ldots" size={60} color={VIO} />
        <Eq x={110} y={390} start={t(2, 0.6)} tex="8 \times 6 = 48 > 40" size={58} color={C.red} />
        <Label x={800} y={395} start={t(2, 0.75)} size={56} color={C.red} center={false}>
          ✗
        </Label>
        <Eq x={110} y={510} start={t(2, 0.85)} tex={<Boxed tex="k = 3" size={58} />} />
      </Win>
      <Eq x={110} y={170} start={t(3, 0.1)} end={L4} tex="11 \times 3 = 33 = 3y" size={60} />
      <Eq x={110} y={290} start={t(3, 0.45)} end={L4} tex="y = 11" size={60} />
      <Eq x={110} y={410} start={t(3, 0.75)} end={L4} tex="11 + 11 = \,?" size={72} />
      <Eq x={110} y={410} start={L4} tex="11 + 11 = 22" size={72} color={C.green} />
      <Confetti x={1450} y={460} start={t(4, 0.95)} seed={5} />
      <Answer x={1450} y={460} value="22" start={t(4, 0.95)} chime={CHIME} />
      <Label x={1450} y={610} start={t(4, 0.95)} size={44} color={C.green}>
        kids
      </Label>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const card = (txt: React.ReactNode, a: number, b: number) => (
    <Win a={a} b={b}>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{txt}</div>
    </Win>
  );
  return (
    <>
      {card(<>Give the ratio's groups one size, <i style={{ color: VIO }}>k</i>. Whole numbers and the limit show which <i style={{ color: VIO }}>k</i> fits.</>, 0, t(1))}
      <Stage>
        <PartsBar x={460} y={470} bw={125} nR={3} nB={4} label="k" start={t(0, 0.4)} end={t(1)} />
      </Stage>
      <Chip x={960} y={680} start={t(0, 0.7)} end={t(1)} color={VIO} center size={46}>
        fewer than 50
      </Chip>
      {card('Read the last sentence twice: before, or after?', t(1), t(2))}
      <Chip x={560} y={560} start={t(1, 0.4)} end={t(2)} color={C.muted} center size={60}>
        at first
      </Chip>
      <Chip x={1360} y={560} start={t(1, 0.6)} end={t(2)} color={C.green} center size={60}>
        NOW
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep counting heads!" />
      {f < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-setup': Sol1Setup,
  'sol1-equation': Sol1Equation,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an open door, boys going in, girls going out. No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Who's Still", <span style={{ color: C.red }}>Here?</span>]}>
    <svg viewBox="0 0 700 600" style={{ width: '100%', height: '100%' }}>
      <rect x={250} y={110} width={200} height={400} rx={14} fill="#fff" stroke={GREY} strokeWidth={12} />
      <path d="M 250 110 L 195 135 L 195 535 L 250 510 Z" fill={GREY} opacity={0.55} />
      <Kid x={60} y={400} s={1.2} />
      <Kid x={150} y={450} s={1.2} />
      <Arrow x1={20} y1={540} x2={170} y2={540} start={-30} color={BOY} />
      <Kid x={520} y={400} s={1.2} girl />
      <Kid x={620} y={450} s={1.2} girl />
      <Arrow x1={480} y1={540} x2={640} y2={540} start={-30} color={GIRL} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
