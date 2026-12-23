// Fun Science short "Diamond = pencil?" (1080x1920, ~44 s, short-only: no long video).
// Guess-first: the hook shows four equal element tiles (bank order Lead, Carbon, Silicon, Iron) under a flat diamond
// and pencil; `aha` crosses out Lead (pencil "lead" has none) and opens the pencil to its graphite + clay core, zooms into
// graphite (flat atom sheets, the top one slides off onto paper as a gray stroke), zooms into a diamond (the same gray
// atoms locked in a rotating 3D lattice), then both side by side with "?" tags (no "C" yet); `reveal` pops the Carbon tile
// on the spoken word and labels every atom "C", then Mohs 10 vs Mohs 1–2 bars; `bonus` = Earth cross-section wedge with
// the 150–250 km diamond band (not to scale); `end` = hook layout (loop). Drawings are ours (flat SVG). Sources: brief.md.
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent } from '../../../lib/Explainer';
import type { Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-20-diamond-pencil-carbon';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const HEADLINE = 'Diamond = pencil?';
const ATOM = '#858c99';
const ATOM_INK = '#5d6470';
const BOND = '#a9afbb';
const DIA = '#2aa7c9';
const DIA_LIGHT = '#bfeaf5';
const GRAPH_INK = '#4a505c';

// ---------- flat drawings (ours) ----------
const DiamondGem: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.82} viewBox="0 0 200 164" style={{ display: 'block', overflow: 'visible' }}>
    <path d="M40 8 H160 L196 56 L100 160 L4 56 Z" fill={DIA_LIGHT} stroke={DIA} strokeWidth="6" strokeLinejoin="round" />
    <path d="M4 56 H196" stroke={DIA} strokeWidth="5" />
    <path d="M40 8 L66 56 L100 8 L134 56 L160 8" stroke={DIA} strokeWidth="4" fill="none" strokeLinejoin="round" />
    <path d="M66 56 L100 160 L134 56" stroke={DIA} strokeWidth="4" fill="none" strokeLinejoin="round" />
    <path d="M48 20 L60 44" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
  </svg>
);

/** Horizontal pencil, eraser left, tip right; `open` lifts the upper half of the wood to show the core. */
const Pencil: React.FC<{ w: number; open?: number }> = ({ w, open = 0 }) => {
  const lift = -46 * open;
  return (
    <svg width={w} height={w * 0.2} viewBox="0 0 500 100" style={{ display: 'block', overflow: 'visible' }}>
      {/* core (always inside; visible when the top half lifts) */}
      <rect x="110" y="42" width="340" height="16" fill={GRAPH_INK} />
      {/* lower half */}
      <path d="M38 50 H110 V88 H38 Z" fill="#c9ccd4" />
      <rect x="4" y="50" width="38" height="38" rx="8" fill="#f28da0" />
      <path d="M110 50 H380 V88 H110 Z" fill="#f6c443" />
      <path d="M110 74 H380 V88 H110 Z" fill="#e3a92c" />
      <path d="M380 50 H472 L380 88 Z" fill="#e9c39a" />
      <path d="M454 50 H496 L472 60 Z" fill={GRAPH_INK} />
      <rect x="110" y="50" width="340" height="8" fill={GRAPH_INK} opacity={open} />
      {/* upper half */}
      <g transform={`translate(0 ${lift})`}>
        <rect x="4" y="12" width="38" height="38" rx="8" fill="#f28da0" />
        <path d="M38 12 H110 V50 H38 Z" fill="#d7dae1" />
        <path d="M54 12 V50 M76 12 V50 M96 12 V50" stroke="#aeb2bc" strokeWidth="4" />
        <path d="M110 12 H380 V50 H110 Z" fill="#f8cf5a" />
        <path d="M110 12 H380 V24 H110 Z" fill="#fbe08f" />
        <path d="M380 12 L472 50 H380 Z" fill="#f0d0ab" />
        <path d="M454 42 L496 50 H454 Z" fill={GRAPH_INK} />
      </g>
    </svg>
  );
};

// ---------- the four element tiles (bank order, equal) ----------
const CHIPS: { sym: string; label: string; color: string }[] = [
  { sym: 'Pb', label: 'Lead', color: '#62759a' },
  { sym: 'C', label: 'Carbon', color: C.blue },
  { sym: 'Si', label: 'Silicon', color: '#24998c' },
  { sym: 'Fe', label: 'Iron', color: '#c0603a' },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; sym: number; font: number; check?: boolean; row?: boolean }> = ({ i, x, y, w, h, scale = 1, sym, font, check, row }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 26 : 4, scale: String(scale) }}>
      <div style={{ fontSize: sym, fontWeight: 900, color: '#fff', background: c.color, borderRadius: 22, minWidth: sym * 1.35, textAlign: 'center', lineHeight: `${sym * 1.25}px`, padding: '0 10px' }}>{c.sym}</div>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1.1 }}>{c.label}</div>
      {check && (
        <div style={{ position: 'absolute', right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: C.green, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
      )}
    </div>
  );
};

const GX = [100, 520];
const GY = [690, 1000];
const CW = 400;
const CH = 290;

const Grid: React.FC<{ pulse?: (i: number) => number }> = ({ pulse = () => 1 }) => (
  <>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={pulse(i)} sym={96} font={64} />
    ))}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC = () => <Text x={540} y={385} w={1040} size={96} weight={900} align="center">{HEADLINE}</Text>;

/** The diamond and the pencil under the headline. */
const Pair: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 130, top: 518 }}><DiamondGem w={180} /></div>
    <div style={{ position: 'absolute', left: 380, top: 552 }}><Pencil w={520} /></div>
  </>
);

const SETTLE = 4; // frames between the tiles settling in

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 900px">
        <Pair />
        <Grid pulse={settle} />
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
      <PushIn frames={1} origin="540px 900px">
        <Pair />
        <Grid pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={520} />
    </>
  );
};

// ---------- atoms (simplified drawing: same gray atom in both) ----------
type V3 = [number, number, number];
const B = 0.433; // bond length (diamond cell = 1)
const LAYER_GAP = 1.05; // graphite sheet spacing (drawn wider than real, simplified)

// graphite: 7 hexagons per sheet, 3 sheets stacked (aligned, simplified)
const graphite = (() => {
  const atoms: { p: V3; layer: number }[] = [];
  const bonds: [number, number][] = [];
  const key = (u: number, w: number, l: number) => `${Math.round(u * 1000)},${Math.round(w * 1000)},${l}`;
  const idx = new Map<string, number>();
  const centers: [number, number][] = [[0, 0]];
  for (let k = 0; k < 6; k++) centers.push([Math.cos((k * Math.PI) / 3) * Math.sqrt(3) * B, Math.sin((k * Math.PI) / 3) * Math.sqrt(3) * B]);
  const bkey = new Set<string>();
  for (let l = 0; l < 3; l++) {
    for (const [cu, cw] of centers) {
      const vs = Array.from({ length: 6 }, (_, k) => {
        const a = ((30 + 60 * k) * Math.PI) / 180;
        const u = cu + B * Math.cos(a);
        const w = cw + B * Math.sin(a);
        const kk = key(u, w, l);
        if (!idx.has(kk)) {
          idx.set(kk, atoms.length);
          atoms.push({ p: [u, (l - 1) * LAYER_GAP, w], layer: l });
        }
        return idx.get(kk)!;
      });
      for (let k = 0; k < 6; k++) {
        const a = Math.min(vs[k], vs[(k + 1) % 6]);
        const b = Math.max(vs[k], vs[(k + 1) % 6]);
        if (!bkey.has(`${a}-${b}`)) {
          bkey.add(`${a}-${b}`);
          bonds.push([a, b]);
        }
      }
    }
  }
  return { atoms, bonds };
})();

// diamond: atoms within 0.9 of an atom, atoms with < 2 bonds trimmed
const diamond = (() => {
  const base: V3[] = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]];
  let pts: V3[] = [];
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++)
      for (let k = -2; k <= 2; k++)
        for (const b of base)
          for (const o of [0, 0.25]) {
            const p: V3 = [i + b[0] + o, j + b[1] + o, k + b[2] + o];
            if (Math.hypot(...p) <= 0.9) pts.push(p);
          }
  const near = (a: V3, b: V3) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - B) < 0.01;
  for (let r = 0; r < 3; r++) pts = pts.filter((p) => pts.filter((q) => near(p, q)).length >= 2);
  // centre the cluster
  const m = [0, 1, 2].map((d) => pts.reduce((s, p) => s + p[d], 0) / pts.length);
  const atoms = pts.map((p) => ({ p: [p[0] - m[0], p[1] - m[1], p[2] - m[2]] as V3, layer: 0 }));
  const bonds: [number, number][] = [];
  for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) if (near(pts[a], pts[b])) bonds.push([a, b]);
  return { atoms, bonds };
})();

const proj = (p: V3, yaw: number, pitch: number): V3 => {
  const [x, y, z] = p;
  const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
  const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
  const y2 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
  return [x1, -y2, z2];
};

type LatticeProps = {
  mol: { atoms: { p: V3; layer: number }[]; bonds: [number, number][] };
  cx: number; cy: number; s: number; yaw: number; pitch: number; r: number;
  bondW?: number; pulse?: number; tagC?: (i: number) => number;
  layerT?: (l: number) => { dx: number; dy: number; k: number; o: number };
};

/** Atoms + bonds drawn layer by layer (bottom first), each layer's atoms back to front. Screen coords. */
const Lattice: React.FC<LatticeProps> = ({ mol, cx, cy, s, yaw, pitch, r, bondW = 8, pulse = 0, tagC, layerT }) => {
  const P = mol.atoms.map((a) => proj(a.p, yaw, pitch));
  const layers = [...new Set(mol.atoms.map((a) => a.layer))].sort();
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {layers.map((l) => {
        const t = layerT ? layerT(l) : { dx: 0, dy: 0, k: 1, o: 1 };
        if (t.o <= 0.01) return null;
        const ids = mol.atoms.map((_, i) => i).filter((i) => mol.atoms[i].layer === l).sort((a, b) => P[a][2] - P[b][2]);
        const X = (i: number) => cx + P[i][0] * s;
        const Y = (i: number) => cy + P[i][1] * s;
        const lcx = cx;
        const lcy = cy + (mol.atoms.find((a) => a.layer === l) ? -(l - 1) * LAYER_GAP * Math.cos(pitch) * s : 0);
        return (
          <g key={l} opacity={t.o} transform={`translate(${t.dx} ${t.dy}) translate(${lcx} ${lcy}) scale(${t.k}) translate(${-lcx} ${-lcy})`}>
            {mol.bonds.filter(([a]) => mol.atoms[a].layer === l).map(([a, b]) => (
              <line key={`${a}-${b}`} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke={BOND} strokeWidth={bondW} strokeLinecap="round" />
            ))}
            {ids.map((i) => {
              const depth = 1 + 0.12 * P[i][2];
              const rr = r * depth * (1 + pulse);
              const c = tagC ? tagC(i) : 0;
              return (
                <g key={i}>
                  <circle cx={X(i)} cy={Y(i)} r={rr} fill={ATOM} stroke={ATOM_INK} strokeWidth={3} />
                  <circle cx={X(i) - rr * 0.32} cy={Y(i) - rr * 0.32} r={rr * 0.28} fill="#fff" opacity={0.35} />
                  {c > 0.01 && (
                    <text x={X(i)} y={Y(i) + rr * 0.42} textAnchor="middle" fontSize={rr * 1.25} fontWeight={900} fill="#fff" style={{ fontFamily: NUNITO }} transform={`translate(${X(i)} ${Y(i)}) scale(${c}) translate(${-X(i)} ${-Y(i)})`}>C</text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

const Tag: React.FC<{ x: number; y: number; text: string; bg: string; color?: string; p: number; size?: number; border?: string }> = ({ x, y, text, bg, color = '#fff', p, size = 58, border }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', left: x - 400, width: 800, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${p})`, background: bg, color, border, borderRadius: 24, padding: '0 28px', fontSize: size, fontWeight: 900, lineHeight: `${size * 1.38}px`, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  ) : null;

const Note: React.FC<{ o: number; text: string; x?: number; y?: number }> = ({ o, text, x = 60, y = 1270 }) =>
  o > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, fontSize: 32, fontWeight: 800, color: C.muted, opacity: o }}>{text}</div> : null;

const Question: React.FC<{ x: number; y: number; p: number; f: number }> = ({ x, y, p, f }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: 50, background: C.violet, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p * (1 + 0.06 * Math.sin(f / 4))})`, boxShadow: '0 10px 26px rgba(123,97,255,0.35)' }}>?</div>
  ) : null;

// side-by-side layout (aha line 3 + reveal)
const SIDE = { g: { cx: 285, cy: 690, s: 140, r: 16 }, d: { cx: 790, cy: 690, s: 205, r: 18 } };
const BIG_G = { cx: 540, cy: 640, s: 190, r: 21 };
const BIG_D = { cx: 540, cy: 650, s: 300, r: 26 };
const G_PITCH = 0.45;
const D_PITCH = 0.42;
const gYaw = (g: number) => 0.3 + 0.0025 * g; // g = frames since aha start
const dYaw = (g: number) => 0.2 + 0.006 * g;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Aha cue frames (from the line audio: L0 0, L1 161, L2 314, L3 470; scene 578)
const SHAKE = 41; // "pencil lead"
const STAMP = 92; // "...any lead"
const OPEN = 114; // "It's graphite, mixed with clay."
const ZOOM_G = 161;
const SHEETS = 199; // "its atoms sit in flat sheets"
const SLIDE = 246; // "slide apart"
const MARK = 280; // "leaves a mark"
const ZOOM_D = 314;
const DIVE = 349;
const SAME = 363; // "the very same kind of atom"
const LOCK = 415; // "locked together"
const SIDE0 = 470;
const DIFF = 492; // "different arrangement"
const ASK = 533; // "which atom is it?"

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: Lead tile + pencil
  const l0 = ease(f, 0, 10) * fadeTo(f, ZOOM_G - 8, 0, 10);
  const shake = f >= SHAKE && f < SHAKE + 30 ? Math.sin((f - SHAKE) * 1.6) * 10 * (1 - (f - SHAKE) / 30) : 0;
  const stamp = f >= STAMP ? pop(f, STAMP) : 0;
  const open = ease(f, OPEN, 12);
  const zoomG = ease(f, ZOOM_G, 24);
  const pencilO = fadeTo(f, ZOOM_G + 12, 0, 12);
  // L1: graphite sheets
  const gIn = ease(f, ZOOM_G + 16, 16);
  const gOut = fadeTo(f, ZOOM_D, 0, 12);
  const slide = ease(f, SLIDE, 32);
  const paper = ease(f, SLIDE - 6, 12) * gOut;
  const stroke = ease(f, MARK - 4, 24);
  // L2: diamond
  const gem = f >= ZOOM_D + 4 ? pop(f, ZOOM_D + 4) : 0;
  const dive = ease(f, DIVE, 22);
  const dIn = ease(f, DIVE + 10, 18);
  const lock = ease(f, LOCK, 10);
  const lockFlash = f >= LOCK && f < LOCK + 20 ? Math.sin(((f - LOCK) / 20) * Math.PI) : 0;
  // L3: side by side
  const side = ease(f, SIDE0, 20);
  const gBack = ease(f, SIDE0 + 4, 16);
  const ask = f >= ASK ? pop(f, ASK) : 0;
  const pulse = f >= ASK ? 0.12 * Math.max(0, Math.sin(((f - ASK) / 16) * Math.PI)) : 0;
  const d = { cx: lerp(BIG_D.cx, SIDE.d.cx, side), cy: lerp(BIG_D.cy, SIDE.d.cy, side), s: lerp(BIG_D.s, SIDE.d.s, side), r: lerp(BIG_D.r, SIDE.d.r, side) };
  const midChipsO = fadeTo(f, SIDE0 - 4, 0, 8);
  return (
    <>
      {/* ----- L0 ----- */}
      {pencilO > 0.01 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${1 + 4 * zoomG})`, transformOrigin: '905px 880px', opacity: ease(f, 0, 10) * pencilO }}>
          <div style={{ position: 'absolute', left: 60, top: 790 }}><Pencil w={860} open={open} /></div>
        </div>
      )}
      {l0 > 0.01 && (
        <div style={{ opacity: l0 }}>
          <div style={{ position: 'absolute', left: 300, top: 300, transform: `translateX(${shake}px)`, opacity: 1 - 0.4 * Math.min(1, stamp) }}>
            <Chip i={0} x={0} y={0} w={480} h={340} sym={120} font={76} />
          </div>
          {stamp > 0.01 && (
            <div style={{ position: 'absolute', left: 540 - 110, top: 470 - 110, width: 220, height: 220, transform: `scale(${stamp}) rotate(-10deg)`, borderRadius: 110, border: `14px solid ${C.red}`, color: C.red, fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>✗</div>
          )}
          <Tag x={490} y={1010} text="graphite + clay" bg={GRAPH_INK} p={f >= OPEN + 6 ? pop(f, OPEN + 6) : 0} />
          <Tag x={490} y={680} text="pencil “lead”" bg="#fff" color={GRAPH_INK} border={`5px solid ${GRAPH_INK}`} p={f >= 12 ? pop(f, 12) : 0} size={56} />
        </div>
      )}
      {/* ----- L1: graphite sheets ----- */}
      {gIn > 0.01 && gOut > 0.01 && side < 0.01 && (
        <div style={{ opacity: gIn * gOut, transform: `scale(${0.85 + 0.15 * gIn})`, transformOrigin: '540px 640px', position: 'absolute', inset: 0 }}>
          <Lattice mol={graphite} {...BIG_G} yaw={gYaw(f)} pitch={G_PITCH} layerT={(l) => (l === 2 ? { dx: 330 * slide, dy: 520 * slide, k: 1 - 0.55 * slide, o: 1 - ease(f, SLIDE + 18, 14) } : { dx: 0, dy: 0, k: 1, o: 1 })} />
          <Tag x={540} y={262} text="graphite" bg={GRAPH_INK} p={1} />
          <Tag x={440} y={945} text="flat sheets" bg="#fff" color={GRAPH_INK} border={`5px solid ${GRAPH_INK}`} p={f >= SHEETS ? pop(f, SHEETS) : 0} size={56} />
          <Note o={1} text="simplified drawing" x={60} y={350} />
        </div>
      )}
      {paper > 0.01 && side < 0.01 && (
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: paper }}>
          <rect x="60" y="1060" width="860" height="250" rx="14" fill="#fff" stroke="#d5dae4" strokeWidth="4" transform="rotate(-2 490 1185)" />
          {[1110, 1160, 1210, 1260].map((y) => <line key={y} x1="80" x2="900" y1={y} y2={y - 28} stroke="#dbe6f5" strokeWidth="3" />)}
          <path d="M140 1220 C260 1150 360 1250 480 1180 S700 1150 820 1190" pathLength={1} stroke="#6b717d" strokeWidth="26" fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - stroke} opacity={0.85} />
        </svg>
      )}
      {/* ----- L2: diamond ----- */}
      {gem > 0.01 && dive < 0.99 && (
        <div style={{ position: 'absolute', left: 540 - 230, top: 640 - 190, transform: `scale(${gem * (1 + 2.5 * dive)})`, transformOrigin: '50% 50%', opacity: 1 - dive }}>
          <DiamondGem w={460} />
        </div>
      )}
      {dIn > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: dIn, transform: `scale(${0.7 + 0.3 * dIn})`, transformOrigin: `${d.cx}px ${d.cy}px` }}>
          <Lattice mol={diamond} cx={d.cx} cy={d.cy} s={d.s} r={d.r * (1 + pulse)} yaw={dYaw(f)} pitch={D_PITCH} bondW={lerp(9, 7, side) + 5 * lockFlash} />
        </div>
      )}
      {f >= ZOOM_D && f < SIDE0 + 12 && (
        <div style={{ opacity: ease(f, ZOOM_D + 4, 10) * midChipsO }}>
          <Tag x={540} y={262} text="diamond" bg={DIA} p={1} />
          <Note o={dIn} text="simplified drawing" x={60} y={350} />
          <Tag x={490} y={1000} text="● same atom as graphite" bg="#fff" color={GRAPH_INK} border={`5px solid ${ATOM}`} p={f >= SAME ? pop(f, SAME) : 0} size={56} />
          <Tag x={490} y={1130} text="locked together in 3D" bg={DIA} p={f >= LOCK ? pop(f, LOCK) * (1 + 0.05 * lockFlash) : 0} size={56} />
        </div>
      )}
      {/* ----- L3: side by side ----- */}
      {gBack > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: gBack }}>
          <Lattice mol={graphite} {...SIDE.g} r={SIDE.g.r * (1 + pulse)} yaw={gYaw(f)} pitch={G_PITCH} bondW={6} />
        </div>
      )}
      {side > 0.01 && <SideLabels o={side} />}
      {f >= SIDE0 && <Text x={540} y={262} w={1000} size={84} weight={900} align="center" style={{ transform: `scale(${pop(f, SIDE0 + 2)})` }}>Same atoms,</Text>}
      {f >= DIFF && <Text x={540} y={366} w={1000} size={64} weight={900} align="center" color={C.violet} style={{ transform: `scale(${pop(f, DIFF)})` }}>different arrangement</Text>}
      <Question x={470} y={530} p={ask} f={f} />
      <Question x={985} y={530} p={ask} f={f} />
      {side > 0.01 && <Note o={side} text="simplified drawing" x={60} y={1000} />}
      {/* sounds */}
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={12} src={SFX.click} volume={0.25} />
      <Sfx at={SHAKE} src={SFX.click} volume={0.25} />
      <Sfx at={STAMP} src={SFX.buzz} volume={0.2} />
      <Sfx at={OPEN} src={SFX.click} volume={0.28} />
      <Sfx at={ZOOM_G} src={SFX.whoosh} volume={0.28} />
      <Sfx at={SHEETS} src={SFX.click} volume={0.25} />
      <Sfx at={SLIDE} src={SFX.whoosh} volume={0.2} />
      <Sfx at={MARK - 4} src={SFX.click} volume={0.25} />
      <Sfx at={ZOOM_D} src={SFX.whoosh} volume={0.28} />
      <Sfx at={DIVE} src={SFX.whoosh} volume={0.25} />
      <Sfx at={SAME} src={SFX.click} volume={0.25} />
      <Sfx at={LOCK} src={SFX.click} volume={0.3} />
      <Sfx at={SIDE0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={DIFF} src={SFX.click} volume={0.25} />
      <Sfx at={ASK} src={SFX.click} volume={0.3} />
      <Sfx at={scene.frames - 29} src={SFX.riser} volume={0.3} />
    </>
  );
};

const SideLabels: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: 'absolute', left: SIDE.g.cx - 200, width: 400, top: 905, textAlign: 'center', fontSize: 60, fontWeight: 900, color: GRAPH_INK }}>graphite</div>
    <div style={{ position: 'absolute', left: 660, width: 260, top: 905, textAlign: 'center', fontSize: 60, fontWeight: 900, color: DIA }}>diamond</div>
  </div>
);

// ---------- reveal ----------
const AHA_FRAMES = 578;

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = f + AHA_FRAMES;
  const hit = 2; // "Carbon!" is word 0
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1, 0); // "Diamond is the hardest natural material."
  const soft = l1 + 68; // "Graphite is one of the softest."
  const tag = (i: number) => (f >= hit + i * 0.4 ? pop(f, hit + i * 0.4) : 0);
  const ask = Math.max(0, 1 - f / 3);
  const hard = ease(f, l1 + 2, 18);
  const softP = ease(f, soft, 14);
  return (
    <>
      <Lattice mol={graphite} {...SIDE.g} yaw={gYaw(g)} pitch={G_PITCH} bondW={6} tagC={tag} />
      <Lattice mol={diamond} {...SIDE.d} yaw={dYaw(g)} pitch={D_PITCH} bondW={7} tagC={(i) => tag(i + 6)} />
      <SideLabels o={1} />
      <Note o={1} text="simplified drawing" x={60} y={1000} />
      {ask > 0.01 && (
        <div style={{ opacity: ask }}>
          <Text x={540} y={262} w={1000} size={84} weight={900} align="center">Same atoms,</Text>
          <Text x={540} y={366} w={1000} size={64} weight={900} align="center" color={C.violet}>different arrangement</Text>
          <Question x={470} y={530} p={ask} f={g} />
          <Question x={985} y={530} p={ask} f={g} />
        </div>
      )}
      {f >= hit && (
        <div style={{ position: 'absolute', left: 540 - 230, top: 262, transform: `scale(${pop(f, hit)})`, transformOrigin: '50% 50%' }}>
          <Chip i={1} x={0} y={0} w={460} h={140} sym={76} font={76} check row />
        </div>
      )}
      {/* Mohs hardness bars (0–10) */}
      {f >= l1 && (
        <div>
          <div style={{ position: 'absolute', left: 60, top: 1080, width: 860 * hard, height: 84, borderRadius: 22, background: DIA, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 26, top: 0, fontSize: 58, fontWeight: 900, color: '#fff', lineHeight: '84px', whiteSpace: 'nowrap' }}>diamond: Mohs 10</div>
          </div>
          {f >= soft && (
            <>
              <div style={{ position: 'absolute', left: 60, top: 1200, width: 86 * softP, height: 84, borderRadius: '22px 0 0 22px', background: GRAPH_INK }} />
              <div style={{ position: 'absolute', left: 146, top: 1200, width: 86 * softP, height: 84, borderRadius: '0 22px 22px 0', background: '#9ca2ad' }} />
              <div style={{ position: 'absolute', left: 254, top: 1200, fontSize: 58, fontWeight: 900, color: GRAPH_INK, lineHeight: '84px', whiteSpace: 'nowrap', opacity: softP }}>graphite: Mohs 1–2</div>
            </>
          )}
        </div>
      )}
      <Sfx at={hit} src={SFX.whoosh} volume={0.25} />
      <Sfx at={l1 + 2} src={SFX.click} volume={0.3} />
      <Sfx at={soft} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={330} start={chime} seed={24} />
    </>
  );
};

// ---------- bonus: where diamonds form (Earth wedge, not to scale) ----------
const AX = 490;
const AY = 1300;
const ER = 880;
const HALF = (30 * Math.PI) / 180;
const sector = (r1: number, r2: number) => {
  const pt = (r: number, a: number) => `${(AX + r * Math.sin(a)).toFixed(1)} ${(AY - r * Math.cos(a)).toFixed(1)}`;
  return r1 <= 0
    ? `M${AX} ${AY} L${pt(r2, -HALF)} A${r2} ${r2} 0 0 1 ${pt(r2, HALF)} Z`
    : `M${pt(r1, -HALF)} L${pt(r2, -HALF)} A${r2} ${r2} 0 0 1 ${pt(r2, HALF)} L${pt(r1, HALF)} A${r1} ${r1} 0 0 0 ${pt(r1, -HALF)} Z`;
};
const BAND = [680, 770] as const;
const GEMS: [number, number][] = [[-0.38, 745], [-0.24, 705], [-0.1, 750], [0.04, 700], [0.17, 742], [0.3, 708], [0.42, 735]];

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const out = fadeTo(f, 0, 0, 10);
  const inP = ease(f, 4, 16);
  const band = ease(f, 48, 14);
  const label = f >= 60 ? pop(f, 60) : 0;
  return (
    <>
      {out > 0.01 && (
        <div style={{ opacity: out }}>
          <Lattice mol={graphite} {...SIDE.g} yaw={gYaw(f + 816)} pitch={G_PITCH} bondW={6} tagC={() => 1} />
          <Lattice mol={diamond} {...SIDE.d} yaw={dYaw(f + 816)} pitch={D_PITCH} bondW={7} tagC={() => 1} />
        </div>
      )}
      <div style={{ position: 'absolute', inset: 0, opacity: inP, transform: `translateY(${(1 - inP) * 120}px)` }}>
        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <path d={sector(420, ER)} fill="#ec9455" />
          <path d={sector(200, 420)} fill="#f4b844" />
          <path d={sector(0, 200)} fill="#ffd966" />
          <path d={sector(852, ER)} fill="#9b6b43" />
          <path d={sector(ER, ER + 10)} fill={C.green} />
          {band > 0.01 && (
            <>
              <path d={sector(BAND[0], BAND[1])} fill="#fff3d6" opacity={0.75 * band} />
              <path d={sector(BAND[0], BAND[1])} fill="none" stroke="#c98a00" strokeWidth="5" strokeDasharray="14 10" opacity={band} />
            </>
          )}
        </svg>
        {GEMS.map(([a, r], k) => {
          const p = f >= 66 + k * 4 ? pop(f, 66 + k * 4) : 0;
          return p > 0.01 ? (
            <div key={k} style={{ position: 'absolute', left: AX + r * Math.sin(a) - 24, top: AY - r * Math.cos(a) - 20, transform: `scale(${p}) rotate(${4 * Math.sin(f / 8 + k)}deg)` }}>
              <DiamondGem w={48} />
            </div>
          ) : null;
        })}
        <div style={{ position: 'absolute', left: 60, top: 270, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900 }}>Bonus fact</div>
        <div style={{ position: 'absolute', left: 690, top: 360, fontSize: 48, fontWeight: 900, color: '#2f8a4a' }}>surface</div>
        <Note o={1} text="not to scale" x={600} y={1250} />
      </div>
      {label > 0.01 && (
        <div style={{ position: 'absolute', left: AX - 300, width: 600, top: 650, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${label})` }}>
          <div style={{ width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderBottom: '30px solid #8a5a00' }} />
          <div style={{ background: '#8a5a00', color: '#fff', borderRadius: 24, padding: '0 30px', fontSize: 62, fontWeight: 900, lineHeight: '88px', whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(138,90,0,0.3)' }}>150–250 km deep</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={48} src={SFX.click} volume={0.25} />
      <Sfx at={60} src={SFX.click} volume={0.3} />
      {GEMS.map((_, k) => k % 2 === 0 && <Sfx key={k} at={66 + k * 4} src={SFX.click} volume={0.2} />)}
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
      <Pair />
      <Grid pulse={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text="Send it to a friend!" choices={0} y={520} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="Fun Science" captions="words" music={MUSIC} /> : null;

/** Cover (1080x1920): the question, the diamond and pencil, and the four element tiles in bank order, no answer. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
    <FunChip />
    <Text x={540} y={385} w={1040} size={112} weight={900} align="center" style={{ lineHeight: 1.05 }}>{HEADLINE}</Text>
    <div style={{ position: 'absolute', left: 110, top: 540 }}><DiamondGem w={210} /></div>
    <div style={{ position: 'absolute', left: 380, top: 585 }}><Pencil w={580} /></div>
    {CHIPS.map((_, i) => (
      <Chip key={i} i={i} x={[80, 550][i % 2]} y={[760, 1110][Math.floor(i / 2)]} w={450} h={320} sym={110} font={72} />
    ))}
  </AbsoluteFill>
);
