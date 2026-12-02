import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-friends-enemies-linked';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = C.primary; // friends
const VIO = C.violet; // enemies
const RED = C.red;
const GREY = '#c8ccd8';
const NAMES = ['Ava', 'Ben', 'Cal', 'Dot', 'Eli', 'Fay'];
const PAIRS: [number, number][] = range(6).flatMap((i) => range(6).filter((j) => j > i).map((j): [number, number] => [i, j]));

// ---------- the two fixed patterns ----------
const SPLIT_G = ['0-1', '0-5', '1-5', '2-3', '3-4'];
const BOTH_G = ['0-1', '1-2', '2-3', '3-4', '4-5'];
const key = (i: number, j: number) => `${i}-${j}`;
const grp = (k: number) => (k === 0 || k === 1 || k === 5 ? 1 : 2);
const splitG = (i: number, j: number) => SPLIT_G.includes(key(i, j));
const bothG = (i: number, j: number) => BOTH_G.includes(key(i, j));

// ---------- the hexagon figure ----------
type E = { c: 'g' | 'p'; o?: number; p?: number; w?: number; glow?: number; dash?: boolean; z?: number; mix?: number };
type Pt = [number, number];
const hexPos = (cx: number, cy: number, R: number) => (k: number): Pt => [cx + R * Math.cos(((-90 + 60 * k) * Math.PI) / 180), cy + R * Math.sin(((-90 + 60 * k) * Math.PI) / 180)];

const Net: React.FC<{
  cx?: number; cy?: number; R?: number; nr?: number; lab?: number; labels?: boolean;
  edge: (i: number, j: number, n: number) => E | null;
  nodeO?: (k: number) => number;
  ring?: (k: number) => string | undefined;
  pos?: (k: number) => Pt;
  names?: string[];
  initials?: boolean;
}> = ({ cx = 520, cy = 470, R = 240, nr = 34, lab = 48, labels = true, edge, nodeO = () => 1, ring = () => undefined, pos, names = NAMES, initials = false }) => {
  const P = pos ?? hexPos(cx, cy, R);
  const pairs = pos ? (range(names.length).flatMap((i) => range(names.length).filter((j) => j > i).map((j): [number, number] => [i, j]))) : PAIRS;
  const es = pairs.map(([i, j], n) => ({ i, j, e: edge(i, j, n) })).filter((x) => x.e).sort((a, b) => (a.e!.z ?? 0) - (b.e!.z ?? 0));
  return (
    <g>
      {es.map(({ i, j, e }) => {
        const [x1, y1] = P(i);
        const [x2, y2] = P(j);
        const p = e!.p ?? 1;
        if (p <= 0) return null;
        const ex = x1 + (x2 - x1) * p;
        const ey = y1 + (y2 - y1) * p;
        const col = e!.c === 'g' ? GREEN : VIO;
        const w = e!.w ?? 8;
        return (
          <g key={key(i, j)}>
            {(e!.glow ?? 0) > 0 && <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={w + 22} opacity={0.28 * e!.glow!} strokeLinecap="round" />}
            {e!.mix !== undefined && e!.mix < 1 && <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={GREY} strokeWidth={w} strokeLinecap="round" />}
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={w} opacity={(e!.o ?? 1) * (e!.mix ?? 1)} strokeLinecap="round" strokeDasharray={e!.dash ? '16 14' : undefined} />
          </g>
        );
      })}
      {names.map((nm, k) => {
        const [x, y] = P(k);
        const th = pos ? 0 : ((-90 + 60 * k) * Math.PI) / 180;
        const c = Math.cos(th);
        const s = Math.sin(th);
        const o = nodeO(k);
        const rg = ring(k);
        let lx = x;
        let ly = y;
        let anchor: 'start' | 'middle' | 'end' = 'middle';
        if (Math.abs(c) < 0.3) {
          ly = y + (s < 0 ? -(nr + 34) : nr + 34);
        } else {
          lx = x + (c > 0 ? nr + 14 : -(nr + 14));
          anchor = c > 0 ? 'start' : 'end';
          ly = y + s * 10;
        }
        return (
          <g key={k} opacity={o}>
            {rg && <circle cx={x} cy={y} r={nr + 11} fill="none" stroke={rg} strokeWidth={8} />}
            <circle cx={x} cy={y} r={nr} fill="#fff" stroke={C.ink} strokeWidth={5} />
            {initials && <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={lab} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{nm[0]}</text>}
            {labels && !initials && <text x={lx} y={ly} fontFamily={NUNITO} fontWeight={900} fontSize={lab} textAnchor={anchor} dominantBaseline="central" fill={C.ink}>{nm}</text>}
          </g>
        );
      })}
    </g>
  );
};

/** Soft rounded blob around some points (one group). */
const Blob: React.FC<{ pts: Pt[]; pad?: number; color: string; o?: number }> = ({ pts, pad = 62, color, o = 1 }) => {
  if (o <= 0) return null;
  if (pts.length === 1) return <circle cx={pts[0][0]} cy={pts[0][1]} r={pad} fill={color} opacity={0.2 * o} />;
  const d = `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <g opacity={0.2 * o}>
      <path d={d} fill={color} stroke={color} strokeWidth={pad * 2} strokeLinejoin="round" />
    </g>
  );
};

const SvgText: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, o = 1, anchor = 'middle', children }) => (
  <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o} textAnchor={anchor} dominantBaseline="central" stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">
    {children}
  </text>
);

/** Opacity window: fades in at `a`, out at `b` (omit b to stay). */
const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};
const sw = (f: number, a: number, b?: number): React.CSSProperties => {
  const o = win(f, a, b);
  return { opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 22}px)` };
};

const FigLegend: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', flexDirection: 'column', gap: 18 }}>
    {[{ c: GREEN, t: 'green line = friends' }, { c: VIO, t: 'purple line = enemies' }].map((r) => (
      <div key={r.t} style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 900, color: C.ink, background: C.card, borderRadius: 22, padding: '12px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <div style={{ width: 90, height: 12, borderRadius: 6, background: r.c }} />
        {r.t}
      </div>
    ))}
  </div>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cp = ease(f, 2, 24);
  const coinH = 40 * Math.abs(Math.cos(cp * Math.PI * 3));
  const coinO = 1 - ease(f, 34, 12);
  const blob = ease(f, L(1, 0.1), 16);
  const pair = (i: number, j: number) => PAIRS.findIndex((p) => p[0] === i && p[1] === j);
  return (
    <>
      <Stage>
        <Blob pts={[hexPos(520, 470, 240)(0), hexPos(520, 470, 240)(1), hexPos(520, 470, 240)(5)]} color={GREEN} o={blob} />
        <Blob pts={[hexPos(520, 470, 240)(2), hexPos(520, 470, 240)(3), hexPos(520, 470, 240)(4)]} color={GREEN} o={blob} />
        <Net
          edge={(i, j, n) => {
            const g = splitG(i, j);
            return { c: g ? 'g' : 'p', z: g ? 2 : 0, mix: ease(f, 22 + pair(i, j) * 2, 8) };
          }}
        />
        <g opacity={coinO}>
          <ellipse cx={770} cy={210} rx={44} ry={Math.max(2, coinH + 2)} fill={C.amber} stroke="#c47f00" strokeWidth={5} />
          {coinH > 20 && <text x={770} y={212} fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central" fill="#fff" transform={`scale(1 ${coinH / 40})`} style={{ transformOrigin: '770px 212px' }}>½</text>}
        </g>
      </Stage>
      <Text x={1000} y={330} w={860} size={120} weight={900} style={{ ...sw(f, L(1, 0.3)), lineHeight: 1.12 }}>
        Never<br />
        <span style={{ color: VIO }}>BOTH</span> split.
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Net cx={330} cy={470} R={150} nr={24} labels={false} edge={(i, j) => ({ c: splitG(i, j) ? 'g' : 'p', z: splitG(i, j) ? 2 : 0, w: 6 })} />
      </Stage>
      <div style={{ position: 'absolute', left: 600, top: 140, width: 1270, background: C.card, borderRadius: 28, padding: '30px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, L(0, 0.0)) }}>
        <div>
          <Mark on={L(1, 0.35)}>Six people</Mark> are at a party.
        </div>
        <div style={{ marginTop: 14 }}>
          Each of the <Mark on={L(2, 0.15)}>15 pairs</Mark> is friends with chance <Mark on={L(2, 0.55)}><span style={{ display: 'inline-block', lineHeight: 1, verticalAlign: 'middle' }}><Tex tex={T`\dfrac12`} size={56} /></span></Mark>, or else enemies, each pair on its own.
        </div>
        <div style={{ marginTop: 14 }}>
          What is the probability that any two people are joined by a <Mark on={L(3, 0.4)}>chain of friends</Mark>, and also by a <Mark on={L(4, 0.2)}>chain of enemies</Mark>?
        </div>
      </div>
      <Choices
        x={600}
        y={655}
        start={(i) => [L(5, 0.05), L(5, 0.55), L(6, 0.02), L(6, 0.38), L(6, 0.72)][i]}
        items={[T`\dfrac{379}{2048}`, T`\dfrac{645}{2048}`, T`\dfrac{27}{64}`, T`\dfrac{645}{1024}`, T`\dfrac{1669}{2048}`].map((t, i) => <Tex key={i} tex={t} size={50} />)}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const a = ease(f, L(1, 0.08), 18);
  const b = ease(f, L(1, 0.38), 18);
  const c = ease(f, L(1, 0.65), 18);
  const gl = (v: number) => (v > 0 && v < 1 ? 1 : v >= 1 ? 1 : 0);
  void gl;
  return (
    <>
      <Stage>
        <Net
          edge={(i, j) => {
            const k = key(i, j);
            if (k === '0-1') return { c: 'g', z: 2, w: 8 + 7 * a, glow: a };
            if (k === '1-2') return { c: 'g', z: 2, w: 8 + 7 * b, glow: b };
            if (k === '2-3') return { c: 'g', z: 2, w: 8 + 7 * c, glow: c };
            if (k === '0-3') return { c: 'p', z: 3, w: 8 + 7 * ease(f, L(1, 0.82), 14), glow: ease(f, L(1, 0.82), 14) };
            return { c: bothG(i, j) ? 'g' : 'p', z: bothG(i, j) ? 1 : 0, o: ease(f, 4, 16) * (f > L(1, 0.05) ? 0.55 : 1) + 0.0 };
          }}
        />
      </Stage>
      <FigLegend x={1010} y={190} o={win(f, L(0, 0.1))} />
      <div style={{ position: 'absolute', left: 1010, top: 450, width: 850, ...sw(f, L(1, 0.4)) }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '22px 32px', fontSize: 50, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: GREEN }}>Green</span> links everyone
          <br />
          AND <span style={{ color: VIO }}>purple</span> links everyone
        </div>
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Net cx={400} cy={480} R={190} nr={28} labels={false} edge={(i, j) => ({ c: bothG(i, j) ? 'g' : 'p', z: bothG(i, j) ? 1 : 0, w: 7 })} />
    </Stage>
    <Text x={800} y={140} w={1060} size={50} weight={800} style={{ lineHeight: 1.3 }}>
      The chance that <span style={{ color: GREEN }}>friends</span> link everyone AND <span style={{ color: VIO }}>enemies</span> link everyone?
    </Text>
    <Countdown scene={scene} seconds={5} x={1360} y={600} tick={TICK} />
  </>
);

const IdeaPanelTexts: { t: React.ReactNode }[] = [
  { t: <>Suppose the <span style={{ color: GREEN }}>friends</span> split.</> },
  { t: <>Inside a group, <span style={{ color: GREEN }}>green</span> paths reach everyone.</> },
  { t: <>Ben and Cal are in different groups.</> },
  { t: <>Across groups: always <span style={{ color: VIO }}>enemies</span>.</> },
  { t: <>Two in one group: a 2-step <span style={{ color: VIO }}>purple</span> path.</> },
  { t: <>Swap the colors.</> },
];

const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = hexPos(520, 470, 240);
  const blobO = ease(f, L(1, 0.1), 18);
  const labO = blobO * (1 - ease(f, L(4, 0.0), 8));
  const ghost = win(f, L(2, 0.1), L(2, 0.5));
  const turn = ease(f, L(2, 0.5), 12);
  const xo = ease(f, L(2, 0.6), 10) * (1 - ease(f, L(3, 0.0), 8));
  const pathA = ease(f, L(4, 0.35), 14);
  const pathB = ease(f, L(4, 0.6), 14);
  const lab1 = ease(f, L(4, 0.45), 8);
  const lab2 = ease(f, L(4, 0.7), 8);
  const card = ease(f, L(6, 0.05), 16);
  const panelIdx = [0, 1, 2, 3, 4, 5].map((i) => win(f, L(i, 0.02), L(i + 1, 0.0)));
  const rings = (k: number) => {
    if (f >= L(2, 0.0) && f < L(3, 0.0)) return k === 1 || k === 2 ? C.amber : undefined;
    if (f >= L(4, 0.0) && f < L(5, 0.0)) return k === 0 || k === 5 ? C.amber : k === 2 ? C.blue : undefined;
    return undefined;
  };
  const mini = win(f, L(5, 0.05), L(6, 0.0));
  const mG = (i: number, j: number) => !splitG(i, j) && grp(i) === grp(j) ? false : false;
  void mG;
  // swapped mini: green<->purple of the split pattern
  const miniEdge = (i: number, j: number): E => {
    const wasG = splitG(i, j);
    return { c: wasG ? 'p' : 'g', z: wasG ? 0 : 1, w: 6 };
  };
  const shellO = 1 - card * 0.0;
  return (
    <>
      <Stage>
        <g opacity={shellO}>
          <Blob pts={[P(0), P(1), P(5)]} color={GREEN} o={blobO} />
          <Blob pts={[P(2), P(3), P(4)]} color={GREEN} o={blobO} />
          {ghost > 0 && <line x1={P(1)[0]} y1={P(1)[1]} x2={P(2)[0]} y2={P(2)[1]} stroke={GREEN} strokeWidth={9} strokeDasharray="16 14" opacity={ghost} />}
          <Net
            ring={rings}
            edge={(i, j, n) => {
              if (splitG(i, j)) return { c: 'g', z: 2 };
              const cross = grp(i) !== grp(j);
              if (!cross) return { c: 'p', o: 0.15, z: 0 };
              const k = key(i, j);
              let o = 0.15 + 0.85 * ease(f, L(3, 0.04) + n * 2, 10);
              if (k === '1-2') o = ghost > 0.05 && f < L(2, 0.5) ? 0 : Math.max(o, 0.15 + 0.85 * turn);
              const isA = k === '0-2';
              const isB = k === '2-5';
              const wA = isA ? pathA : isB ? pathB : 0;
              return { c: 'p', o, z: wA > 0 ? 3 : 1, w: 8 + 7 * wA, glow: wA };
            }}
          />
          <SvgText x={290} y={190} o={labO} color={GREEN}>group 1</SvgText>
          <SvgText x={290} y={790} o={labO} color={GREEN}>group 2</SvgText>
          <SvgText x={790} y={470} size={64} color={C.amber} o={ghost}>?</SvgText>
          {xo > 0 && (
            <g opacity={xo} stroke={RED} strokeWidth={10} strokeLinecap="round">
              <line x1={P(1)[0] + 38} y1={452} x2={P(1)[0] + 74} y2={488} />
              <line x1={P(1)[0] + 74} y1={452} x2={P(1)[0] + 38} y2={488} />
            </g>
          )}
          <g opacity={lab1}>
            <circle cx={610} cy={395} r={30} fill="#fff" stroke={VIO} strokeWidth={5} />
            <text x={610} y={396} fontFamily={NUNITO} fontWeight={900} fontSize={40} textAnchor="middle" dominantBaseline="central" fill={VIO}>1</text>
          </g>
          <g opacity={lab2}>
            <circle cx={440} cy={425} r={30} fill="#fff" stroke={VIO} strokeWidth={5} />
            <text x={440} y={426} fontFamily={NUNITO} fontWeight={900} fontSize={40} textAnchor="middle" dominantBaseline="central" fill={VIO}>2</text>
          </g>
        </g>
        {mini > 0 && (
          <g opacity={mini}>
            <Net cx={1465} cy={520} R={130} nr={20} labels={false} edge={(i, j) => miniEdge(i, j)} />
          </g>
        )}
      </Stage>
      {panelIdx.map((o, i) => (
        <Text key={i} x={1010} y={150} w={850} size={52} weight={900} style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, lineHeight: 1.25 }}>
          {IdeaPanelTexts[i].t}
        </Text>
      ))}
      {f >= L(2, 0.0) && f < L(3, 0.0) && (
        <Text x={1010} y={330} w={850} size={48} weight={800} color={C.muted} style={{ ...sw(f, L(2, 0.5), L(3, 0.0)) }}>
          Friends? Then they would be in the same group.
        </Text>
      )}
      {mini > 0 && (
        <Text x={1040} y={715} w={850} size={48} weight={900} style={{ opacity: mini }}>
          enemies split ⇒ <span style={{ color: GREEN }}>friends</span> link
        </Text>
      )}
      {card > 0 && (
        <div style={{ position: 'absolute', left: 990, top: 250, width: 880, height: 400, background: C.card, borderRadius: 36, border: `8px solid ${C.green}`, boxShadow: '0 16px 50px rgba(33,196,93,0.25)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `scale(${0.85 + 0.15 * card})`, opacity: card }}>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.1 }}>Never both split.</div>
          <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.2, marginTop: 24, color: C.green }}>At least one side links.</div>
        </div>
      )}
      <Sequence from={L(6, 0.85)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.28} />
      </Sequence>
    </>
  );
};

// ---------- the table ----------
const TDATA: Record<number, { pat: string; split: string; linked: string }> = {
  1: { pat: '1', split: '0', linked: '1' },
  2: { pat: '2', split: '1', linked: '1' },
  3: { pat: '8', split: '4', linked: '4' },
  4: { pat: '64', split: '26', linked: '38' },
  5: { pat: '1024', split: '296', linked: '728' },
  6: { pat: '32768', split: '6064', linked: '' },
};
const TX = 990;
const TY = 130;
const COLS = { n: [TX, 120], pat: [TX + 120, 270], split: [TX + 390, 230], linked: [TX + 620, 230] } as const;
const RH = 84;

const Table: React.FC<{ on: number; cells?: Record<string, number>; flash?: Record<string, number>; o?: number; hi?: number }> = ({ on, cells = {}, flash = {}, o = 1, hi }) => {
  const f = useCurrentFrame();
  const head = [['n', 'people', C.muted], ['pat', 'patterns', C.muted], ['split', 'split', VIO], ['linked', 'linked', GREEN]] as const;
  return (
    <div style={{ opacity: o * ease(f, on, 14) }}>
      <div style={{ position: 'absolute', left: TX - 24, top: TY - 14, width: 880, height: 70 + RH * 6 + 28, background: C.card, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {head.map(([c, t, col]) => (
        <div key={c} style={{ position: 'absolute', left: COLS[c][0], top: TY, width: COLS[c][1], textAlign: 'center', fontSize: 40, fontWeight: 900, color: col }}>{t}</div>
      ))}
      {range(6).map((r0) => {
        const r = r0 + 1;
        const y = TY + 66 + r0 * RH;
        return (
          <div key={r}>
            {hi === r && <div style={{ position: 'absolute', left: TX - 8, top: y - 4, width: 848, height: RH - 6, borderRadius: 16, background: C.primarySoft }} />}
            <div style={{ position: 'absolute', left: COLS.n[0], top: y, width: COLS.n[1], height: RH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{r}</div>
            {(['pat', 'split', 'linked'] as const).map((c) => {
              const k = `${r}.${c}`;
              const st = cells[k];
              const fl = flash[k];
              const pulse = fl === undefined ? 0 : Math.max(0, 1 - Math.abs(f - fl - 15) / 15);
              const val = TDATA[r][c];
              return (
                <div key={c}>
                  {pulse > 0 && <div style={{ position: 'absolute', left: COLS[c][0] + 20, top: y, width: COLS[c][1] - 40, height: RH - 8, borderRadius: 16, background: C.amber, opacity: 0.45 * pulse }} />}
                  {st !== undefined && val !== '' && (
                    <div style={{ position: 'absolute', left: COLS[c][0], top: y, width: COLS[c][1], height: RH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: c === 'linked' ? GREEN : C.ink, ...fu(f, st) }}>
                      {val}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = hexPos(520, 470, 240);
  const gOn = ease(f, L(2, 0.15), 16);
  const cross = ease(f, L(3, 0.1), 14);
  const pulse = 0.55 + 0.45 * Math.sin((f - L(3, 0.1)) / 5);
  const right = 1 - ease(f, L(5, 0.0), 10);
  const box = (x: number, col: string, t: string, st: number) => (
    <div style={{ position: 'absolute', left: x, top: 650, width: 250, height: 150, background: col, color: '#fff', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 40, fontWeight: 900, lineHeight: 1.15, padding: 14, ...fu(f, st) }}>{t}</div>
  );
  return (
    <>
      <Stage>
        <Blob pts={[P(0), P(1), P(5)]} color={GREEN} o={gOn} />
        <Net
          ring={(k) => (k === 0 && f >= L(2, 0) ? C.amber : undefined)}
          edge={(i, j, n) => {
            if (splitG(i, j)) return { c: 'g', z: 2 };
            const cr = grp(i) !== grp(j);
            if (!cr) return { c: 'p', o: 0.18, z: 0 };
            return { c: 'p', o: 0.18 + 0.82 * cross, z: 1, glow: cross * pulse * 0.8, w: 8 + 3 * cross * pulse };
          }}
        />
        <SvgText x={290} y={200} o={gOn} color={GREEN}>Ava's group</SvgText>
      </Stage>
      <div style={{ opacity: right }}>
        <Text x={1000} y={140} w={880} size={52} weight={800} style={fu(f, L(0, 0.1))}>
          15 pairs × 2 colors
        </Text>
        <div style={{ position: 'absolute', left: 1000, top: 210, ...fu(f, L(0, 0.45)) }}>
          <Tex tex={T`2^{15}=32768`} size={96} />
        </div>
        <Pill x={1000} y={370} color={C.blue} style={fu(f, L(1, 0.15))}>all equally likely</Pill>
        <Pill x={1000} y={455} color={GREEN} style={fu(f, L(1, 0.6))}>count: friends split</Pill>
        <Text x={1000} y={545} w={880} size={46} weight={800} color={GREEN} style={sw(f, L(2, 0.3), L(3, 0.0))}>her group = everyone she reaches by green</Text>
        <Text x={1000} y={545} w={880} size={50} weight={900} color={VIO} style={sw(f, L(3, 0.3))}>forced purple: 1 way</Text>
        {box(980, C.amber, 'choose her group', L(4, 0.15))}
        <div style={{ position: 'absolute', left: 1240, top: 680, fontSize: 70, fontWeight: 900, ...fu(f, L(4, 0.3)) }}>×</div>
        {box(1280, GREEN, 'link it inside', L(4, 0.4))}
        <div style={{ position: 'absolute', left: 1540, top: 680, fontSize: 70, fontWeight: 900, ...fu(f, L(4, 0.55)) }}>×</div>
        {box(1580, C.blue, 'any pattern outside', L(4, 0.65))}
      </div>
      <Table on={L(5, 0.15)} />
    </>
  );
};

const MiniTri: React.FC<{ x: number; y: number; missing: number | null; o: number }> = ({ x, y, missing, o }) => {
  const pts: Pt[] = [[x, y - 70], [x + 80, y + 62], [x - 80, y + 62]];
  const es: [number, number][] = [[0, 1], [1, 2], [0, 2]];
  return (
    <g opacity={o}>
      {es.map(([a, b], n) => (n === missing ? null : <line key={n} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />))}
      {pts.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={20} fill="#fff" stroke={C.ink} strokeWidth={5} />)}
    </g>
  );
};

const TermRow: React.FC<{ y: number; label: string; tex: string; st: number; color?: string; lx?: number }> = ({ y, label, tex, st, color = C.ink, lx = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: lx, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fu(f, st) }}>
      {label && <div style={{ width: 210, fontSize: 40, fontWeight: 800, color: C.muted }}>{label}</div>}
      <Tex tex={tex} size={56} color={color} />
    </div>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells = {
    '1.pat': L(0, 0.1), '1.split': L(0, 0.15), '1.linked': L(0, 0.2),
    '2.pat': L(0, 0.55), '2.split': L(0, 0.6), '2.linked': L(0, 0.65),
    '3.pat': L(1, 0.05), '3.split': L(2, 0.0), '3.linked': L(2, 0.5),
    '4.pat': L(3, 0.05), '4.split': L(3, 0.7), '4.linked': L(3, 0.92),
    '5.pat': L(4, 0.05), '5.split': L(4, 0.55), '5.linked': L(4, 0.85),
  };
  const flash = { '2.linked': L(4, 0.15), '3.linked': L(3, 0.4), '4.linked': L(4, 0.55) };
  const hi = f < L(1, 0) ? 2 : f < L(3, 0) ? 3 : f < L(4, 0) ? 4 : 5;
  const w0 = win(f, L(0, 0.02), L(1, 0.0));
  const w12 = win(f, L(1, 0.0), L(3, 0.0));
  const w3 = win(f, L(3, 0.0), L(4, 0.0));
  const w4 = win(f, L(4, 0.0));
  const m = (n: number) => ease(f, L(2, 0.5) + n * 8, 12);
  return (
    <>
      <Table on={0} cells={cells} flash={flash} hi={hi} o={1} />
      <Stage>
        {/* L0: one person, two people */}
        <g opacity={w0}>
          <circle cx={130} cy={210} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <line x1={130} y1={400} x2={290} y2={400} stroke={GREEN} strokeWidth={10} strokeLinecap="round" />
          <circle cx={130} cy={400} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <circle cx={290} cy={400} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />
        </g>
        {/* L2: the four linked 3-person pictures */}
        <g opacity={w12 * ease(f, L(2, 0.55), 12)}>
          {[0, 1, 2, 3].map((n) => (
            <g key={n} opacity={m(n)}>
              <MiniTri x={130 + n * 235} y={650} missing={n === 0 ? null : n - 1} o={1} />
            </g>
          ))}
        </g>
      </Stage>
      <div style={{ opacity: w0 }}>
        <Text x={190} y={168} w={720} size={46} weight={800}>1 person: 1 way</Text>
        <Text x={360} y={363} w={600} size={46} weight={800}>2 people: must be friends</Text>
      </div>
      <div style={{ opacity: w12 }}>
        <Text x={70} y={150} w={860} size={52} weight={900}>3 people, 8 patterns</Text>
        <TermRow y={225} label="Ava alone" tex={T`2^{1}=2`} st={L(1, 0.3)} />
        <TermRow y={305} label="Ava + 1" tex={T`2\times1\times1=2`} st={L(1, 0.6)} />
        <TermRow y={385} label="" tex={T`2+2=4\text{ split}`} st={L(2, 0.0)} color={VIO} />
        <TermRow y={465} label="" tex={T`8-4=4\text{ linked}`} st={L(2, 0.35)} color={GREEN} />
      </div>
      <div style={{ opacity: w3 }}>
        <Text x={70} y={140} w={860} size={52} weight={900}>4 people, 64 patterns</Text>
        <TermRow y={212} label="Ava alone" tex={T`1\times1\times8=8`} st={L(3, 0.12)} />
        <TermRow y={290} label="Ava + 1" tex={T`3\times1\times2=6`} st={L(3, 0.3)} />
        <TermRow y={368} label="Ava + 2" tex={T`3\times4\times1=12`} st={L(3, 0.45)} />
        <TermRow y={450} label="" tex={T`8+6+12=26`} st={L(3, 0.65)} color={VIO} />
        <TermRow y={535} label="" tex={T`64-26=38`} st={L(3, 0.88)} color={GREEN} />
      </div>
      <div style={{ opacity: w4 }}>
        <Text x={70} y={140} w={860} size={52} weight={900}>5 people, 1024 patterns</Text>
        <TermRow y={208} label="Ava alone" tex={T`1\times1\times64=64`} st={L(4, 0.1)} />
        <TermRow y={282} label="Ava + 1" tex={T`4\times1\times8=32`} st={L(4, 0.2)} />
        <TermRow y={356} label="Ava + 2" tex={T`6\times4\times2=48`} st={L(4, 0.3)} />
        <TermRow y={430} label="Ava + 3" tex={T`4\times38\times1=152`} st={L(4, 0.42)} />
        <TermRow y={515} label="" tex={T`64+32+48+152=296`} st={L(4, 0.6)} color={VIO} />
        <TermRow y={600} label="" tex={T`1024-296=728`} st={L(4, 0.85)} color={GREEN} />
      </div>
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = hexPos(520, 470, 240);
  const k = f < L(1, 0) ? 0 : f < L(2, 0) ? 1 : f < L(3, 0) ? 2 : f < L(4, 0) ? 3 : f < L(5, 0) ? 4 : 5;
  const grpPts = range(k + 1).map((q) => P(q));
  const fl = (st: number) => Math.max(0, 1 - Math.abs(f - st - 15) / 15);
  const strip = [
    { n: 1, v: '1', s: -1 },
    { n: 2, v: '1', s: -1 },
    { n: 3, v: '4', s: L(2, 0.25) },
    { n: 4, v: '38', s: L(3, 0.25) },
    { n: 5, v: '728', s: L(4, 0.2) },
  ];
  return (
    <>
      <Stage>
        {k < 5 && <Blob pts={grpPts} color={GREEN} o={ease(f, L(k, 0.0), 12)} pad={56} />}
        <Net edge={(i, j) => ({ c: 'p', o: 0.13, z: 0, w: 7 })} nodeO={(q) => (q <= k && k < 5 ? 1 : 0.35)} ring={(q) => (q === 0 && k < 5 ? C.amber : undefined)} />
      </Stage>
      <div style={{ position: 'absolute', left: 990, top: 130, background: C.card, borderRadius: 24, padding: '8px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', width: 860 }}>
        {[['people', C.muted], ['linked', GREEN]].map(([lab, col], r) => (
          <div key={lab} style={{ display: 'flex', alignItems: 'center', height: 64 }}>
            <div style={{ width: 190, fontSize: 40, fontWeight: 900, color: col }}>{lab}</div>
            {strip.map((s) => (
              <div key={s.n} style={{ width: 130, textAlign: 'center', fontSize: 50, fontWeight: 900, color: r === 0 ? C.muted : GREEN, position: 'relative' }}>
                {s.s >= 0 && r === 1 && <div style={{ position: 'absolute', left: 8, right: 8, top: 2, bottom: 2, borderRadius: 14, background: C.amber, opacity: 0.45 * fl(s.s) }} />}
                <span style={{ position: 'relative' }}>{r === 0 ? s.n : s.v}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <TermRow lx={990} y={300} label="Ava alone" tex={T`1\times1\times2^{10}=1024`} st={L(0, 0.55)} />
      <TermRow lx={990} y={376} label="Ava + 1" tex={T`5\times1\times2^{6}=320`} st={L(1, 0.55)} />
      <TermRow lx={990} y={452} label="Ava + 2" tex={T`10\times4\times2^{3}=320`} st={L(2, 0.5)} />
      <TermRow lx={990} y={528} label="Ava + 3" tex={T`10\times38\times2=760`} st={L(3, 0.5)} />
      <TermRow lx={990} y={604} label="Ava + 4" tex={T`5\times728\times1=3640`} st={L(4, 0.5)} />
      <div style={{ position: 'absolute', left: 990, top: 678, whiteSpace: 'nowrap', ...fu(f, L(5, 0.3)) }}>
        <Tex tex={T`1024+320+320+760+3640`} size={50} color={VIO} />
      </div>
      <div style={{ position: 'absolute', left: 990, top: 748, whiteSpace: 'nowrap', ...fu(f, L(5, 0.6)) }}>
        <Tex tex={T`=6064\text{ split, out of }32768`} size={50} color={VIO} />
      </div>
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const BX = 240;
  const BW = 1500;
  const seg = (BW * 6064) / 32768; // 277
  const slide = ease(f, L(1, 0.05), 20);
  const e1 = ease(f, L(0, 0.15), 16);
  const e2 = ease(f, L(0, 0.55), 16);
  const good = ease(f, L(2, 0.45), 16);
  return (
    <>
      <Text x={BX} y={140} w={900} size={48} weight={800} color={C.muted} style={fu(f, L(0, 0.0))}>all 32768 patterns</Text>
      <div style={{ position: 'absolute', left: BX, top: 205, width: BW, height: 76, borderRadius: 18, background: '#e6e9f1', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 2 * seg, top: 0, bottom: 0, width: BW - 2 * seg, background: C.green, opacity: 0.8 * good }} />
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: seg * e1, background: GREEN }} />
        <div style={{ position: 'absolute', left: seg * slide, top: 0, bottom: 0, width: seg * e2 * (slide > 0 ? 1 : 0), background: VIO }} />
      </div>
      <div style={{ position: 'absolute', left: BX, top: 310, width: seg + 60, height: 76, ...fu(f, L(0, 0.15)) }} />
      <Text x={BX} y={306} w={700} size={48} weight={900} color={GREEN} style={fu(f, L(0, 0.15))}>friends split: 6064</Text>
      <div style={{ position: 'absolute', left: BX, top: 405, width: seg * e2, height: 56, background: VIO, borderRadius: 14, opacity: 1 - slide }} />
      <Text x={BX + seg + 30} y={402} w={700} size={48} weight={900} color={VIO} style={{ ...fu(f, L(0, 0.55)), opacity: win(f, L(0, 0.55), L(1, 0.05)) }}>enemies split: 6064</Text>
      <Text x={BX + 2 * seg + 30} y={306} w={700} size={48} weight={900} color={C.ink} style={sw(f, L(1, 0.2))}>no overlap!</Text>
      <div style={{ position: 'absolute', left: BX, top: 380, ...sw(f, L(1, 0.45)) }}>
        <Tex tex={T`2\times6064=12128`} size={60} />
      </div>
      <div style={{ position: 'absolute', left: BX, top: 480, ...sw(f, L(2, 0.1)) }}>
        <Tex tex={T`32768-12128=20640`} size={60} color={C.green} />
      </div>
      <Text x={BX + 960} y={306} w={600} size={48} weight={900} color={C.green} style={sw(f, L(2, 0.5))}>good patterns</Text>
      <div style={{ position: 'absolute', left: BX, top: 590, ...sw(f, L(2, 0.65), L(3, 0.0)) }}>
        <Tex tex={T`\dfrac{20640}{32768}`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: BX, top: 590, ...sw(f, L(3, 0.0)) }}>
        <Tex tex={T`\dfrac{20640}{32768}\overset{\div32}{=}\dfrac{645}{1024}`} size={72} />
      </div>
      <Answer x={1640} y={640} value="D" start={at(scene, 3, 0.88)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const R = (y: number, tex: string, st: number, color = C.ink, size = 62) => (
    <div style={{ position: 'absolute', left: 240, top: y, ...sw(f, st) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return (
    <>
      {R(140, T`P=P(\text{friends link})`, L(0, 0.2), GREEN)}
      {R(225, T`P(\text{enemies link})=P`, L(0, 0.6), VIO)}
      {R(325, T`P+P=1+P(\text{both})`, L(1, 0.45))}
      <Text x={240} y={410} w={1100} size={44} weight={800} color={C.muted} style={sw(f, L(1, 0.7))}>the 1: at least one side always links</Text>
      {R(480, T`P=\dfrac{26704}{32768}`, L(2, 0.1))}
      {R(665, T`2P-1=\dfrac{53408}{32768}-1=\dfrac{20640}{32768}=\dfrac{645}{1024}`, L(2, 0.5), C.green, 60)}
      <Pill x={960} y={150} color={C.blue} style={sw(f, L(3, 0.2))}>can never both fail ⇒ both = sum − 1</Pill>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; tex: string; note: string; st: number; fst: number; nst: number }> = ({ x, y, letter, tex, note, st, fst, nst }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 300, background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)', padding: '20px 30px', ...fu(f, st) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 76 }}>
        <div style={{ background: RED, color: '#fff', width: 72, height: 72, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, flex: 'none' }}>{letter}</div>
        <div style={{ fontSize: 46, fontWeight: 800, color: RED, whiteSpace: 'nowrap', ...fu(f, nst) }}>{note}</div>
      </div>
      <div style={{ marginTop: 22, whiteSpace: 'nowrap', ...fu(f, fst) }}>
        <Tex tex={tex} size={54} />
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={50} y={140} letter="E" tex={T`\dfrac{26704}{32768}=\dfrac{1669}{2048}`} note="forgets the enemies" st={L(0, 0.15)} fst={L(0, 0.6)} nst={L(1, 0.1)} />
      <TrapCard x={980} y={140} letter="A" tex={T`\dfrac{6064}{32768}=\dfrac{379}{2048}`} note="friends split only" st={L(2, 0.05)} fst={L(2, 0.5)} nst={L(2, 0.6)} />
      <TrapCard x={50} y={470} letter="C" tex={T`2\times\dfrac{728}{1024}-1=\dfrac{432}{1024}=\dfrac{27}{64}`} note="stopped at 5 people" st={L(3, 0.05)} fst={L(4, 0.1)} nst={L(3, 0.4)} />
      <TrapCard x={980} y={470} letter="B" tex={T`\dfrac{645}{1024}\div2=\dfrac{645}{2048}`} note="the answer, halved" st={L(5, 0.05)} fst={L(5, 0.45)} nst={L(5, 0.6)} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sq: Pt[] = [[380, 290], [660, 290], [660, 570], [380, 570]];
  return (
    <>
      <Stage>
        <Net pos={(k) => sq[k]} names={['Ava', 'Ben', 'Cal', 'Dot']} labels={false} edge={() => null} />
        {PAIRS.filter(([i, j]) => i < 4 && j < 4).map(([i, j]) => <line key={key(i, j)} x1={sq[i][0]} y1={sq[i][1]} x2={sq[j][0]} y2={sq[j][1]} stroke={GREY} strokeWidth={7} strokeLinecap="round" opacity={ease(f, 4, 14)} />)}
        {sq.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={34} fill="#fff" stroke={C.ink} strokeWidth={5} />)}
        <SvgText x={380} y={215} color={C.ink}>Ava</SvgText>
        <SvgText x={660} y={215} color={C.ink}>Ben</SvgText>
        <SvgText x={660} y={645} color={C.ink}>Cal</SvgText>
        <SvgText x={380} y={645} color={C.ink}>Dot</SvgText>
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 230, width: 880, background: C.card, borderRadius: 28, padding: '30px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, L(0, 0.25)) }}>
        <Mark on={L(0, 0.3)}>4 people</Mark>, same coin flips.
        <div style={{ marginTop: 14 }}>
          Chance that <span style={{ color: GREEN }}>green</span> AND <span style={{ color: VIO }}>purple</span> both link everyone?
        </div>
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const sq: Pt[] = [[330, 330], [570, 330], [570, 570], [330, 570]];
  return (
    <>
      <Stage>
        {PAIRS.filter(([i, j]) => i < 4 && j < 4).map(([i, j]) => <line key={key(i, j)} x1={sq[i][0]} y1={sq[i][1]} x2={sq[j][0]} y2={sq[j][1]} stroke={GREY} strokeWidth={7} strokeLinecap="round" />)}
        {sq.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />)}
      </Stage>
      <Text x={800} y={150} w={1060} size={52} weight={800} style={{ lineHeight: 1.3 }}>
        4 people: the chance that <span style={{ color: GREEN }}>green</span> AND <span style={{ color: VIO }}>purple</span> both link everyone?
      </Text>
      <Countdown scene={scene} seconds={5} x={1360} y={600} tick={TICK} />
    </>
  );
};

const MiniSq: React.FC<{ cx: number; cy: number; g: [number, number][]; o: number }> = ({ cx, cy, g, o }) => {
  const s = 120;
  const pts: Pt[] = [[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s], [cx - s, cy + s]];
  const names = ['A', 'B', 'C', 'D'];
  const isG = (i: number, j: number) => g.some(([a, b]) => a === i && b === j);
  return (
    <g opacity={o}>
      <Net pos={(k) => pts[k]} names={names} nr={32} lab={44} initials labels={false} edge={(i, j) => ({ c: isG(i, j) ? 'g' : 'p', z: isG(i, j) ? 1 : 0, w: 8 })} />
    </g>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fl = Math.max(0, 1 - Math.abs(f - L(0, 0.15) - 15) / 15);
  const o3 = ease(f, L(3, 0.1), 14);
  const star = ease(f, L(3, 0.45), 10);
  const chain = ease(f, L(3, 0.8), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 140, display: 'flex', gap: 14, ...fu(f, L(0, 0.05)) }}>
        {['4 people', '64 patterns', '38 linked'].map((t, i) => (
          <div key={t} style={{ position: 'relative', background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: 44, fontWeight: 900, color: i === 2 ? GREEN : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {i === 2 && <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: C.amber, opacity: 0.45 * fl }} />}
            <span style={{ position: 'relative' }}>{t}</span>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 960, top: 225, ...sw(f, L(0, 0.35)) }}>
        <Tex tex={T`P=\dfrac{38}{64}`} size={56} color={GREEN} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 365, ...sw(f, L(0, 0.65)) }}>
        <Tex tex={T`2P-1=\dfrac{76}{64}-1`} size={56} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 505, ...sw(f, L(1, 0.25)) }}>
        <Tex tex={T`=\dfrac{12}{64}=\dfrac{3}{16}`} size={56} color={C.green} />
      </div>
      <Sequence from={L(1, 0.85)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {ease(f, L(1, 0.85), 14) > 0 && (
        <div style={{ position: 'absolute', left: 1590, top: 410, width: 230, height: 230, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: `scale(${0.6 + 0.4 * ease(f, L(1, 0.85), 14)})`, opacity: ease(f, L(1, 0.85), 10), boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>3/16</div>
      )}
      <Text x={70} y={140} w={860} size={46} weight={800} style={sw(f, L(2, 0.1))}>
        Linking 4 people takes at least 3 lines. 6 pairs: exactly <span style={{ color: GREEN }}>3 green</span>, <span style={{ color: VIO }}>3 purple</span>.
      </Text>
      <Stage>
        <MiniSq cx={250} cy={590} o={o3 * star} g={[[0, 1], [0, 2], [0, 3]]} />
        <MiniSq cx={700} cy={590} o={o3 * chain} g={[[0, 1], [1, 2], [2, 3]]} />
        {star > 0 && (
          <g opacity={star} stroke={RED} strokeWidth={12} strokeLinecap="round">
            <line x1={42} y1={452} x2={82} y2={492} />
            <line x1={82} y1={452} x2={42} y2={492} />
          </g>
        )}
      </Stage>
      <Text x={70} y={372} w={360} size={48} weight={900} style={{ opacity: star }}>star</Text>
      <Text x={520} y={372} w={360} size={48} weight={900} style={{ opacity: chain }}>chain</Text>
      <Text x={70} y={262} w={860} size={40} weight={800} style={sw(f, L(2, 0.75))}>3 lines that link 4 people: a star or a chain, nothing else.</Text>
      <Text x={70} y={760} w={420} size={40} weight={800} color={RED} style={{ opacity: star }}>Ava: no purple line</Text>
      <Text x={520} y={760} w={420} size={40} weight={800} color={C.green} style={{ opacity: chain }}>purple chain too ✓</Text>
      <div style={{ position: 'absolute', left: 960, top: 665, whiteSpace: 'nowrap', ...sw(f, L(4, 0.35)) }}>
        <Tex tex={T`\dfrac{4!}{2}=\dfrac{24}{2}=12\to\dfrac{12}{64}`} size={56} />
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = ['1', '1', '4', '38', '728', '26704'];
  return (
    <>
      <div style={{ position: 'absolute', left: 240, top: 150, width: 1440, background: C.card, borderRadius: 32, border: `6px solid ${C.green}`, padding: '26px 40px', textAlign: 'center', boxShadow: '0 10px 36px rgba(33,196,93,0.18)', ...sw(f, L(0, 0.15)) }}>
        <div style={{ fontSize: 66, fontWeight: 900 }}>Never both fail</div>
        <div style={{ marginTop: 10 }}>
          <Tex tex={T`P(\text{both})=P(A)+P(B)-1`} size={72} color={C.green} />
        </div>
      </div>
      <Text x={240} y={450} w={1440} size={50} weight={900} style={sw(f, L(1, 0.1))}>
        Count by one person's group, build up from small.
      </Text>
      <div style={{ position: 'absolute', left: 240, top: 560, display: 'flex', alignItems: 'center', gap: 20 }}>
        {vals.map((v, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, ...fu(f, L(1, 0.25 + i * 0.1)) }}>
            <div style={{ background: C.card, borderRadius: 20, padding: '10px 26px', fontSize: 56, fontWeight: 900, color: GREEN, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{v}</div>
            {i < vals.length - 1 && <div style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>→</div>}
          </div>
        ))}
      </div>
      <Text x={240} y={690} w={1440} size={42} weight={800} color={C.muted} style={sw(f, L(1, 0.85))}>linked patterns for 1, 2, 3, 4, 5 and 6 people</Text>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  idea: Idea,
  count: Count,
  table: TableScene,
  six: Six,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the hexagon of six people with the SPLIT pattern, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Can', <span key="b"><span style={{ color: VIO }}>Both</span></span>, 'Split?']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Net cx={340} cy={320} R={235} nr={30} labels={false} edge={(i, j) => ({ c: splitG(i, j) ? 'g' : 'p', z: splitG(i, j) ? 2 : 0, w: 13 })} />
      {[[340, 232], [340, 408]].map(([x, y], n) => (
        <g key={n}>
          <circle cx={x} cy={y} r={42} fill="#fff" stroke={C.amber} strokeWidth={8} />
          <text x={x} y={y + 2} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central" fill={C.amber}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
