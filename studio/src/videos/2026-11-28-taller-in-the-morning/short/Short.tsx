// Fun Science short #4 "Taller in the morning?" (1080x1920, ~41 s, short-only: no long video).
// Guess-first: the hook shows four equal chips (bank order: same, +2 cm morning, +2 cm night, +10 cm morning). `aha` builds a
// simplified spine (bones + discs); by day body weight presses the discs thinner and water seeps out (most of it in the first
// hour: Tyrrell 1985, 54%), at night they soak it back up. `reveal`: a zoomed ruler (to scale) with the morning and bedtime
// head lines 2 cm apart (adult mean 19.3 mm = 1.1%). `bonus`: astronauts up to 3% taller in space. `end` loops to the hook.
// Drawings are ours (flat SVG). Sources: brief.md.
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO } from '../../../lib/fonts';

export const SLUG = '2026-11-28-taller-in-the-morning';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const BONE = '#f3ead8';
const BONE_EDGE = '#c9b48a';
const DISC = '#7fb6ff';
const WATER = '#3c83f6';
const SUN = '#ffc933';
const NIGHT = '#141a33';

// ---------- icons ----------
const Sun: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ display: 'block', overflow: 'visible' }}>
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-5} y={-48} width={10} height={18} rx={5} fill={SUN} transform={`rotate(${i * 45})`} />)}
    <circle r={26} fill={SUN} />
  </svg>
);
const Moon: React.FC<{ s: number; color?: string }> = ({ s, color = '#8a7cf0' }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ display: 'block', overflow: 'visible' }}>
    <path d="M10 -40 A40 40 0 1 0 38 20 A32 32 0 1 1 10 -40 Z" fill={color} />
  </svg>
);

// ---------- hook chips ----------
const CHIPS: { icon: 'same' | 'sun' | 'moon'; big: string; small: string; color: string }[] = [
  { icon: 'same', big: 'Same', small: 'height', color: C.muted },
  { icon: 'sun', big: '+2 cm', small: 'in the morning', color: '#d08a1e' },
  { icon: 'moon', big: '+2 cm', small: 'at night', color: C.violet },
  { icon: 'sun', big: '+10 cm', small: 'in the morning', color: C.red },
];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font: number; check?: boolean }> = ({ i, x, y, w, h, scale = 1, font, check }) => {
  const c = CHIPS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${c.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, scale: String(scale) }}>
      <div style={{ height: font * 0.9, display: 'flex', alignItems: 'center' }}>
        {c.icon === 'sun' ? <Sun s={font * 0.85} /> : c.icon === 'moon' ? <Moon s={font * 0.85} /> : <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>=</div>}
      </div>
      <div style={{ fontSize: font, fontWeight: 900, color: c.color, lineHeight: 1 }}>{c.big}</div>
      <div style={{ fontSize: font * 0.45, fontWeight: 800, color: C.muted, lineHeight: 1 }}>{c.small}</div>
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
            {p > 0.01 && <Chip i={i} x={x} y={y} w={CW} h={CH} scale={p * pulse(i)} font={88} />}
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
const HEADLINE = 'Morning vs bedtime?';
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

// ---------- the spine (simplified: 10 bones, 9 discs; disc squeeze exaggerated, labelled) ----------
const SX = 330; // spine centre x
const BASE = 1150; // bottom of the stack
const BONE_H = 46;
const N = 10;
const D_FULL = 24;
const D_DAY = 12;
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
const topY = (d: number) => BASE - N * BONE_H - (N - 1) * d;

const Spine: React.FC<{ f: number; build: number; d: number; drops?: number; dropsIn?: number; weight?: number; morning?: number; stretch?: number }> = ({ f, build, d, drops = -1, dropsIn = -1, weight = 0, morning = 0, stretch = 1 }) => {
  const items: React.ReactNode[] = [];
  let y = BASE;
  for (let i = 0; i < N; i++) {
    const p = pop(f, build + i * 3);
    y -= BONE_H;
    if (p > 0.01) {
      items.push(
        <div key={`b${i}`} style={{ position: 'absolute', left: SX - 95, top: y, width: 190, height: BONE_H, background: BONE, border: `5px solid ${BONE_EDGE}`, borderRadius: 16, boxSizing: 'border-box', transform: `scale(${p})` }}>
          <div style={{ position: 'absolute', right: -46, top: 8, width: 48, height: 20, background: BONE, border: `5px solid ${BONE_EDGE}`, borderLeft: 'none', borderRadius: '0 10px 10px 0', boxSizing: 'border-box' }} />
        </div>,
      );
    }
    if (i < N - 1) {
      const dd = d * stretch;
      y -= dd;
      const q = pop(f, build + i * 3 + 2);
      if (q > 0.01) {
        items.push(
          <div key={`d${i}`} style={{ position: 'absolute', left: SX - 80, top: y + 2, width: 160, height: Math.max(4, dd - 4), background: DISC, borderRadius: 999, opacity: q }} />,
        );
        // water drops seeping out (day) or back in (night)
        const t = drops >= 0 ? (f - drops - i * 2) / 40 : dropsIn >= 0 ? 1 - (f - dropsIn - i * 2) / 40 : -1;
        if (t > 0 && t < 1) {
          for (const side of [-1, 1]) {
            items.push(<div key={`w${i}${side}`} style={{ position: 'absolute', left: SX + side * (90 + 70 * t) - 9, top: y + dd / 2 - 9, width: 18, height: 18, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: WATER, opacity: Math.min(1, (1 - t) * 3, t * 4) }} />);
          }
        }
      }
    }
  }
  const top = y;
  const mTop = topY(D_FULL);
  return (
    <>
      {morning > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: SX - 150, width: 430, top: mTop - 3, borderTop: `6px dashed ${'#d08a1e'}`, opacity: morning }} />
          <div style={{ position: 'absolute', left: SX + 150, top: mTop - 62, display: 'flex', alignItems: 'center', gap: 10, opacity: morning }}><Sun s={48} /><span style={{ fontSize: 40, fontWeight: 900, color: '#d08a1e' }}>morning</span></div>
        </>
      )}
      {items}
      {weight > 0.01 && [-50, 0, 50].map((dx) => (
        <svg key={dx} width={60} height={110} viewBox="0 0 60 110" style={{ position: 'absolute', left: SX + dx - 30, top: top - 120 + 10 * Math.sin(f / 5), opacity: weight }}>
          <rect x={22} y={0} width={16} height={70} rx={6} fill={C.muted} />
          <path d="M4 66 L56 66 L30 104 Z" fill={C.muted} />
        </svg>
      ))}
    </>
  );
};

// small graph: height vs hours out of bed, most of the loss in the first hour (54%, Tyrrell 1985); simplified curve
const TAU = -1 / Math.log(1 - 0.54); // h, so that 54% of the loss is gone after 1 h
const Graph: React.FC<{ p: number; o: number }> = ({ p, o }) => {
  const W = 420;
  const H = 260;
  const pts = Array.from({ length: 49 }, (_, k) => {
    const t = (k / 48) * 16;
    const loss = 1 - Math.exp(-t / TAU);
    return [40 + (t / 16) * (W - 60), 30 + loss * (H - 80)] as const;
  });
  const shown = pts.slice(0, Math.max(2, Math.round(p * pts.length)));
  return (
    <div style={{ position: 'absolute', left: 580, top: 560, width: W + 40, opacity: o }}>
      <div style={{ background: '#fff', borderRadius: 30, padding: 16, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
          <rect x={40} y={20} width={(1 / 16) * (W - 60)} height={H - 60} fill={SUN} opacity={0.35} />
          <path d={`M40 16 V${H - 40} H${W - 16}`} stroke={C.muted} strokeWidth="5" fill="none" />
          <path d={`M${shown.map(([x, y]) => `${x} ${y}`).join(' L')}`} stroke={C.red} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={W / 2 + 10} y={H - 8} textAnchor="middle" fontSize="30" fontWeight="800" fill={C.muted} fontFamily={NUNITO}>hours out of bed</text>
          <text x={14} y={H / 2} textAnchor="middle" fontSize="30" fontWeight="800" fill={C.muted} fontFamily={NUNITO} transform={`rotate(-90 14 ${H / 2})`}>height</text>
        </svg>
        <div style={{ fontSize: 40, fontWeight: 900, color: '#d08a1e', textAlign: 'center' }}>1st hour: about half</div>
      </div>
    </div>
  );
};

const Note: React.FC<{ o?: number; text?: string; dark?: boolean }> = ({ o = 1, text = 'Simplified drawing, squeeze exaggerated', dark }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 1288, textAlign: 'center', fontSize: 32, fontWeight: 700, color: dark ? '#aab3cc' : C.muted, opacity: o }}>{text}</div>
);

// Aha timings (lines start 0, 116, 236, 364, 466)
const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = kf(f, [[0, D_FULL], [130, D_FULL], [230, D_FULL - 0.54 * (D_FULL - D_DAY)], [350, D_DAY], [470, D_DAY], [540, D_FULL]]);
  const night = ease(f, 466, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 200, width: 1080, height: 1130, background: NIGHT, opacity: night * 0.9 }} />
      <Spine f={f} build={6} d={d} drops={244} dropsIn={476} weight={ease(f, 120, 10) * fadeTo(f, 460, 0, 10)} morning={ease(f, 130, 10)} />
      <div style={{ position: 'absolute', left: SX - 300, top: 480, width: 130, fontSize: 40, fontWeight: 900, color: BONE_EDGE, textAlign: 'right', opacity: ease(f, 30, 10) * fadeTo(f, 116, 0, 10) }}>bones</div>
      <div style={{ position: 'absolute', left: SX + 150, top: 760, fontSize: 40, fontWeight: 900, color: WATER, opacity: ease(f, 60, 10) * fadeTo(f, 116, 0, 10) }}>← squishy discs</div>
      <div style={{ position: 'absolute', left: 820, top: 300, opacity: ease(f, 118, 10) * fadeTo(f, 462, 0, 8) }}><Sun s={130} /></div>
      <div style={{ position: 'absolute', left: 830, top: 300, opacity: night }}><Moon s={120} color="#e6e2ff" /></div>
      <div style={{ position: 'absolute', left: 560, top: 600, fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, 130, 10) * fadeTo(f, 364, 0, 10) }}>body weight ↓</div>
      <Graph p={ease(f, 370, 50)} o={ease(f, 366, 10) * fadeTo(f, 466, 0, 10)} />
      <Note o={ease(f, 120, 10)} dark={night > 0.5} />
      {Array.from({ length: N }, (_, i) => i % 3 === 0 && <Sfx key={i} at={6 + i * 3} src={SFX.click} volume={0.22} />)}
      <Sfx at={118} src={SFX.whoosh} volume={0.22} />
      <Sfx at={244} src={SFX.click} volume={0.22} />
      <Sfx at={366} src={SFX.whoosh} volume={0.22} />
      <Sfx at={466} src={SFX.whoosh} volume={0.25} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal: a ruler zoomed in near the top of the head (to scale: 2 cm = 2 x CM px) ----------
const CM = 150; // px per cm on the zoomed ruler
const Ruler: React.FC<{ gap: number; bracket: number }> = ({ gap, bracket }) => {
  const y0 = 470; // morning line
  const y1 = y0 + gap * 2 * CM; // bedtime line
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 300, width: 150, height: 900, background: '#ffe9a8', border: '5px solid #d4b45a', borderRadius: 12, boxSizing: 'border-box' }}>
        {Array.from({ length: 61 }, (_, k) => {
          const y = 20 + k * (CM / 10) - 5;
          const big = k % 10 === 0;
          return <div key={k} style={{ position: 'absolute', right: 0, top: y, width: big ? 70 : k % 5 === 0 ? 46 : 28, height: big ? 5 : 3, background: '#7a6a3a' }} />;
        })}
      </div>
      <div style={{ position: 'absolute', left: 120, width: 760, top: y0 - 3, borderTop: '7px solid #d08a1e' }} />
      <div style={{ position: 'absolute', left: 300, top: y0 - 78, display: 'flex', alignItems: 'center', gap: 12 }}><Sun s={56} /><span style={{ fontSize: 50, fontWeight: 900, color: '#d08a1e' }}>top of head, morning</span></div>
      {gap > 0.01 && (
        <>
          <div style={{ position: 'absolute', left: 120, width: 760, top: y1 - 3, borderTop: `7px solid ${C.violet}` }} />
          <div style={{ position: 'absolute', left: 300, top: y1 + 14, display: 'flex', alignItems: 'center', gap: 12 }}><Moon s={52} /><span style={{ fontSize: 50, fontWeight: 900, color: C.violet }}>bedtime</span></div>
        </>
      )}
      {bracket > 0.01 && (
        <div style={{ position: 'absolute', left: 660, top: y0 + (y1 - y0) / 2 - 44, transform: `scale(${bracket})`, transformOrigin: '0% 50%' }}>
          <div style={{ background: '#d08a1e', color: '#fff', borderRadius: 24, padding: '4px 26px', fontSize: 64, fontWeight: 900 }}>≈ 2 cm</div>
        </div>
      )}
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.22); // "taller in the morning"
  const two = at(scene, 0, 0.78);
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  return (
    <>
      <Ruler gap={ease(f, 2, 18)} bracket={pop(f, two)} />
      {f >= hit && (
        <div style={{ position: 'absolute', left: 560, top: 850, transform: `scale(${pop(f, hit)})` }}>
          <Chip i={1} x={0} y={0} w={360} h={220} font={66} check />
        </div>
      )}
      {f >= l1 + 4 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1140, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, l1 + 4)})` }}>
          <div style={{ background: C.ink, color: '#fff', borderRadius: 24, padding: '6px 34px', fontSize: 58, fontWeight: 900 }}>≈ 1% of your height, daily</div>
        </div>
      )}
      <Note text="Ruler zoomed in, to scale" />
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      <Sfx at={hit} src={SFX.click} volume={0.3} />
      <Sfx at={two} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={700} y={700} start={chime} seed={14} />
      <Sfx at={l1 + 4} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- bonus: astronaut in space ----------
const Astronaut: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s * 1.4} viewBox="0 0 100 140" style={{ display: 'block' }}>
    <rect x={20} y={46} width={60} height={60} rx={20} fill="#f4f6fb" stroke="#c9cfdd" strokeWidth="4" />
    <circle cx={50} cy={30} r={26} fill="#f4f6fb" stroke="#c9cfdd" strokeWidth="4" />
    <rect x={32} y={18} width={36} height={24} rx={12} fill="#3a4a7a" />
    <rect x={26} y={100} width={18} height={36} rx={8} fill="#f4f6fb" stroke="#c9cfdd" strokeWidth="4" />
    <rect x={56} y={100} width={18} height={36} rx={8} fill="#f4f6fb" stroke="#c9cfdd" strokeWidth="4" />
    <rect x={4} y={52} width={18} height={40} rx={8} fill="#f4f6fb" stroke="#c9cfdd" strokeWidth="4" transform="rotate(20 13 52)" />
    <rect x={78} y={52} width={18} height={40} rx={8} fill="#f4f6fb" stroke="#c9cfdd" strokeWidth="4" transform="rotate(-20 87 52)" />
  </svg>
);

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = at(scene, 0, 0.82);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 200, width: 1080, height: 1130, background: NIGHT }} />
      {[[120, 380], [700, 300], [980, 520], [560, 960], [860, 1080], [300, 720], [430, 290], [1000, 840], [180, 1100]].map(([x, y], i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: y, width: 6, height: 6, borderRadius: 3, background: '#fff', opacity: 0.8 }} />
      ))}
      <div style={{ position: 'absolute', left: 300, top: 430, transform: `rotate(${-12 + 6 * Math.sin(f / 18)}deg) translateY(${10 * Math.sin(f / 14)}px) scaleY(${1 + 0.03 * ease(f, three - 10, 20)})`, transformOrigin: '50% 100%' }}>
        <Astronaut s={360} />
      </div>
      <Text x={540} y={280} w={1000} size={72} weight={900} align="center" color="#fff">In space…</Text>
      {f >= three && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1010, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, three)})` }}>
          <div style={{ background: SUN, color: C.ink, borderRadius: 24, padding: '6px 30px', fontSize: 64, fontWeight: 900 }}>up to 3% taller</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1150, textAlign: 'center', fontSize: 38, fontWeight: 800, color: '#aab3cc', opacity: ease(f, three + 10, 10) }}>back to normal on Earth</div>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={three} src={SFX.click} volume={0.3} />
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
      <Chip key={i} i={i} x={[70, 550][i % 2]} y={[620, 1000][Math.floor(i / 2)]} w={460} h={340} font={100} />
    ))}
  </AbsoluteFill>
);
