// Fun Science short "Which one is a berry?" (1080x1920, ~38.5 s, short-only: no long video). Question science_fun_facts:f-008.
// Guess-first: the hook shows four equal chips (bank order Strawberry, Raspberry, Banana, Blackberry); `aha` states the botanist's rule
// (flesh from the flower's ovary, flower diagram), rules out the strawberry (red part from the base, "seeds" are tiny fruits) and the
// raspberry / blackberry (clusters of tiny fruits), then leaves one; `reveal` pops the banana chip green with a cross-section
// ("from the ovary"), `bonus` adds the pumpkin, `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG, simplified).
// Sources: see brief.md (Colorado State Univ. Little Shop of Physics; McGill OSS).
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-12-02-banana-berry';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const PINK = '#e84a8a';
const STRAW = '#e8343c';
const RASP = '#d62f5c';
const BLACK = '#4b2a6b';
const BANANA = '#ffd23f';
const BANANA_INK = '#c98a00';
const PUMPKIN = '#f28c28';

const NEVER = 99999;
const DONE = -999;

// ---------- drawings (flat SVG, ours, simplified) ----------
type Kind = 'strawberry' | 'raspberry' | 'banana' | 'blackberry' | 'pumpkin' | 'bananaCut' | 'achene';

const RASP_ROWS: [number, number][] = [[56, 3], [84, 4], [112, 4], [140, 3], [166, 2], [188, 1]];
const BLACK_ROWS: [number, number][] = [[50, 3], [76, 4], [102, 5], [128, 4], [154, 3], [178, 2]];
const STRAW_SEEDS: [number, number][] = [[70, 82], [100, 78], [130, 82], [52, 106], [84, 104], [116, 104], [148, 106], [66, 132], [100, 130], [134, 132], [82, 156], [118, 156], [100, 176]];
const RING_SEED = 9; // the seed the magnifier zooms on (134, 132)

const bump = (f: number, s: number, d = 10) => (f >= s && f < s + d ? Math.sin(((f - s) / d) * Math.PI) : 0);

const Cluster: React.FC<{ rows: [number, number][]; step: number; r: number; fill: string; hi: string; f: number; pulse: number }> = ({ rows, step, r, fill, hi, f, pulse }) => {
  let k = 0;
  return (
    <>
      {rows.flatMap(([y, n]) =>
        Array.from({ length: n }, (_, j) => {
          const x = 100 + (j - (n - 1) / 2) * step;
          const rr = r * (1 + 0.28 * bump(f, pulse + k++ * 2, 12));
          return (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r={rr} fill={fill} />
              <circle cx={x - rr * 0.32} cy={y - rr * 0.32} r={rr * 0.26} fill={hi} />
            </g>
          );
        }),
      )}
    </>
  );
};

const Fruit: React.FC<{ kind: Kind; h: number; f?: number; pulse?: number; ring?: number }> = ({ kind, h, f = 0, pulse = NEVER, ring = 0 }) => (
  <svg width={h} height={h} viewBox="0 0 200 200" style={{ display: 'block', overflow: 'visible' }}>
    {kind === 'strawberry' && (
      <>
        <path d="M100 194 C50 162 20 112 28 78 C36 48 70 44 100 56 C130 44 164 48 172 78 C180 112 150 162 100 194 Z" fill={STRAW} />
        {STRAW_SEEDS.map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={3.6} ry={6} fill="#ffd65a" />
        ))}
        {ring > 0.01 && <circle cx={STRAW_SEEDS[RING_SEED][0]} cy={STRAW_SEEDS[RING_SEED][1]} r={14} fill="none" stroke={C.ink} strokeWidth={4} opacity={ring} />}
        {[-64, -30, 0, 30, 64].map((a) => (
          <ellipse key={a} cx={100} cy={40} rx={10} ry={24} fill="#2fa84f" transform={`rotate(${a} 100 58)`} />
        ))}
        <rect x={95} y={12} width={10} height={30} rx={5} fill="#27994a" />
      </>
    )}
    {kind === 'raspberry' && (
      <>
        <Cluster rows={RASP_ROWS} step={30} r={17} fill={RASP} hi="rgba(255,255,255,0.35)" f={f} pulse={pulse} />
        {[-50, -16, 16, 50].map((a) => (
          <ellipse key={a} cx={100} cy={26} rx={8} ry={20} fill="#2fa84f" transform={`rotate(${a} 100 40)`} />
        ))}
        <rect x={96} y={4} width={8} height={24} rx={4} fill="#27994a" />
      </>
    )}
    {kind === 'blackberry' && (
      <>
        <Cluster rows={BLACK_ROWS} step={28} r={16} fill={BLACK} hi="rgba(190,160,240,0.55)" f={f} pulse={pulse} />
        {[-46, -14, 14, 46].map((a) => (
          <ellipse key={a} cx={100} cy={22} rx={7} ry={18} fill="#2fa84f" transform={`rotate(${a} 100 34)`} />
        ))}
        <rect x={96} y={0} width={8} height={22} rx={4} fill="#27994a" />
      </>
    )}
    {kind === 'banana' && (
      <>
        <path d="M34 42 C24 112 70 174 150 178 C172 179 186 172 190 162 C150 164 92 142 66 66 C62 52 58 42 52 36 Z" fill={BANANA} stroke="#e3a700" strokeWidth={5} strokeLinejoin="round" />
        <path d="M46 60 C58 120 104 158 166 168" stroke="#f0b400" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M34 42 L36 16 L52 18 L52 36 Z" fill="#7a8c2a" />
        <circle cx={190} cy={162} r={6} fill="#5a3b24" />
      </>
    )}
    {kind === 'bananaCut' && (
      <>
        <circle cx={100} cy={100} r={94} fill={BANANA} stroke="#e3a700" strokeWidth={5} />
        <circle cx={100} cy={100} r={78} fill="#fff4c7" />
        {[0, 120, 240].map((a) => (
          <rect key={a} x={97} y={74} width={6} height={26} rx={3} fill="#eadb9a" transform={`rotate(${a} 100 100)`} />
        ))}
      </>
    )}
    {kind === 'pumpkin' && (
      <>
        <ellipse cx={100} cy={120} rx={90} ry={68} fill={PUMPKIN} />
        <ellipse cx={100} cy={120} rx={58} ry={68} fill="#f79a3a" stroke="#d9731a" strokeWidth={3} />
        <ellipse cx={100} cy={120} rx={24} ry={68} fill="#fbaa4c" stroke="#d9731a" strokeWidth={3} />
        <path d="M92 58 L94 28 L112 24 L108 58 Z" fill="#4f7a2a" />
        <ellipse cx={130} cy={44} rx={22} ry={10} fill="#2fa84f" transform="rotate(-20 130 44)" />
      </>
    )}
    {kind === 'achene' && (
      <>
        <path d="M100 26 C142 76 152 140 100 174 C48 140 58 76 100 26 Z" fill="#f3cf4a" stroke="#c9a01e" strokeWidth={5} />
        <ellipse cx={100} cy={122} rx={22} ry={32} fill="#b88a1e" />
      </>
    )}
  </svg>
);

// Flower diagram (side view): petals, the ovary at the base (highlight), seeds inside it. viewBox 400x480.
const FW = 400;
const FH = 480;
const Flower: React.FC<{ h: number; ovary: number; seeds: number }> = ({ h, ovary, seeds }) => (
  <svg width={(h * FW) / FH} height={h} viewBox={`0 0 ${FW} ${FH}`} style={{ display: 'block', overflow: 'visible' }}>
    <path d="M200 480 C198 420 202 380 200 340" stroke="#2fa84f" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M200 430 C170 400 140 404 122 396 C140 432 176 438 200 430 Z" fill="#2fa84f" />
    <ellipse cx={200} cy={170} rx={42} ry={96} fill="#f07aa8" />
    <ellipse cx={112} cy={224} rx={46} ry={104} fill={PINK} transform="rotate(-40 112 224)" />
    <ellipse cx={288} cy={224} rx={46} ry={104} fill={PINK} transform="rotate(40 288 224)" />
    {[[150, 150], [170, 130], [230, 130], [250, 150]].map(([x, y]) => (
      <g key={x}>
        <path d={`M200 290 L${x} ${y}`} stroke="#f2d27a" strokeWidth={5} />
        <ellipse cx={x} cy={y} rx={9} ry={6} fill="#ffc933" />
      </g>
    ))}
    <rect x={194} y={170} width={12} height={90} rx={6} fill="#9bd36b" />
    <circle cx={200} cy={166} r={15} fill="#8cc35c" />
    {ovary > 0.01 && <ellipse cx={200} cy={290} rx={60} ry={62} fill={C.amber} opacity={0.3 * ovary} />}
    <ellipse cx={200} cy={290} rx={42} ry={44} fill={ovary > 0.5 ? C.amber : '#a6d97a'} stroke={ovary > 0.5 ? '#c97f00' : '#7cb64f'} strokeWidth={5} />
    {[[186, 276], [214, 276], [186, 304], [214, 304]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={8 * Math.min(1, Math.max(0, seeds * 4 - i))} fill="#fff" />
    ))}
    <ellipse cx={200} cy={334} rx={48} ry={15} fill="#27994a" />
  </svg>
);

// ---------- the four chips (bank order) ----------
const FRUITS: { kind: Kind; label: string; color: string }[] = [
  { kind: 'strawberry', label: 'Strawberry', color: STRAW },
  { kind: 'raspberry', label: 'Raspberry', color: RASP },
  { kind: 'banana', label: 'Banana', color: BANANA_INK },
  { kind: 'blackberry', label: 'Blackberry', color: BLACK },
];

const Mark: React.FC<{ ok: boolean; p: number; size?: number }> = ({ ok, p, size = 68 }) =>
  p > 0.01 ? (
    <div style={{ position: 'absolute', right: -16, top: -16, width: size, height: size, borderRadius: size / 2, background: ok ? C.green : C.red, color: '#fff', fontSize: size * 0.66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{ok ? '✓' : '✗'}</div>
  ) : null;

type ChipState = { x?: number; check?: number; dim?: number };

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; row?: boolean; drawH: number; font: number; scale?: number; st?: ChipState }> = ({ i, x, y, w, h, row, drawH, font, scale = 1, st = {} }) => {
  const f = useCurrentFrame();
  const c = FRUITS[i];
  const dim = st.dim ?? 0;
  const xP = st.x !== undefined && f >= st.x ? pop(f, st.x) : 0;
  const cP = st.check !== undefined && f >= st.check ? pop(f, st.check) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, zIndex: cP > 0 ? 2 : 1, scale: String(scale * (1 + 0.16 * bump(f, st.check ?? NEVER, 14))) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: C.card, borderRadius: row ? 30 : 36, border: `6px solid ${cP > 0.5 ? C.green : c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: row ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: row ? 14 : 6, opacity: 1 - 0.6 * dim }}>
        <Fruit kind={c.kind} h={drawH} />
        <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.label}</div>
      </div>
      <Mark ok={false} p={xP} size={row ? 60 : 72} />
      <Mark ok p={cP} size={row ? 60 : 100} />
    </div>
  );
};

const GX = [100, 520];
const GY = [530, 840];
const CW = 400;
const CH = 290;

const Grid: React.FC<{ appear: (i: number) => number; pulse?: (i: number) => number; st?: (i: number) => ChipState; o?: number }> = ({ appear, pulse = () => 1, st = () => ({}), o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {FRUITS.map((_, i) => {
        const x = GX[i % 2];
        const y = GY[Math.floor(i / 2)];
        const p = pop(f, appear(i));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${C.line}`, opacity: 1 - Math.min(1, p) }} />
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} drawH={160} font={58} st={st(i)} />}
          </div>
        );
      })}
    </div>
  );
};

// The compact 2x2 strip above the stage during aha / reveal (chips keep their bank order and size).
const SX = [30, 550];
const SY = [290, 416];
const Strip: React.FC<{ st: (i: number) => ChipState; o: number }> = ({ st, o }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {FRUITS.map((_, i) => (
        <Chip key={i} i={i} x={SX[i % 2]} y={SY[Math.floor(i / 2)]} w={500} h={112} row drawH={84} font={56} st={st(i)} />
      ))}
    </div>
  ) : null;

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>Fun Science</div>
  </div>
);

const Headline: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <Text x={540} y={385} w={1040} size={90} weight={900} align="center" style={{ opacity: o, whiteSpace: 'nowrap' }}>Which one is a berry?</Text>
);

const SETTLE = 4; // frames between the cards settling in

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const settle = (i: number) => 0.92 + 0.08 * pop(f, SETTLE * i);
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={30} origin="540px 840px">
        <Grid appear={() => DONE} pulse={settle} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {FRUITS.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
      <PushIn frames={1} origin="540px 840px">
        <Grid appear={() => DONE} pulse={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text="Comment your guess!" choices={4} y={1150} />
    </>
  );
};

// ---------- aha ----------
const Lbl: React.FC<{ x: number; y: number; w: number; o: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, w, o, align = 'left', children }) =>
  o > 0.01 ? (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, opacity: Math.min(1, o), transform: `translateY(${(1 - Math.min(1, o)) * 14}px)`, lineHeight: 1.1 }}>{children}</div>
  ) : null;

const Pop: React.FC<{ x: number; y: number; s: number; origin?: string; children: React.ReactNode }> = ({ x, y, s, origin = '50% 50%', children }) =>
  s > 0.01 ? <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: origin }}>{children}</div> : null;

const Note: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 1288, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>{text}</div>
);

// aha timings (frames in the scene; lines start 0 / 143 / 315 / 456)
const A_CARD = 4;
const A_FLOWER = 10;
const A_PETALS = 38;
const A_OVARY = 72;
const A_SEEDS = 116;
const A_L1 = 143;
const A_STRAW = 148;
const A_RED = 168;
const A_BASE = 204;
const A_SEED = 226;
const A_TINY = 278;
const A_X0 = 292;
const A_L2 = 315;
const A_RASP = 318;
const A_BLACK = 339;
const A_CLUSTER = 368;
const A_MANY = 388;
const A_NOT = 414;
const A_L3 = 456;
const A_DIM = 464;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = fadeTo(f, A_L1 - 4, 0, 8);
  const l1 = ease(f, A_L1, 6) * fadeTo(f, A_L2 - 3, 0, 8);
  const l2 = ease(f, A_L2, 6) * fadeTo(f, A_L3, 0, 8);
  const l3 = ease(f, A_L3, 8);
  const bar = ease(f, A_L1 - 4, 8) * fadeTo(f, A_L3, 0, 8);
  const zoom = 1 + 0.12 * ease(f, A_OVARY, 16);
  const stripSt = (i: number): ChipState => ({ x: i === 0 ? A_X0 : i === 1 ? A_NOT : i === 3 ? A_NOT + 4 : undefined });
  const gridSt = (i: number): ChipState => ({ x: i === 2 ? undefined : DONE, dim: i === 2 ? 0 : ease(f, A_DIM, 10) });
  const ring = ease(f, A_SEED, 8);
  const tinyP = f >= A_TINY ? pop(f, A_TINY) : 0;
  return (
    <>
      <Strip st={stripSt} o={fadeTo(f, A_L3, 0, 8)} />

      {/* rule card (L0) -> rule bar (L1, L2) */}
      {l0 > 0.01 && (
        <Pop x={60} y={566} s={pop(f, A_CARD)}>
          <div style={{ width: 960, boxSizing: 'border-box', background: C.amber, color: '#fff', borderRadius: 32, padding: '20px 30px', fontSize: 62, fontWeight: 900, lineHeight: 1.12, textAlign: 'center', opacity: l0, boxShadow: '0 12px 30px rgba(245,159,10,0.30)' }}>
            Berry = flesh grows from<br />the flower's OVARY
          </div>
        </Pop>
      )}
      {bar > 0.01 && (
        <div style={{ position: 'absolute', left: 60, top: 562, width: 960, boxSizing: 'border-box', background: C.amber, color: '#fff', borderRadius: 26, padding: '8px 20px', fontSize: 56, fontWeight: 900, textAlign: 'center', opacity: bar }}>
          Berry = flesh from the OVARY
        </div>
      )}

      {/* L0: the flower diagram */}
      {l0 > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: l0, transform: `scale(${zoom})`, transformOrigin: '620px 1074px' }}>
          <Pop x={424} y={790} s={pop(f, A_FLOWER)} origin="50% 100%">
            <Flower h={470} ovary={ease(f, A_OVARY, 8)} seeds={ease(f, A_SEEDS, 12)} />
          </Pop>
          <Lbl x={790} y={812} w={250} o={ease(f, A_PETALS, 10)}>
            <div style={{ fontSize: 58, fontWeight: 900, color: PINK }}>petals</div>
          </Lbl>
          <Lbl x={50} y={1010} w={420} o={ease(f, A_OVARY, 10)} align="right">
            <div style={{ fontSize: 72, fontWeight: 900, color: C.amber }}>ovary</div>
            {f >= A_SEEDS && <div style={{ fontSize: 46, fontWeight: 800, color: C.ink, opacity: ease(f, A_SEEDS, 10) }}>holds the seeds</div>}
          </Lbl>
          {f >= A_OVARY && <div style={{ position: 'absolute', left: 482, top: 1071, width: 86 * ease(f, A_OVARY, 10), height: 7, borderRadius: 4, background: C.amber }} />}
          <Note text="Simplified drawing" />
        </div>
      )}

      {/* L1: the strawberry */}
      {l1 > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: l1 }}>
          <Pop x={60} y={690} s={pop(f, A_STRAW) * (1 + 0.08 * bump(f, A_RED, 14))} origin="50% 60%">
            <Fruit kind="strawberry" h={450} ring={ring} />
          </Pop>
          <Lbl x={540} y={676} w={500} o={ease(f, A_BASE, 10)}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.ink }}>red part grows from</div>
            <div style={{ fontSize: 64, fontWeight: 900, color: STRAW }}>the BASE of</div>
            <div style={{ fontSize: 64, fontWeight: 900, color: STRAW }}>the flower</div>
          </Lbl>
          {f >= A_SEED && (
            <>
              <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: ring }}>
                <line x1={60 + (134 / 200) * 450 + 14} y1={690 + (132 / 200) * 450 + 8} x2={640} y2={1000} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
              </svg>
              <Pop x={610} y={900} s={pop(f, A_SEED)} origin="20% 50%">
                <div style={{ width: 280, height: 280, borderRadius: 140, background: '#fff', border: `8px solid ${C.ink}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 30px rgba(30,40,80,0.15)' }}>
                  <Fruit kind="achene" h={210} />
                </div>
              </Pop>
            </>
          )}
          {tinyP > 0.01 && (
            <Pop x={480} y={1196} s={tinyP}>
              <div style={{ width: 440, textAlign: 'center' }}>
                <span style={{ background: STRAW, color: '#fff', borderRadius: 24, padding: '4px 26px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>a tiny fruit!</span>
              </div>
            </Pop>
          )}
        </div>
      )}

      {/* L2: raspberry + blackberry = clusters of tiny fruits */}
      {l2 > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: l2 }}>
          {([[A_RASP, 'raspberry', 90, A_NOT], [A_BLACK, 'blackberry', 520, A_NOT + 4]] as [number, Kind, number, number][]).map(([s, kind, x, xAt]) =>
            f >= s ? (
              <Pop key={kind} x={x} y={680} s={pop(f, s)} origin="50% 100%">
                <div style={{ position: 'relative' }}>
                  <Fruit kind={kind} h={390} f={f} pulse={A_CLUSTER + (kind === 'blackberry' ? 6 : 0)} />
                  <Mark ok={false} p={f >= xAt ? pop(f, xAt) : 0} size={96} />
                </div>
              </Pop>
            ) : null,
          )}
          <Lbl x={60} y={1110} w={860} o={ease(f, A_MANY, 10)} align="center">
            <span style={{ background: RASP, color: '#fff', borderRadius: 26, padding: '6px 34px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap' }}>many tiny fruits</span>
          </Lbl>
          <Note text="Simplified drawings" />
        </div>
      )}

      {/* L3: back to the big grid, three crossed out */}
      {l3 > 0.01 && (
        <>
          <Headline o={l3} />
          <Grid appear={() => DONE} st={gridSt} o={l3} />
        </>
      )}

      <Sfx at={A_CARD} src={SFX.click} volume={0.25} />
      <Sfx at={A_FLOWER} src={SFX.whoosh} volume={0.22} />
      <Sfx at={A_PETALS} src={SFX.click} volume={0.25} />
      <Sfx at={A_OVARY} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_SEEDS} src={SFX.click} volume={0.28} />
      <Sfx at={A_L1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_BASE} src={SFX.click} volume={0.28} />
      <Sfx at={A_SEED} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_TINY} src={SFX.click} volume={0.28} />
      <Sfx at={A_X0} src={SFX.click} volume={0.3} />
      <Sfx at={A_L2} src={SFX.whoosh} volume={0.25} />
      <Sfx at={A_RASP} src={SFX.click} volume={0.25} />
      <Sfx at={A_BLACK} src={SFX.click} volume={0.25} />
      <Sfx at={A_MANY} src={SFX.click} volume={0.28} />
      <Sfx at={A_NOT} src={SFX.click} volume={0.3} />
      <Sfx at={A_NOT + 4} src={SFX.click} volume={0.3} />
      <Sfx at={A_L3} src={SFX.whoosh} volume={0.25} />
      <Sfx at={scene.frames - 31 + R_HIT} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const R_HIT = 6; // "The banana!": "banana" starts ~0.2 s into the line
const R_OUT = 30;
const R_BANANA = 34;
const R_CUT = 50;
const R_OVARY = 76;
const R_BERRY = 112;

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const straw = at(scene, 1, 0.6);
  const gridO = fadeTo(f, R_OUT, 0, 8);
  const stage = ease(f, R_OUT, 8) * fadeTo(f, l1 - 2, 0, 8);
  const sum = ease(f, l1, 8);
  const gridSt = (i: number): ChipState => (i === 2 ? { check: R_HIT } : { x: DONE, dim: 1 });
  const stripSt = (i: number): ChipState => (i === 2 ? { check: DONE } : { x: DONE, dim: 1 });
  return (
    <>
      {gridO > 0.01 && (
        <>
          <Headline o={gridO} />
          <Grid appear={() => DONE} st={gridSt} o={gridO} />
        </>
      )}
      <Strip st={stripSt} o={ease(f, R_OUT, 8)} />
      {stage > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: stage }}>
          <Pop x={70} y={600} s={pop(f, R_BANANA)} origin="50% 50%">
            <Fruit kind="banana" h={420} />
          </Pop>
          {f >= R_CUT && (
            <Pop x={580} y={640} s={pop(f, R_CUT)} origin="50% 50%">
              <Fruit kind="bananaCut" h={320} />
            </Pop>
          )}
          <Lbl x={60} y={1010} w={860} o={ease(f, R_OVARY, 10)} align="center">
            <div style={{ fontSize: 60, fontWeight: 800, color: C.ink }}>soft flesh</div>
            <div style={{ fontSize: 72, fontWeight: 900, color: C.amber }}>from the OVARY</div>
          </Lbl>
          {f >= R_BERRY && (
            <Pop x={60} y={1192} s={pop(f, R_BERRY)}>
              <div style={{ width: 860, textAlign: 'center' }}>
                <span style={{ background: C.green, color: '#fff', borderRadius: 28, padding: '4px 36px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(33,196,93,0.35)' }}>a berry ✓</span>
              </div>
            </Pop>
          )}
        </div>
      )}
      {sum > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: sum }}>
          {([[l1 + 3, 'banana', 'Banana', 'berry ✓', C.green, 650], [straw, 'strawberry', 'Strawberry', 'not a berry ✗', C.red, 960]] as [number, Kind, string, string, string, number][]).map(([s, kind, name, verdict, col, y]) =>
            f >= s ? (
              <Pop key={kind} x={60} y={y} s={pop(f, s)} origin="20% 50%">
                <div style={{ width: 860, height: 270, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `7px solid ${col}`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
                  <Fruit kind={kind} h={210} />
                  <div style={{ lineHeight: 1.08 }}>
                    <div style={{ fontSize: 60, fontWeight: 800, color: C.ink }}>{name}</div>
                    <div style={{ fontSize: 76, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{verdict}</div>
                  </div>
                </div>
              </Pop>
            ) : null,
          )}
        </div>
      )}
      <Sfx at={R_OUT} src={SFX.whoosh} volume={0.22} />
      <Sfx at={R_CUT} src={SFX.click} volume={0.28} />
      <Sfx at={R_OVARY} src={SFX.click} volume={0.28} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.22} />
      <Sfx at={straw} src={SFX.click} volume={0.28} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={820} start={chime} seed={8} />
    </>
  );
};

// ---------- bonus: pumpkins are berries too ----------
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pk = at(scene, 0, 0.55); // "pumpkins"
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center' }}>
        <div style={{ transform: `scale(${pop(f, 0)})`, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 64, fontWeight: 900 }}>Bonus fact</div>
      </div>
      <Text x={540} y={430} w={1000} size={64} weight={800} align="center" color={C.muted} style={{ opacity: ease(f, 22, 10) }}>to a botanist…</Text>
      <Pop x={80} y={620} s={pop(f, 2)} origin="50% 50%">
        <Fruit kind="banana" h={380} />
      </Pop>
      <Lbl x={60} y={1030} w={440} o={ease(f, 4, 8)} align="center">
        <span style={{ fontSize: 66, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>berry ✓</span>
      </Lbl>
      {f >= pk && (
        <Pop x={530} y={640} s={pop(f, pk)} origin="50% 100%">
          <Fruit kind="pumpkin" h={370} />
        </Pop>
      )}
      <Lbl x={480} y={1030} w={440} o={ease(f, pk + 8, 8)} align="center">
        <span style={{ fontSize: 66, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>berry too ✓</span>
      </Lbl>
      <Note text="Simplified drawings, not to scale" />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={pk} src={SFX.click} volume={0.3} />
      <Sfx at={pk + 8} src={SFX.click} volume={0.25} />
    </>
  );
};

// End: back to the hook's grid so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Headline />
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
    <Text x={540} y={385} w={1060} size={94} weight={900} align="center" style={{ lineHeight: 1.05, whiteSpace: 'nowrap' }}>Which one is a berry?</Text>
    {FRUITS.map((_, i) => (
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[620, 1000][Math.floor(i / 2)]} w={460} h={340} drawH={190} font={64} />
    ))}
  </AbsoluteFill>
);
