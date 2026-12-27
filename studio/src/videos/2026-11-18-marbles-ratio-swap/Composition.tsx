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

export const SLUG = '2026-11-18-marbles-ratio-swap';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const RED = '#e8505b'; // marble colors are content, not UI
const BLU = '#3b82f6';
const RED_SOFT = 'rgba(232, 80, 91, 0.16)';
const BLU_SOFT = 'rgba(59, 130, 246, 0.16)';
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

// ---------- marbles ----------
const Marble: React.FC<{ x: number; y: number; r: number; color: string; o?: number; num?: string }> = ({ x, y, r, color, o = 1, num }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={color} stroke="rgba(0,0,0,0.18)" strokeWidth={Math.max(2, r * 0.07)} />
    {!num && <circle cx={x - r * 0.36} cy={y - r * 0.38} r={r * 0.22} fill="#fff" opacity={0.85} />}
    {num && (
      <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.25} fill="#fff">
        {num}
      </text>
    )}
  </g>
);

type Item = { slot: number; c: 'R' | 'B'; in?: number; out?: number };
const COL = { R: RED, B: BLU };

/** An open-top box of marbles. Slots fill left to right, bottom row first. Marbles drop in at `in` and lift out at `out`. */
const MarbleBox: React.FC<{ x: number; y: number; w: number; h: number; cols: number; items: Item[]; r?: number }> = ({ x, y, w, h, cols, items, r }) => {
  const f = useCurrentFrame();
  const pad = 18;
  const pitch = (w - 2 * pad) / cols;
  const rr = r ?? pitch * 0.4;
  return (
    <g>
      <path d={`M ${x} ${y} L ${x} ${y + h} L ${x + w} ${y + h} L ${x + w} ${y}`} fill="none" stroke={GREY} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={x + 5} y={y} width={w - 10} height={h - 5} fill="#fff" opacity={0.7} />
      {items.map((it, i) => {
        const inP = it.in === undefined ? 1 : ease(f, it.in, 12);
        const outP = it.out === undefined ? 0 : ease(f, it.out, 12);
        const o = Math.min(inP, 1 - outP);
        if (o <= 0.01) return null;
        const px = x + pad + pitch * (it.slot % cols) + pitch / 2;
        const py = y + h - pad - pitch / 2 - pitch * Math.floor(it.slot / cols) + (1 - inP) * -170 - outP * 170;
        return <Marble key={i} x={px} y={py} r={rr} color={COL[it.c]} o={o} />;
      })}
    </g>
  );
};

const mk = (red: number[], blue: number[]): Item[] => [...red.map((slot) => ({ slot, c: 'R' as const })), ...blue.map((slot) => ({ slot, c: 'B' as const }))];
const START_R = [0, 2, 3, 5, 6, 8, 9, 11, 12, 14];
const START_B = [1, 4, 7, 10, 13, 15];
const OUT_R = [0, 3, 6, 9]; // slots whose red marble leaves
const IN_SLOTS = [0, 3, 6, 9, 16, 17, 18, 19]; // where the 8 blue marbles land

/** The illustration box: 10 red + 6 blue, then 4 red hop out and 8 blue drop in (6 red + 14 blue). */
const tradeItems = (t0: number, gap = 14): Item[] => {
  const items: Item[] = [];
  START_R.forEach((s) => items.push({ slot: s, c: 'R', out: OUT_R.includes(s) ? t0 + OUT_R.indexOf(s) * gap : undefined }));
  START_B.forEach((s) => items.push({ slot: s, c: 'B' }));
  IN_SLOTS.forEach((s, j) => items.push({ slot: s, c: 'B', in: t0 + Math.floor(j / 2) * gap + 6 + (j % 2) * 6 }));
  return items;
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
            <rect x={-bw / 2 + 4} y={-bh / 2} width={bw - 8} height={bh} rx={14} fill={red ? RED_SOFT : BLU_SOFT} stroke={red ? RED : BLU} strokeWidth={6} />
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

// ---------- question text ----------
const PROMPT = 'A box has red and blue marbles in the ratio 5 : 3. Maria takes out some red marbles and puts in twice as many blue marbles. Now the ratio of red to blue is 3 : 5. What is the smallest number of marbles that could have been in the box at first?';
const VARIANT = 'A jar has red and blue marbles in the ratio 3 : 2. Leo takes out some red marbles and puts in 3 times as many blue marbles. Now the ratio of red to blue is 1 : 2. What is the smallest number of marbles that could have been in the jar at first?';

const PromptCard: React.FC<{ marks?: [number, number, number] }> = ({ marks }) => {
  const M = (i: number, t: React.ReactNode) => (marks ? <Mark on={marks[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: 80, top: 130, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      A box has red and blue marbles in the ratio 5 : 3. Maria {M(0, 'takes out some red marbles')} and puts in {M(0, 'twice as many blue marbles')}. Now the ratio of red to blue is {M(1, '3 : 5')}. What is the {M(2, 'smallest number of marbles')} that could have been in the box at first?
    </div>
  );
};

const CHOICES = ['40', '64', '80', '88', '96'];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = W(scene, 0, 'One sneaky', 0);
  return (
    <>
      <Stage>
        <MarbleBox x={660} y={250} w={600} h={410} cols={6} items={tradeItems(t0)} />
      </Stage>
      <Chip x={960} y={690} start={0} color={VIO} center>
        Maria
      </Chip>
      {f < 0 && null}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - at(scene, 3, 0.85)) / 24)) * Math.PI);
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <PromptCard marks={[at(scene, 1, 0.1), at(scene, 2, 0.45), at(scene, 3, 0.35)]} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '960px 500px', transform: `scale(${pulse})`, ...fadeUp(f, 4, 10) }}>
        <Choices x={570} y={440} start={() => 4} items={CHOICES} />
      </div>
      <Stage>
        <MarbleBox x={1500} y={600} w={300} h={230} cols={6} items={mk([0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11, 12, 13, 14, 15])} />
      </Stage>
      <Chip x={110} y={620} start={at(scene, 0, 0.55)} color={VIO}>
        red : blue = 5 : 3
      </Chip>
      {/* L1: 1 red out, 2 blue in */}
      <Stage>
        <Marble x={560} y={790} r={34} color={RED} o={ease(f, at(scene, 1, 0.3), 10)} />
        <Marble x={800} y={790} r={34} color={BLU} o={ease(f, at(scene, 1, 0.5), 10)} />
        <Marble x={886} y={790} r={34} color={BLU} o={ease(f, at(scene, 1, 0.5), 10)} />
        <Arrow x1={612} y1={790} x2={730} y2={790} start={at(scene, 1, 0.4)} />
      </Stage>
      <Label x={425} y={750} start={at(scene, 1, 0.3)} size={44} color={C.muted} center={false}>
        out
      </Label>
      <Label x={940} y={750} start={at(scene, 1, 0.5)} size={44} color={C.muted} center={false}>
        in
      </Label>
      <Chip x={1010} y={620} start={at(scene, 2, 0.6)} color={VIO}>
        red : blue = 3 : 5
      </Chip>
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
        <Marble x={700} y={500} r={52} color={RED} o={ease(f, at(scene, 1, 0.2), 10)} />
        <Arrow x1={700} y1={565} x2={700} y2={650} start={at(scene, 1, 0.45)} color={C.red} />
        <Marble x={1180} y={500} r={52} color={BLU} o={ease(f, at(scene, 1, 0.6), 10)} />
        <Marble x={1310} y={500} r={52} color={BLU} o={ease(f, at(scene, 1, 0.6), 10)} />
        <Arrow x1={1245} y1={400} x2={1245} y2={440} start={at(scene, 1, 0.75)} color={C.primary} />
      </Stage>
      <Label x={700} y={670} start={at(scene, 1, 0.45)} size={50} color={C.red}>
        1 red out
      </Label>
      <Label x={1245} y={330} start={at(scene, 1, 0.75)} size={50} color={C.primary}>
        2 blue in
      </Label>
      <Chip x={960} y={775} start={at(scene, 2, 0.25)} color={VIO} center size={46}>
        smallest starting total, every count a whole number
      </Chip>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 150, width: 1130, fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>{variant ? VARIANT : PROMPT}</div>
      {!variant && <Choices x={80} y={560} start={() => 10} items={CHOICES} />}
      {variant && (
        <Stage>
          <MarbleBox x={150} y={600} w={300} h={220} cols={5} items={mk([0, 1, 2], [3, 4])} />
        </Stage>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

// ---------- Solution 1 ----------
const Sol1Setup: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const bw = 104;
  const bx = 110;
  const L4 = t(4);
  const RX = 1010;
  return (
    <>
      <Stage>
        <PartsBar x={bx} y={190} bw={bw} nR={5} nB={3} label="k" start={t(0, 0.3)} end={L4} />
        <Arrow x1={bx + 2.5 * bw} y1={300} x2={bx + 2.5 * bw} y2={365} start={t(2, 0.3)} end={L4} color={C.red} />
        <Arrow x1={bx + 6.5 * bw} y1={300} x2={bx + 6.5 * bw} y2={365} start={t(2, 0.6)} end={L4} color={C.primary} />
        <PartsBar x={bx} y={190} bw={bw} nR={3} nB={5} label="part" start={L4 + 2} end={INF} />
      </Stage>
      <Label x={bx} y={310} start={t(0, 0.45)} end={t(2)} size={42} color={VIO} center={false}>
        each part = k marbles
      </Label>
      <Eq x={bx + 2.5 * bw} y={375} start={t(2, 0.3)} end={L4} center tex="-x" size={64} color={C.red} />
      <Eq x={bx + 6.5 * bw} y={375} start={t(2, 0.6)} end={L4} center tex="+2x" size={64} color={C.primary} />
      <Label x={bx + 2.5 * bw} y={470} start={t(2, 0.35)} end={L4} size={40} color={C.red}>
        x red out
      </Label>
      <Label x={bx + 6.5 * bw} y={470} start={t(2, 0.65)} end={L4} size={40} color={C.primary}>
        2x blue in
      </Label>
      {/* right panel: parts, then the new counts */}
      <Eq x={RX} y={170} start={t(1, 0.25)} end={L4} tex="\text{red} = 5k" />
      <Eq x={RX} y={260} start={t(1, 0.5)} end={L4} tex="\text{blue} = 3k" />
      <Eq x={RX} y={350} start={t(1, 0.75)} end={L4} tex="\text{total} = 8k" />
      <Eq x={RX} y={500} start={t(3, 0.35)} end={L4} tex="\text{new red} = 5k - x" />
      <Eq x={RX} y={590} start={t(3, 0.7)} end={L4} tex="\text{new blue} = 3k + 2x" />
      {/* L4: the why picture */}
      <Label x={bx + 1.5 * bw} y={300} start={t(4, 0.2)} size={44} color={RED}>
        3 parts
      </Label>
      <Label x={bx + 5.5 * bw} y={300} start={t(4, 0.3)} size={44} color={BLU}>
        5 parts
      </Label>
      <Eq x={bx} y={400} start={t(4, 0.4)} tex="5 \times (3 \text{ parts}) = 15 \text{ parts}" size={52} />
      <Eq x={bx} y={500} start={t(4, 0.65)} tex="3 \times (5 \text{ parts}) = 15 \text{ parts}" size={52} />
      <Eq x={bx + 700} y={394} start={t(4, 0.7)} tex="=" size={120} color={C.green} />
      <Eq x={RX + 40} y={170} start={t(4, 0.88)} tex="5(5k - x) = 3(3k + 2x)" size={52} />
      <Eq x={RX + 40} y={290} start={t(5, 0.45)} tex="25k - 5x = 9k + 6x" size={52} />
      <Eq x={RX + 40} y={410} start={t(6, 0.35)} tex="25k - 9k = 6x + 5x" size={52} />
      <Eq x={RX + 40} y={540} start={t(6, 0.7)} tex={<span style={{ display: 'inline-block', border: `6px solid ${VIO}`, borderRadius: 18, padding: '6px 26px' }}><Tex tex="16k = 11x" size={64} color={VIO} /></span>} />
    </>
  );
};

const GridDots: React.FC<{ x: number; y: number; n: number; cols: number; color: string; pitch?: number; r?: number; from?: number; vis?: (i: number) => number }> = ({ x, y, n, cols, color, pitch = 34, r = 14, from = 0, vis }) => (
  <g>
    {Array.from({ length: n }, (_, k) => {
      const i = from + k;
      const o = vis ? vis(i) : 1;
      if (o <= 0.01) return null;
      return <Marble key={i} x={x + pitch * (i % cols) + pitch / 2} y={y + pitch * Math.floor(i / cols) + pitch / 2} r={r} color={color} o={o} />;
    })}
  </g>
);

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L3 = t(3);
  const L5 = t(5);
  const L6 = t(6);
  const RX = 1010;
  // marble grids: 55 red (5 rows of 11), 33 blue (3 rows) + 32 more blue
  const redOut = ease(f, t(4, 0.35), 14);
  const redBack = ease(f, L6, 14);
  const blueIn = ease(f, t(4, 0.65), 14);
  const gridIn = ease(f, L3, 12);
  return (
    <>
      {/* L0-L2: the key step */}
      <Win a={0} b={L3}>
        <Eq x={960} y={150} start={t(0, 0.05)} center tex={<span style={{ display: 'inline-block', border: `6px solid ${VIO}`, borderRadius: 18, padding: '6px 26px' }}><Tex tex="16k = 11x" size={84} color={VIO} /></span>} />
        <Chip x={1260} y={330} start={t(0, 0.4)} color={VIO} center size={46}>
          multiple of 11
        </Chip>
        <Chip x={660} y={330} start={t(0, 0.75)} color={VIO} center size={46}>
          so a multiple of 11 too
        </Chip>
        <Stage>
          <Arrow x1={1030} y1={365} x2={940} y2={365} start={t(0, 0.7)} />
        </Stage>
        <Eq x={110} y={450} start={t(1, 0.1)} tex="16 = 2 \times 2 \times 2 \times 2" size={60} />
        <NoBubble x={770} y={450} start={t(1, 0.35)} tex="11\,?" />
        <Eq x={110} y={570} start={t(1, 0.7)} tex="k = \mathbf{11}, 22, 33, \ldots" size={60} color={VIO} />
        <Eq x={110} y={700} start={t(2, 0.3)} tex="k = 11" size={60} />
        <Eq x={500} y={700} start={t(2, 0.5)} tex="16 \times 11 = 11x \;\Rightarrow\; x = 16" size={60} />
      </Win>
      {/* L3-L6: check with marbles */}
      <Stage>
        <g opacity={gridIn}>
          <GridDots x={110} y={190} n={55} cols={11} color={RED} vis={(i) => (i >= 39 ? Math.max(1 - redOut, redBack) : 1)} />
          <GridDots x={110} y={440} n={65} cols={11} color={BLU} vis={(i) => (i >= 33 ? Math.max(0, blueIn - redBack) : 1)} />
        </g>
      </Stage>
      <Label x={500} y={190} start={L3} size={44} color={RED} center={false}>
        red
      </Label>
      <Label x={500} y={440} start={L3} size={44} color={BLU} center={false}>
        blue
      </Label>
      <Eq x={RX} y={170} start={t(3, 0.4)} end={L5} tex="5 \times 11 = 55 \text{ red}" />
      <Eq x={RX} y={260} start={t(3, 0.75)} end={L5} tex="3 \times 11 = 33 \text{ blue}" />
      <Eq x={RX} y={410} start={t(4, 0.12)} end={L5} tex="55 - 16 = 39 \text{ red}" />
      <Eq x={RX} y={500} start={t(4, 0.5)} end={L5} tex="2 \times 16 = 32" />
      <Eq x={RX} y={590} start={t(4, 0.7)} end={L5} tex="33 + 32 = 65 \text{ blue}" />
      <Eq x={RX} y={200} start={t(5, 0.1)} end={L6} tex="39 = 3 \times 13" />
      <Eq x={RX} y={300} start={t(5, 0.4)} end={L6} tex="65 = 5 \times 13" />
      <Eq x={RX} y={420} start={t(5, 0.7)} end={L6} tex="39 : 65 = 3 : 5" />
      <Win a={0} b={L6}>
        <Check x={RX + 520} y={412} start={t(5, 0.8)}>
          <span style={{ opacity: 0 }}>.</span>
        </Check>
      </Win>
      <Eq x={RX} y={250} start={t(6, 0.1)} tex="55 + 33" />
      <Eq x={RX + 330} y={250} start={t(6, 0.55)} tex="= 88" color={C.green} />
      <Confetti x={1450} y={560} start={t(6, 0.9)} seed={11} />
      <Answer x={1450} y={560} value="D" start={t(6, 0.9)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L3 = t(3);
  const L4 = t(4);
  const L5 = t(5);
  const L6 = t(6);
  const tradeEnd = L3;
  return (
    <>
      {/* L0: legend; L1: the trade */}
      <Stage>
        <g opacity={1 - ease(f, tradeEnd - 7, 7)}>
          <Marble x={150} y={230} r={56} color={RED} num="2" o={ease(f, t(0, 0.1), 10)} />
          <Marble x={150} y={380} r={56} color={BLU} num="1" o={ease(f, t(0, 0.55), 10)} />
          <Marble x={150} y={560} r={42} color={RED} o={ease(f, t(1, 0.1), 10) * (1 - ease(f, t(1, 0.2), 10) * 0.65)} />
          <Marble x={420} y={560} r={42} color={BLU} o={ease(f, t(1, 0.5), 10)} />
          <Marble x={520} y={560} r={42} color={BLU} o={ease(f, t(1, 0.5), 10)} />
        </g>
      </Stage>
      <Label x={250} y={190} start={t(0, 0.1)} end={tradeEnd} size={54} center={false}>
        red = 2 points
      </Label>
      <Label x={250} y={340} start={t(0, 0.55)} end={tradeEnd} size={54} center={false}>
        blue = 1 point
      </Label>
      <Eq x={230} y={520} start={t(1, 0.2)} end={tradeEnd} tex="-2" size={64} color={C.red} />
      <Eq x={600} y={520} start={t(1, 0.55)} end={tradeEnd} tex="+1 + 1 = +2" size={64} color={C.primary} />
      <Eq x={1150} y={520} start={t(1, 0.85)} end={tradeEnd} tex="\text{net } 0" size={64} color={VIO} />
      <Chip x={960} y={700} start={t(2, 0.3)} end={tradeEnd} color={C.green} center size={60}>
        points never change
      </Chip>
      {/* L3-L4: the two bars */}
      <Stage>
        <PartsBar x={110} y={180} bw={80} nR={5} nB={3} label="k" start={L3 + 2} end={L5} />
        <PartsBar x={110} y={330} bw={80} nR={3} nB={5} label="y" start={t(4, 0.05)} end={L5} />
      </Stage>
      <Eq x={800} y={170} start={t(3, 0.3)} end={L5} tex="5k \times 2 = 10k" size={54} />
      <Eq x={800} y={255} start={t(3, 0.52)} end={L5} tex="3k \times 1 = 3k" size={54} />
      <Eq x={800} y={340} start={t(3, 0.75)} end={L5} tex="10k + 3k = 13k \text{ points}" size={54} />
      <Eq x={800} y={470} start={t(4, 0.25)} end={L5} tex="3y \times 2 = 6y" size={54} />
      <Eq x={800} y={555} start={t(4, 0.5)} end={L5} tex="5y \times 1 = 5y" size={54} />
      <Eq x={800} y={640} start={t(4, 0.75)} end={L5} tex="6y + 5y = 11y \text{ points}" size={54} />
      {/* L5-L7 */}
      <Eq x={960} y={150} start={t(5, 0.2)} center tex="13k = 11y" size={84} color={VIO} />
      <Eq x={140} y={300} start={t(5, 0.55)} end={L6} tex="13" size={64} />
      <NoBubble x={290} y={290} start={t(5, 0.6)} end={L6} tex="11\,?" />
      <Eq x={140} y={430} start={t(5, 0.85)} end={L6} tex="k \text{ is a multiple of } 11" size={60} />
      <Eq x={140} y={290} start={t(6, 0.12)} tex="k = 11" size={60} />
      <Eq x={140} y={400} start={t(6, 0.4)} tex="13 \times 11 = 11 \times y \;\Rightarrow\; y = 13" size={60} />
      <Eq x={140} y={520} start={t(6, 0.7)} tex="8 \times 11 = 88" size={60} color={C.green} />
      <Check x={800} y={530} start={t(6, 0.8)}>
        <span style={{ fontSize: 40, color: C.muted }}>same as Solution 1</span>
      </Check>
      <Chip x={960} y={700} start={t(7, 0.2)} color={VIO} center size={46}>
        fixed trade (1 out → 2 in)? look for what never changes
      </Chip>
    </>
  );
};

// ---------- traps ----------
const ROWS: { ch: string; v: string; k: number }[] = [
  { ch: 'A', v: '40', k: 5 },
  { ch: 'B', v: '64', k: 8 },
  { ch: 'C', v: '80', k: 10 },
  { ch: 'D', v: '88', k: 11 },
  { ch: 'E', v: '96', k: 12 },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const TX = 100;
  const TY = 250;
  const RH = 100;
  const kAt = [t(1, 0.45), t(3, 0.25), t(3, 0.7), t(4, 0.9), t(4, 0.2)];
  const xAt = [t(2, 0.85), t(4, 0.55), t(4, 0.6), INF, t(4, 0.65)];
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: 160, display: 'flex', gap: 0, fontSize: 36, fontWeight: 800, color: C.muted, ...fadeUp(f, t(0, 0.1)) }}>
        <div style={{ width: 290 }}>choice</div>
        <div style={{ width: 330 }}>total = 8 × k</div>
        <div style={{ width: 320 }}>k a multiple of 11?</div>
      </div>
      <Chip x={1140} y={110} start={t(0, 0.7)} color={C.green} size={36}>
        every row: 5 : 3 ✓ at start
      </Chip>
      {ROWS.map((r, i) => {
        const y = TY + i * RH;
        const start = t(0, 0.2 + i * 0.12);
        const glow = r.ch === 'D' ? ease(f, t(4, 0.9), 10) : 0;
        return (
          <div key={r.ch}>
            <div style={{ position: 'absolute', left: TX, top: y, width: 250, background: C.card, borderRadius: 18, padding: '8px 24px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${glow > 0.5 ? C.green : 'transparent'}`, ...fadeUp(f, start, 10) }}>
              <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{r.ch}</span>
              {r.v}
            </div>
            <Eq x={TX + 290} y={y - 2} start={start + 4} tex={f >= kAt[i] ? `= 8 \\times ${r.k}` : '= 8 \\times \\_'} size={50} color={f >= kAt[i] ? C.ink : C.muted} />
            {xAt[i] < INF && f >= xAt[i] && (
              <div style={{ position: 'absolute', left: TX + 640, top: y - 6, fontSize: 64, fontWeight: 900, color: C.red, transform: `scale(${pop(f, xAt[i])})` }}>✗</div>
            )}
            {r.ch === 'D' && f >= t(4, 0.9) && (
              <div style={{ position: 'absolute', left: TX + 640, top: y - 6, fontSize: 64, fontWeight: 900, color: C.green, transform: `scale(${pop(f, t(4, 0.9))})` }}>✓</div>
            )}
          </div>
        );
      })}
      {/* trap card for A */}
      <div style={{ position: 'absolute', left: 1130, top: 190, width: 740, height: 440, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.red}`, borderRadius: 26, padding: '16px 34px', opacity: ease(f, t(1, 0.3), 10) * (1 - ease(f, t(3, 0) - 6, 6)) }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: C.red }}>Trap: only checked the start</div>
      </div>
      <Eq x={1170} y={268} start={t(1, 0.55)} end={t(3)} tex="40 = 25 \text{ red} + 15 \text{ blue}" size={46} />
      <Eq x={1170} y={344} start={t(2, 0.15)} end={t(3)} tex="k = 5" size={52} />
      <Eq x={1170} y={420} start={t(2, 0.35)} end={t(3)} tex="11x = 16 \times 5 = 80" size={52} />
      <Eq x={1170} y={494} start={t(2, 0.7)} end={t(3)} tex="80 \div 11" size={52} />
      <Label x={1560} y={550} start={t(2, 0.85)} end={t(3)} size={44} color={C.red}>
        ✗ not whole
      </Label>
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
        A jar has red and blue marbles in the ratio 3 : 2. Leo takes out some red marbles and puts in <b style={{ color: VIO }}>3 times</b> as many blue marbles.
        {f >= t(1, 0) && (
          <div style={{ marginTop: 12, ...fadeUp(f, t(1, 0), 10) }}>
            Now the ratio of red to blue is 1 : 2. What is the smallest number of marbles that could have been in the jar at first?
          </div>
        )}
      </div>
      <Stage>
        <MarbleBox x={250} y={560} w={330} h={240} cols={5} items={mk([0, 1, 2], [3, 4])} />
        <Marble x={900} y={640} r={40} color={RED} o={ease(f, t(0, 0.6), 10)} />
        <Arrow x1={960} y1={640} x2={1080} y2={640} start={t(0, 0.7)} />
        {[0, 1, 2].map((i) => (
          <Marble key={i} x={1170 + i * 90} y={640} r={40} color={BLU} o={ease(f, t(0, 0.75), 10)} />
        ))}
      </Stage>
      <Label x={1140} y={690} start={t(0, 0.8)} size={44} color={C.muted}>
        1 red out → 3 blue in
      </Label>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const L1 = t(1);
  const L3 = t(3);
  const L4 = t(4);
  const L5 = t(5);
  const L6 = t(6);
  const RX = 1000;
  return (
    <>
      <Stage>
        <g opacity={1 - ease(f, L3 - 7, 7)}>
          <Marble x={150} y={230} r={50} color={RED} num="3" o={ease(f, t(0, 0.35), 10)} />
          <Marble x={150} y={360} r={50} color={BLU} num="1" o={ease(f, t(0, 0.5), 10)} />
          <Marble x={150} y={520} r={38} color={RED} o={ease(f, t(0, 0.25), 10)} />
          {[0, 1, 2].map((i) => (
            <Marble key={i} x={150 + i * 90} y={640} r={38} color={BLU} o={ease(f, t(0, 0.6), 10)} />
          ))}
        </g>
      </Stage>
      <Label x={240} y={195} start={t(0, 0.35)} end={L3} size={48} center={false}>
        red = 3 points
      </Label>
      <Label x={240} y={325} start={t(0, 0.5)} end={L3} size={48} center={false}>
        blue = 1 point
      </Label>
      <Eq x={230} y={480} start={t(0, 0.3)} end={L3} tex="-3" size={60} color={C.red} />
      <Eq x={430} y={600} start={t(0, 0.65)} end={L3} tex="+1 + 1 + 1 = +3" size={60} color={C.primary} />
      <Eq x={RX} y={170} start={t(1, 0.3)} end={L3} tex="3k \times 3 = 9k" size={54} />
      <Eq x={RX} y={255} start={t(1, 0.55)} end={L3} tex="2k \times 1 = 2k" size={54} />
      <Eq x={RX} y={340} start={t(1, 0.8)} end={L3} tex="9k + 2k = 11k \text{ points}" size={54} />
      <Eq x={RX} y={470} start={t(2, 0.25)} end={L3} tex="y \times 3 = 3y" size={54} />
      <Eq x={RX} y={555} start={t(2, 0.5)} end={L3} tex="2y \times 1 = 2y" size={54} />
      <Eq x={RX} y={640} start={t(2, 0.75)} end={L3} tex="3y + 2y = 5y \text{ points}" size={54} />
      {/* L3 */}
      <Eq x={960} y={170} start={t(3, 0.15)} end={L4} center tex="11k = 5y" size={84} color={VIO} />
      <Eq x={380} y={340} start={t(3, 0.4)} end={L4} tex="11" size={64} />
      <NoBubble x={500} y={330} start={t(3, 0.45)} end={L4} tex="5\,?" />
      <Eq x={380} y={470} start={t(3, 0.75)} end={L4} tex="k \text{ is a multiple of } 5" size={60} />
      {/* L4 */}
      <Eq x={140} y={170} start={t(4, 0.12)} end={L5} tex="k = 5" size={58} />
      <Eq x={140} y={270} start={t(4, 0.3)} end={L5} tex="3 \times 5 = 15 \text{ red}" size={58} />
      <Eq x={140} y={370} start={t(4, 0.45)} end={L5} tex="2 \times 5 = 10 \text{ blue}" size={58} />
      <Eq x={140} y={500} start={t(4, 0.78)} end={L5} tex="15 + 10 = 25" size={64} color={C.green} />
      <Confetti x={1450} y={460} start={t(4, 0.9)} seed={5} />
      <Answer x={1450} y={460} value="25" start={t(4, 0.9)} chime={CHIME} />
      <Label x={1450} y={610} start={t(4, 0.92)} end={L5} size={44} color={C.green}>
        marbles
      </Label>
      {/* L5 */}
      <Eq x={140} y={170} start={t(5, 0.15)} end={L6} tex="5y = 11 \times 5 = 55 \;\Rightarrow\; y = 11" size={58} />
      <Eq x={140} y={290} start={t(5, 0.5)} end={L6} tex="15 \to 11 \text{ red}" size={58} />
      <Eq x={140} y={410} start={t(5, 0.8)} end={L6} tex="15 - 11 = 4 \text{ out}" size={58} />
      {/* L6 */}
      <Eq x={140} y={170} start={t(6, 0.1)} tex="3 \times 4 = 12 \text{ blue in}" size={58} />
      <Eq x={140} y={290} start={t(6, 0.4)} tex="10 + 12 = 22 \text{ blue}" size={58} />
      <Eq x={140} y={410} start={t(6, 0.7)} tex="11 : 22 = 1 : 2" size={58} />
      <Check x={900} y={420} start={t(6, 0.8)}>
        <span style={{ opacity: 0 }}>.</span>
      </Check>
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
      {card(<>Give the ratio's parts one size, <i style={{ color: VIO }}>k</i>. Find the smallest <i style={{ color: VIO }}>k</i> that keeps every count whole.</>, 0, t(1))}
      <Stage>
        <PartsBar x={460} y={470} bw={125} nR={5} nB={3} label="k" start={t(0, 0.4)} end={t(1)} />
        <g opacity={ease(f, t(1, 0.4), 10) * (1 - ease(f, t(2) - 7, 7))}>
          <Marble x={780} y={560} r={70} color={RED} num="2" />
          <Marble x={1140} y={560} r={70} color={BLU} num="1" />
        </g>
      </Stage>
      {card('Fixed trade? Look for what never changes.', t(1), t(2))}
      <Label x={780} y={660} start={t(1, 0.45)} end={t(2)} size={50} color={RED}>
        red = 2 points
      </Label>
      <Label x={1140} y={660} start={t(1, 0.45)} end={t(2)} size={50} color={BLU}>
        blue = 1 point
      </Label>
      <SignOff start={at(scene, 2, 0.1)} text="Try a trade of your own!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-setup': Sol1Setup,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): mostly-red box → mostly-blue box, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Red to Blue:', 'How Many?']}>
    <svg viewBox="0 0 700 600" style={{ width: '100%', height: '100%' }}>
      <MarbleBox x={0} y={190} w={300} h={290} cols={4} items={mk([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15])} r={28} />
      <MarbleBox x={400} y={190} w={300} h={290} cols={4} items={[]} r={28} />
      <Arrow x1={315} y1={340} x2={385} y2={340} start={-30} />
      <text x={150} y={160} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={C.ink}>
        5 : 3
      </text>
      <text x={550} y={160} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={C.ink}>
        3 : 5
      </text>
      <text x={350} y={560} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={38} fill={VIO}>
        1 red out, 2 blue in, again and again
      </text>
      <text x={550} y={410} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={200} fill={VIO}>
        ?
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
