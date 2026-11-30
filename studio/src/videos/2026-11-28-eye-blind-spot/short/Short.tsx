// Fun Science short #2 "Your eye's blind spot: why?" (1080x1920, ~42 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order: scar, nerve, nose, tears). `aha` builds a top-down section of a
// RIGHT eye (front at the top, nose to the screen-left): light-sensing cells line the back, nerve fibres bundle into the optic
// nerve, which leaves on the nose side (~15° from the centre of the back) and runs to the brain; zoom on the exit.
// `reveal`: no light-sensing cells there; the brain fills in the gap. `bonus`: the classic plus-and-dot test, sized for a phone
// (dot < 1 cm, ~5 cm from the plus). `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG). Sources: brief.md.
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-11-28-eye-blind-spot';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const SKIN = '#f5c9a0';
const NERVE = '#e8a33d';
const CELL = '#f2b8d0';
const CELL_LIT = '#ff4f9a';
const RAY = '#ffc933';

// ---------- the four hook chips (flat SVG icons, ours) ----------
type Icon = 'scar' | 'nerve' | 'nose' | 'tear';
const IconSvg: React.FC<{ kind: Icon; h: number }> = ({ kind, h }) => (
  <svg width={h * 200 / 140} height={h} viewBox="0 0 200 140" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'scar' && (
      <g transform="rotate(-24 100 70)">
        <rect x="18" y="44" width="164" height="52" rx="26" fill="#f2c79a" />
        <rect x="74" y="44" width="52" height="52" fill="#e6b07e" />
        {[84, 100, 116].map((x) => [58, 70, 82].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" fill="#c98f5c" />))}
      </g>
    )}
    {kind === 'nerve' && (
      <>
        <path d="M118 74 C150 74 160 110 192 112" stroke={NERVE} strokeWidth="14" fill="none" strokeLinecap="round" />
        <circle cx="80" cy="70" r="52" fill="#fff" stroke="#c9cfdd" strokeWidth="6" />
        <circle cx="62" cy="70" r="24" fill={C.blue} />
        <circle cx="56" cy="70" r="11" fill="#1b2a4a" />
      </>
    )}
    {kind === 'nose' && (
      <>
        <path d="M70 8 C70 40 56 70 40 92 C30 106 44 122 66 120 C80 119 86 128 104 126 C118 124 122 110 112 102" stroke="#c98f5c" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M70 8 C70 40 56 70 40 92 C30 106 44 122 66 120 C80 119 86 128 104 126 C130 120 150 60 130 8 Z" fill={SKIN} opacity="0.7" />
      </>
    )}
    {kind === 'tear' && (
      <>
        <path d="M100 6 C124 48 146 72 146 96 C146 122 125 138 100 138 C75 138 54 122 54 96 C54 72 76 48 100 6 Z" fill={C.blue} />
        <path d="M80 92 C80 108 88 118 100 120" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.7" />
      </>
    )}
  </svg>
);

const CHIPS: { kind: Icon; label: string; color: string }[] = [
  { kind: 'scar', label: 'A scar', color: '#c98f5c' },
  { kind: 'nerve', label: 'The nerve', color: '#d08a1e' },
  { kind: 'nose', label: 'Your nose', color: C.red },
  { kind: 'tear', label: 'Tear maker', color: C.blue },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; drawH: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, drawH, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, scale: String(scale) }}>
      <IconSvg kind={c.kind} h={drawH} />
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -14, top: -14, width: 56, height: 56, borderRadius: 28, background: C.green, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [530, 840];
const CW = 400;
const CH = 290;
const DONE = -999;

const Grid: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number }> = ({ appear, pulse = () => 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHIPS.map((_, i) => {
        const x = GX[i % 2];
        const y = GY[Math.floor(i / 2)];
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} drawH={130} font={58} />}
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
const HEADLINE = 'Why the blind spot?';

const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{HEADLINE}</Text>
      <PushIn frames={30} origin="540px 840px">
        <Grid appear={() => DONE} pulse={settle} />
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
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{HEADLINE}</Text>
      <PushIn frames={1} origin="540px 840px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- the eye (top-down section of a right eye; angles from the back centre, negative = nose side = screen-left) ----------
const EX = 520;
const EY = 720;
const ER = 300;
const RC = 276; // cell layer radius
const DISC = -16; // optic disc angle (deg): on the nose side, ~15° from the centre of the back
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (deg: number, r: number) => [EX + r * Math.sin(rad(deg)), EY + r * Math.cos(rad(deg))] as const;
const CELLS = Array.from({ length: 37 }, (_, i) => -108 + i * 6).filter((d) => Math.abs(d - DISC) > 4);
const DISC_PT = pt(DISC, ER);
const BRAIN = [150, 1190] as const;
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
const CABLE = `M${DISC_PT[0]} ${DISC_PT[1] - 6} C${DISC_PT[0] - 40} ${DISC_PT[1] + 110} ${BRAIN[0] + 120} ${BRAIN[1] - 60} ${BRAIN[0] + 60} ${BRAIN[1]}`;

type EyeProps = {
  f: number; cells: number; rays: number; fibers: number; cable: number; brain: number;
  lit?: number; gapRay?: number; ring?: number; signals?: number;
};

const Eye: React.FC<EyeProps> = ({ f, cells, rays, fibers, cable, brain, lit = rays + 18, gapRay = 99999, ring = 0, signals = 99999 }) => {
  const RAYS = [6, 30, -60];
  const lens: [number, number] = [EX, EY - ER + 52];
  const fiberSet = CELLS.filter((_, i) => i % 3 === 1);
  const gp = ease(f, gapRay, 14);
  const gEnd = pt(DISC, RC);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      {/* optic nerve to the brain */}
      {cable > 0 && (
        <path d={CABLE} stroke={NERVE} strokeWidth="34" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cable} />
      )}
      {f >= signals && [0, 18, 36].map((d) => {
        if (f - signals - d < 0) return null;
        const t = ((f - signals - d) % 54) / 54; // a signal pulse running down the nerve
        return <path key={d} d={CABLE} stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.04 3" strokeDashoffset={-t} opacity={0.9} />;
      })}
      {brain > 0.01 && (
        <g transform={`translate(${BRAIN[0]} ${BRAIN[1]}) scale(${brain})`}>
          <path d="M-70 10 C-90 -30 -60 -64 -24 -60 C-10 -84 34 -84 46 -58 C82 -62 98 -24 80 6 C96 30 70 58 40 50 C24 70 -16 70 -30 50 C-64 58 -88 36 -70 10 Z" fill="#f7a8c4" stroke="#e07aa0" strokeWidth="6" />
          <path d="M-40 -30 C-20 -20 -30 0 -10 6 M20 -40 C10 -20 30 -10 20 10 M-50 20 C-30 30 -10 20 0 34 M40 0 C56 10 50 30 64 30" stroke="#e07aa0" strokeWidth="6" fill="none" strokeLinecap="round" />
        </g>
      )}
      {/* eyeball */}
      <path d={`M${EX - 120} ${EY - ER + 30} Q${EX} ${EY - ER - 70} ${EX + 120} ${EY - ER + 30}`} fill="#eaf3ff" stroke="#c9cfdd" strokeWidth="8" />
      <circle cx={EX} cy={EY} r={ER} fill="#fdfdff" stroke="#c9cfdd" strokeWidth="12" />
      <rect x={EX - 150} y={EY - ER + 34} width={88} height={16} rx={8} fill={C.blue} />
      <rect x={EX + 62} y={EY - ER + 34} width={88} height={16} rx={8} fill={C.blue} />
      <ellipse cx={lens[0]} cy={lens[1]} rx={74} ry={30} fill="#cfe2ff" stroke="#9ec2f5" strokeWidth="5" />
      {/* nerve fibres, running over the cells to the exit */}
      {fiberSet.map((d, i) => {
        const [x1, y1] = pt(d, RC - 18);
        const [x2, y2] = pt(DISC, RC - 18);
        const [mx, my] = pt((d + DISC) / 2, RC - 50 - Math.abs(d - DISC) * 0.5);
        const p = ease(f, fibers + i * 2, 18);
        return p > 0 && <path key={d} d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} stroke={NERVE} strokeWidth="6" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.85} />;
      })}
      {/* light-sensing cells */}
      {CELLS.map((d, i) => {
        const [x, y] = pt(d, RC);
        const p = pop(f, cells + i * 1.2);
        if (p <= 0.01) return null;
        const hot = RAYS.some((r) => Math.abs(r - d) <= 6) ? ease(f, lit, 8) : 0;
        return (
          <g key={d} transform={`translate(${x} ${y}) rotate(${-d}) scale(${p})`}>
            <rect x={-8} y={-16} width={16} height={32} rx={8} fill={hot > 0.5 ? CELL_LIT : CELL} />
            {hot > 0.01 && <circle r={26} fill={CELL_LIT} opacity={0.25 * hot} />}
          </g>
        );
      })}
      {/* light rays through the lens onto the cells */}
      {RAYS.map((d, i) => {
        const [tx, ty] = pt(d, RC - 10);
        const sx = lens[0] - (tx - lens[0]) * 0.55;
        const sy = 300;
        const p = ease(f, rays + i * 5, 14);
        if (p <= 0) return null;
        const len1 = Math.hypot(lens[0] - sx, lens[1] - sy);
        const len2 = Math.hypot(tx - lens[0], ty - lens[1]);
        const L = (len1 + len2) * p;
        return (
          <g key={d} opacity={0.9}>
            <path d={`M${sx} ${sy} L${lens[0]} ${lens[1]} L${tx} ${ty}`} stroke={RAY} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={`${L} 4000`} />
          </g>
        );
      })}
      {/* the ray that lands on the exit (reveal) */}
      {gp > 0 && (() => {
        const sx = lens[0] - (gEnd[0] - lens[0]) * 0.55;
        const len = Math.hypot(lens[0] - sx, lens[1] - 300) + Math.hypot(gEnd[0] - lens[0], gEnd[1] - lens[1]);
        return <path d={`M${sx} 300 L${lens[0]} ${lens[1]} L${gEnd[0]} ${gEnd[1]}`} stroke={RAY} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={`${len * gp} 4000`} />;
      })()}
      {ring > 0.01 && <circle cx={gEnd[0]} cy={gEnd[1] + 6} r={34} fill="none" stroke={C.red} strokeWidth="7" strokeDasharray="12 9" opacity={ring} />}
    </svg>
  );
};

// zoom layer: scale z about the exit point; labels outside it use zp() for screen coordinates
const ZO = pt(DISC, RC);
const zp = (x: number, y: number, z: number) => [ZO[0] + (x - ZO[0]) * z, ZO[1] + (y - ZO[1]) * z] as const;
const Zoom: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 200, width: 1080, height: 1130, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: 0, top: -200, width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: `${ZO[0]}px ${ZO[1]}px` }}>{children}</div>
  </div>
);

const Pill: React.FC<{ x: number; y: number; o: number; bg: string; size?: number; children: React.ReactNode; anchor?: 'left' | 'center' }> = ({ x, y, o, bg, size = 50, children, anchor = 'left' }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${anchor === 'center' ? 'translateX(-50%) ' : ''}scale(${0.85 + 0.15 * o})`, transformOrigin: anchor === 'center' ? '50% 50%' : '0% 50%', opacity: o, background: bg, color: '#fff', borderRadius: 24, padding: '4px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(30,40,80,0.15)' }}>{children}</div>
  ) : null;

const Notes: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 290, fontSize: 38, fontWeight: 800, color: C.muted, opacity: o, lineHeight: 1.15 }}>Right eye,<br />seen from above</div>
    <div style={{ position: 'absolute', left: 60, top: 640, fontSize: 40, fontWeight: 900, color: '#c98f5c', opacity: o }}>← nose</div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1288, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>Simplified drawing, not to scale</div>
  </>
);

// Aha timings (frames in the scene; lines start 0, 159, 317, 400)
const A_CELLS = 8;
const A_RAYS = 70;
const A_FIB = 172;
const A_CABLE = 262;
const A_BRAIN = 330;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3);
  const z = kf(f, [[0, 1], [l3, 1], [l3 + 30, 1.7]]);
  const cable = ease(f, A_CABLE, 14) * 0.25 + ease(f, at(scene, 2) + 4, 40) * 0.75;
  const [qx, qy] = zp(ZO[0], ZO[1] - 50, z);
  return (
    <>
      <Zoom z={z}>
        <Eye f={f} cells={A_CELLS} rays={A_RAYS} fibers={A_FIB} cable={cable} brain={pop(f, A_BRAIN + 8)} signals={A_BRAIN + 14} ring={ease(f, l3 + 26, 8)} />
      </Zoom>
      <Notes o={fadeTo(f, l3, 0, 10)} />
      <Pill x={540} y={1210} o={ease(f, at(scene, 0, 0.62), 8) * fadeTo(f, at(scene, 1), 0, 8)} bg={CELL_LIT} anchor="center">100 million+ light cells</Pill>
      <Pill x={300} y={1110} o={ease(f, at(scene, 1, 0.82), 8) * fadeTo(f, l3, 0, 8)} bg={NERVE}>optic nerve</Pill>
      <Pill x={330} y={1225} o={ease(f, A_BRAIN + 10, 8) * fadeTo(f, l3, 0, 8)} bg="#e07aa0" size={44}>to the brain</Pill>
      {f >= l3 + 28 && (
        <div style={{ position: 'absolute', left: qx - 40, top: qy - 120, width: 80, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.red, transform: `scale(${pop(f, l3 + 28)})` }}>?</div>
      )}
      <Sfx at={A_CELLS} src={SFX.whoosh} volume={0.2} />
      {[0, 12, 24, 36].map((d) => <Sfx key={d} at={A_CELLS + d} src={SFX.click} volume={0.22} />)}
      <Sfx at={A_RAYS + 18} src={SFX.click} volume={0.28} />
      <Sfx at={A_FIB} src={SFX.whoosh} volume={0.22} />
      <Sfx at={A_CABLE} src={SFX.click} volume={0.28} />
      <Sfx at={A_BRAIN + 8} src={SFX.click} volume={0.3} />
      <Sfx at={l3} src={SFX.whoosh} volume={0.25} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- what you see: a little view card whose hole the brain paints over ----------
const View: React.FC<{ hole: number; fill: number }> = ({ hole, fill }) => (
  <svg width={400} height={250} viewBox="0 0 400 250" style={{ display: 'block' }}>
    <defs><clipPath id="vc"><rect width="400" height="250" rx="26" /></clipPath></defs>
    <g clipPath="url(#vc)">
      <rect width="400" height="250" fill="#bfe0ff" />
      <circle cx="320" cy="62" r="30" fill={RAY} />
      <path d="M0 170 Q100 110 200 160 T400 150 V250 H0 Z" fill="#5ccf7a" />
      <path d="M0 210 Q120 170 240 205 T400 200 V250 H0 Z" fill="#2fa84f" />
      {hole > 0.01 && <circle cx="250" cy="150" r={46 * hole} fill="#8a91a0" opacity={1 - fill} />}
    </g>
    <rect x="3" y="3" width="394" height="244" rx="24" fill="none" stroke={C.ink} strokeWidth="6" />
  </svg>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = 3;
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const z = kf(f, [[0, 1.7], [l1, 1.7], [l1 + 26, 1]]);
  const RAY_AT = 18;
  const miss = RAY_AT + 16;
  const [lx, ly] = zp(ZO[0], ZO[1], z);
  const noCells = ease(f, at(scene, 0, 0.55), 8) * fadeTo(f, l1, 0, 8);
  return (
    <>
      <Zoom z={z}>
        <Eye f={f} cells={DONE} rays={DONE} fibers={DONE} cable={1} brain={1} lit={DONE} gapRay={RAY_AT} ring={1 - ease(f, l1, 10)} />
      </Zoom>
      <Notes o={ease(f, l1 + 20, 10)} />
      {f >= miss && f < l1 + 6 && (
        <div style={{ position: 'absolute', left: lx - 40, top: ly - 130, width: 80, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.red, transform: `scale(${pop(f, miss)})`, opacity: fadeTo(f, l1 - 4, 0, 8) }}>✕</div>
      )}
      <Pill x={540} y={1180} o={noCells} bg={C.red} anchor="center">no light-sensing cells!</Pill>
      <Pill x={lx + 40} y={ly + 30} o={ease(f, l1 + 22, 10)} bg={C.red} size={44}>blind spot</Pill>
      {f >= hit && (
        <div style={{ position: 'absolute', left: 60, top: 290, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%', opacity: fadeTo(f, l1, 0, 8) }}>
          <Chip i={1} x={0} y={0} w={380} h={200} drawH={96} font={52} check />
        </div>
      )}
      {f >= l1 + 4 && (
        <div style={{ position: 'absolute', left: 620, top: 270, transform: `scale(${pop(f, l1 + 4)})`, transformOrigin: '50% 0%' }}>
          <View hole={ease(f, l1 + 16, 10)} fill={ease(f, at(scene, 1, 0.62), 14)} />
          <div style={{ marginTop: 8, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 1, 0.62), 10) }}>brain fills it in</div>
        </div>
      )}
      <Sfx at={0} src={SFX.click} volume={0.2} />
      <Sfx at={miss} src={SFX.buzz} volume={0.18} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={620} start={chime} seed={12} />
      <Sfx at={l1 + 4} src={SFX.whoosh} volume={0.22} />
      <Sfx at={at(scene, 1, 0.62)} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- bonus: the plus-and-dot test. Static card (no motion inside it, or the test fails); dot < 1 cm on a phone. ----------
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = [
    { t: at(scene, 0, 0.1), n: '1', text: 'Close your LEFT eye' },
    { t: at(scene, 0, 0.3), n: '2', text: 'Stare at the +' },
    { t: at(scene, 0, 0.5), n: '3', text: 'Bring the phone closer' },
  ];
  return (
    <>
      <Text x={540} y={270} w={1000} size={76} weight={900} align="center">Find your blind spot</Text>
      <div style={{ position: 'absolute', left: 30, top: 370, width: 1020, height: 420, background: '#fff', borderRadius: 40, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <div style={{ position: 'absolute', left: 60, top: 210 - 50, width: 100, height: 100 }}>
          <div style={{ position: 'absolute', left: 42, top: 0, width: 16, height: 100, background: C.ink, borderRadius: 4 }} />
          <div style={{ position: 'absolute', left: 0, top: 42, width: 100, height: 16, background: C.ink, borderRadius: 4 }} />
        </div>
        <div style={{ position: 'absolute', left: 960 - 32, top: 210 - 32, width: 64, height: 64, borderRadius: 32, background: C.ink }} />
      </div>
      {steps.map((s, i) => f >= s.t && (
        <div key={i} style={{ position: 'absolute', left: 60, top: 870 + i * 120, display: 'flex', alignItems: 'center', gap: 24, transform: `scale(${pop(f, s.t)})`, transformOrigin: '0% 50%' }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: C.violet, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s.n}</div>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.ink }}>{s.text}</div>
        </div>
      ))}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      {steps.map((s, i) => <Sfx key={i} at={s.t} src={SFX.click} volume={0.25} />)}
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Text x={540} y={385} w={1000} size={96} weight={900} align="center">{HEADLINE}</Text>
      <Grid appear={(i) => SETTLE * i} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={1150} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four chips in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={380} w={1040} size={96} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[620, 1000][Math.floor(i / 2)]} w={460} h={340} drawH={160} font={64} />
    ))}
  </AbsoluteFill>
);
