import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-three-ties-at-once';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// letter colours: x purple, y blue, z amber, w green (variant only)
const CX = '#7b61ff';
const CY = '#3c83f6';
const CZ = '#f59f0a';
const CW = '#0cc281';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const X = cl(CX, 'x');
const Y = cl(CY, 'y');
const Z = cl(CZ, 'z');
const W = cl(CW, 'w');
const EQ = `(${X}^2+1)(${Y}^2+9)(${Z}^2+4)=48${X}${Y}${Z}`;
const EQ2 = `(${X}^2+1)(${Y}^2+4)(${Z}^2+9)(${W}^2+16)=384${X}${Y}${Z}${W}`;
const ab = (s: string) => `\\lvert ${s}\\rvert`;
const aX = ab(X);
const aY = ab(Y);
const aZ = ab(Z);
const aW = ab(W);

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- helpers ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 960, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, out, color = C.green, fill }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, background: fill, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** The equation strip every Solution scene keeps at the top. */
const Strip: React.FC<{ glow?: number; tex?: string; w?: number; x?: number; size?: number }> = ({ glow, tex = EQ, w = 880, x = 800, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={x} y={105} start={0} size={size} tex={tex} />
      {glow !== undefined && <Box x={x - 22} y={98} w={w} h={80} start={glow} color={C.green} />}
      {f < 0 && null}
    </>
  );
};

const NOTE_OUT_ID = 3;
const SizesNote: React.FC<{ scene: Scene; out?: number; start?: number }> = ({ scene, out, start = 0 }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, out ?? at(scene, NOTE_OUT_ID, 0), 10);
  return (
    <Text x={100} y={172} w={900} size={38} weight={800} color={C.muted} style={{ ...fadeUp(f, start), opacity: o * (fadeUp(f, start).opacity as number) }}>
      from here x, y, z are sizes (all &gt; 0)
    </Text>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode; size?: number; out?: number }> = ({ x, y, start, color = C.violet, children, size = 40, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, out, border, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Chips: React.FC<{ x: number; y: number; items: { label: string; wrong?: number; right?: number; start?: number }[] }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start ?? 0, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};

const CHOICES = ['1', '4', '6', '8', '12'];

const Tuple: React.FC<{ x: number; y: number; vals: number[]; start: number; color?: string; circle?: number; size?: number; ring?: number }> = ({ x, y, vals, start, color = C.ink, circle, size = 56, ring = 0 }) => {
  const f = useCurrentFrame();
  const cols = [CX, CY, CZ];
  const cw = 100;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', ...fadeUp(f, start) }}>
      <Tex tex="(" size={size} color={color} />
      {vals.map((v, i) => (
        <span key={i} style={{ width: cw, textAlign: 'center', position: 'relative', display: 'inline-block' }}>
          <Tex tex={(v < 0 ? '-' : '') + Math.abs(v) + (i < vals.length - 1 ? ',' : '')} size={size} color={color === C.ink ? cols[i] : color} />
          {circle === i && <span style={{ position: 'absolute', left: 8, top: -6, width: cw - 36, height: 76, border: `5px solid ${C.green}`, borderRadius: 38, opacity: ring }} />}
        </span>
      ))}
      <Tex tex=")" size={size} color={color} />
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slip = at(scene, 0, 0.62);
  const strike = ease(f, at(scene, 0, 0.72), 10);
  const wob = f > slip ? Math.sin((f - slip) * 0.7) * 5 * Math.max(0, 1 - (f - slip) / 60) : 0;
  return (
    <>
      <Text x={960} y={100} w={1600} size={50} weight={800} align="center" color={C.muted} style={fadeUp(f, 0)}>
        How many ordered triples (x, y, z) of real numbers?
      </Text>
      <Eq x={240} y={210} start={0} size={84} tex={EQ} />
      <div style={{ position: 'absolute', left: 130, top: 430, transform: `rotate(${wob}deg)`, background: 'rgba(239,67,67,0.1)', border: `6px solid ${C.red}`, borderRadius: 26, padding: '14px 50px', fontSize: 110, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 0, 0.35)) }}>
        8?
        <div style={{ position: 'absolute', left: -10, top: '52%', height: 10, width: `${strike * 112}%`, background: C.red, borderRadius: 5, transform: 'rotate(-8deg)', transformOrigin: 'left center' }} />
      </div>
      <Chip x={600} y={450} start={at(scene, 1, 0.1)} color={C.violet} size={56}>
        1 equation
      </Chip>
      <Chip x={600} y={560} start={at(scene, 1, 0.4)} color={C.blue} size={56}>
        3 unknowns
      </Chip>
      {[
        ['x', CX],
        ['y', CY],
        ['z', CZ],
      ].map(([l, c], i) => (
        <div key={l} style={{ position: 'absolute', left: 1130 + i * 220, top: 430, width: 180, height: 180, borderRadius: '50%', background: C.card, border: `7px solid ${c}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: c, ...fadeUp(f, at(scene, 1, 0.3 + i * 0.15)) }}>
          {l}?
        </div>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 170, width: 1620, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 50, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center' }}>
        How many <Mark on={at(scene, 0, 0.3)}>ordered triples</Mark> <Tex tex={`(${X},${Y},${Z})`} size={54} /> of <Mark on={at(scene, 0, 0.6)}>real numbers</Mark> satisfy
        <div style={{ marginTop: 14 }}>
          <Mark on={at(scene, 1, 0.1)}>
            <Tex tex={`(${X}^2+1)`} size={66} />
          </Mark>
          <Mark on={at(scene, 1, 0.4)}>
            <Tex tex={`(${Y}^2+9)`} size={66} />
          </Mark>
          <Mark on={at(scene, 1, 0.7)}>
            <Tex tex={`(${Z}^2+4)`} size={66} />
          </Mark>
          <Tex tex="=" size={66} />
          <Mark on={at(scene, 2, 0.3)}>
            <Tex tex={`48${X}${Y}${Z}`} size={66} />
          </Mark>
          <Tex tex="?" size={66} />
        </div>
      </div>
      <Chips x={300} y={560} items={CHOICES.map((c, i) => ({ label: c, start: at(scene, 3, 0.15 + i * 0.13) }))} />
      {f < 0 && null}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 150;
  const ox = 960;
  const ly = 700;
  const p = (v: number): Pt => [ox + v * k, ly];
  const o1 = ease(f, at(scene, 1, 0.05), 12);
  const slots: [string, string][] = [
    ['first', CX],
    ['second', CY],
    ['third', CZ],
  ];
  return (
    <>
      <Text x={960} y={150} w={1200} size={64} weight={900} align="center" style={fadeUp(f, 0)}>
        an ordered triple
      </Text>
      {slots.map(([l, c], i) => (
        <div key={l} style={{ position: 'absolute', left: 400 + i * 400, top: 270, width: 320, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.35 + i * 0.2)) }}>
          <div style={{ height: 150, borderRadius: 26, background: C.card, border: `6px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: c }}>{['x', 'y', 'z'][i]}</div>
          <div style={{ fontSize: 48, fontWeight: 800, color: c, marginTop: 14 }}>{l}</div>
        </div>
      ))}
      <Stage>
        <g opacity={o1}>
          <line x1={p(-4)[0]} y1={ly} x2={p(4)[0]} y2={ly} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
            <g key={v}>
              <line x1={p(v)[0]} y1={ly - 14} x2={p(v)[0]} y2={ly + 14} stroke={C.ink} strokeWidth={5} />
              <text x={p(v)[0]} y={ly + 60} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>
                {v < 0 ? `−${-v}` : v}
              </text>
            </g>
          ))}
          <g opacity={ease(f, at(scene, 1, 0.3), 10)}>
            <circle cx={p(-2.5)[0]} cy={ly} r={16} fill={C.red} />
            <text x={p(-2.5)[0]} y={ly - 50} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.red}>
              negative
            </text>
          </g>
          <g opacity={ease(f, at(scene, 1, 0.55), 10)}>
            <circle cx={p(0.5)[0]} cy={ly} r={16} fill={C.violet} />
            <text x={p(0.5)[0]} y={ly - 50} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.violet}>
              fraction
            </text>
          </g>
        </g>
      </Stage>
    </>
  );
};

const makePause = (prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt}
      <Countdown scene={scene} seconds={5} x={1480} y={520} tick={TICK} />
      {f < 0 && null}
    </>
  );
};

const Try1 = makePause(
  <>
    <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '30px 30px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 10 }}>How many ordered triples?</div>
      <Tex tex={EQ} size={52} />
    </div>
    <Chips x={100} y={430} items={CHOICES.map((c) => ({ label: c }))} />
  </>
);

const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const open = pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.9));
  const gt = 1 + 0.35 * pulse(f, at(scene, 4, 0.05), at(scene, 4, 0.5));
  return (
    <>
      <Strip />
      <Text x={100} y={215} w={800} size={46} weight={900} color={C.muted} style={fadeUp(f, 0)}>
        left side
      </Text>
      <Text x={1000} y={215} w={800} size={46} weight={900} color={C.muted} style={fadeUp(f, 0)}>
        right side
      </Text>
      <Eq x={100} y={275} start={at(scene, 0, 0.6)} size={52} tex={`${X}=1,\\;${Y}=3,\\;${Z}=2`} />
      <Eq x={100} y={350} start={at(scene, 1, 0.1)} size={50} tex={`(1+1)(9+9)(4+4)`} />
      <Eq x={100} y={425} start={at(scene, 1, 0.4)} size={50} tex={`=2\\times18\\times8=288`} />
      <Eq x={1000} y={350} start={at(scene, 2, 0.1)} size={50} tex={`48\\times1\\times3\\times2`} />
      <Eq x={1000} y={425} start={at(scene, 2, 0.4)} size={50} tex={`=48\\times6=288`} />
      <Eq x={880} y={395} start={at(scene, 2, 0.5)} size={64} tex="=" color={C.green} />
      <Mk x={1480} y={430} ok start={at(scene, 2, 0.65)} />
      <Chip x={100} y={505} start={at(scene, 2, 0.8)} color={C.green} size={44}>
        (1, 3, 2) works
      </Chip>
      <Eq x={100} y={600} start={at(scene, 3, 0.1)} size={52} tex={`${X}=2,\\;${Y}=3,\\;${Z}=2`} />
      <Eq x={100} y={675} start={at(scene, 3, 0.4)} size={52} tex={`5\\times18\\times8=720`} />
      <Eq x={1000} y={675} start={at(scene, 3, 0.65)} size={52} tex={`48\\times12=576`} />
      <div style={{ position: 'absolute', left: 880, top: 655 + (1 - gt) * 30, fontSize: 80, fontWeight: 900, color: C.red, transform: `scale(${gt})`, ...fadeUp(f, at(scene, 3, 0.8)) }}>&gt;</div>
      <Text x={100} y={765} w={1500} size={50} weight={900} color={C.violet} style={{ opacity: ease(f, at(scene, 4, 0.1), 12) }}>
        is left side &lt; right side, ever?
      </Text>
      {open < 0 && null}
    </>
  );
};

const NL = 120; // px per unit on the |x| number line
const Sol1X: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nx = (v: number) => 480 + v * NL;
  const ny = 560;
  const d = ease(f, at(scene, 0, 0.25), 14);
  const RX = 880;
  return (
    <>
      <Strip />
      <Stage>
        <g opacity={ease(f, 4, 12)}>
          <line x1={nx(-3)} y1={ny} x2={nx(3)} y2={ny} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
            <g key={v}>
              <line x1={nx(v)} y1={ny - 12} x2={nx(v)} y2={ny + 12} stroke={C.ink} strokeWidth={5} />
              <text x={nx(v)} y={ny + 58} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>
                {v < 0 ? `−${-v}` : v}
              </text>
            </g>
          ))}
        </g>
        <g opacity={d}>
          <path d={`M ${nx(0)} ${ny - 50} L ${nx(2)} ${ny - 50}`} stroke={CX} strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${nx(0)} ${ny - 110} L ${nx(-2)} ${ny - 110}`} stroke={CX} strokeWidth={8} strokeLinecap="round" />
          <circle cx={nx(2)} cy={ny} r={17} fill={CX} />
          <circle cx={nx(-2)} cy={ny} r={17} fill={CX} />
          <text x={nx(1)} y={ny - 68} textAnchor="middle" fontSize={44} fontWeight={900} fill={CX}>
            2
          </text>
          <text x={nx(-1)} y={ny - 128} textAnchor="middle" fontSize={44} fontWeight={900} fill={CX}>
            2
          </text>
        </g>
      </Stage>
      <Eq x={RX} y={225} start={at(scene, 0, 0.1)} size={50} tex={`${aX}=\\text{size of }${X}`} />
      <Eq x={RX} y={310} start={at(scene, 0, 0.55)} size={50} tex={`\\lvert 2\\rvert=2,\\;\\lvert -2\\rvert=2`} />
      <Eq x={RX} y={395} start={at(scene, 1, 0.55)} size={52} tex={`(${aX}-1)^2\\ge 0`} />
      <Eq x={RX} y={480} start={at(scene, 2, 0.5)} size={52} tex={`${X}^2-2${aX}+1\\ge 0`} />
      <Eq x={1400} y={482} start={at(scene, 2, 0.6)} size={48} color={C.muted} tex={`${aX}^2=${X}^2`} />
      <Eq x={RX} y={625} start={at(scene, 3, 0.55)} size={58} color={CX} tex={`${X}^2+1\\ge 2${aX}`} />
      <Box x={RX - 24} y={607} w={480} h={104} start={at(scene, 3, 0.75)} color={CX} />
      <Eq x={RX} y={735} start={at(scene, 4, 0.3)} size={48} tex={`\\text{tie: }(${aX}-1)^2=0\\to ${aX}=1`} />
    </>
  );
};

const Sol1YZ: SceneComponent = ({ scene }) => {
  const LX = 100;
  const RX = 1000;
  return (
    <>
      <Strip />
      <Eq x={LX} y={215} start={0} size={52} color={CX} tex={`${X}^2+1\\ge 2${aX},\\;\\text{tie: }${aX}=1`} />
      <Eq x={LX} y={320} start={at(scene, 0, 0.15)} size={50} tex={`9=3^2,\\;(${aY}-3)^2\\ge0`} />
      <Eq x={LX} y={410} start={at(scene, 0, 0.6)} size={50} tex={`${Y}^2-6${aY}+9\\ge0`} />
      <Eq x={LX} y={500} start={at(scene, 1, 0.4)} size={52} color={CY} tex={`${Y}^2+9\\ge 6${aY}`} />
      <Eq x={LX} y={590} start={at(scene, 1, 0.65)} size={52} color={CY} tex={`\\text{tie: }${aY}=3`} />
      <Box x={LX - 24} y={482} w={640} h={196} start={at(scene, 1, 0.5)} color={CY} />
      <Eq x={RX} y={320} start={at(scene, 2, 0.1)} size={50} tex={`4=2^2,\\;(${aZ}-2)^2\\ge0`} />
      <Eq x={RX} y={410} start={at(scene, 2, 0.4)} size={50} tex={`${Z}^2-4${aZ}+4\\ge0`} />
      <Eq x={RX} y={500} start={at(scene, 2, 0.65)} size={52} color={CZ} tex={`${Z}^2+4\\ge 4${aZ}`} />
      <Eq x={RX} y={590} start={at(scene, 2, 0.8)} size={52} color={CZ} tex={`\\text{tie: }${aZ}=2`} />
      <Box x={RX - 24} y={482} w={640} h={196} start={at(scene, 2, 0.7)} color={CZ} />
    </>
  );
};

const Sol1Multiply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const join = at(scene, 0, 0.3);
  const spread = 1 - ease(f, join, 16);
  const beat = pop(f, at(scene, 0, 0.62), 30);
  const sq = at(scene, 2, 0.35);
  const cols: [string, string, number][] = [
    [`${X}^2+1\\ge 2${aX}`, CX, 100],
    [`${Y}^2+9\\ge 6${aY}`, CY, 620],
    [`${Z}^2+4\\ge 4${aZ}`, CZ, 1140],
  ];
  const glowY = pulse(f, at(scene, 2, 0.0), at(scene, 2, 0.6));
  return (
    <>
      <Strip glow={at(scene, 0, 0.7)} />
      {cols.map(([t, c, x], i) => (
        <Eq key={i} x={x} y={235} start={0} size={48} color={c} tex={t} out={join} />
      ))}
      <Eq x={170} y={235} start={join + 4} size={52} tex={`(${X}^2+1)(${Y}^2+9)(${Z}^2+4)\\ge 2${aX}\\cdot 6${aY}\\cdot 4${aZ}`} />
      <div style={{ position: 'absolute', left: 600, top: 330, fontSize: 64, fontWeight: 900, color: C.green, transform: `scale(${Math.max(0, beat)})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
        <Tex tex="2\times6\times4=48" size={64} color={C.green} />
      </div>
      <Text x={170} y={425} w={1500} size={38} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.8))}>
        nothing here is negative, so multiplying keeps ≥
      </Text>
      <Eq x={170} y={500} start={at(scene, 1, 0.05)} size={50} tex={`(${X}^2+1)(${Y}^2+9)(${Z}^2+4)\\ge 48${aX}${aY}${aZ}`} out={sq} />
      <Eq x={1150} y={500} start={at(scene, 1, 0.55)} size={50} tex={`\\ge 48${X}${Y}${Z}`} out={sq} />
      <Eq x={170} y={500} start={sq} size={50} color={C.green} tex={`(${X}^2+1)(${Y}^2+9)(${Z}^2+4)=48${aX}${aY}${aZ}`} />
      <Eq x={1150} y={500} start={sq} size={50} color={C.green} tex={`=48${X}${Y}${Z}`} />
      <Chip x={170} y={650} start={at(scene, 3, 0.1)} color={CX} size={48}>
        tie: <Tex tex="\lvert x\rvert=1" size={48} color="#fff" />
      </Chip>
      <Chip x={640} y={650} start={at(scene, 3, 0.25)} color={CY} size={48}>
        tie: <Tex tex="\lvert y\rvert=3" size={48} color="#fff" />
      </Chip>
      <Chip x={1110} y={650} start={at(scene, 3, 0.4)} color={CZ} size={48}>
        tie: <Tex tex="\lvert z\rvert=2" size={48} color="#fff" />
      </Chip>
      <div style={{ position: 'absolute', left: 778, top: 98, width: 880, height: 80, borderRadius: 20, boxShadow: `0 0 ${60 * glowY}px ${10 * glowY}px rgba(33,196,93,0.5)` }} />
    </>
  );
};

const Sol1Signs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 140;
  const R = 1000;
  const chime = at(scene, 4, 1);
  const { fps } = useVideoConfig();
  const s = pop(f, at(scene, 4, 0.8), fps);
  return (
    <>
      <Strip />
      <Eq x={L} y={215} start={0} size={50} tex={`\\text{every left factor}>0\\;\\to\\;${X}${Y}${Z}>0`} />
      <Eq x={L} y={305} start={at(scene, 1, 0.1)} size={56} tex={`(-)(-)=+`} />
      <Text x={L} y={410} w={700} size={48} weight={900} color={C.primary} style={fadeUp(f, at(scene, 1, 0.45))}>
        0 minus signs
      </Text>
      <Text x={R} y={410} w={760} size={48} weight={900} color={C.violet} style={fadeUp(f, at(scene, 1, 0.65))}>
        2 minus signs
      </Text>
      <Tuple x={L} y={500} vals={[1, 3, 2]} start={at(scene, 2, 0.15)} />
      <Chip x={L + 440} y={505} start={at(scene, 2, 0.6)} color={C.primary} size={44}>
        1
      </Chip>
      <Tuple x={R} y={500} vals={[1, -3, -2]} start={at(scene, 3, 0.1)} circle={0} ring={ease(f, at(scene, 3, 0.15), 8)} />
      <Tuple x={R} y={595} vals={[-1, 3, -2]} start={at(scene, 3, 0.35)} circle={1} ring={ease(f, at(scene, 3, 0.4), 8)} />
      <Tuple x={R} y={690} vals={[-1, -3, 2]} start={at(scene, 3, 0.6)} circle={2} ring={ease(f, at(scene, 3, 0.65), 8)} />
      <Chip x={R + 440} y={595} start={at(scene, 3, 0.8)} color={C.violet} size={44}>
        + 3
      </Chip>
      <Eq x={L} y={700} start={at(scene, 4, 0.1)} size={64} color={C.green} tex="1+3=4" />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 560, top: 690, background: C.green, color: '#fff', borderRadius: 30, padding: '10px 40px', fontSize: 78, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>4 · B</div>
      )}
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={780} y={780} start={chime} seed={5} />
    </>
  );
};

const Sol2Divide: SceneComponent = ({ scene }) => {
  return (
    <>
      <Strip />
      <Eq x={100} y={240} start={at(scene, 0, 0.3)} size={56} tex={`${X}${Y}${Z}>0`} />
      <Eq x={100} y={340} start={at(scene, 1, 0.1)} size={54} tex={`${X}^2=${aX}^2,\\;\\;${X}${Y}${Z}=${aX}${aY}${aZ}`} />
      <SizesNote scene={scene} start={at(scene, 1, 0.55)} out={at(scene, 2, 0.0) + 100000} />
      <Eq x={100} y={470} start={at(scene, 2, 0.15)} size={54} tex={`\\dfrac{${X}^2+1}{${X}}\\cdot\\dfrac{${Y}^2+9}{${Y}}\\cdot\\dfrac{${Z}^2+4}{${Z}}=48`} />
      <Eq x={100} y={650} start={at(scene, 2, 0.6)} size={56} tex={`(${X}+\\dfrac1${X})(${Y}+\\dfrac9${Y})(${Z}+\\dfrac4${Z})=48`} />
    </>
  );
};

type Rect = [number, number, number, number];
const pinwheel = (a: number, b: number): { r: Rect[]; hole: Rect } => ({
  r: [
    [0, 0, b, a],
    [b, 0, a, b],
    [a, b, b, a],
    [0, a, a, b],
  ],
  hole: [a, a, b - a, b - a],
});

const Sol2Rect: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const K = 72;
  const cx = 520;
  const cy = 490;
  // line 0: one rectangle y by 9/y at y = 2
  const single = 1 - ease(f, at(scene, 1, 0.05), 12);
  const four = ease(f, at(scene, 1, 0.05), 12);
  const t2 = ease(f, at(scene, 2, 0.3), at(scene, 2, 0.95) - at(scene, 2, 0.3));
  const a = f < at(scene, 2, 0) ? 2 : 2 + t2; // y slides 2 -> 3, b = 9/a always
  const b = 9 / a;
  const side = (a + b) * K;
  const ox = cx - side / 2;
  const oy = cy - side / 2;
  const { r, hole } = pinwheel(a, b);
  const holeIn = f < at(scene, 2, 0) ? 1 : 1;
  const bracket = ease(f, at(scene, 1, 0.5), 12);
  const eq36 = at(scene, 2, 0.05);
  return (
    <>
      <Strip />
      <SizesNote scene={scene} out={at(scene, 3, 0.0) + 100000} />
      <Stage>
        {/* single rectangle */}
        <g opacity={single}>
          <rect x={cx - 80} y={cy - 180} width={160} height={360} fill="rgba(60,131,246,0.2)" stroke={CY} strokeWidth={6} rx={4} />
          <text x={cx} y={cy + 235} textAnchor="middle" fontSize={56} fontWeight={900} fill={CY}>
            y
          </text>
          <text x={cx - 130} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={CY}>
            9/y
          </text>
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={800} fill={C.ink}>
            area 9
          </text>
        </g>
        <g opacity={four}>
          {r.map(([x, y, w, h], i) => (
            <rect key={i} x={ox + x * K} y={oy + y * K} width={w * K} height={h * K} fill="rgba(60,131,246,0.2)" stroke={CY} strokeWidth={5} opacity={Math.min(1, ease(f, at(scene, 1, 0.1 + i * 0.12), 10) * 1)} />
          ))}
          <rect x={ox + hole[0] * K} y={oy + hole[1] * K} width={hole[2] * K} height={hole[3] * K} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="10 8" opacity={holeIn * (hole[2] > 0.02 ? 1 : 0)} />
          <rect x={ox} y={oy} width={side} height={side} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="4 10" opacity={0.5} />
          <g opacity={bracket}>
            <path d={`M ${ox} ${oy + side + 26} L ${ox} ${oy + side + 40} L ${ox + side} ${oy + side + 40} L ${ox + side} ${oy + side + 26}`} fill="none" stroke={C.ink} strokeWidth={5} />
            <text x={cx} y={oy + side + 92} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>
              y + 9/y
            </text>
          </g>
        </g>
      </Stage>
      <Eq x={1020} y={235} start={at(scene, 0, 0.55)} size={56} tex={`${Y}+\\dfrac{9}{${Y}}`} />
      <Eq x={1020} y={395} start={eq36} size={58} tex={`4\\times 9=36`} />
      <Eq x={1020} y={485} start={at(scene, 2, 0.5)} size={54} tex={`\\text{big square}=36+\\text{hole}`} />
      <Eq x={1020} y={575} start={at(scene, 3, 0.2)} size={54} tex={`${Y}=3,\\;3+3=6`} />
      <Eq x={1020} y={665} start={at(scene, 3, 0.55)} size={58} color={CY} tex={`${Y}+\\dfrac{9}{${Y}}\\ge 6`} />
    </>
  );
};

const Square: React.FC<{ cx: number; cy: number; n: number; k: number; color: string; start: number; pulseF?: number }> = ({ cx, cy, n, k, color, start, pulseF = 0 }) => {
  const f = useCurrentFrame();
  const s = n * k * (1 + 0.08 * pulseF);
  return <div style={{ position: 'absolute', left: cx - s / 2, top: cy - s / 2, width: s, height: s, background: `${color}33`, border: `6px solid ${color}`, opacity: ease(f, start, 12) }} />;
};

const Sol2Tie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardsOut = at(scene, 3, 0.0);
  const pl = pulse(f, at(scene, 2, 0.35), at(scene, 2, 0.7));
  const cards: { x: number; c: string; title: string; sq: number; k: number; foot: string; start: number }[] = [
    { x: 90, c: CX, title: `${X}\\cdot\\dfrac1${X}=1`, sq: 1, k: 56, foot: `${X}+\\dfrac1${X}\\ge 2`, start: at(scene, 0, 0.1) },
    { x: 690, c: CY, title: `${Y}\\cdot\\dfrac9${Y}=9`, sq: 3, k: 56, foot: `${Y}+\\dfrac9${Y}\\ge 6`, start: 0 },
    { x: 1290, c: CZ, title: `${Z}\\cdot\\dfrac4${Z}=4`, sq: 2, k: 56, foot: `${Z}+\\dfrac4${Z}\\ge 4`, start: at(scene, 1, 0.1) },
  ];
  const signs: [string, number, number][] = [
    ['+,+,+', 0, 0],
    ['+,-,-', 1, 0],
    ['-,+,-', 0, 1],
    ['-,-,+', 1, 1],
  ];
  return (
    <>
      <Strip glow={at(scene, 2, 0.1)} />
      <SizesNote scene={scene} />
      {cards.map((c, i) => (
        <Card key={i} x={c.x} y={230} w={540} h={505} start={c.start} out={cardsOut}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center' }}>
            <Tex tex={c.title} size={54} color={c.c} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 355, textAlign: 'center' }}>
            <Tex tex={c.foot} size={52} color={c.c} />
          </div>
        </Card>
      ))}
      {cards.map((c, i) => (
        <div key={i} style={{ opacity: 1 - ease(f, cardsOut, 10) }}>
          <Square cx={c.x + 270} cy={465} n={c.sq} k={c.k} color={c.c} start={c.start + 4} pulseF={pl} />
          <div style={{ position: 'absolute', left: c.x + 270 - 40, top: 465 - 30, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900, color: c.c, opacity: ease(f, at(scene, 2, 0.6), 10) }}>{c.sq}</div>
        </div>
      ))}
      <Chip x={100} y={748} start={at(scene, 2, 0.4)} color={C.green} size={46} out={cardsOut}>
        <Tex tex="2\times6\times4=48" size={46} color="#fff" />
      </Chip>
      <Chip x={760} y={748} start={at(scene, 2, 0.75)} color={C.violet} size={46} out={cardsOut}>
        sizes: 1, 3, 2
      </Chip>
      {/* signs */}
      <Chip x={100} y={230} start={at(scene, 3, 0.15)} color={CX} size={50} out={at(scene, 5, 0)}>
        <Tex tex="x:+\text{ or }-" size={50} color="#fff" />
      </Chip>
      <Chip x={620} y={230} start={at(scene, 3, 0.4)} color={CY} size={50} out={at(scene, 5, 0)}>
        <Tex tex="y:+\text{ or }-" size={50} color="#fff" />
      </Chip>
      <Eq x={1180} y={232} start={at(scene, 3, 0.7)} size={58} tex={`2\\times2=4\\text{ ways}`} out={at(scene, 5, 0)} />
      {signs.map(([t, cx, cy], i) => (
        <Eq key={i} x={140 + cx * 640} y={380 + cy * 120} start={at(scene, 4, 0.1 + i * 0.12)} size={62} out={at(scene, 5, 0)} tex={`(${t.split(',').map((s, j) => cl([CX, CY, CZ][j], s)).join(',\\;')})`} />
      ))}
      <Chip x={1180} y={440} start={at(scene, 4, 0.7)} color={C.green} size={54} out={at(scene, 5, 0)}>
        4 triples
      </Chip>
      <Mk x={1560} y={445} ok start={at(scene, 4, 0.78)} out={at(scene, 5, 0)} />
      <Card x={160} y={260} w={760} h={250} start={at(scene, 5, 0.1)} border={C.blue}>
        <div style={{ padding: '30px 36px', fontSize: 50, fontWeight: 900 }}>
          pictures
          <div style={{ fontSize: 60, color: C.blue, marginTop: 10 }}>→ rectangles</div>
        </div>
      </Card>
      <Card x={1000} y={260} w={760} h={250} start={at(scene, 5, 0.5)} border={C.violet}>
        <div style={{ padding: '30px 36px', fontSize: 50, fontWeight: 900 }}>
          algebra
          <div style={{ marginTop: 10 }}>
            <span style={{ color: C.violet, fontSize: 52 }}>→ squares, </span>
            <Tex tex={`(${aX}-1)^2\\ge 0`} size={52} color={C.violet} />
          </div>
        </div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = (i: number) => ease(f, at(scene, i, 0.9), 10);
  const bad = (i: number, x: number, y: number, w: number, h: number, children: React.ReactNode) => (
    <Card x={x} y={y} w={w} h={h} start={at(scene, i, 0.0)} border={strike(i) > 0.5 ? C.red : undefined}>
      <div style={{ padding: '8px 30px' }}>{children}</div>
      <Mk x={w - 80} y={16} ok={false} start={at(scene, i, 0.9)} />
    </Card>
  );
  const red = C.red;
  const T = (tex: string, size = 46, color = C.ink) => (
    <div style={{ marginTop: 2, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  const H = (t: string) => <div style={{ fontSize: 40, fontWeight: 900, color: red }}>{t}</div>;
  return (
    <>
      <Chips
        x={480}
        y={40}
        items={[
          { label: '1', wrong: at(scene, 0, 0.9) },
          { label: '4', right: 0 },
          { label: '6', wrong: at(scene, 2, 0.9) },
          { label: '8', wrong: at(scene, 1, 0.9) },
          { label: '12', wrong: at(scene, 3, 0.9) },
        ]}
      />
      {bad(0, 60, 200, 880, 345, <>
        {H('A: only one')}
        {T('(1,3,2)\\text{ only}')}
        {T('\\text{also }(1,-3,-2),\\;(-1,3,-2),', 44)}
        {T('(-1,-3,2)', 44)}
      </>)}
      {bad(1, 980, 200, 880, 345, <>
        {H('D: every sign pattern')}
        {T('2\\times2\\times2=8\\text{ patterns}', 44)}
        {T('(-1,3,2),\\;(1,-3,2),', 44, red)}
        {T('(1,3,-2),\\;(-1,-3,-2)', 44, red)}
        {T('\\text{left}=+288,\\;\\text{right}=-288', 44)}
      </>)}
      {bad(2, 60, 553, 880, 285, <>
        {H('C: every order')}
        {T('3\\times2\\times1=6\\text{ orders}', 44)}
        {T('(3,1,2):\\;10\\times10\\times8=800', 44)}
        {T('\\text{but }48\\times6=288', 44)}
      </>)}
      {bad(3, 980, 553, 880, 285, <>
        {H('E: doubled again')}
        {T('6\\times2=12', 56)}
      </>)}
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={240} y={200} w={1440} h={560} start={0}>
        <div style={{ position: 'absolute', left: 60, top: 40 }}>
          <Eq x={0} y={0} start={at(scene, 0, 0.3)} size={70} tex={`(${X}^2+1)(${Y}^2+4)`} />
          <Eq x={0} y={120} start={at(scene, 1, 0.2)} size={70} tex={`(${Z}^2+9)(${W}^2+16)`} />
          <Eq x={0} y={240} start={at(scene, 2, 0.1)} size={70} tex={`=384${X}${Y}${Z}${W}`} />
          <Text x={0} y={390} w={1300} size={56} weight={900} color={C.violet} style={fadeUp(f, at(scene, 2, 0.5))}>
            How many real solutions (x, y, z, w)?
          </Text>
        </div>
      </Card>
    </>
  );
};

const Try2 = makePause(
  <div style={{ position: 'absolute', left: 60, top: 250, width: 1160, background: C.card, borderRadius: 32, padding: '34px 20px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    <Tex tex={`(${X}^2+1)(${Y}^2+4)(${Z}^2+9)(${W}^2+16)`} size={50} />
    <div><Tex tex={`=384${X}${Y}${Z}${W}`} size={50} /></div>
    <div style={{ fontSize: 54, fontWeight: 900, color: C.violet, marginTop: 20 }}>How many real solutions?</div>
  </div>
);

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 3, 1);
  const { fps } = useVideoConfig();
  const s = pop(f, at(scene, 3, 0.88), fps);
  const items: [string, string, number][] = [
    [`${X}^2+1\\ge 2${aX}`, CX, 0.1],
    [`${Y}^2+4\\ge 4${aY}`, CY, 0.3],
    [`${Z}^2+9\\ge 6${aZ}`, CZ, 0.5],
    [`${W}^2+16\\ge 8${aW}`, CW, 0.7],
  ];
  return (
    <>
      <Strip tex={EQ2} x={600} size={44} w={1100} glow={at(scene, 1, 0.6)} />
      {items.map(([t, c, d], i) => (
        <div key={i}>
          <Card x={100} y={225 + i * 120} w={640} h={100} start={at(scene, 0, d)} border={c}>
            <div style={{ padding: '14px 30px' }}>
              <Tex tex={t} size={52} color={c} />
            </div>
          </Card>
          <Chip x={770} y={242 + i * 120} start={at(scene, 1, 0.2 + i * 0.1)} color={c} size={40}>
            tie
          </Chip>
        </div>
      ))}
      <Eq x={1000} y={260} start={at(scene, 1, 0.3)} size={62} color={C.green} tex={`2\\times4\\times6\\times8=384`} />
      <Eq x={1000} y={400} start={at(scene, 2, 0.15)} size={50} tex={`${aX}=1,\\;${aY}=2,\\;${aZ}=3,\\;${aW}=4`} />
      {([
        [CX, 'x', 0.1],
        [CY, 'y', 0.25],
        [CZ, 'z', 0.4],
      ] as [string, string, number][]).map(([c, l, d], i) => (
        <Chip key={l} x={1000 + i * 290} y={510} start={at(scene, 3, d)} color={c} size={40}>
          {l}: + or −
        </Chip>
      ))}
      <Chip x={1000} y={600} start={at(scene, 3, 0.5)} color={CW} size={40}>
        w: sign locked
      </Chip>
      <Eq x={1380} y={595} start={at(scene, 3, 0.55)} size={52} tex={`${X}${Y}${Z}${W}>0`} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 700, background: C.green, color: '#fff', borderRadius: 30, padding: '8px 40px', fontSize: 70, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          2 × 2 × 2 = 8
        </div>
      )}
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={300} y={190} start={at(scene, 0, 0.1)} size={64} tex={`\\text{left}\\ge\\text{right}`} />
      <Eq x={300} y={300} start={at(scene, 0, 0.45)} size={64} color={C.green} tex={`\\text{left}=\\text{right}`} />
      <Eq x={300} y={410} start={at(scene, 0, 0.75)} size={64} color={C.violet} tex={`\\Rightarrow\\;\\text{every step ties}`} />
      <Eq x={300} y={540} start={at(scene, 1, 0.1)} size={58} tex={`\\text{ties}\\to ${aX}=1,\\;${aY}=3,\\;${aZ}=2`} />
      <Eq x={300} y={650} start={at(scene, 1, 0.6)} size={58} color={C.green} tex={`\\text{check: }${X}${Y}${Z}>0`} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
      {f < 0 && null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-test': Test,
  'sol1-x': Sol1X,
  'sol1-yz': Sol1YZ,
  'sol1-multiply': Sol1Multiply,
  'sol1-signs': Sol1Signs,
  'sol2-divide': Sol2Divide,
  'sol2-rect': Sol2Rect,
  'sol2-tie': Sol2Tie,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation + three unknown tiles, no sizes, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find them', <span style={{ color: C.red }}>all?</span>]}>
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <div style={{ textAlign: 'center', lineHeight: 1.25 }}>
        <div>
          <span style={{ whiteSpace: 'nowrap' }}><Tex tex={`(${X}^2+1)(${Y}^2+9)(${Z}^2+4)`} size={46} /></span>
        </div>
        <div>
          <Tex tex={`=48${X}${Y}${Z}`} size={72} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        {(
          [
            ['x', CX],
            ['y', CY],
            ['z', CZ],
          ] as [string, string][]
        ).map(([l, c]) => (
          <div key={l} style={{ position: 'relative', width: 170, height: 170, borderRadius: '50%', background: C.card, border: `9px solid ${c}`, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: c }}>
            {l}
            <div style={{ position: 'absolute', right: -14, top: -18, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 16px', fontSize: 46, fontWeight: 900 }}>±?</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
