// Fun Science short "How many hearts does an octopus have?" (1080x1920, ~35 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order 1, 2, 3, 8) under a friendly octopus; `aha` grows it into a cutaway
// (simplified drawing): two gills light up, a small heart pops on each (counter 1, 2), blood dots run through the gills
// (grey -> bright, colours for teaching), arrows with "?" ask how the blood reaches the body, and a dark "?" heart pulses in the middle;
// `reveal` lights it on "Three!" (chip 3 + check), labels gills x2 / body x1; `bonus` jets the octopus while a heartbeat trace goes flat;
// `end` cuts back to the hook layout (loop). Drawings are ours (flat SVG).
// Sources: see brief.md (Live Science / Kirt Onthank; Wells et al. 1987 J. Exp. Biol.).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-02-octopus-hearts';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const CORAL = '#ff8a7a';
const ARM = '#6a52e6';
const HEART = '#ef4343';
const DARK = '#2a2f45';
const GREY = '#9aa3b5';
const GILL_DIM = '#cfc6e8';
const GILL_LIT = '#25b59c';
const TITLE = 'Count the hearts';

// Frame of word `w` of line `i`, estimated like the word captions (character weights).
const wd = (scene: Scene, i: number, w: number) => {
  const l = scene.lines[i];
  const words = l.caption.split(/\s+/);
  const weight = words.map((x) => x.length + 2);
  const total = weight.reduce((a, b) => a + b, 0);
  const before = weight.slice(0, w).reduce((a, b) => a + b, 0);
  return l.from + Math.round((l.frames * before) / total);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const beat = (f: number, phase = 0) => 1 + 0.13 * Math.pow(Math.max(0, Math.sin(((f + phase) / 20) * Math.PI * 2)), 4);

// ---------- heart icon ----------
const HEART_D = 'M0 30 C-58 -6 -46 -54 0 -24 C46 -54 58 -6 0 30 Z';
const HeartIcon: React.FC<{ size: number; color?: string }> = ({ size, color = HEART }) => (
  <svg width={size} height={size * 0.9} viewBox="-55 -50 110 90" style={{ display: 'block' }}>
    <path d={HEART_D} fill={color} />
  </svg>
);

// ---------- the octopus (viewBox 600 x 730) ----------
const VW = 600;
const VH = 730;
type P = [number, number];
const mirror = (pts: P[]): P[] => pts.map(([x, y]) => [VW - x, y]);
const ARMS_L = [
  'M195 440 C125 470 62 520 52 600 C46 652 92 662 102 632',
  'M220 452 C172 522 142 592 152 662 C158 702 198 702 192 672',
  'M248 458 C232 542 232 612 252 682 C264 714 292 702 280 678',
  'M282 462 C280 552 294 622 300 700',
];
const armsR = (d: string) => d.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${VW - Number(x)} ${y}`);

const polyLen = (pts: P[]) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return cum;
};
const pointAt = (pts: P[], cum: number[], s: number): P => {
  for (let i = 1; i < pts.length; i++) {
    if (s <= cum[i]) {
      const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]);
      return [lerp(pts[i - 1][0], pts[i][0], t), lerp(pts[i - 1][1], pts[i][1], t)];
    }
  }
  return pts[pts.length - 1];
};

// gill circuit: from the body into the small heart, up through the gill, back down into the middle
const GILL_PATH_L: P[] = [[235, 405], [168, 352], [156, 322], [134, 186], [160, 192], [184, 300], [262, 304]];
const GILL_TOP = polyLen(GILL_PATH_L)[3];
const OUT_PATH_L: P[] = [[300, 340], [288, 480], [226, 640]];
const GILLS: { stem: [P, P]; dir: number }[] = [
  { stem: [[134, 186], [156, 320]], dir: 1 },
  { stem: [[VW - 134, 186], [VW - 156, 320]], dir: -1 },
];
const SMALL_HEARTS: P[] = [[166, 350], [VW - 166, 350]];
const MID: P = [300, 300];

const Dots: React.FC<{ f: number; pts: P[]; n: number; speed: number; o: number; top?: number; r?: number }> = ({ f, pts, n, speed, o, top = 0, r = 10 }) => {
  if (o <= 0.01) return null;
  const cum = polyLen(pts);
  const L = cum[cum.length - 1];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = (((f * speed + (i * L) / n) % L) + L) % L;
        const [x, y] = pointAt(pts, cum, s);
        const edge = Math.min(1, s / 24, (L - s) / 24);
        const bright = Math.min(1, Math.max(0, (s - top) / 18));
        return <circle key={i} cx={x} cy={y} r={r} fill={bright > 0.5 ? C.amber : GREY} opacity={o * edge} />;
      })}
    </>
  );
};

type OctoState = {
  cut?: number; // 0 solid mantle .. 1 see-through
  gill?: [number, number]; // light-up progress
  small?: [number, number]; // small heart pops
  mid?: number; // middle heart (dark "?") pop
  midLit?: number; // middle heart lit 0..1
  flow?: number; // dots through the gills
  out?: number; // dots out to the body
  ask?: number; // arrows with "?"
  inner?: number; // opacity of all the inside parts (fade for the bonus)
};

const Octo: React.FC<{ f: number; x: number; y: number; w: number; s?: OctoState }> = ({ f, x, y, w, s = {} }) => {
  const { cut = 0, gill = [0, 0], small = [0, 0], mid = 0, midLit = 0, flow = 0, out = 0, ask = 0, inner = 1 } = s;
  const mantleO = 1 - 0.8 * cut;
  return (
    <svg width={w} height={(w * VH) / VW} viewBox={`0 0 ${VW} ${VH}`} style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
      {/* arms */}
      {[...ARMS_L, ...ARMS_L.map(armsR)].map((d, i) => (
        <path key={i} d={d} stroke={ARM} strokeWidth={34} strokeLinecap="round" fill="none" />
      ))}
      {[[102, 632], [192, 672], [280, 678], [VW - 102, 632], [VW - 192, 672], [VW - 280, 678]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={8} fill={CORAL} />
      ))}
      {/* mantle (see-through in the cutaway) */}
      <ellipse cx={300} cy={232} rx={200} ry={210} fill="#f1edff" opacity={cut} />
      <ellipse cx={300} cy={232} rx={200} ry={210} fill={C.violet} opacity={mantleO} stroke={C.violet} strokeWidth={8} />
      <ellipse cx={300} cy={232} rx={200} ry={210} fill="none" stroke={C.violet} strokeWidth={8} />
      {[[205, 120, 22], [370, 95, 16], [400, 190, 20], [225, 230, 14]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={CORAL} opacity={mantleO} />
      ))}
      {/* inside: gills, hearts, blood */}
      <g opacity={inner * cut}>
        {GILLS.map(({ stem: [a, b], dir }, gi) => {
          const lit = gill[gi];
          const col = lit > 0.5 ? GILL_LIT : GILL_DIM;
          const glow = Math.max(0, Math.min(1, lit)) ;
          return (
            <g key={gi} transform={`translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}) scale(${1 + 0.12 * Math.sin(Math.min(1, lit) * Math.PI)}) translate(${-(a[0] + b[0]) / 2} ${-(a[1] + b[1]) / 2})`}>
              {glow > 0.01 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GILL_LIT} strokeWidth={60} strokeLinecap="round" opacity={0.18 * glow} />}
              {Array.from({ length: 8 }, (_, k) => {
                const t = 0.06 + (k / 7) * 0.88;
                const px = lerp(a[0], b[0], t);
                const py = lerp(a[1], b[1], t);
                return (
                  <g key={k}>
                    <ellipse cx={px - 17} cy={py} rx={19} ry={7} fill={col} transform={`rotate(${-28 * dir} ${px} ${py})`} />
                    <ellipse cx={px + 17} cy={py} rx={19} ry={7} fill={col} transform={`rotate(${28 * dir} ${px} ${py})`} />
                  </g>
                );
              })}
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={8} strokeLinecap="round" />
            </g>
          );
        })}
        <Dots f={f} pts={GILL_PATH_L} n={9} speed={3.2} o={flow} top={GILL_TOP} />
        <Dots f={f + 11} pts={mirror(GILL_PATH_L)} n={9} speed={3.2} o={flow} top={GILL_TOP} />
      </g>
      {/* blood out to the body: under the head, showing over the arms */}
      <g opacity={inner * cut}>
        <Dots f={f} pts={OUT_PATH_L} n={6} speed={3.2} o={out} top={-99} />
        <Dots f={f + 9} pts={mirror(OUT_PATH_L)} n={6} speed={3.2} o={out} top={-99} />
      </g>
      {/* head (always solid) with a friendly face */}
      <ellipse cx={300} cy={430} rx={165} ry={62} fill={C.violet} />
      <circle cx={246} cy={420} r={27} fill="#fff" />
      <circle cx={354} cy={420} r={27} fill="#fff" />
      <circle cx={252} cy={424} r={13} fill={DARK} />
      <circle cx={348} cy={424} r={13} fill={DARK} />
      <circle cx={208} cy={452} r={14} fill={CORAL} opacity={0.8} />
      <circle cx={392} cy={452} r={14} fill={CORAL} opacity={0.8} />
      <path d="M282 456 Q300 472 318 456" stroke={DARK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <g opacity={inner * cut}>
        {/* arrows asking how the blood gets to the body */}
        {ask > 0.01 && (
          <g opacity={ask}>
            {[1, -1].map((d) => (
              <g key={d} transform={d < 0 ? `translate(${VW} 0) scale(-1 1)` : undefined}>
                <path d="M196 312 Q118 420 112 528" stroke={C.amber} strokeWidth={12} strokeDasharray="22 16" fill="none" strokeLinecap="round" />
                <path d="M86 528 L138 528 L112 572 Z" fill={C.amber} />
              </g>
            ))}
            <text x={300} y={640} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.amber} stroke="#fff" strokeWidth={10} paintOrder="stroke" fontFamily={NUNITO}>?</text>
          </g>
        )}
        {/* small hearts on the gills */}
        {SMALL_HEARTS.map(([hx, hy], i) => small[i] > 0.01 && (
          <g key={i} transform={`translate(${hx} ${hy}) scale(${(small[i] * beat(f, i * 3) * 30) / 50})`}>
            <path d={HEART_D} fill={HEART} stroke="#fff" strokeWidth={6} />
          </g>
        ))}
        {/* the middle heart: a dark "?" until the reveal */}
        {mid > 0.01 && (
          <g transform={`translate(${MID[0]} ${MID[1]}) scale(${(mid * (midLit > 0.5 ? beat(f, 7) : 1 + 0.07 * Math.sin((f / 9) * Math.PI)) * 50) / 50})`}>
            <path d={HEART_D} fill={DARK} stroke="#fff" strokeWidth={6} opacity={1 - midLit} />
            {midLit > 0.01 && <path d={HEART_D} fill={HEART} stroke="#fff" strokeWidth={6} opacity={midLit} />}
            {midLit < 0.99 && <text x={0} y={14} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" opacity={1 - midLit} fontFamily={NUNITO}>?</text>}
          </g>
        )}
      </g>
    </svg>
  );
};

// ---------- the four hook chips (bank order: 1, 2, 3, 8) ----------
const CHOICES = ['1', '2', '3', '8'];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; icon: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, font, icon, check }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${C.violet}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, scale: String(scale) }}>
    <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{CHOICES[i]}</div>
    <HeartIcon size={icon} />
    {check && (
      <div style={{ position: 'absolute', right: -14, top: -14, width: 60, height: 60, borderRadius: 30, background: C.green, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
    )}
  </div>
);

const GX = [100, 520];
const GY = [900, 1110];
const CW = 400;
const CH = 190;

const Grid: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((_, i) => {
        const x = GX[i % 2];
        const y = GY[Math.floor(i / 2)];
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} font={120} icon={64} />}
          </div>
        );
      })}
    </>
  );
};

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

// octopus poses (screen px)
const HOOK_POSE = { x: 392, y: 520, w: 296 };
const AHA_POSE = { x: 210, y: 380, w: 660 };
const BONUS_POSE = { x: 390, y: 520, w: 300 };
const K = AHA_POSE.w / VW;
const scr = (p: P): P => [AHA_POSE.x + p[0] * K, AHA_POSE.y + p[1] * K];

const SETTLE = 4;
const DONE = -999;

const HookLayout: React.FC<{ f: number; push: number; pulse: (i: number) => number; appear?: (i: number) => number }> = ({ f, push, pulse, appear = () => DONE }) => (
  <>
    <FunChip />
    <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{TITLE}</Text>
    <PushIn frames={push} origin="540px 900px">
      <Octo f={f} {...HOOK_POSE} />
      <Grid appear={appear} pulse={pulse} />
    </PushIn>
  </>
);

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <HookLayout f={f} push={30} pulse={settle} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHOICES.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout f={f + 119} push={1} pulse={(i) => choicePulse(f, i)} />
      <CommentBubble text="Comment your guess!" choices={4} y={600} />
    </>
  );
};

// ---------- aha + reveal overlays ----------
const Counter: React.FC<{ text: string; o: number; scale?: number }> = ({ text, o, scale = 1 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 60, top: 280, opacity: o, transform: `scale(${scale})`, transformOrigin: '0% 50%', background: C.ink, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
      <HeartIcon size={48} />
      {text}
    </div>
  );

const Honesty: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 1290, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>simplified drawing · colours for teaching</div>
);

const Legend: React.FC<{ o: number }> = ({ o }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: 60, width: 860, top: 1196, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <div style={{ background: '#fff', border: `5px solid ${C.amber}`, borderRadius: 28, padding: '6px 28px', fontSize: 52, fontWeight: 900, color: C.ink, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 8px 22px rgba(30,40,80,0.10)' }}>
        <span style={{ width: 30, height: 30, borderRadius: 15, background: GREY, display: 'inline-block' }} />
        <span style={{ color: C.muted }}>→</span>
        <span style={{ width: 30, height: 30, borderRadius: 15, background: C.amber, display: 'inline-block' }} />
        picks up oxygen
      </div>
    </div>
  );

const kf = (f: number, p: [number, number][]) => {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) {
    if (f <= p[i][0]) {
      const [a, va] = p[i - 1];
      const [b, vb] = p[i];
      const t = (f - a) / (b - a);
      return va + (vb - va) * t * t * (3 - 2 * t);
    }
  }
  return p[p.length - 1][1];
};

const Camera: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '540px 700px' }}>{children}</div>
);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, 0, 16);
  const pose = {
    x: lerp(HOOK_POSE.x, AHA_POSE.x, grow),
    y: lerp(HOOK_POSE.y, AHA_POSE.y, grow),
    w: lerp(HOOK_POSE.w, AHA_POSE.w, grow),
  };
  const cutAt = 18;
  const gL = wd(scene, 0, 4); // "2 gills"
  const gR = wd(scene, 0, 6); // "one on each side"
  const zoomA = 76;
  const hL = wd(scene, 1, 6) - 2; // "heart"
  const hR = hL + 10;
  const pump = wd(scene, 1, 7); // "pumping"
  const oxy = wd(scene, 1, 12) - 2; // "pick up oxygen"
  const two = wd(scene, 2, 1); // "That's 2 hearts"
  const out = at(scene, 2, 0) + 40; // zoom out for the arrows
  const reach = wd(scene, 2, 9) - 6; // "reach"
  const middle = wd(scene, 3, 3); // "middle"
  const more = wd(scene, 3, 4); // "one more heart"
  const z = kf(f, [[0, 1], [zoomA, 1], [zoomA + 30, 1.08], [out, 1.08], [out + 24, 1], [middle - 10, 1], [middle + 16, 1.12]]);
  const count = f >= more ? '?' : f >= hR ? '2' : '1';
  const cPop = f >= more ? pop(f, more) : f >= hR ? pop(f, hR) : pop(f, hL);
  const cPulse = 1 + 0.1 * Math.sin(Math.min(1, Math.max(0, (f - two) / 14)) * Math.PI);
  return (
    <>
      <Camera z={z}>
        <Octo
          f={f} {...pose}
          s={{
            cut: ease(f, cutAt, 14),
            gill: [ease(f, gL, 8), ease(f, gR, 8)],
            small: [pop(f, hL), pop(f, hR)],
            flow: ease(f, pump, 12),
            ask: ease(f, reach, 10) * fadeTo(f, middle, 0, 10),
            mid: pop(f, middle),
          }}
        />
      </Camera>
      <Counter text={`Hearts: ${count}`} o={ease(f, hL, 6)} scale={(0.9 + 0.1 * Math.min(1, cPop)) * cPulse} />
      <Legend o={ease(f, oxy, 10) * fadeTo(f, out - 6, 0, 10)} />
      <Honesty o={ease(f, cutAt, 12)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={gL} src={SFX.click} volume={0.28} />
      <Sfx at={gR} src={SFX.click} volume={0.28} />
      <Sfx at={zoomA} src={SFX.whoosh} volume={0.2} />
      <Sfx at={hL} src={SFX.click} volume={0.3} />
      <Sfx at={hR} src={SFX.click} volume={0.3} />
      <Sfx at={oxy} src={SFX.click} volume={0.22} />
      <Sfx at={two} src={SFX.click} volume={0.25} />
      <Sfx at={out} src={SFX.whoosh} volume={0.22} />
      <Sfx at={reach} src={SFX.click} volume={0.25} />
      <Sfx at={middle - 10} src={SFX.whoosh} volume={0.25} />
      <Sfx at={middle} src={SFX.click} volume={0.3} />
      <Sfx at={more} src={SFX.click} volume={0.25} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Tag: React.FC<{ x: number; y: number; text: string; color: string; o: number }> = ({ x, y, text, color, o }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x - 200, width: 400, top: y, display: 'flex', justifyContent: 'center', opacity: Math.min(1, o), transform: `scale(${o})` }}>
      <div style={{ background: color, color: '#fff', borderRadius: 24, padding: '2px 22px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>{text}</div>
    </div>
  );

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 3;
  const chime = at(scene, 0, 0.93);
  const gills = wd(scene, 1, 3) - 4; // "gills"
  const body = wd(scene, 1, 8) - 4; // "body"
  const z = kf(f, [[0, 1.12], [34, 1.12], [60, 1]]);
  const [lx, ly] = scr(SMALL_HEARTS[0]);
  const [rx] = scr(SMALL_HEARTS[1]);
  const [mx, my] = scr(MID);
  const gO = pop(f, gills);
  const GY0 = 296; // "gills x2" tag top
  return (
    <>
      <Camera z={z}>
        <Octo
          f={f + 627} {...AHA_POSE}
          s={{ cut: 1, gill: [1, 1], small: [1, 1], flow: 1, mid: 1, midLit: ease(f, hit, 5), out: ease(f, hit + 4, 12) }}
        />
        {/* gills x2: lines to the two small hearts */}
        {gO > 0.01 && (
          <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
            {[lx, rx].map((x, i) => (
              <line key={i} x1={i === 0 ? 500 : 680} y1={GY0 + 70} x2={x} y2={ly - 34} stroke={GILL_LIT} strokeWidth={7} strokeDasharray="14 10" opacity={Math.min(1, gO)} />
            ))}
          </svg>
        )}
        <Tag x={590} y={GY0} text="gills ×2" color={GILL_LIT} o={gO} />
        <Tag x={mx} y={my - 132} text="body ×1" color={HEART} o={pop(f, body)} />
      </Camera>
      <Counter text={`Hearts: ${f >= hit ? 3 : '?'}`} o={1} scale={f >= hit ? 0.9 + 0.1 * pop(f, hit) : 1} />
      {f >= hit && (
        <div style={{ position: 'absolute', left: 810, top: 280, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={2} x={0} y={0} w={230} h={180} font={110} icon={52} check />
        </div>
      )}
      <Honesty o={1} />
      <Sfx at={hit} src={SFX.click} volume={0.25} />
      <Sfx at={gills} src={SFX.click} volume={0.28} />
      <Sfx at={body} src={SFX.click} volume={0.28} />
      <Sfx at={34} src={SFX.whoosh} volume={0.2} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={700} start={chime} seed={6} />
    </>
  );
};

// ---------- bonus: jet swim + heartbeat trace ----------
const ECG_X0 = 110;
const ECG_X1 = 870;
const ECG_BASE = 1160;
const ecg = (t: number, flat: [number, number]) => {
  if (t >= flat[0] && t < flat[1]) return 0;
  const p = ((t % 22) + 22) % 22;
  if (p < 2) return 0;
  if (p < 3) return (p - 2) * 1;
  if (p < 4) return 1 - (p - 3) * 1.4;
  if (p < 5) return -0.4 + (p - 4) * 0.4;
  if (p >= 9 && p < 14) return 0.18 * Math.sin(((p - 9) / 5) * Math.PI);
  return 0;
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const jet = wd(scene, 0, 5) - 2; // "jet-swims"
  const stops = wd(scene, 0, 8); // "stops"
  const flat: [number, number] = [jet + 16, stops + 22];
  const k = ease(f, 0, 16);
  const lift = 190 * ease(f, jet, 10) - 60 * ease(f, jet + 14, 70);
  const bob = 6 * Math.sin((f / 30) * Math.PI);
  const pose = {
    x: lerp(AHA_POSE.x, BONUS_POSE.x, k),
    y: lerp(AHA_POSE.y, BONUS_POSE.y, k) - lift + bob * (1 - ease(f, jet, 4)),
    w: lerp(AHA_POSE.w, BONUS_POSE.w, k),
  };
  const isFlat = f >= flat[0] && f < flat[1];
  const pts: string[] = [];
  const span = 100;
  for (let t = f - span; t <= f; t += 0.5) {
    const x = ECG_X1 - ((f - t) / span) * (ECG_X1 - ECG_X0);
    pts.push(`${x.toFixed(1)},${(ECG_BASE - ecg(t, flat) * 110).toFixed(1)}`);
  }
  const panel = ease(f, 6, 12);
  const streak = f >= jet ? Math.max(0, 1 - (f - jet) / 26) : 0;
  const octBottom = pose.y + (pose.w * VH) / VW;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 280, opacity: ease(f, 0, 8), background: C.amber, color: '#fff', borderRadius: 26, padding: '6px 30px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      {/* streak lines behind the arms while it jets */}
      {streak > 0.01 && (
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[-110, -50, 10, 70, 130].map((dx, i) => (
            <line key={i} x1={540 + dx} y1={octBottom + 10 + (i % 2) * 30} x2={540 + dx} y2={octBottom + 130 + (i % 2) * 40} stroke={C.blue} strokeWidth={10} strokeLinecap="round" opacity={0.55 * streak} />
          ))}
        </svg>
      )}
      <Octo f={f} {...pose} s={{ cut: 1 - ease(f, 0, 14), gill: [1, 1], small: [1, 1], mid: 1, midLit: 1, inner: 1 - ease(f, 0, 10) }} />
      {f >= jet && f < jet + 40 && (
        <div style={{ position: 'absolute', left: 700, top: 420, opacity: fadeTo(f, jet + 28, 0, 10), transform: `scale(${pop(f, jet)})`, fontSize: 64, fontWeight: 900, color: C.blue }}>whoosh!</div>
      )}
      {/* heartbeat panel */}
      <div style={{ position: 'absolute', left: 80, top: 930, width: 820, height: 330, boxSizing: 'border-box', background: '#fff', borderRadius: 32, border: `5px solid ${C.line}`, opacity: panel }}>
        <div style={{ position: 'absolute', left: 28, top: 16, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 900, color: C.ink }}>
          <div style={{ transform: `scale(${isFlat ? 1 : beat(f, 0)})` }}><HeartIcon size={48} color={isFlat ? GREY : HEART} /></div>
          heartbeat
        </div>
        <div style={{ position: 'absolute', right: 28, top: 28, fontSize: 32, fontWeight: 700, color: C.muted }}>simplified</div>
        {f >= stops && f < flat[1] + 6 && (
          <div style={{ position: 'absolute', right: 28, top: 80, transform: `scale(${pop(f, stops)})`, background: C.red, color: '#fff', borderRadius: 20, padding: '0 20px', fontSize: 48, fontWeight: 900 }}>pause!</div>
        )}
      </div>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: panel }}>
        <polyline points={pts.join(' ')} fill="none" stroke={isFlat ? C.red : C.primary} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={ECG_X1} cy={ECG_BASE - ecg(f, flat) * 110} r={10} fill={isFlat ? C.red : C.primary} />
      </svg>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={jet} src={SFX.whoosh} volume={0.3} />
      <Sfx at={stops} src={SFX.click} volume={0.28} />
    </>
  );
};

// End: back to the hook layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{TITLE}</Text>
      <Octo f={f} {...HOOK_POSE} />
      <Grid appear={(i) => SETTLE * i} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={600} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question, the octopus and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={380} w={1000} size={110} weight={900} align="center" style={{ lineHeight: 1.05 }}>{TITLE}</Text>
    <Octo f={0} x={380} y={530} w={320} />
    {CHOICES.map((_, i) => (
      <Chip key={i} i={i} x={[80, 560][i % 2]} y={[960, 1180][Math.floor(i / 2)]} w={440} h={200} font={130} icon={70} />
    ))}
  </AbsoluteFill>
);
