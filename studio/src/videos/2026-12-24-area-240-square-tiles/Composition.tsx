import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-area-240-square-tiles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const BIG = 1e9;
const g = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const v = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const SHORT = 'rgba(12, 194, 129, 0.35)';

// ---------- word cues ----------

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); `nth` = which match. Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return s.lines[i].from + Math.min(s.lines[i].frames - 4, ws[ws.length - 1][1] + 14);
};

// ---------- small helpers ----------

/** A full-stage layer that is visible from `show` until `hide` (frames in the scene), then `to`. */
const Grp: React.FC<{ show?: number; hide?: number; to?: number; children: React.ReactNode }> = ({ show = -BIG, hide = BIG, to = 0, children }) => {
  const f = useCurrentFrame();
  const o = (show < 0 ? 1 : ease(f, show, 10)) * (1 - ease(f, hide, 10) * (1 - to));
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

/** Parts on one baseline, each fading in when it is spoken. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean }> = ({ x, y, parts, size = 72, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 4, transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={fadeUp(f, s, 10)}><Tex tex={`{}${t}{}`} size={size} /></span>
      ))}
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; label: string; start: number; size?: number }> = ({ x, y, w = 130, h = 92, color, label, start, size = 60 }) => {
  const s = pop(useCurrentFrame(), start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontStyle: label === 'x' || label === 'y' ? 'italic' : 'normal', transform: `scale(${s})`, boxShadow: '0 6px 16px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
};

/** ✓ or ✗ in a circle, centred on (x, y). */
const Badge: React.FC<{ x: number; y: number; ok: boolean; start: number; r?: number }> = ({ x, y, ok, start, r = 30 }) => {
  const s = pop(useCurrentFrame(), start);
  if (s <= 0) return null;
  return (
    <svg width={2 * r} height={2 * r} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - r, top: y - r, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : C.red} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** One rectangle, as a number card (not a drawing): kept (✓) or crossed out (✗). */
const RectCard: React.FC<{ x: number; y: number; w: number; h?: number; size?: number; label: string; start: number; note?: string; noteAt?: number; okAt?: number; badAt?: number; badEnd?: number; glowAt?: number }> = ({
  x, y, w, h = 110, size = 60, label, start, note, noteAt = BIG, okAt = BIG, badAt = BIG, badEnd = BIG, glowAt = BIG,
}) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const bad = ease(f, badAt, 12) * (1 - ease(f, badEnd, 12));
  const ok = ease(f, okAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s})` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 24, boxSizing: 'border-box', background: bad > 0 ? '#fff0f0' : C.card, border: `${bad > 0 || ok > 0 ? 6 : 3}px solid ${bad > 0 ? C.red : ok > 0 ? C.green : C.line}`, boxShadow: `0 8px 24px rgba(30,40,80,0.09), 0 0 ${44 * ease(f, glowAt, 16)}px rgba(33,196,93,${0.6 * ease(f, glowAt, 16)})` }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', lineHeight: 1.25 }}>
        <div style={{ fontSize: size, fontWeight: 900, opacity: 1 - 0.45 * bad }}>{label}</div>
        {note && <div style={{ fontSize: 48, fontWeight: 800, color: badAt < BIG ? C.red : C.primary, opacity: ease(f, noteAt, 10) }}>{note}</div>}
      </div>
      {bad > 0 && (
        <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <line x1={w / 2 - size * 1.9} y1={note ? h * 0.52 : h - 22} x2={w / 2 - size * 1.9 + size * 3.8 * bad} y2={(note ? h * 0.52 : h - 22) - (note ? h * 0.36 : h - 44) * bad} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
      {bad > 0 && <Badge x={w - 8} y={8} ok={false} start={badAt} />}
      {ok > 0 && <Badge x={w - 8} y={8} ok start={okAt} />}
    </div>
  );
};

// ---------- the generic floor: 4 to 3 with "?" sides, off-scale on purpose (see verify.py) ----------

const FW = 8; // tiles along the drawn floor
const FH = 6;

/** `edges` = frame when tiles line up along both sides. x, y = the floor's own top-left corner; the "?" sit outside. */
const Floor: React.FC<{ x: number; y: number; w: number; edges?: number; legend?: string; start?: number }> = ({ x, y, w, edges = BIG, legend, start = 0 }) => {
  const f = useCurrentFrame();
  const t = w / FW;
  const h = t * FH;
  const corner = [[0, 0], [1, 0], [0, 1], [FW - 1, FH - 1], [FW - 2, FH - 1], [FW - 1, FH - 2]];
  const side = [[0, 0], [1, 0], [FW - 2, 0], [FW - 1, 0], [0, 1], [0, FH - 2], [0, FH - 1]];
  const e = ease(f, edges, 14);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, ...fadeUp(f, start) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={x} y={y} width={w} height={h} fill={C.card} />
        {corner.map(([i, j]) => <rect key={`c${i}-${j}`} x={x + i * t} y={y + j * t} width={t} height={t} fill={SHORT} stroke={C.primary} strokeWidth={3} opacity={0.6 * (1 - e)} />)}
        {e > 0 && side.map(([i, j]) => <rect key={`s${i}-${j}`} x={x + i * t} y={y + j * t} width={t} height={t} fill={SHORT} stroke={C.primary} strokeWidth={4} opacity={e} />)}
        {e > 0 && [-1, 0, 1].map((d) => (
          <g key={d} fill={C.primary} opacity={e}>
            <circle cx={x + w / 2 + d * t * 0.6} cy={y + t / 2} r={6} />
            <circle cx={x + t / 2} cy={y + h / 2 + d * t * 0.5} r={6} />
          </g>
        ))}
        <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={6} />
        {legend && <rect x={x + w / 2 - 170} y={y + h + 24} width={50} height={50} fill={SHORT} stroke={C.primary} strokeWidth={4} />}
      </svg>
      <Text x={x + w / 2} y={y - 74} w={80} size={56} weight={900} align="center">?</Text>
      <Text x={x - 42} y={y + h / 2 - 36} w={60} size={56} weight={900} align="center">?</Text>
      {legend && <Text x={x + w / 2 - 100} y={y + h + 18} w={360} size={48} weight={800} color={C.primary}>{legend}</Text>}
    </div>
  );
};

// ---------- the question ----------

type Marks = { sides?: number; area?: number; tile?: number; larger?: number; many?: number; same?: number };
const Prompt: React.FC<{ m?: Marks }> = ({ m = {} }) => (
  <div style={{ position: 'absolute', left: 60, top: 130, width: 1270, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(useCurrentFrame(), -4) }}>
    <Mark on={m.many ?? BIG}>How many rectangles</Mark> with <Mark on={m.sides ?? BIG}>whole-number sides</Mark><br />and <Mark on={m.area ?? BIG}>area <Tex tex="240" size={50} /> square cm</Mark> can be covered exactly by<br /><Mark on={m.tile ?? BIG}>square tiles of side <Tex tex="2" size={50} /> cm</Mark>, but <Mark on={m.larger ?? BIG}>not by any larger<br />square tiles</Mark> with whole-number sides?{' '}
    An <Tex tex="a" size={50} /> by <Tex tex="b" size={50} /><br />rectangle and a <Tex tex="b" size={50} /> by <Tex tex="a" size={50} /> rectangle <Mark on={m.same ?? BIG}>count as the same</Mark>.
  </div>
);

const CHOICES = ['1', '2', '3', '4', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulse?: number[]; hiAt?: number }> = ({ x, y, start = -4, pulse, hiAt = BIG }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 30, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => {
        const on = i === 3 && f >= hiAt;
        const p = pulse ? ease(f, pulse[i], 8) * (1 - ease(f, pulse[i] + 26, 10)) : 0;
        return (
          <div key={c} style={{ width: 190, boxSizing: 'border-box', textAlign: 'center', background: on ? C.green : C.card, color: on ? '#fff' : C.ink, border: `5px solid ${on ? C.green : p > 0 ? C.violet : 'transparent'}`, borderRadius: 20, padding: '6px 0', fontSize: 56, fontWeight: 900, transform: `scale(${1 + 0.08 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 48, marginRight: 18 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QFLOOR = { x: 1450, y: 210, w: 380 };

// ---------- scenes: the question ----------

const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const [X, Y, W] = [640, 215, 640];
  const t = W / FW;
  const H = t * FH;
  const B = 150; // the bigger tile: 4 fit, the 5th sticks out
  const big = wf(s, 0, 'bigger');
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={X} y={Y} width={W} height={H} fill={C.card} />
        {[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]].map(([i, j], k) => {
          const p = ease(f, 4 + k * 6, 14);
          return <rect key={k} x={X + i * t - 160 * (1 - p)} y={Y + j * t} width={t} height={t} fill={SHORT} stroke={C.primary} strokeWidth={4} opacity={p} />;
        })}
        <rect x={X} y={Y} width={W} height={H} fill="none" stroke={C.ink} strokeWidth={7} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={X + i * B} y={Y + H - B} width={B} height={B} fill="rgba(239,67,67,0.16)" stroke={C.red} strokeWidth={i === 4 ? 8 : 4} opacity={ease(f, big + i * 3, 10) * (i === 4 ? 1 : 0.45)} />
        ))}
      </svg>
      <Text x={X + W / 2} y={Y - 80} w={80} size={60} weight={900} align="center">?</Text>
      <Text x={X - 50} y={Y + H / 2 - 40} w={60} size={60} weight={900} align="center">?</Text>
      <Badge x={X - 60} y={Y + 40} ok start={wf(s, 0, 'perfectly')} r={38} />
      <Badge x={X + 5 * B + 60} y={Y + H - B / 2} ok={false} start={wf(s, 0, "don't")} r={38} />
      <Text x={960} y={725} w={1200} size={64} weight={900} align="center" style={fadeUp(f, wf(s, 0, 'which floors'))}>Which floors work?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const turn = ease(f, wf(s, 3, 'turning'), 40);
  return (
    <>
      <Prompt m={{ sides: wf(s, 1, 'whole number'), area: wf(s, 1, 'area'), tile: wf(s, 2, 'square tiles'), larger: wf(s, 2, 'no larger'), many: wf(s, 3, 'how many'), same: wf(s, 3, 'turning') }} />
      <ChoiceRow x={150} y={730} pulse={['a', 'b', 'c', 'd', 'e'].map((w) => wf(s, 4, w))} />
      <Floor {...QFLOOR} legend="side 2 cm" />
      <Grp show={wf(s, 3, 'turning')}>
        {[0, turn].map((t, i) => <div key={i} style={{ position: 'absolute', left: 1390 + i * 200, top: 634, width: 130, height: 80, boxSizing: 'border-box', border: `6px solid ${C.violet}`, background: C.violetSoft, transform: `rotate(${90 * t}deg)` }} />)}
        <Text x={1555} y={642} w={60} size={48} weight={900} color={C.violet} align="center">=</Text>
        <Text x={1735} y={642} w={150} size={48} weight={900} color={C.violet}>same</Text>
      </Grp>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <Prompt />
    <ChoiceRow x={150} y={730} />
    <Floor {...QFLOOR} legend="side 2 cm" edges={wf(s, 0, 'goes evenly')} />
    <Text x={1380} y={596} w={500} size={48} weight={900} color={C.primary} style={fadeUp(useCurrentFrame(), wf(s, 0, 'into both'))}>goes into both sides</Text>
    <Check x={1380} y={670} start={wf(s, 1, 'two')}><span style={{ fontSize: 48, whiteSpace: 'nowrap' }}>2 goes into both</span></Check>
    <Check x={1380} y={750} start={wf(s, 1, 'nothing')}><span style={{ fontSize: 48, whiteSpace: 'nowrap' }}>nothing bigger</span></Check>
  </>
);

/** Countdown ring at 76 % (its heading stays 48 px) so the figure fits above it. */
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 1640, top: 640, transform: 'scale(0.76)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={0} y={0} tick={TICK} />
  </div>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Prompt />
    <ChoiceRow x={150} y={730} />
    <Floor x={1500} y={185} w={320} />
    <Ring scene={scene} />
  </>
);

// ---------- Solution 1 ----------

const RECTS: [number, number][] = [[2, 120], [4, 60], [6, 40], [8, 30], [10, 24], [12, 20]];
const lab = (i: number) => `${RECTS[i][0]} × ${RECTS[i][1]}`;
const CW = 540;
const CH = 230;
const gx = (i: number) => 100 + (i % 3) * 590;
const gy = (i: number) => 140 + Math.floor(i / 3) * 265;

const Sol1List: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L1 = s.lines[1].from;
  const L3 = s.lines[3].from;
  const cards = [wf(s, 3, 'two'), wf(s, 3, 'four'), wf(s, 3, 'six'), wf(s, 4, 'eight'), wf(s, 4, 'ten'), wf(s, 4, 'twelve')];
  const no14 = wf(s, 4, 'fourteen');
  const shown = [wf(s, 1, 'two'), wf(s, 1, 'four'), wf(s, 1, 'six'), cards[3], cards[4], cards[5], no14, wf(s, 2, 'sixteen')];
  const dots = wf(s, 1, 'so on');
  return (
    <>
      <Grp hide={L3 - 6}>
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 160, textAlign: 'center', fontSize: 64, fontWeight: 900, ...fadeUp(f, wf(s, 0, 'greatest')) }}>
          <span style={{ color: C.primary }}>greatest common factor</span> of the sides<span style={{ opacity: ease(f, wf(s, 0, 'two', 1), 8) }}> = 2</span>
        </div>
        <Text x={960} y={300} w={1500} size={60} weight={800} align="center" style={fadeUp(f, wf(s, 1, 'both sides'))}>both sides are even</Text>
        <Eq x={960} y={430} center size={80} parts={[[T`16 \times 16`, wf(s, 2, 'sixteen', 1)], ['= 256', wf(s, 2, 'two hundred')], [T`\textcolor{#ef4343}{> 240}`, wf(s, 2, 'two hundred') + 24]]} />
      </Grp>
      <Grp hide={L1 - 4}><Floor x={760} y={360} w={440} edges={0} legend="side 2 cm" /></Grp>
      {RECTS.map((_, i) => <RectCard key={i} x={gx(i)} y={gy(i)} w={CW} h={CH} size={84} label={lab(i)} start={cards[i]} note={'\u00a0'} />)}
      <Grp show={L1 + 40}>
        <Text x={100} y={687} w={300} size={52} weight={800} color={C.muted}>short side:</Text>
        {shown.map((at, i) => {
          const n = 2 * (i + 1);
          const x = 420 + i * 175;
          const lit = i < 6 && f >= cards[i];
          const no = i === 6 && f >= at;
          const stop = i === 7;
          return (
            <div key={n}>
              {i > 2 && i < 7 && <div style={{ position: 'absolute', left: x + 62, top: 710, width: 16, height: 16, borderRadius: 8, background: C.muted, opacity: ease(f, dots, 8) * (1 - ease(f, at - 6, 6)) }} />}
              <div style={{ position: 'absolute', left: x, top: 672, width: 140, height: 92, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: stop ? C.red : lit ? C.primary : no ? '#e8eaf1' : C.card, color: stop || lit ? '#fff' : no ? C.muted : C.ink, border: `3px solid ${stop ? C.red : lit ? C.primary : C.line}`, transform: `scale(${pop(f, at)})` }}>{n}</div>
            </div>
          );
        })}
        <Text x={1715} y={766} w={180} size={48} weight={900} color={C.red} align="center" style={fadeUp(f, wf(s, 2, 'sixteen'))}>stop</Text>
        <Text x={1540} y={766} w={200} size={48} weight={900} color={C.muted} align="center" style={fadeUp(f, wf(s, 4, "doesn't"))}>no</Text>
      </Grp>
    </>
  );
};

/** "tile side d: a ✓, b ✗" under the cards. */
const Tested: React.FC<{ x: number; d: number; dAt: number; a: number; aAt: number; b: number; bAt: number; bOk?: boolean }> = ({ x, d, dAt, a, aAt, b, bAt, bOk = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tile x={x} y={700} w={120} h={100} label={String(d)} color={C.violet} start={dAt} />
      <Text x={x + 150} y={712} w={160} size={56} weight={800} color={C.muted} style={fadeUp(f, dAt + 6)}>into</Text>
      <Text x={x + 280} y={708} w={120} size={64} weight={900} align="left" style={fadeUp(f, aAt)}>{a}</Text>
      <Badge x={x + 330 + 38 * String(a).length} y={750} ok start={aAt + 4} />
      <Text x={x + 490} y={708} w={120} size={64} weight={900} align="left" style={fadeUp(f, bAt)}>{b}</Text>
      <Badge x={x + 540 + 38 * String(b).length} y={750} ok={bOk} start={bAt + 4} />
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = s.lines.map((l) => l.from);
  const gone = L[6] + 4;
  const glide = ease(f, gone + 8, 26);
  const bad = [1, 5];
  const verdict = [wf(s, 0, 'keep'), wf(s, 1, 'cross'), wf(s, 2, 'keep'), wf(s, 3, 'keep'), wf(s, 4, 'keep'), wf(s, 5, 'cross')];
  const card = (i: number) => (
    <RectCard key={i} x={i === 2 ? interpolate(glide, [0, 1], [gx(2), gx(1)]) : gx(i)} y={gy(i)} w={CW} h={CH} size={84} label={lab(i)} start={-40}
      note={bad.includes(i) ? 'side 4 fits' : 'largest tile: 2'} noteAt={bad.includes(i) ? wf(s, i, 'four', i === 1 ? 1 : 0) + 24 : verdict[i]}
      okAt={bad.includes(i) ? BIG : verdict[i]} badAt={bad.includes(i) ? verdict[i] : BIG} glowAt={bad.includes(i) ? BIG : wf(s, 6, 'rectangles')} />
  );
  const now = L.slice(0, 6).filter((x) => f >= x - 4).length - 1;
  return (
    <>
      {now >= 0 && f < L[6] && (
        <div style={{ position: 'absolute', left: gx(now) - 14, top: gy(now) - 14, width: CW + 28, height: CH + 28, boxSizing: 'border-box', borderRadius: 36, border: `6px solid ${C.violet}`, opacity: 0.8 }} />
      )}
      <Grp hide={gone}>{bad.map(card)}</Grp>
      {[0, 2, 3, 4].map(card)}
      <Grp show={wf(s, 0, 'nothing')} hide={L[1] - 4}>
        <Text x={960} y={710} w={1500} size={60} weight={800} align="center">nothing bigger than 2 goes into 2</Text>
      </Grp>
      <Grp hide={L[2] - 4}><Tested x={620} d={4} dAt={wf(s, 1, 'four', 1)} a={4} aAt={wf(s, 1, 'both')} b={60} bAt={wf(s, 1, 'sides')} bOk /></Grp>
      <Grp hide={L[3] - 4}>
        <Tested x={180} d={3} dAt={wf(s, 2, 'three')} a={6} aAt={wf(s, 2, 'six', 2)} b={40} bAt={wf(s, 2, 'forty', 1)} />
        <Tested x={1060} d={6} dAt={wf(s, 2, 'six', 1)} a={6} aAt={wf(s, 2, 'six', 2)} b={40} bAt={wf(s, 2, 'forty', 1)} />
      </Grp>
      <Grp hide={L[4] - 4}>
        <Tested x={180} d={4} dAt={wf(s, 3, 'four')} a={8} aAt={wf(s, 3, 'eight', 2)} b={30} bAt={wf(s, 3, 'thirty', 1)} />
        <Tested x={1060} d={8} dAt={wf(s, 3, 'eight', 1)} a={8} aAt={wf(s, 3, 'eight', 2)} b={30} bAt={wf(s, 3, 'thirty', 1)} />
      </Grp>
      <Grp hide={L[5] - 4}>
        <Tested x={180} d={5} dAt={wf(s, 4, 'five')} a={10} aAt={wf(s, 4, 'ten', 2)} b={24} bAt={wf(s, 4, 'twenty four', 1)} />
        <Tested x={1060} d={10} dAt={wf(s, 4, 'ten', 1)} a={10} aAt={wf(s, 4, 'ten', 2)} b={24} bAt={wf(s, 4, 'twenty four', 1)} />
      </Grp>
      <Grp hide={L[6] - 4}><Tested x={620} d={4} dAt={wf(s, 5, 'four')} a={12} aAt={wf(s, 5, 'both')} b={20} bAt={wf(s, 5, 'sides')} bOk /></Grp>
      <ChoiceRow x={435} y={715} start={L[6] + 8} hiAt={wf(s, 7, 'd')} />
      <Text x={1550} y={150} w={540} size={76} weight={900} color={C.green} align="center" style={fadeUp(f, wf(s, 7, 'four'))}>4 rectangles</Text>
      <Answer x={1550} y={440} value="D" start={lineEnd(s, 7)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------

/** "one side = [g][x]", "other side = [g][y]": blocks used by Solution 2 and the variant. */
const Sides: React.FC<{ n: string; at: [number, number, number, number, number, number]; y?: number }> = ({ n, at, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[['one side =', 'x'], ['other side =', 'y']].map(([t, p], r) => (
        <div key={p}>
          <Text x={150} y={y + 8 + r * 115} w={420} size={60} weight={800} style={fadeUp(f, at[3 * r])}>{t}</Text>
          <Tile x={560} y={y + r * 115} color={C.primary} label={n} start={at[3 * r + 1]} />
          <Text x={707} y={y + 6 + r * 115} w={60} size={60} weight={900} style={{ opacity: ease(f, at[3 * r + 2], 8) }}>×</Text>
          <Tile x={762} y={y + r * 115} color={C.violet} label={p} start={at[3 * r + 2]} />
        </div>
      ))}
    </>
  );
};

/** The same two sides on a rectangle ("?"-style shape, off-scale). */
const SidedFloor: React.FC<{ n: number; xAt: number; yAt: number }> = ({ n, xAt, yAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 1330, top: 235, width: 440, height: 330, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.ink}`, ...fadeUp(f, 0) }} />
      <Eq x={1550} y={140} center size={64} parts={[[T`${g(n)} \times ${v('x')}`, xAt]]} />
      <Eq x={1130} y={360} size={64} parts={[[T`${g(n)} \times ${v('y')}`, yAt]]} />
    </>
  );
};

const NoShare: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', ...fadeUp(useCurrentFrame(), start) }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 44px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <Tex tex="x" size={56} /> and <Tex tex="y" size={56} /> share no factor bigger than 1
    </div>
  </div>
);

const Sol2Split: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L3 = s.lines[3].from;
  const [a, b] = [wf(s, 0, 'x'), wf(s, 0, 'y')];
  const xy = wf(s, 1, 'x', 2);
  const three = wf(s, 3, 'three');
  return (
    <>
      <Sides n="2" at={[wf(s, 0, 'one side'), wf(s, 0, 'two'), a, wf(s, 0, 'the other'), wf(s, 0, 'two', 1), b]} />
      <SidedFloor n={2} xAt={a} yAt={b} />
      <Grp hide={L3 - 4}>
        <Eq x={150} y={405} parts={[[T`\text{area} =`, wf(s, 1, 'area')], [g(2), wf(s, 1, 'two')], [T`\times ${g(2)}`, wf(s, 1, 'two', 1)], [T`\times ${v('x')}`, wf(s, 1, 'x')], [T`\times ${v('y')}`, wf(s, 1, 'y')]]} size={68} />
        <Eq x={150} y={510} parts={[[g(4), wf(s, 1, 'four')], [T`\times ${v('x')}`, wf(s, 1, 'x', 1)], [T`\times ${v('y')}`, wf(s, 1, 'y', 1)], ['= 240', wf(s, 1, 'two hundred')]]} size={68} />
        <Eq x={150} y={615} parts={[[v('x'), xy], [T`\times ${v('y')}`, wf(s, 1, 'y', 2)], ['= 60', wf(s, 1, 'sixty')]]} size={76} />
      </Grp>
      <Grp show={three - 4}>
        {[0, 1].map((r) => (
          <div key={r}>
            <Text x={150} y={428 + r * 115} w={420} size={60} weight={800}>{r ? 'other side =' : 'one side ='}</Text>
            <Tile x={560} y={420 + r * 115} color={C.primary} label="2" start={three} />
            <Text x={707} y={426 + r * 115} w={60} size={60} weight={900}>×</Text>
            <Tile x={762} y={420 + r * 115} color={C.red} label="3" start={three + 4} />
            <Text x={910} y={426 + r * 115} w={140} size={60} weight={900}>× …</Text>
          </div>
        ))}
        <Eq x={1250} y={600} size={72} parts={[[T`2 \times 3`, wf(s, 3, 'two')], [T`= 6`, wf(s, 3, 'six')]]} />
        <Text x={150} y={648} w={1000} size={56} weight={900} color={C.red} style={fadeUp(f, wf(s, 3, 'would fit'))}>tiles of side 6 fit: too big ✗</Text>
      </Grp>
      <NoShare y={732} start={wf(s, 2, 'x')} />
    </>
  );
};

const PAIRS: [string, number][] = [['1 × 60', 0], ['3 × 20', 2], ['4 × 15', 3], ['5 × 12', 4]];

const Sol2Pairs: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L1 = s.lines[1].from;
  const L4 = s.lines[4].from;
  const fuse = ease(f, wf(s, 1, 'four'), 16);
  const cx = [330, 700, 1070]; // the three chunk columns
  const pr = [wf(s, 4, 'one'), wf(s, 4, 'three'), wf(s, 4, 'four'), wf(s, 4, 'five')];
  const two = [wf(s, 2, 'two', 1), wf(s, 2, 'two', 2), wf(s, 2, 'two', 3)];
  const swap = wf(s, 3, 'swapping');
  const together = wf(s, 0, 'stay');
  return (
    <>
      <Grp hide={L1 + 14}>
        <Eq x={330} y={190} size={88} parts={[['60', wf(s, 0, 'sixty')], ['=', wf(s, 0, 'is')]]} />
        {['2', '2', '3', '5'].map((n, i) => (
          <div key={i}>
            <Tile x={600 + i * 220} y={180} w={150} h={120} size={76} color={C.violet} label={n} start={[wf(s, 0, 'two'), wf(s, 0, 'two', 1), wf(s, 0, 'three'), wf(s, 0, 'five')][i]} />
            {i < 3 && <Text x={785 + i * 220} y={195} w={50} size={64} weight={900} align="center" style={{ opacity: ease(f, [wf(s, 0, 'two', 1), wf(s, 0, 'three'), wf(s, 0, 'five')][i], 8) }}>×</Text>}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 586, top: 166, width: 398, height: 148, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${C.primary}`, opacity: ease(f, together, 10) }} />
        <Text x={785} y={330} w={500} size={52} weight={900} color={C.primary} align="center" style={fadeUp(f, together)}>stay together</Text>
        <Grp show={wf(s, 0, 'x')}>
          <Eq x={420} y={510} size={72} parts={[[T`${v('x')} = 2 \times \dots`, wf(s, 0, 'x')]]} />
          <Eq x={420} y={620} size={72} parts={[[T`${v('y')} = 2 \times \dots`, wf(s, 0, 'y')]]} />
          <Text x={900} y={565} w={800} size={60} weight={900} color={C.red} style={fadeUp(f, wf(s, 0, 'would'))}>they share a 2 ✗</Text>
        </Grp>
      </Grp>
      <Grp show={L1 + 26} hide={L4 - 4}>
        <Text x={100} y={165} w={200} size={56} weight={800} color={C.muted}>chunks</Text>
        {/* the two 2s fuse into 4 */}
        <div style={{ opacity: 1 - fuse }}>
          <Tile x={cx[0] - 60 + 60 * fuse} y={150} w={110} h={110} size={64} color={C.violet} label="2" start={-40} />
          <Tile x={cx[0] + 120 - 60 * fuse} y={150} w={110} h={110} size={64} color={C.violet} label="2" start={-40} />
        </div>
        {['4', '3', '5'].map((n, i) => (
          <div key={n}>
            <Tile x={cx[i]} y={150} w={170} h={110} size={76} color={C.violet} label={n} start={[wf(s, 1, 'four') + 8, wf(s, 1, 'three', 1), wf(s, 1, 'five')][i]} />
            <Eq x={cx[i] + 85} y={290} center size={68} parts={[['x', wf(s, 1, 'x')], [T`\;\text{or}\;`, wf(s, 1, 'or')], ['y', wf(s, 1, 'y')]]} />
            <Eq x={cx[i] + 85} y={405} center size={84} parts={[[g(2), two[i]]]} />
            {i < 2 && <Eq x={cx[i] + 270} y={405} center size={84} parts={[[T`\times`, two[i + 1]]]} />}
          </div>
        ))}
        <Text x={100} y={425} w={220} size={56} weight={800} color={C.muted} style={fadeUp(f, wf(s, 2, 'choices'))}>choices</Text>
        <Eq x={1330} y={405} size={84} parts={[['= 8', wf(s, 2, 'eight')], [T`\;\text{ways}`, wf(s, 2, 'ways')]]} />
        <Grp show={swap - 4}>
          {[['x', 'y', 100], ['y', 'x', 600]].map(([p, q, x], i) => (
            <div key={i} style={{ position: 'absolute', left: x as number, top: 575, width: 380, height: 120, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `4px solid ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, i ? wf(s, 3, 'turns') : swap)})` }}>
              <Tex tex={T`${p} \times ${q}`} size={72} />
            </div>
          ))}
          <Text x={540} y={590} w={120} size={64} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, wf(s, 3, 'turns'), 8) }}>⇄</Text>
          <Text x={540} y={715} w={880} size={56} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(s, 3, 'sideways'))}>same rectangle, counted twice</Text>
        </Grp>
      </Grp>
      {/* stays up while the four pairs are listed */}
      <Eq x={1330} y={590} size={84} parts={[[T`8 \div 2`, wf(s, 3, 'half')], [T`= \textcolor{#21c45d}{4}`, wf(s, 3, 'four')]]} />
      <Grp show={L4 - 2}>
        <Eq x={295} y={140} center size={64} parts={[[v(T`x \times y`), L4]]} />
        <Text x={930} y={140} w={460} size={56} weight={900} align="center">rectangle</Text>
        {PAIRS.map(([p, r], i) => (
          <div key={p}>
            <RectCard x={130} y={235 + i * 122} w={330} h={104} size={62} label={p} start={pr[i]} />
            <Text x={595} y={253 + i * 122} w={270} size={48} weight={900} color={C.primary} align="center" style={{ opacity: ease(f, pr[i] + 26, 8), whiteSpace: 'nowrap' }}>each × 2 →</Text>
            <RectCard x={730} y={235 + i * 122} w={400} h={104} size={62} label={lab(r)} start={pr[i] + 32} okAt={pr[i] + 40} />
          </div>
        ))}
      </Grp>
      <Pill x={1195} y={250} color={C.violet} style={{ fontSize: 56, padding: '14px 44px', whiteSpace: 'nowrap', ...fadeUp(f, wf(s, 5, 'when')) }}>huge area? use this</Pill>
    </>
  );
};

// ---------- traps: one row per wrong choice ----------

const TrapHead: React.FC<{ letter: string; value: string; y: number; start: number }> = ({ letter, value, y, start }) => (
  <div style={{ position: 'absolute', left: 90, top: y, width: 230, height: 116, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `6px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, ...fadeUp(useCurrentFrame(), start) }}>
    <span style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>{letter}</span>
    <span style={{ fontSize: 80, fontWeight: 900, color: C.red }}>{value}</span>
  </div>
);

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = s.lines.map((l) => l.from);
  const out = wf(s, 5, 'habit') + 24;
  const Y = [145, 303, 461, 619];
  const X = (i: number) => 370 + i * 325;
  const X6 = (i: number) => 350 + i * 251;
  const row = wf(s, 3, 'row');
  const right = (y: number, at: number, t: string) => <Text x={1360} y={y + 24} w={520} size={52} weight={900} color={C.red} style={{ ...fadeUp(f, at), whiteSpace: 'nowrap' }}>{t}</Text>;
  return (
    <>
      <Grp hide={out}>
        <Grp hide={L[1] + 20} to={0.5}>
          <TrapHead letter="A" value="1" y={Y[0]} start={4} />
          <RectCard x={X(0)} y={Y[0]} w={295} h={116} label={lab(0)} start={wf(s, 0, 'if')} okAt={wf(s, 0, 'if') + 8} />
          <RectCard x={X(1)} y={Y[0]} w={295} h={116} label={lab(1)} start={wf(s, 0, 'four')} badAt={wf(s, 0, 'sixty')} />
          <RectCard x={X(2)} y={Y[0]} w={295} h={116} label={lab(2)} start={wf(s, 0, 'six by')} okAt={wf(s, 0, 'works')} />
          {right(Y[0], wf(s, 0, 'stopped'), 'stopped too soon')}
        </Grp>
        <Grp hide={L[2] + 50} to={0.5}>
          <TrapHead letter="B" value="2" y={Y[1]} start={L[1] + 4} />
          {[wf(s, 1, 'six'), wf(s, 1, 'eight'), wf(s, 1, 'ten')].map((at, i) => <RectCard key={i} x={X(i)} y={Y[1]} w={295} h={116} label={lab(i + 2)} start={at} okAt={at + 10} />)}
          {right(Y[1], wf(s, 1, 'three'), 'already 3')}
        </Grp>
        <Grp hide={L[4] + 20} to={0.5}>
          <TrapHead letter="C" value="3" y={Y[2]} start={L[2] + 4} />
          <RectCard x={X(0)} y={Y[2]} w={295} h={116} label={lab(0)} start={wf(s, 2, 'threw')} badAt={wf(s, 2, 'out')} badEnd={row} okAt={wf(s, 3, 'covers')} />
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            {[0, 1, 2, 3, 4, 7, 8, 9].map((i, k) => <rect key={i} x={715 + i * 60} y={Y[2] + 28} width={60} height={60} fill={SHORT} stroke={C.primary} strokeWidth={5} opacity={ease(f, row + k * 3, 8)} />)}
            {[0, 1, 2].map((d) => <circle key={d} cx={1045 + d * 30} cy={Y[2] + 58} r={7} fill={C.primary} opacity={ease(f, row + 14, 8)} />)}
          </svg>
          <Text x={1360} y={Y[2] + 24} w={520} size={52} weight={900} color={C.primary} style={{ ...fadeUp(f, row), whiteSpace: 'nowrap' }}>1 row of <span style={{ opacity: ease(f, wf(s, 3, 'sixty'), 6) }}>60</span> tiles</Text>
        </Grp>
        <Grp>
          <TrapHead letter="E" value="6" y={Y[3]} start={L[4] + 4} />
          {RECTS.map((_, i) => <RectCard key={i} x={X6(i)} y={Y[3]} w={235} h={116} size={52} label={lab(i)} start={wf(s, 4, 'keeps') + i * 5} badAt={i === 1 ? wf(s, 4, 'four') : i === 5 ? wf(s, 4, 'twelve') : BIG} />)}
          <Text x={1095} y={748} w={1400} size={50} weight={900} color={C.red} align="center" style={fadeUp(f, wf(s, 4, 'tiles'))}>tiles of side 4 fit too</Text>
        </Grp>
      </Grp>
      <Grp show={out + 8}>
        <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 34, border: `5px solid ${C.violet}`, padding: '34px 50px', fontSize: 60, fontWeight: 800, lineHeight: 1.4, textAlign: 'center' }}>
          A common factor isn't always the <span style={{ color: C.violet }}>GREATEST</span> one.
        </div>
        <RectCard x={330} y={470} w={480} h={200} size={84} label={lab(1)} start={wf(s, 5, 'greatest')} />
        <Check x={920} y={480} start={wf(s, 5, 'greatest') + 8}><span style={{ fontSize: 60 }}>2 goes into both</span></Check>
        <Text x={920} y={590} w={900} size={60} weight={900} color={C.red} style={fadeUp(f, wf(s, 5, 'nothing'))}>but 4 does too!</Text>
      </Grp>
    </>
  );
};

// ---------- variant ----------

const VariantCard: React.FC<{ m?: { area: number; tile: number; many: number; same: number } }> = ({ m = { area: BIG, tile: BIG, many: BIG, same: BIG } }) => (
  <div style={{ position: 'absolute', left: 60, top: 150, width: 1270, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '32px 48px', fontSize: 56, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(useCurrentFrame(), 0) }}>
    A rectangle has whole-number sides and <Mark on={m.area}>area <Tex tex="324" size={56} /> square cm</Mark>. The <Mark on={m.tile}>largest square<br />tiles</Mark> that cover it exactly have <Mark on={m.tile + 60}>side <Tex tex="3" size={56} /> cm</Mark>.<br /><Mark on={m.many}>How many such rectangles</Mark> are there?<br /><Mark on={m.same}>Turned sideways counts as the same.</Mark>
  </div>
);

const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <VariantCard m={{ area: wf(s, 0, 'area'), tile: wf(s, 0, 'largest'), many: wf(s, 1, 'how many'), same: wf(s, 1, 'sideways') }} />
    <Floor {...QFLOOR} y={260} legend="side 3 cm" />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard />
    <Floor x={1500} y={185} w={320} />
    <Ring scene={scene} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const [L1, L4] = [s.lines[1].from, s.lines[4].from];
  const up = ease(f, L1 - 6, 18);
  const splits: [string, number, string, number][] = [
    ['1 × 36', wf(s, 1, 'one'), '', 0],
    ['2 × 18', wf(s, 1, 'two'), 'share a 2', wf(s, 2, 'two', 1)],
    ['3 × 12', wf(s, 1, 'three'), 'share a 3', wf(s, 2, 'three', 1)],
    ['4 × 9', wf(s, 1, 'four'), '', 0],
    ['6 × 6', wf(s, 1, 'six', 2), 'share a 6', wf(s, 2, 'six', 2)],
  ];
  const keep = [wf(s, 3, 'one'), 0, 0, wf(s, 3, 'four')];
  const x3 = wf(s, 3, 'times three');
  const [r1, r2] = [wf(s, 3, 'three by'), wf(s, 3, 'twelve')];
  return (
    <>
      <Grp hide={L1 - 8}>
        <Sides n="3" at={[wf(s, 0, 'the sides'), wf(s, 0, 'three'), wf(s, 0, 'x'), wf(s, 0, 'and'), wf(s, 0, 'three', 1), wf(s, 0, 'y')]} />
        <SidedFloor n={3} xAt={wf(s, 0, 'x')} yAt={wf(s, 0, 'y')} />
        <Eq x={150} y={430} size={76} parts={[[g(9), wf(s, 0, 'nine')], [T`\times ${v('x')}`, wf(s, 0, 'x', 1)], [T`\times ${v('y')}`, wf(s, 0, 'y', 1)], ['= 324', wf(s, 0, 'three hundred')]]} />
      </Grp>
      <Eq x={150} y={interpolate(up, [0, 1], [555, 130])} size={76} parts={[[v('x'), wf(s, 0, 'x', 2)], [T`\times ${v('y')}`, wf(s, 0, 'y', 2)], ['= 36', wf(s, 0, 'thirty six')]]} />
      {splits.map(([t, at, why, whyAt], i) => (
        <div key={t}>
          <RectCard x={75 + i * 360} y={260} w={330} h={116} size={64} label={t} start={at} badAt={why ? whyAt : BIG} okAt={why ? BIG : keep[i]} />
          {why && <Text x={240 + i * 360} y={392} w={340} size={52} weight={900} color={C.red} align="center" style={fadeUp(f, whyAt)}>{why}</Text>}
        </div>
      ))}
      {[{ y: 490, a: T`${g(3)} \times 1 = 3`, b: T`${g(3)} \times 36 = 108`, r: '3 × 108', at: r1, bAt: wf(s, 3, 'one hundred') }, { y: 612, a: T`${g(3)} \times 4 = 12`, b: T`${g(3)} \times 9 = 27`, r: '12 × 27', at: r2, bAt: wf(s, 3, 'twenty seven') }].map((o) => (
        <div key={o.r}>
          <Eq x={150} y={o.y + 6} size={64} parts={[[o.a, Math.max(o.at, x3)]]} />
          <Eq x={680} y={o.y + 6} size={64} parts={[[o.b, o.bAt]]} />
          <RectCard x={1370} y={o.y} w={400} h={104} size={64} label={o.r} start={o.bAt + 8} glowAt={L4} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 710, top: 738, width: 500, height: 100, borderRadius: 50, background: C.green, color: '#fff', fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, wf(s, 5, 'two'))})` }}>2 rectangles</div>
      <Sequence from={lineEnd(s, 5)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L2 = s.lines[2].from;
  const [a, b] = [wf(s, 0, 'greatest'), wf(s, 0, 'partner')];
  const happy = wf(s, 2, 'happy');
  return (
    <>
      <Grp hide={L2 - 4}>
        {[['one side =', 'x'], ['other side =', 'y']].map(([t, p], r) => (
          <div key={p}>
            <Text x={150} y={218 + r * 170} w={420} size={60} weight={800} style={fadeUp(f, wf(s, 0, 'each side') + r * 8)}>{t}</Text>
            <Tile x={550} y={200 + r * 170} w={730} h={116} size={56} color={C.primary} label="greatest common factor" start={a + r * 6} />
            <Text x={1300} y={218 + r * 170} w={60} size={60} weight={900} style={{ opacity: ease(f, wf(s, 0, 'times'), 8) }}>×</Text>
            <Tile x={1365} y={200 + r * 170} w={330} h={116} size={56} color={C.violet} label={`partner ${p}`} start={b + r * 6} />
          </div>
        ))}
        <NoShare y={620} start={wf(s, 1, "can't share")} />
      </Grp>
      <Grp show={L2 + 2} hide={happy - 10}><Floor x={690} y={250} w={540} edges={wf(s, 2, 'fits')} /></Grp>
      <SignOff start={happy} text="Happy tiling!" />
      <Confetti x={960} y={380} start={happy + 4} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': Sol1List,
  'sol1-check': Sol1Check,
  'sol2-split': Sol2Split,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the "?" floor, one 2 cm tile that fits, a bigger one that sticks out. No pair, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Floor', <span style={{ color: C.red }}>Fits?</span>]}>
    <svg width={660} height={600} viewBox="0 0 660 600" style={{ fontWeight: 900, textAnchor: 'middle' }}>
      <rect x={70} y={90} width={500} height={375} fill={C.card} stroke={C.ink} strokeWidth={9} />
      <text x={320} y={70} fontSize={80} fill={C.ink}>?</text>
      <text x={32} y={305} fontSize={80} fill={C.ink}>?</text>
      <rect x={70} y={90} width={125} height={125} fill={SHORT} stroke={C.primary} strokeWidth={9} />
      <text x={132.5} y={169} fontSize={44} fill={C.ink}>2 cm</text>
      <text x={400} y={210} fontSize={64} fill={C.ink}>area 240</text>
      <rect x={420} y={265} width={220} height={220} fill="rgba(239,67,67,0.18)" stroke={C.red} strokeWidth={10} />
      <path d="M485 330 L575 420 M575 330 L485 420" stroke={C.red} strokeWidth={22} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
