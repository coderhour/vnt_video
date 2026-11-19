import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-kate-leo-job';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const KATE = C.violet;
const LEO = C.amber;
const LEOT = '#b86f00';
const INF = 1e9;
const soft = (c: string) => (c === KATE ? 'rgba(123, 97, 255, 0.16)' : c === LEO ? 'rgba(245, 159, 10, 0.2)' : 'rgba(12, 194, 129, 0.16)');
const txt = (c: string) => (c === LEO ? LEOT : c);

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
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: React.ReactNode; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 52, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {typeof tex === 'string' ? <Tex tex={tex} size={size} color={color} /> : tex}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 44, color = C.ink, center = true, weight = 800, children }) => {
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

/** A card of wrapped text (several lines). */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = C.red, size = 46, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: 800, lineHeight: 1.25, color, ...fadeUp(f, start, 12), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Avatar: React.FC<{ x: number; y: number; r: number; letter: string; color: string; start: number; end?: number }> = ({ x, y, r, letter, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.1, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {letter}
    </div>
  );
};

// ---------- the three time bars (always off-scale) ----------
const Seg: React.FC<{ x: number; y: number; w: number; h: number; color: string; soft?: boolean; start: number; scale?: number; fs?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, soft: isSoft, start, scale = 1, fs = 44, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p < 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: h, boxSizing: 'border-box', overflow: 'hidden', borderRadius: 16, background: isSoft ? soft(color) : color, border: isSoft ? `5px solid ${color}` : 'none', transform: `scale(${scale})` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: isSoft ? txt(color) : '#fff', opacity: ease(f, start + 8, 8), whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

type GapNote = { text: string; start: number; end?: number } | null;
const Bars: React.FC<{
  start?: number; end?: number; k?: number; x0?: number; ys: number[]; h?: number; tw?: number; gaps?: number[];
  names?: string[]; gapText?: string[]; rowStart?: number[]; q?: number; rightAt?: number[]; rightTex?: string[];
  pulseAt?: number[]; notes?: GapNote[]; fs?: number; scaleNote?: boolean;
}> = ({ start = -30, end = INF, k = 1, x0 = 260, ys, h = 90, tw = 520, gaps = [170, 330], names = ['Together', 'Kate', 'Leo'], gapText = ['+5 h', '+20 h'], rowStart = [0, 6, 12], q = -30, rightAt, rightTex = ['t + 5', 't + 20'], pulseAt = [INF, INF], notes = [null, null], fs = 44, scaleNote = true }) => {
  const f = useCurrentFrame();
  const W0 = tw * k;
  const cols = [C.primary, KATE, LEO];
  const out = 1 - ease(f, end - 7, 7);
  if (out <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: out }}>
      {ys.map((y, i) => {
        const sx = start + rowStart[i];
        const g = i > 0 ? gaps[i - 1] * k : 0;
        const pl = i > 0 ? 1 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt[i - 1]) / 26))) : 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x0 - 18 - 230, top: y, width: 230, height: h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 40, fontWeight: 800, color: txt(cols[i]), opacity: ease(f, sx, 10) }}>{names[i]}</div>
            <Seg x={x0} y={y} w={W0} h={h} color={cols[i]} start={sx} fs={fs}>
              <span style={{ position: 'absolute', opacity: 1 - ease(f, q, 8) }}>{i === 0 ? '? h' : '?'}</span>
              <span style={{ position: 'absolute', opacity: ease(f, q + 4, 8), fontStyle: 'italic' }}>t</span>
            </Seg>
            {i > 0 && (
              <Seg x={x0 + W0} y={y} w={g} h={h} color={cols[i]} soft start={sx + 10} scale={pl} fs={fs}>
                {gapText[i - 1]}
              </Seg>
            )}
            {i > 0 && rightAt && <Eq x={x0 + W0 + g + 26} y={y + h / 2 - 34} start={rightAt[i - 1]} tex={rightTex[i - 1]} size={52} color={txt(cols[i])} />}
            {i > 0 && notes[i - 1] && (
              <Label x={x0 + W0 + g / 2} y={y + h + 4} start={notes[i - 1]!.start} end={notes[i - 1]!.end ?? INF} size={36} color={txt(cols[i])}>
                {notes[i - 1]!.text}
              </Label>
            )}
          </div>
        );
      })}
      {scaleNote && (
        <div style={{ position: 'absolute', left: x0 + W0 + 36, top: ys[0] + h / 2 - 22, fontSize: 34, fontWeight: 700, fontStyle: 'italic', color: C.muted, opacity: ease(f, start + 30, 12), whiteSpace: 'nowrap' }}>not to scale</div>
      )}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- job bar (one whole job, drawn to scale: shares are fractions of a job) ----------
type JSeg = { frac: number; color: string; at: number };
const JobBar: React.FC<{ x: number; y: number; w: number; h?: number; segs: JSeg[]; start?: number; end?: number; half?: number; one?: number; oneLabel?: boolean; flash?: number; red?: boolean }> = ({ x, y, w, h = 80, segs, start = -30, end = INF, half = INF, one = INF, oneLabel = true, flash = INF, red = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  if (o <= 0.01) return null;
  let acc = 0;
  const full = f >= flash;
  const pulse = 1 + 0.04 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 20)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `scale(${pulse})`, transformOrigin: 'left center' }}>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', border: `5px solid ${full ? C.green : red && segs.reduce((a, b) => a + b.frac, 0) > 1 ? C.red : C.ink}`, borderRadius: 16, boxSizing: 'border-box', boxShadow: full ? '0 0 0 8px rgba(33,196,93,0.25)' : undefined }} />
      {segs.map((s, i) => {
        const x0 = acc * w;
        acc += s.frac;
        const p = ease(f, s.at, 20);
        if (p <= 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: x0, top: 0, width: s.frac * w * p, height: h, background: s.color, borderRadius: i === 0 ? '16px 0 0 16px' : acc > 1.001 ? '0 16px 16px 0' : 0 }} />;
      })}
      {f >= half && (
        <>
          <div style={{ position: 'absolute', left: w / 2 - 3, top: -34, height: h + 48, borderLeft: `6px dashed ${C.ink}`, opacity: ease(f, half, 10) }} />
          <div style={{ position: 'absolute', left: w / 2, top: -70, transform: 'translateX(-50%)', fontSize: 40, fontWeight: 800, opacity: ease(f, half, 10) }}>half</div>
        </>
      )}
      {f >= one && (
        <>
          <div style={{ position: 'absolute', left: w - 3, top: -34, height: h + 48, borderLeft: `6px dashed ${C.ink}`, opacity: ease(f, one, 10) }} />
          {oneLabel && <div style={{ position: 'absolute', left: w, top: -84, transform: 'translateX(-50%)', fontSize: 40, fontWeight: 800, opacity: ease(f, one, 10), whiteSpace: 'nowrap' }}>1 job</div>}
        </>
      )}
    </div>
  );
};

// ---------- question text ----------
const PROMPT = 'Kate and Leo do a job together. Alone, Kate would take 5 hours longer than they take together. Alone, Leo would take 20 hours longer than they take together. How many hours do they take together?';
const VARIANT = 'Zoe and Ben share a job. Alone, Zoe would take 4 hours longer than together. Alone, Ben would take 9 hours longer than together. How many hours do they take together?';
const CHOICES = ['4', '10', '12', '15', '25'];

// bar layouts
const QB = { ys: [300, 430, 560] };
const SB = { k: 0.8, x0: 250, ys: [230, 355, 480], h: 80 };
const VB = { gaps: [160, 280], gapText: ['+4 h', '+9 h'], names: ['Together', 'Zoe', 'Ben'] };

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const t0 = W(scene, 0, 'team up', 0);
  return (
    <>
      <Avatar x={640} y={400} r={120} letter="K" color={KATE} start={0} />
      <Avatar x={1280} y={400} r={120} letter="L" color={LEO} start={4} />
      <Label x={640} y={540} start={4} size={52} color={KATE}>Kate</Label>
      <Label x={1280} y={540} start={8} size={52} color={LEOT}>Leo</Label>
      <Label x={960} y={365} start={t0} size={110} color={C.primary} weight={900}>+</Label>
      <Chip x={640} y={640} start={W(scene, 0, 'five')} color={KATE} center>Kate saves 5 h</Chip>
      <Chip x={1280} y={640} start={W(scene, 0, 'twenty')} color={LEOT} center>Leo saves 20 h</Chip>
    </>
  );
};

const PromptCard: React.FC<{ marks?: number[] }> = ({ marks }) => {
  const M = (i: number, t: React.ReactNode) => (marks ? <Mark on={marks[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      {M(0, 'Kate and Leo do a job together.')} Alone, Kate would take {M(1, '5 hours longer')} than they take together. Alone, Leo would take {M(2, '20 hours longer')} than they take together. {M(3, 'How many hours do they take together?')}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 4, 0.5)) / 24)) * Math.PI);
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <PromptCard marks={[at(scene, 0, 0.1), at(scene, 1, 0.45), at(scene, 2, 0.45), at(scene, 3, 0.1)]} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '960px 500px', transform: `scale(${pulse})`, ...fadeUp(f, 4, 10) }}>
        <Choices x={570} y={440} start={() => 4} items={CHOICES} />
      </div>
      <Avatar x={760} y={680} r={70} letter="K" color={KATE} start={at(scene, 1, 0.3)} />
      <Avatar x={1160} y={680} r={70} letter="L" color={LEO} start={at(scene, 2, 0.3)} />
      <Label x={760} y={770} start={at(scene, 1, 0.3)} size={44} color={KATE}>Kate</Label>
      <Label x={1160} y={770} start={at(scene, 2, 0.3)} size={44} color={LEOT}>Leo</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Bars
        {...QB}
        start={t(0, 0.05)}
        q={W(scene, 1, 'call the together', 0.05)}
        rightAt={[W(scene, 1, 'kate alone'), W(scene, 1, 'leo takes')]}
        pulseAt={[W(scene, 0, 'five hours for'), W(scene, 0, 'twenty for')]}
      />
      <Label x={1620} y={460} start={W(scene, 0, 'only know the gaps')} end={t(1)} size={56} color={C.red}>the gaps</Label>
      <Chip x={1380} y={290} start={t(1, 0.78)} color={C.primary}>find t</Chip>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1130, fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>{variant ? VARIANT : PROMPT}</div>
      {!variant && <Choices x={80} y={560} start={() => 10} items={CHOICES} />}
      {variant && <Bars {...VB} ys={[470, 590, 710]} h={80} k={0.75} x0={300} start={8} />}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ----- Solution 1: test the choices -----
const PX = 1060; // right panel left edge

const HoursRow: React.FC<{ y: number; who: 'K' | 'L'; tex: string; start: number; end?: number; letters?: string }> = ({ y, who, tex, start, end = INF, letters = 'KL' }) => (
  <>
    <Avatar x={PX + 24} y={y + 32} r={24} letter={who === 'K' ? letters[0] : letters[1]} color={who === 'K' ? KATE : LEO} start={start} end={end} />
    <Eq x={PX + 66} y={y} start={start} end={end} tex={tex} size={48} color={who === 'K' ? KATE : LEOT} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const jobAt = W(scene, 0, 'in the together time');
  return (
    <>
      <Bars {...SB} />
      <Label x={PX} y={100} start={jobAt} size={40} color={C.muted} center={false}>the whole job</Label>
      <JobBar
        x={PX} y={150} w={760} start={jobAt}
        segs={[{ frac: 4 / 9, color: KATE, at: W(scene, 4, 'kate does') }, { frac: 1 / 6, color: LEO, at: W(scene, 4, 'leo does') }]}
        half={t(5, 0.03)}
      />
      {/* L2 formula */}
      <Eq x={PX - 20} y={310} start={t(1, 0.05)} end={t(2)} tex={T`\text{Kate's share} = \dfrac{\text{together time}}{\text{Kate's alone time}}`} size={44} />
      <Label x={PX} y={470} start={W(scene, 1, 'same for leo')} end={t(2)} size={48} color={LEOT} center={false}>same for Leo</Label>
      {/* L3 sum */}
      <Eq x={PX} y={310} start={t(2, 0.4)} end={t(3)} tex={T`\text{Kate's share} + \text{Leo's share}`} size={46} />
      <Eq x={PX} y={390} start={t(2, 0.55)} end={t(3)} tex={T`= 1 \text{ job}`} size={56} color={C.green} />
      {/* L4-6 test t = 4 */}
      <Chip x={PX} y={375} start={t(3, 0.02)} color={C.ink}>Try t = 4</Chip>
      <HoursRow y={485} who="K" tex={T`4 + 5 = 9 \text{ h}`} start={W(scene, 3, 'kate alone')} />
      <HoursRow y={595} who="L" tex={T`4 + 20 = 24 \text{ h}`} start={W(scene, 3, 'leo takes')} />
      <Eq x={1540} y={442} start={W(scene, 4, 'kate does')} tex={T`\dfrac{4}{9}`} size={42} color={KATE} />
      <Eq x={1540} y={570} start={W(scene, 4, 'leo does')} tex={T`\dfrac{4}{24} = \dfrac{1}{6}`} size={42} color={LEOT} />
      <Chip x={1229} y={232} start={W(scene, 5, 'each share')} color={KATE} size={36} center>
        <Tex tex={T`< \dfrac{1}{2}`} size={38} />
      </Chip>
      <Chip x={1461} y={232} start={W(scene, 5, 'each share', 0.08)} color={LEOT} size={36} center>
        <Tex tex={T`< \dfrac{1}{2}`} size={38} />
      </Chip>
      <Eq x={PX} y={705} start={W(scene, 5, 'so together')} tex={T`\dfrac{4}{9} + \dfrac{1}{6} < 1`} size={52} />
      <Label x={PX + 330} y={717} start={W(scene, 5, 'four is too short')} size={50} color={C.red} center={false}>✗ too short</Label>
    </>
  );
};

const Sol1Ten: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Bars {...SB} />
      <Label x={PX} y={100} start={-30} end={t(3)} size={40} color={C.muted} center={false}>the whole job</Label>
      <JobBar
        x={PX} y={150} w={760} start={-30}
        segs={[{ frac: 2 / 3, color: KATE, at: W(scene, 1, 'kate does') }, { frac: 1 / 3, color: LEO, at: W(scene, 1, 'leo does') }]}
        flash={t(2, 0.5)} end={t(3)}
      />
      <Chip x={PX} y={362} start={t(0, 0.02)} end={t(3)} color={C.ink}>Try t = 10</Chip>
      <HoursRow y={485} who="K" tex={T`10 + 5 = 15 \text{ h}`} start={W(scene, 0, 'kate alone')} end={t(3)} />
      <HoursRow y={620} who="L" tex={T`10 + 20 = 30 \text{ h}`} start={W(scene, 0, 'leo takes')} end={t(3)} />
      <Eq x={1540} y={442} start={W(scene, 1, 'kate does')} end={t(3)} tex={T`\dfrac{10}{15} = \dfrac{2}{3}`} size={42} color={KATE} />
      <Eq x={1540} y={592} start={W(scene, 1, 'leo does')} end={t(3)} tex={T`\dfrac{10}{30} = \dfrac{1}{3}`} size={42} color={LEOT} />
      <Eq x={PX} y={685} start={W(scene, 2, 'two thirds')} end={t(3)} tex={T`\dfrac{2}{3} + \dfrac{1}{3} = 1`} size={56} />
      <Tick x={1500} y={715} start={W(scene, 2, 'one whole')} end={t(3)} />
      <Confetti x={520} y={725} start={t(2, 0.9)} seed={11} />
      <Answer x={520} y={725} value="B" start={t(2, 0.9)} chime={CHIME} />
      <Label x={680} y={690} start={t(2, 0.9)} size={64} weight={900} color={C.green} center={false}>10 hours</Label>
      {/* L4: only t = 10 works */}
      <Label x={PX} y={290} start={t(3, 0.05)} size={44} color={C.muted} center={false}>shorter t</Label>
      <JobBar x={PX} y={350} w={640} h={70} start={t(3, 0.05)} segs={[{ frac: 0.4, color: KATE, at: t(3, 0.08) }, { frac: 0.3, color: LEO, at: t(3, 0.12) }]} one={t(3, 0.1)} oneLabel={false} />
      <Label x={PX} y={510} start={W(scene, 3, 'longer')} size={44} color={C.muted} center={false}>longer t</Label>
      <JobBar x={PX} y={570} w={640} h={70} start={W(scene, 3, 'longer')} segs={[{ frac: 0.58, color: KATE, at: W(scene, 3, 'both shares') }, { frac: 0.58, color: LEO, at: W(scene, 3, 'both shares', 0.05) }]} one={W(scene, 3, 'longer')} oneLabel={false} red />
      <Eq x={PX} y={730} start={W(scene, 3, 'only time')} tex={T`t = 10`} size={80} color={C.green} />
    </>
  );
};

// ----- Solution 2: swap the work -----
const Sol2: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const card = (tex: string, y: number, start: number, end: number, color: string) => (
    <Win a={start} b={end}>
      <div style={{ position: 'absolute', left: PX - 20, top: y, background: C.card, border: `4px solid ${color}`, borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={42} color={C.ink} />
      </div>
    </Win>
  );
  return (
    <>
      <Bars
        {...SB}
        start={t(0, 0.3)}
        notes={[{ text: "Leo's share", start: W(scene, 1, "leo's share") }, { text: "Kate's share", start: t(3, 0.1) }]}
      />
      {card(T`\text{Leo's share: Kate } 5 \text{ h, Leo } t \text{ h}`, 200, t(2, 0.3), t(6), KATE)}
      {card(T`\text{Kate's share: Leo } 20 \text{ h, Kate } t \text{ h}`, 310, t(3, 0.4), t(6), LEO)}
      <Eq x={PX} y={440} start={W(scene, 4, 'so kate')} end={t(6)} tex={T`\text{Kate is } \dfrac{t}{5} \text{ times as fast}`} size={50} />
      <Eq x={PX} y={580} start={W(scene, 5, 'so kate')} end={t(6)} tex={T`\text{Kate is } \dfrac{20}{t} \text{ times as fast}`} size={50} />
      {/* L7 */}
      <Eq x={PX} y={180} start={t(6, 0.1)} end={t(8)} tex={T`\dfrac{t}{5} = \dfrac{20}{t}`} size={52} />
      <Label x={PX} y={335} start={W(scene, 6, 'multiply')} end={t(8)} size={44} color={KATE} center={false}>↓ × 5 and × t</Label>
      <Eq x={PX} y={410} start={W(scene, 6, 't times t')} end={t(8)} tex={T`t \times t = 5 \times 20`} size={60} />
      {/* L8 */}
      <Eq x={PX} y={530} start={t(7, 0.0)} end={t(8)} tex={T`t \times t = 100`} size={60} />
      <Eq x={PX} y={650} start={W(scene, 7, 'and t is ten')} end={t(9)} tex={T`t = 10`} size={72} color={C.green} />
      {/* L9 */}
      <Eq x={PX} y={180} start={t(8, 0.25)} end={t(9)} tex={T`\dfrac{10}{5} = 2`} size={56} />
      <Tick x={PX + 300} y={205} start={t(8, 0.3)} end={t(9)} />
      <Eq x={PX} y={350} start={W(scene, 8, 'and twenty')} end={t(9)} tex={T`\dfrac{20}{10} = 2`} size={56} />
      <Tick x={PX + 300} y={375} start={W(scene, 8, 'and twenty', 0.12)} end={t(9)} />
      <Chip x={PX} y={520} start={W(scene, 8, 'kate is twice')} end={t(9)} color={C.green}>Kate is 2× as fast</Chip>
      {/* L10 */}
      <Chip x={PX} y={200} start={t(9, 0.05)} color={C.primary}>When?</Chip>
      <Eq x={PX} y={330} start={W(scene, 9, 'to skip')} tex={T`\text{together} \times \text{together}`} size={56} />
      <Eq x={PX} y={430} start={W(scene, 9, 'is five times')} tex={T`= 5 \times 20`} size={56} />
    </>
  );
};

/** A window that fades its children in at `a` and out at `b`. */
function Win({ a, b = INF, children }: { a: number; b?: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)), transform: `translateY(${(1 - ease(f, a, 12)) * 14}px)` }}>{children}</div>;
}

// ----- Common traps -----
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; value: string; start: number; end?: number }> = ({ x, y, w, h, letter, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 18, display: 'flex', alignItems: 'center', gap: 20, fontWeight: 900, fontSize: 76, color: C.red }}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 16, padding: '0 22px', fontSize: 60 }}>{letter}</span>
        {value}
        <span style={{ marginLeft: 10, fontSize: 70 }}>✗</span>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const aEnd = t(3);
  return (
    <>
      {/* A 4 */}
      <TrapCard x={90} y={140} w={800} h={690} letter="A" value="4" start={t(0, 0.02)} end={aEnd} />
      <Eq x={130} y={300} start={W(scene, 0, 'twenty divided')} end={aEnd} tex={T`20 \div 5 = 4`} size={64} />
      <div style={{ position: 'absolute', left: 940, top: 140, width: 890, height: 690, boxSizing: 'border-box', border: `4px dashed ${C.muted}`, borderRadius: 28, opacity: ease(useCurrentFrame(), W(scene, 0, "it's also"), 10) * (1 - ease(useCurrentFrame(), aEnd - 7, 7)) }} />
      <Note x={970} y={160} w={830} start={W(scene, 0, "it's also")} end={aEnd} color={C.ink} size={40}>If 5 h and 20 h were the alone times:</Note>
      <Avatar x={1005} y={270} r={26} letter="K" color={KATE} start={W(scene, 0, "it's also", 0.08)} end={aEnd} />
      <Avatar x={1005} y={342} r={26} letter="L" color={LEO} start={W(scene, 0, "it's also", 0.1)} end={aEnd} />
      <TrapBar x={1050} y={240} w={150} color={KATE} label="5 h" start={W(scene, 0, "it's also", 0.08)} end={aEnd} />
      <TrapBar x={1050} y={312} w={600} color={LEO} label="20 h" start={W(scene, 0, "it's also", 0.1)} end={aEnd} />
      <Eq x={970} y={400} start={W(scene, 1, 'kate would')} end={aEnd} tex={T`\text{Kate: } \dfrac{1}{5} = \dfrac{4}{20} \text{ per hour}`} size={46} color={KATE} />
      <Eq x={970} y={535} start={W(scene, 1, 'leo would')} end={aEnd} tex={T`\text{Leo: } \dfrac{1}{20} \text{ per hour}`} size={46} color={LEOT} />
      <Eq x={970} y={670} start={W(scene, 2, "that's five")} end={aEnd} tex={T`\dfrac{4}{20} + \dfrac{1}{20} = \dfrac{5}{20} = \dfrac{1}{4}`} size={46} />
      <Eq x={130} y={420} start={W(scene, 2, 'so four hours')} end={aEnd} tex={T`\dfrac{1}{4} \text{ per hour, so } 4 \text{ h}`} size={48} />
      <Note x={130} y={590} w={700} start={W(scene, 2, 'but five')} end={aEnd} size={48}>But 5 and 20 are the EXTRA hours!</Note>
      {/* C 12 */}
      <TrapCard x={330} y={250} w={1260} h={330} letter="C" value="12" start={t(3, 0.02)} end={t(4)} />
      <Eq x={380} y={410} start={W(scene, 3, 'twelve times')} end={t(4)} tex={T`12 \times 12 = 144 \neq 5 \times 20 = 100`} size={60} />
      {/* D 15 */}
      <TrapCard x={330} y={200} w={1260} h={520} letter="D" value="15" start={t(4, 0.02)} end={t(5)} />
      <Eq x={380} y={360} start={W(scene, 4, 'twenty minus')} end={t(5)} tex={T`20 - 5 = 15`} size={64} />
      <Eq x={380} y={500} start={W(scene, 4, "kate's time")} end={t(5)} tex={T`\text{Kate alone: } 10 + 5 = 15`} size={60} color={KATE} />
      {/* E 25 */}
      <TrapCard x={90} y={140} w={1740} h={690} letter="E" value="25" start={t(5, 0.02)} />
      <Eq x={130} y={290} start={W(scene, 5, 'five plus')} tex={T`5 + 20 = 25`} size={60} />
      <Eq x={680} y={240} start={W(scene, 5, 'then kate')} tex={T`\text{then } t = 25`} size={52} color={C.muted} />
      <HoursRowE y={395} who="K" tex={T`25 + 5 = 30 \text{ h}`} start={W(scene, 5, 'kate alone')} />
      <HoursRowE y={540} who="L" tex={T`25 + 20 = 45 \text{ h}`} start={W(scene, 5, 'and leo')} />
      <Eq x={640} y={372} start={W(scene, 6, 'kate does')} tex={T`\to \dfrac{25}{30} > \dfrac{1}{2}`} size={42} color={KATE} />
      <Eq x={640} y={515} start={W(scene, 6, 'leo twenty')} tex={T`\to \dfrac{25}{45} > \dfrac{1}{2}`} size={42} color={LEOT} />
      <JobBar x={130} y={715} w={800} h={70} start={W(scene, 6, 'in twenty-five')} segs={[{ frac: 25 / 30, color: KATE, at: W(scene, 6, 'kate does') }, { frac: 25 / 45, color: LEO, at: W(scene, 6, 'leo twenty') }]} one={t(7, 0.02)} red />
      <Label x={1290} y={723} start={W(scene, 7, 'too long')} size={52} color={C.red} center={false}>too long</Label>
      <Note x={1140} y={620} w={640} start={W(scene, 7, 'remember')} color={C.ink} size={46}>5 and 20 are gaps, not times</Note>
    </>
  );
};

const TrapBar: React.FC<{ x: number; y: number; w: number; color: string; label: string; start: number; end?: number }> = ({ x, y, w, color, label, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 14), height: 60, borderRadius: 14, background: color, overflow: 'hidden', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ width: w, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, fontSize: 40 }}>{label}</div>
    </div>
  );
};

const HoursRowE: React.FC<{ y: number; who: 'K' | 'L'; tex: string; start: number }> = ({ y, who, tex, start }) => (
  <>
    <Avatar x={154} y={y + 32} r={24} letter={who} color={who === 'K' ? KATE : LEO} start={start} />
    <Eq x={196} y={y} start={start} tex={tex} size={48} color={who === 'K' ? KATE : LEOT} />
  </>
);

// ----- Variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 600, lineHeight: 1.3, ...fadeUp(f, 0, 10) }}>
        <Mark on={t(0, 0.05)}>Zoe and Ben share a job.</Mark> Alone, Zoe would take <Mark on={t(0, 0.5)}>4 hours longer</Mark> than together. Alone, Ben would take <Mark on={t(1, 0.1)}>9 hours longer</Mark> than together. <Mark on={t(1, 0.5)}>How many hours do they take together?</Mark>
      </div>
      <Bars {...VB} ys={[450, 580, 710]} h={90} start={t(0, 0.35)} rowStart={[0, 6, t(1, 0.1) - t(0, 0.35)]} q={-30} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Bars {...VB} {...SB} start={-30} />
      <Eq x={PX} y={150} start={t(0, 0.1)} tex={T`t \times t = 4 \times 9 = 36`} size={56} />
      <Eq x={PX} y={245} start={W(scene, 1, 'six times')} tex={T`6 \times 6 = 36`} size={56} />
      <Confetti x={520} y={725} start={t(1, 0.9)} seed={5} />
      <Answer x={520} y={725} value="6" start={t(1, 0.9)} chime={CHIME} />
      <Label x={680} y={690} start={t(1, 0.9)} size={64} weight={900} color={C.green} center={false}>hours</Label>
      <HoursRow y={360} who="K" letters="ZB" tex={T`6 + 4 = 10 \text{ h}`} start={W(scene, 2, 'zoe alone')} />
      <HoursRow y={500} who="L" letters="ZB" tex={T`6 + 9 = 15 \text{ h}`} start={W(scene, 2, 'ben takes')} />
      <Eq x={1540} y={332} start={W(scene, 3, 'zoe does')} tex={T`\dfrac{6}{10} = \dfrac{3}{5}`} size={46} color={KATE} />
      <Eq x={1540} y={472} start={W(scene, 3, 'ben does')} tex={T`\dfrac{6}{15} = \dfrac{2}{5}`} size={46} color={LEOT} />
      <Eq x={PX} y={600} start={W(scene, 3, 'one whole')} tex={T`\dfrac{3}{5} + \dfrac{2}{5} = 1`} size={52} />
      <Tick x={1400} y={625} start={W(scene, 3, 'one whole')} />
      <JobBar x={PX} y={755} w={760} h={60} start={t(3, 0.1)} segs={[{ frac: 3 / 5, color: KATE, at: W(scene, 3, 'zoe does') }, { frac: 2 / 5, color: LEO, at: W(scene, 3, 'ben does') }]} flash={W(scene, 3, 'one whole')} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const card = (children: React.ReactNode, a: number, b: number) => (
    <Win a={a} b={b}>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
    </Win>
  );
  return (
    <>
      {card(<>In the together time, the two shares add up to <span style={{ color: C.green }}>1 whole job</span>.</>, 0, t(1))}
      <JobBar x={460} y={520} w={1000} h={90} start={t(0, 0.2)} end={t(1)} segs={[{ frac: 0.6, color: KATE, at: t(0, 0.4) }, { frac: 0.4, color: LEO, at: t(0, 0.55) }]} flash={t(0, 0.8)} />
      <Label x={760} y={635} start={t(0, 0.5)} end={t(1)} size={44} color={KATE}>Kate's share</Label>
      <Label x={1260} y={635} start={t(0, 0.6)} end={t(1)} size={44} color={LEOT}>Leo's share</Label>
      <Win a={t(1)} b={INF}>
        <div style={{ position: 'absolute', left: 160, top: 220, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '34px 44px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`\text{together} \times \text{together}`} size={62} />
          <div style={{ height: 14 }} />
          <Tex tex={T`= \text{one's extra hours} \times \text{other's extra hours}`} size={62} color={C.primary} />
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Many hands, light work!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  'sol1-ten': Sol1Ten,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the three time bars, off-scale, no answer.
export const Thumb: React.FC = () => {
  const row = (y: number, name: string, color: string, tc: string, main: number, gap: number, a: string, b?: string) => (
    <g>
      <text x={0} y={y - 14} fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={tc}>{name}</text>
      <rect x={0} y={y} width={main} height={96} rx={18} fill={color} />
      <text x={main / 2} y={y + 49} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff">{a}</text>
      {gap > 0 && (
        <>
          <rect x={main + 3} y={y + 3} width={gap - 6} height={90} rx={16} fill={soft(color)} stroke={color} strokeWidth={6} />
          <text x={main + gap / 2} y={y + 49} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={tc}>{b}</text>
        </>
      )}
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Long', <span key="t" style={{ color: C.primary }}>Together?</span>]}>
      <svg viewBox="0 0 640 560" style={{ width: '100%', height: '100%' }}>
        {row(60, 'Together', C.primary, C.primary, 230, 0, '? h')}
        {row(240, 'Kate', KATE, KATE, 230, 150, '?', '+ 5 h')}
        {row(420, 'Leo', LEO, LEOT, 230, 290, '?', '+ 20 h')}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
