// Fun Science short #13 "Who has more bones: the baby, the grown-up, or the same?" (1080x1920, ~36 s, short-only: no long video).
// Guess-first: the hook shows three equal chips (bank order The baby, The grown-up, Same number); `aha` x-rays a grown-up
// (206), then a baby whose skeleton is many separate pieces with light-blue cartilage, zooms onto the baby's skull seen from
// above (5 plates, soft spots), slides the plates together into one skull, zooms out while arm/leg pieces fuse;
// `reveal` pops "The baby" (≈ 275–300), then the baby grows into the grown-up while the count ticks down to 206;
// `bonus` glows the collarbone (fully formed in the early–mid 20s); `end` cuts back to the hook layout (loop).
// Drawings are ours (flat SVG, friendly: faces stay on, no skull faces). Sources: see brief.md (Cleveland Clinic,
// Healthline, Popular Science).
import { AbsoluteFill, Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-12-baby-bones';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const HEADLINE = 'Who has more bones?';
const BABY_C = C.blue;
const ADULT_C = '#e8552b';
const SAME_C = C.violet;
const SKIN = '#f5c9a0';
const SKIN_X = '#f6d2b6'; // x-ray body tint
const SKIN_LINE = '#dda57c';
const BONE = '#fffaf0';
const BONE_LINE = '#c4a878';
const CART = '#a8d8ff'; // cartilage, light blue ("colours for teaching")
const CART_LINE = '#4f9fe0';
const GLOW = C.amber;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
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
const mixC = (t: number, a: string, b: string) => interpolateColors(Math.max(0, Math.min(1, t)), [0, 1], [a, b]);

// ---------- the figure (viewBox 200 x 440, feet at the bottom; g = 0 newborn … 1 grown-up) ----------
type Fuse = { skull: number; arm: number; leg: number; hip: number };
const FUSED: Fuse = { skull: 1, arm: 1, leg: 1, hip: 1 };
const LOOSE: Fuse = { skull: 0, arm: 0, leg: 0, hip: 0 };
type Show = { skull: number; torso: number; arm: number; leg: number };
const ALL: Show = { skull: 1, torso: 1, arm: 1, leg: 1 };

const prop = (g: number) => {
  const headR = lerp(55, 29, g);
  const headCy = headR + 2;
  const neckY = headCy + headR + lerp(4, 6, g);
  const hipY = neckY + lerp(146, 165, g);
  const tw = lerp(124, 84, g);
  const armT = lerp(34, 24, g);
  const legT = lerp(44, 32, g);
  const armX = tw / 2 + armT / 2 - 4;
  const shoulderY = neckY + armT / 2 + 2;
  const armLen = lerp(118, 175, g);
  const legX = tw * 0.25;
  return { headR, headCy, neckY, hipY, tw, armT, legT, armX, shoulderY, armLen, legX };
};

/** A long bone: a shaft plus two ends that start as cartilage (light blue, a gap between) and turn to bone as `fuse` → 1. */
const LongBone: React.FC<{ x1: number; y1: number; x2: number; y2: number; w: number; fuse: number; o: number; wob?: number }> = ({ x1, y1, x2, y2, w, fuse, o, wob = 0 }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const gap = 5 * (1 - fuse);
  const e = len * 0.2;
  const P = (d: number) => [x1 + ux * d, y1 + uy * d];
  const seg = (a: number, b: number, fill: string, line: string, ww: number, k: string) => {
    const a2 = a + ww / 2;
    const b2 = Math.max(a2, b - ww / 2);
    const [ax, ay] = P(a2);
    const [bx, by] = P(b2);
    return (
      <g key={k}>
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={line} strokeWidth={ww + 4} strokeLinecap="round" />
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={fill} strokeWidth={ww} strokeLinecap="round" />
      </g>
    );
  };
  const endFill = mixC(fuse, CART, BONE);
  const endLine = mixC(fuse, CART_LINE, BONE_LINE);
  const ew = w * (1 + 0.22 * wob * (1 - fuse));
  return (
    <g opacity={o}>
      {seg(e + gap / 2, len - e - gap / 2, BONE, BONE_LINE, w, 's')}
      {seg(0, e - gap / 2, endFill, endLine, ew, 'a')}
      {seg(len - e + gap / 2, len, endFill, endLine, ew, 'b')}
    </g>
  );
};

const Figure: React.FC<{ g: number; h: number; solid?: string; xray?: number; fuse?: Fuse; show?: Show; wob?: number; collar?: number }> = ({ g, h, solid, xray = 0, fuse = LOOSE, show = ALL, wob = 0, collar = 0 }) => {
  const p = prop(g);
  const w = (h * 200) / 440;
  const skin = solid ? SKIN : SKIN_X;
  const elbow = (s: number) => [100 + s * (p.armX + 2), p.shoulderY + p.armLen * 0.5];
  const wrist = (s: number) => [100 + s * (p.armX + 7), p.shoulderY + p.armLen];
  const legTop = p.hipY - 8;
  const ankle = 436 - p.legT / 2;
  const knee = lerp(legTop, ankle, 0.5);
  const sil = (fill: string, extra: number) => (
    <g>
      <circle cx={100} cy={p.headCy} r={p.headR + extra / 2} fill={fill} />
      <rect x={100 - p.tw / 2 - extra / 2} y={p.neckY - 8 - extra / 2} width={p.tw + extra} height={p.hipY - p.neckY + 22 + extra} rx={p.tw * 0.36} fill={fill} />
      {[-1, 1].map((s) => (
        <polyline key={s} points={`${100 + s * p.armX},${p.shoulderY} ${elbow(s).join(',')} ${wrist(s).join(',')}`} fill="none" stroke={fill} strokeWidth={p.armT + extra} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {[-1, 1].map((s) => (
        <line key={s} x1={100 + s * p.legX} y1={legTop} x2={100 + s * p.legX * 1.05} y2={ankle} stroke={fill} strokeWidth={p.legT + extra} strokeLinecap="round" />
      ))}
    </g>
  );
  const r = p.headR;
  const bw = p.armT * 0.36;
  const lw = p.legT * 0.36;
  const skullC = 2 * Math.PI * r * 0.8;
  const skullGap = 9 * (1 - fuse.skull);
  const vert = 7;
  const spineTop = p.neckY + 2;
  const spineH = p.hipY - 14 - spineTop;
  return (
    <svg width={w} height={h} viewBox="0 0 200 440" style={{ display: 'block', overflow: 'visible' }}>
      {sil(SKIN_LINE, 7)}
      {sil(skin, 0)}
      {solid && <rect x={100 - p.tw / 2} y={p.neckY - 8} width={p.tw} height={p.hipY - p.neckY + 22} rx={p.tw * 0.36} fill={solid} />}
      {/* bones (x-ray) */}
      {xray > 0.01 && (
        <g opacity={xray}>
          {/* skull: a ring, split by cartilage seams in the baby */}
          <g opacity={show.skull}>
            <circle cx={100} cy={p.headCy} r={r * 0.8} fill="none" stroke={BONE_LINE} strokeWidth={r * 0.2 + 4} />
            <circle cx={100} cy={p.headCy} r={r * 0.8} fill="none" stroke={CART} strokeWidth={r * 0.2} />
            <circle cx={100} cy={p.headCy} r={r * 0.8} fill="none" stroke={BONE} strokeWidth={r * 0.2} strokeDasharray={`${skullC / 5 - skullGap} ${skullGap}`} strokeDashoffset={skullC / 10} />
          </g>
          <g opacity={show.torso}>
            {/* spine */}
            {Array.from({ length: vert }, (_, i) => (
              <rect key={i} x={100 - p.tw * 0.07} y={spineTop + (i * spineH) / vert + 1.5} width={p.tw * 0.14} height={spineH / vert - 3} rx={4} fill={BONE} stroke={BONE_LINE} strokeWidth={2.5} />
            ))}
            {/* ribs */}
            {[0, 1, 2, 3].map((k) => {
              const y = p.neckY + 26 + k * (spineH * 0.15);
              return [-1, 1].map((s) => (
                <g key={`${k}${s}`}>
                  <path d={`M${100 + s * 9} ${y} Q${100 + s * p.tw * 0.42} ${y - 8} ${100 + s * p.tw * 0.36} ${y + 20}`} fill="none" stroke={BONE_LINE} strokeWidth={9} strokeLinecap="round" />
                  <path d={`M${100 + s * 9} ${y} Q${100 + s * p.tw * 0.42} ${y - 8} ${100 + s * p.tw * 0.36} ${y + 20}`} fill="none" stroke={BONE} strokeWidth={5.5} strokeLinecap="round" />
                </g>
              ));
            })}
            {/* collarbones (+ glow for the bonus) */}
            {[-1, 1].map((s) => {
              const d = `M${100 + s * 8} ${p.neckY + 6} Q${100 + s * p.tw * 0.25} ${p.neckY + 14} ${100 + s * (p.tw / 2 + 2)} ${p.neckY + 4}`;
              return (
                <g key={s}>
                  {collar > 0.01 && <path d={d} fill="none" stroke={GLOW} strokeWidth={22} strokeLinecap="round" opacity={0.45 * collar} />}
                  <path d={d} fill="none" stroke={collar > 0.5 ? '#d98700' : BONE_LINE} strokeWidth={10} strokeLinecap="round" />
                  <path d={d} fill="none" stroke={mixC(collar, BONE, '#ffd36b')} strokeWidth={6.5} strokeLinecap="round" />
                </g>
              );
            })}
            {/* hips: two pieces a side, joined by cartilage in the baby */}
            {[-1, 1].map((s) => (
              <g key={s}>
                <ellipse cx={100 + s * p.tw * 0.18} cy={p.hipY - 4} rx={p.tw * 0.14} ry={9} fill={mixC(fuse.hip, CART, BONE)} stroke={mixC(fuse.hip, CART_LINE, BONE_LINE)} strokeWidth={2.5} />
                <ellipse cx={100 + s * p.tw * 0.2} cy={p.hipY - 18} rx={p.tw * 0.17} ry={12} fill={BONE} stroke={BONE_LINE} strokeWidth={2.5} />
                <ellipse cx={100 + s * p.tw * 0.14} cy={p.hipY + 8 - 4 * fuse.hip} rx={p.tw * 0.1} ry={7} fill={BONE} stroke={BONE_LINE} strokeWidth={2.5} />
              </g>
            ))}
          </g>
          {/* arms */}
          {[-1, 1].map((s) => (
            <g key={s} opacity={show.arm}>
              <LongBone x1={100 + s * p.armX} y1={p.shoulderY - 2} x2={elbow(s)[0]} y2={elbow(s)[1]} w={bw} fuse={fuse.arm} o={1} wob={wob} />
              <LongBone x1={elbow(s)[0]} y1={elbow(s)[1]} x2={wrist(s)[0]} y2={wrist(s)[1] - 4} w={bw * 0.9} fuse={fuse.arm} o={1} wob={wob} />
              <circle cx={wrist(s)[0]} cy={wrist(s)[1] + 4} r={bw * 0.55} fill={mixC(fuse.arm, CART, BONE)} stroke={mixC(fuse.arm, CART_LINE, BONE_LINE)} strokeWidth={2} />
            </g>
          ))}
          {/* legs */}
          {[-1, 1].map((s) => (
            <g key={s} opacity={show.leg}>
              <LongBone x1={100 + s * p.legX} y1={legTop + 6} x2={100 + s * p.legX * 1.02} y2={knee} w={lw} fuse={fuse.leg} o={1} wob={wob} />
              <LongBone x1={100 + s * p.legX * 1.02} y1={knee} x2={100 + s * p.legX * 1.05} y2={ankle - 2} w={lw * 0.9} fuse={fuse.leg} o={1} wob={wob} />
            </g>
          ))}
        </g>
      )}
      {/* face stays on top: friendly, not a skull face */}
      {[-1, 1].map((s) => <circle key={s} cx={100 + s * r * 0.34} cy={p.headCy - r * 0.02} r={r * 0.1} fill="#3b2a20" />)}
      <path d={`M${100 - r * 0.24} ${p.headCy + r * 0.3} Q100 ${p.headCy + r * 0.52} ${100 + r * 0.24} ${p.headCy + r * 0.3}`} fill="none" stroke="#3b2a20" strokeWidth={r * 0.07} strokeLinecap="round" />
      {[-1, 1].map((s) => <circle key={s} cx={100 + s * r * 0.55} cy={p.headCy + r * 0.25} r={r * 0.12} fill="#f39a9a" opacity={0.55 * (1 - g)} />)}
      {/* hair: a curl for the baby, a cap for the grown-up */}
      <path d={`M${100 - r * 0.75} ${p.headCy - r * 0.55} C${100 - r * 0.5} ${p.headCy - r * 1.15} ${100 + r * 0.5} ${p.headCy - r * 1.15} ${100 + r * 0.75} ${p.headCy - r * 0.55} C${100 + r * 0.4} ${p.headCy - r * 0.78} ${100 - r * 0.4} ${p.headCy - r * 0.78} ${100 - r * 0.75} ${p.headCy - r * 0.55} Z`} fill="#6b4428" opacity={g} />
      <path d={`M${100 - r * 0.05} ${p.headCy - r * 0.98} q${r * 0.22} ${-r * 0.2} ${r * 0.1} ${-r * 0.32}`} fill="none" stroke="#6b4428" strokeWidth={r * 0.08} strokeLinecap="round" opacity={1 - g} />
    </svg>
  );
};

/** The skull seen from above (front at the top): 2 frontal, 2 parietal, 1 occipital plate; `sep` pushes them apart, `fuse` glues them. */
const PLATES: { id: string; x: number; y: number; w: number; h: number; dx: number; dy: number }[] = [
  { id: 'fl', x: -220, y: -260, w: 220, h: 220, dx: -0.7, dy: -0.7 },
  { id: 'fr', x: 0, y: -260, w: 220, h: 220, dx: 0.7, dy: -0.7 },
  { id: 'pl', x: -220, y: -40, w: 220, h: 150, dx: -1, dy: 0.1 },
  { id: 'pr', x: 0, y: -40, w: 220, h: 150, dx: 1, dy: 0.1 },
  { id: 'oc', x: -220, y: 110, w: 440, h: 150, dx: 0, dy: 1 },
];
const RX = 150;
const RY = 190;

const SkullTop: React.FC<{ s: number; sep: number; fuse: number; spots: number }> = ({ s, sep, fuse, spots }) => {
  const d = sep * (1 - fuse);
  const W = (RX + 60) * 2 * s;
  const H = (RY + 50) * 2 * s;
  return (
    <svg width={W} height={H} viewBox={`${-RX - 60} ${-RY - 50} ${(RX + 60) * 2} ${(RY + 50) * 2}`} style={{ display: 'block', overflow: 'visible' }}>
      <defs>
        <clipPath id="bb-oval"><ellipse cx={0} cy={0} rx={RX} ry={RY} /></clipPath>
        {PLATES.map((p) => (
          <clipPath key={p.id} id={`bb-${p.id}`}><rect x={p.x} y={p.y} width={p.w} height={p.h} rx={38} /></clipPath>
        ))}
      </defs>
      {/* head (skin), ears, nose at the front */}
      <ellipse cx={-RX - 22} cy={-10} rx={18} ry={34} fill={SKIN} stroke={SKIN_LINE} strokeWidth={5} />
      <ellipse cx={RX + 22} cy={-10} rx={18} ry={34} fill={SKIN} stroke={SKIN_LINE} strokeWidth={5} />
      <ellipse cx={0} cy={-RY - 22} rx={20} ry={14} fill={SKIN} stroke={SKIN_LINE} strokeWidth={5} />
      <ellipse cx={0} cy={0} rx={RX + 26} ry={RY + 26} fill={SKIN_X} stroke={SKIN_LINE} strokeWidth={6} />
      {/* membrane under the plates (cartilage blue): shows in the seams and soft spots */}
      <ellipse cx={0} cy={0} rx={RX + 6} ry={RY + 6} fill={CART} opacity={1 - fuse} />
      <ellipse cx={0} cy={0} rx={RX} ry={RY} fill={BONE} stroke={BONE_LINE} strokeWidth={5} opacity={fuse} />
      {PLATES.map((p) => (
        <g key={p.id} transform={`translate(${p.dx * d} ${p.dy * d})`}>
          <g clipPath={`url(#bb-${p.id})`}>
            <ellipse cx={0} cy={0} rx={RX} ry={RY} fill={BONE} />
          </g>
          <g clipPath={`url(#bb-${p.id})`} opacity={1 - fuse}>
            <ellipse cx={0} cy={0} rx={RX} ry={RY} fill="none" stroke={BONE_LINE} strokeWidth={10} />
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={38} fill="none" stroke={BONE_LINE} strokeWidth={10} clipPath="url(#bb-oval)" />
          </g>
        </g>
      ))}
      {/* soft-spot highlights */}
      {spots > 0.01 && (
        <g opacity={spots * (1 - fuse)}>
          <ellipse cx={0} cy={-40} rx={34} ry={40} fill="none" stroke={CART_LINE} strokeWidth={7} strokeDasharray="14 9" />
          <ellipse cx={0} cy={108} rx={24} ry={22} fill="none" stroke={CART_LINE} strokeWidth={7} strokeDasharray="12 8" />
        </g>
      )}
    </svg>
  );
};

// ---------- the three hook chips (bank order, equal) ----------
type Kind = 'baby' | 'adult' | 'same';
const CHIPS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'baby', label: 'The baby', color: BABY_C },
  { kind: 'adult', label: 'The grown-up', color: ADULT_C },
  { kind: 'same', label: 'Same number', color: SAME_C },
];

const Icon: React.FC<{ kind: Kind; h: number }> = ({ kind, h }) =>
  kind === 'same' ? (
    <div style={{ width: h * 0.82, height: h * 0.82, borderRadius: h, background: C.violetSoft, color: SAME_C, fontSize: h * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>=</div>
  ) : kind === 'baby' ? (
    <Figure g={0} h={h * 0.8} solid={BABY_C} />
  ) : (
    <Figure g={1} h={h} solid={ADULT_C} />
  );

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', scale: String(scale) }}>
      <div style={{ width: drawH * 0.9, height: drawH, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: c.kind === 'same' ? 'center' : 'flex-end', height: '100%' }}><Icon kind={c.kind} h={drawH} /></div>
      </div>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.05 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 66, height: 66, borderRadius: 33, background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = 100;
const GW = 800;
const GY = [520, 725, 930];
const GH = 185;

const Stack: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((_, i) => {
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: GX, top: GY[i], width: GW, height: GH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={GX} y={GY[i]} w={GW} h={GH} scale={p * pulse(i)} drawH={150} font={70} />}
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

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

const SETTLE = 4; // frames between the cards settling in
const DONE = -999;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="500px 820px">
        <Stack appear={() => DONE} pulse={settle} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHIPS.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={1} origin="500px 820px">
        <Stack appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={3} y={1150} />
    </>
  );
};

// ---------- shared pieces for aha / reveal / bonus ----------
const BOTTOM = 1200; // feet line
const AD = { cx: 290, h: 780 }; // grown-up
const TOP = 295; // top row (below the brand tag)
const BB = { cx: 740, h: 480 }; // baby

const Placed: React.FC<{ cx: number; h: number; o?: number; dx?: number; children: React.ReactNode }> = ({ cx, h, o = 1, dx = 0, children }) => {
  const w = (h * 200) / 440;
  return <div style={{ position: 'absolute', left: cx - w / 2 + dx, top: BOTTOM - h, opacity: o }}>{children}</div>;
};

const Counter: React.FC<{ x: number; y: number; who: string; color: string; value: string; scale: number; o?: number; anchor?: 'left' | 'center' | 'right' }> = ({ x, y, who, color, value, scale, o = 1, anchor = 'left' }) => (
  <div style={{ position: 'absolute', left: anchor === 'left' ? x : 0, width: anchor === 'center' ? 1080 : anchor === 'right' ? x : undefined, top: y, display: 'flex', justifyContent: anchor === 'right' ? 'flex-end' : 'center', opacity: o }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '6px 28px', whiteSpace: 'nowrap', transform: `scale(${scale})`, transformOrigin: anchor === 'center' ? '50% 50%' : anchor === 'right' ? '100% 50%' : '0% 50%', boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
      <span style={{ fontSize: 48, fontWeight: 900, color }}>{who}</span>
      <span style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{value}</span>
    </div>
  </div>
);

const Honest: React.FC<{ o?: number; text?: string }> = ({ o = 1, text = 'Simplified drawing · colours for teaching' }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 1250, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>{text}</div>
);

const Tag: React.FC<{ x: number; y: number; text: string; color: string; scale: number; size?: number }> = ({ x, y, text, color, scale, size = 46 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale})`, transformOrigin: '0% 50%', background: color, color: '#fff', borderRadius: 22, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.16)' }}>{text}</div>
);

// Aha timings (frames in the scene; lines at 0 / 71 / 185 / 280, scene 423)
const A_206 = 28; // ~"two hundred six"
const A_BABY = 74;
const A_BABYQ = 86;
const A_BONES = [100, 108, 116, 124]; // skull, torso, arms, legs pop in
const A_CART = 140; // ~"rubbery cartilage"
const A_ZOOM = 186;
const A_PLATES = 214; // ~"separate plates"
const A_SPOTS = 238; // ~"soft spots"
const A_GROW = 284;
const A_MERGE = 318; // plates slide in (~"fuse together")
const A_GLUE = 352; // seams fade (~"like a puzzle gluing into one")
const A_OUT = 376;
const A_LIMB = [396, 404]; // arm, leg pieces fuse

// camera: world point F lands on screen point S at zoom z (keyframed together)
const HEAD_Y = BOTTOM - BB.h + (prop(0).headCy / 440) * BB.h;
const CAM_T = [0, A_CART - 16, A_CART + 4, A_ZOOM, A_ZOOM + 22, A_OUT, A_OUT + 18];
const CAM: [number, number, number, number, number][] = [
  // z, Fx, Fy, Sx, Sy
  [1, 540, 960, 540, 960],
  [1, 540, 960, 540, 960],
  [1.3, 740, 960, 700, 930],
  [1.3, 740, 960, 700, 930],
  [4.2, 740, HEAD_Y, 540, 790],
  [4.2, 740, HEAD_Y, 540, 790],
  [1, 540, 960, 540, 960],
];
const cam = (f: number) => {
  const v = [0, 1, 2, 3, 4].map((k) => kf(f, CAM_T.map((t, i) => [t, CAM[i][k]] as [number, number])));
  const [z, fx, fy, sx, sy] = v;
  return { z, tx: sx - fx * z, ty: sy - fy * z };
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const adIn = ease(f, 0, 12);
  const babyIn = ease(f, A_BABY, 14);
  const show: Show = { skull: ease(f, A_BONES[0], 8), torso: ease(f, A_BONES[1], 8), arm: ease(f, A_BONES[2], 8), leg: ease(f, A_BONES[3], 8) };
  const wob = f >= A_CART && f < A_CART + 40 ? Math.sin(((f - A_CART) / 10) * Math.PI) * (1 - (f - A_CART) / 40) : 0;
  const { z, tx, ty } = cam(f);
  const bodyO = f < 300 ? fadeTo(f, A_ZOOM + 8, 0, 12) : ease(f, A_OUT + 2, 10);
  const skullO = f < 300 ? ease(f, A_ZOOM + 12, 12) : fadeTo(f, A_OUT, 0, 10);
  const skullS = (f < 300 ? 0.55 + 0.45 * ease(f, A_ZOOM + 10, 16) : 1 - 0.4 * ease(f, A_OUT, 14)) * (1 + 0.05 * ease(f, A_GROW, 30));
  const sep = 3 + 7 * ease(f, A_PLATES, 10) - 10 * ease(f, A_MERGE, 30);
  const plateFuse = ease(f, A_GLUE, 22);
  const fuse: Fuse = { skull: f >= A_OUT ? 1 : 0, arm: ease(f, A_LIMB[0], 8), leg: ease(f, A_LIMB[1], 8), hip: ease(f, A_LIMB[1], 8) };
  const cart = ease(f, A_CART, 10) * fadeTo(f, A_ZOOM, 0, 8);
  const cntO = f < 300 ? bodyO : ease(f, A_OUT + 14, 8);
  const titleO = f < 300 ? skullO : fadeTo(f, A_OUT, 0, 5);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0', opacity: bodyO }}>
        <Placed cx={AD.cx} h={AD.h} o={f < 300 ? adIn * fadeTo(f, A_CART - 16, 0, 12) : ease(f, A_OUT, 12)} dx={(1 - adIn) * -200}>
          <Figure g={1} h={AD.h} xray={ease(f, 8, 14)} fuse={FUSED} />
        </Placed>
        <Placed cx={BB.cx} h={BB.h} o={babyIn} dx={(1 - babyIn) * 260}>
          <Figure g={0} h={BB.h} xray={1} show={show} fuse={fuse} wob={wob} />
        </Placed>
      </div>
      {/* cartilage label (screen space, during the 1.4x zoom on the baby) */}
      {cart > 0.01 && (
        <>
          <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: cart }}>
            <path d="M790 500 Q900 690 811 884" fill="none" stroke={CART_LINE} strokeWidth={6} strokeLinecap="round" />
            <circle cx={809} cy={894} r={11} fill="none" stroke={CART_LINE} strokeWidth={5} />
          </svg>
          <Tag x={500} y={430} text="cartilage" color={CART_LINE} scale={pop(f, A_CART)} size={60} />
          <div style={{ position: 'absolute', left: 510, top: 525, fontSize: 44, fontWeight: 800, color: CART_LINE, opacity: cart }}>soft, rubbery</div>
        </>
      )}
      {/* counters (outside the camera) */}
      {f >= A_206 && <Counter x={50} y={TOP} who="Grown-up:" color={ADULT_C} value="206" scale={pop(f, A_206)} o={cntO} />}
      {f >= A_BABYQ && <Counter x={1040} anchor="right" y={TOP} who="Baby:" color={BABY_C} value="?" scale={pop(f, A_BABYQ)} o={cntO} />}
      {/* skull from above */}
      {skullO > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: 0, width: 1080, top: TOP, textAlign: 'center', opacity: titleO }}>
            <div style={{ fontSize: 66, fontWeight: 900, color: C.ink }}>Baby's skull, from above</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 4 }}>▲ face this way</div>
          </div>
          <div style={{ position: 'absolute', left: 540, top: 800, transform: `translate(-50%, -50%) scale(${skullS})`, opacity: skullO }}>
            <SkullTop s={1.35} sep={sep} fuse={plateFuse} spots={ease(f, A_SPOTS, 8) * (0.75 + 0.25 * Math.sin((f - A_SPOTS) / 4))} />
          </div>
          {f >= A_PLATES && (
            <div style={{ position: 'absolute', left: 60, top: 500, opacity: skullO * fadeTo(f, A_GLUE, 0, 10) }}>
              <Tag x={0} y={0} text="5 plates" color={BONE_LINE} scale={pop(f, A_PLATES)} size={54} />
            </div>
          )}
          {f >= A_SPOTS && (
            <div style={{ position: 'absolute', inset: 0, opacity: skullO * fadeTo(f, A_MERGE + 10, 0, 10) }}>
              <Tag x={770} y={540} text="soft spots" color={CART_LINE} scale={pop(f, A_SPOTS)} size={54} />
              <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: ease(f, A_SPOTS + 4, 8) }}>
                <path d="M820 628 Q720 690 590 738" fill="none" stroke={CART_LINE} strokeWidth={6} strokeLinecap="round" />
                <path d="M880 628 Q850 880 600 940" fill="none" stroke={CART_LINE} strokeWidth={6} strokeLinecap="round" />
              </svg>
            </div>
          )}
          {f >= A_GLUE + 14 && (
            <div style={{ position: 'absolute', inset: 0, opacity: titleO }}>
              <Tag x={760} y={540} text="fused" color={BONE_LINE} scale={pop(f, A_GLUE + 14)} size={54} />
            </div>
          )}
        </>
      )}
      <Honest o={ease(f, 10, 10)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={A_206} src={SFX.click} volume={0.3} />
      <Sfx at={A_BABY} src={SFX.whoosh} volume={0.22} />
      {A_BONES.map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.22} />)}
      <Sfx at={A_CART - 16} src={SFX.whoosh} volume={0.2} />
      <Sfx at={A_CART} src={SFX.click} volume={0.28} />
      <Sfx at={A_ZOOM} src={SFX.whoosh} volume={0.28} />
      <Sfx at={A_PLATES} src={SFX.click} volume={0.28} />
      <Sfx at={A_SPOTS} src={SFX.click} volume={0.28} />
      {[0, 10, 20].map((d) => <Sfx key={d} at={A_MERGE + 8 + d} src={SFX.click} volume={0.24} />)}
      <Sfx at={A_GLUE + 14} src={SFX.click} volume={0.28} />
      <Sfx at={A_OUT} src={SFX.whoosh} volume={0.25} />
      {A_LIMB.map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.25} />)}
      <Sfx at={scene.frames - 31 + R_HIT} src={SFX.riser} volume={0.3} />
    </>
  );
};

// Reveal timings (lines at 0 / 140, scene 273)
const R_HIT = 14; // "baby" in "It's the baby!"
const R_RANGE = 66; // ~"two hundred seventy-five"
const R_GROW0 = 146;
const R_206 = 232; // ~"two hundred six" (stop ON 206)

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 0, 0.93);
  const back = 1 - ease(f, 0, 10); // the aha's fused pieces rewind to a newborn
  const t = ease(f, R_GROW0, R_206 - R_GROW0 - 6);
  const fuse: Fuse = f < R_GROW0 ? { skull: back, arm: back, leg: back, hip: back } : { skull: t, arm: t, leg: t, hip: t };
  const cx = lerp(BB.cx, 540, ease(f, R_GROW0 - 6, 24));
  const h = lerp(BB.h, AD.h, t);
  const adO = fadeTo(f, R_GROW0 - 8, 0, 10);
  const n = f < R_GROW0 + 4 ? 300 : Math.max(206, Math.round(kf(f, [[R_GROW0 + 4, 300], [R_206, 206]])));
  const top = fadeTo(f, R_GROW0 - 8, 0, 8);
  return (
    <>
      <Placed cx={AD.cx} h={AD.h} o={adO}>
        <Figure g={1} h={AD.h} xray={1} fuse={FUSED} />
      </Placed>
      <Placed cx={cx} h={h}>
        <Figure g={t} h={h} xray={1} fuse={fuse} />
      </Placed>
      <Counter x={50} y={TOP} who="Grown-up:" color={ADULT_C} value="206" scale={1} o={top} />
      <Counter x={1040} anchor="right" y={TOP} who="Baby:" color={BABY_C} value={f >= R_RANGE ? '≈ 275–300' : '?'} scale={f >= R_RANGE ? pop(f, R_RANGE) : 1} o={top} />
      {f >= R_HIT && (
        <div style={{ position: 'absolute', left: 520, top: 425, transform: `scale(${pop(f, R_HIT)})`, transformOrigin: '50% 50%', opacity: top }}>
          <Chip i={0} x={0} y={0} w={520} h={160} drawH={110} font={62} check />
        </div>
      )}
      {f >= R_GROW0 + 2 && (
        <Counter x={0} y={TOP} anchor="center" who={n === 206 ? 'Grown-up:' : 'Bones:'} color={n === 206 ? ADULT_C : BABY_C} value={`${n}`} scale={n === 206 ? pop(f, R_206) : pop(f, R_GROW0 + 2)} />
      )}
      <Honest />
      <Sfx at={R_HIT} src={SFX.whoosh} volume={0.25} />
      <Sfx at={R_RANGE} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={775} y={515} start={chime} seed={13} />
      <Sfx at={R_GROW0} src={SFX.whoosh} volume={0.25} />
      {[170, 190, 210].map((k) => <Sfx key={k} at={k} src={SFX.click} volume={0.2} />)}
      <Sfx at={R_206} src={SFX.click} volume={0.32} />
    </>
  );
};

// ---------- bonus: the collarbone ----------
const B_GLOW = 28; // ~"collarbone"
const B_CARD = 44;
const BX = 300;

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const cx = lerp(540, BX, ease(f, 0, 14));
  const glow = ease(f, B_GLOW, 8) * (0.8 + 0.2 * Math.sin((f - B_GLOW) / 4));
  const collarY0 = BOTTOM - AD.h + ((prop(1).neckY + 8) / 440) * AD.h;
  const z = 1 + 0.5 * ease(f, B_GLOW - 12, 22);
  const collarY = collarY0; // zoom is anchored on the collarbone, so it stays put
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 290, width: 1080, height: 950, overflow: 'hidden', WebkitMaskImage: 'linear-gradient(to bottom, #000 880px, transparent 950px)', maskImage: 'linear-gradient(to bottom, #000 880px, transparent 950px)' }}>
        <div style={{ position: 'absolute', left: 0, top: -290, width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: `${cx}px ${collarY0}px` }}>
          <Placed cx={cx} h={AD.h}>
            <Figure g={1} h={AD.h} xray={1} fuse={FUSED} collar={glow} />
          </Placed>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 600, top: TOP, transform: `scale(${pop(f, 0)})`, transformOrigin: '0% 50%' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
      </div>
      {f >= B_CARD && (
        <>
          <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: ease(f, B_CARD, 8) }}>
            <path d={`M600 ${collarY + 60} Q520 ${collarY + 40} ${BX + 90} ${collarY + 8}`} fill="none" stroke="#d98700" strokeWidth={6} strokeLinecap="round" />
            <circle cx={BX + 90} cy={collarY + 8} r={10} fill="#d98700" />
          </svg>
          <div style={{ position: 'absolute', left: 590, top: collarY - 10, width: 450, transform: `scale(${pop(f, B_CARD)})`, transformOrigin: '0% 50%', background: C.card, border: `6px solid ${GLOW}`, borderRadius: 30, padding: '16px 26px', boxSizing: 'border-box', boxShadow: '0 10px 26px rgba(245,159,10,0.25)' }}>
            <div style={{ fontSize: 60, fontWeight: 900, color: '#d98700', lineHeight: 1.05 }}>Collarbone</div>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.2, marginTop: 8 }}>fully formed in your</div>
            <div style={{ fontSize: 54, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>early–mid 20s</div>
          </div>
        </>
      )}
      <Honest text="Simplified drawing" />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={B_GLOW - 12} src={SFX.whoosh} volume={0.2} />
      <Sfx at={B_GLOW} src={SFX.click} volume={0.28} />
      <Sfx at={B_CARD} src={SFX.click} volume={0.28} />
    </>
  );
};

// End: back to the hook's layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <Stack appear={() => DONE} pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1150} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHIPS.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the three chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={390} w={1040} size={104} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={80} y={[620, 880, 1140][i]} w={920} h={230} drawH={190} font={78} />
    ))}
  </AbsoluteFill>
);
