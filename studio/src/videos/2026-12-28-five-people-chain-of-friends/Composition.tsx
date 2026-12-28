import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-five-people-chain-of-friends';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = C.primary;
const RED = C.red;
const AMB = C.amber;
const CUT = '#8d9ab3';
const NAMES = ['Ava', 'Ben', 'Cal', 'Dot', 'Eli'];
type Pt = [number, number];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- figure ----------
const pent = (cx: number, cy: number, R: number): Pt[] =>
  range(5).map((k): Pt => [Math.round(cx + R * Math.cos(((-90 + 72 * k) * Math.PI) / 180)), Math.round(cy + R * Math.sin(((-90 + 72 * k) * Math.PI) / 180))]);
const BIG = pent(520, 470, 250); // the brief's pentagon, moved down 30 px so Ava's label clears the chapter pill
const SM = pent(360, 560, 200);
const SQ: Pt[] = [[380, 260], [660, 260], [660, 560], [380, 560]];
const key = (i: number, j: number) => `${i}-${j}`;
const K4 = ['0-1', '0-2', '0-3', '1-2', '1-3', '2-3'];
const LINKED = ['0-1', '1-2', '2-3', '3-4'];
const SPLIT = ['0-1', '0-4', '2-3'];

type Ed = { k: 'g' | 'amber' | 'cut' | 'ghost'; o?: number; p?: number; w?: number; glow?: number; x?: boolean; xt?: number };
const Net: React.FC<{
  pos: Pt[]; names?: string[]; edge: (i: number, j: number) => Ed | null; nr?: number; lab?: number; labels?: boolean;
  nodeO?: (k: number) => number; ring?: (k: number) => string | undefined;
}> = ({ pos, names = NAMES, edge, nr = 34, lab = 48, labels = true, nodeO = () => 1, ring = () => undefined }) => {
  const n = pos.length;
  const cx = pos.reduce((a, p) => a + p[0], 0) / n;
  const cy = pos.reduce((a, p) => a + p[1], 0) / n;
  const rank = { ghost: 0, cut: 1, amber: 2, g: 3 };
  const es = range(n)
    .flatMap((i) => range(n).filter((j) => j > i).map((j) => ({ i, j, e: edge(i, j) })))
    .filter((x): x is { i: number; j: number; e: Ed } => x.e !== null)
    .sort((a, b) => rank[a.e.k] - rank[b.e.k]);
  return (
    <g>
      {es.map(({ i, j, e }) => {
        const p = e.p ?? 1;
        if (p <= 0) return null;
        const [x1, y1] = pos[i];
        const [x2, y2] = pos[j];
        const ex = x1 + (x2 - x1) * p;
        const ey = y1 + (y2 - y1) * p;
        const col = e.k === 'g' ? GREEN : e.k === 'amber' ? AMB : CUT;
        const dash = e.k === 'g' ? undefined : e.k === 'amber' ? '16 14' : '10 12';
        const w = e.w ?? (e.k === 'ghost' ? 5 : e.k === 'cut' ? 6 : 8);
        const op = (e.o ?? 1) * (e.k === 'ghost' ? 0.3 : e.k === 'cut' ? 0.8 : 1);
        const mx = x1 + (x2 - x1) * (e.xt ?? 0.5);
        const my = y1 + (y2 - y1) * (e.xt ?? 0.5);
        return (
          <g key={key(i, j)}>
            {(e.glow ?? 0) > 0 && <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={w + 22} opacity={0.28 * e.glow!} strokeLinecap="round" />}
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={w} opacity={op} strokeLinecap="round" strokeDasharray={dash} />
            {e.k === 'cut' && e.x !== false && p >= 1 && (
              <g stroke={CUT} strokeWidth={7} strokeLinecap="round" opacity={e.o ?? 1}>
                <line x1={mx - 13} y1={my - 13} x2={mx + 13} y2={my + 13} />
                <line x1={mx + 13} y1={my - 13} x2={mx - 13} y2={my + 13} />
              </g>
            )}
          </g>
        );
      })}
      {names.slice(0, n).map((nm, k) => {
        const [x, y] = pos[k];
        const d = Math.hypot(x - cx, y - cy) || 1;
        const c = (x - cx) / d;
        const s = (y - cy) / d;
        let lx = x;
        let ly = y;
        let anchor: 'start' | 'middle' | 'end' = 'middle';
        if (Math.abs(c) < 0.3) ly = y + (s < 0 ? -(nr + 40) : nr + 40);
        else {
          lx = x + (c > 0 ? nr + 36 : -(nr + 36));
          anchor = c > 0 ? 'start' : 'end';
          ly = y + s * 10;
        }
        const rg = ring(k);
        return (
          <g key={k} opacity={nodeO(k)}>
            {rg && <circle cx={x} cy={y} r={nr + 11} fill="none" stroke={rg} strokeWidth={8} />}
            <circle cx={x} cy={y} r={nr} fill="#fff" stroke={C.ink} strokeWidth={5} />
            {labels && <text x={lx} y={ly} fontFamily={NUNITO} fontWeight={900} fontSize={lab} textAnchor={anchor} dominantBaseline="central" fill={C.ink}>{nm}</text>}
          </g>
        );
      })}
    </g>
  );
};

const Blob: React.FC<{ pts: Pt[]; pad?: number; o?: number }> = ({ pts, pad = 62, o = 1 }) => {
  if (o <= 0) return null;
  if (pts.length === 1) return <circle cx={pts[0][0]} cy={pts[0][1]} r={pad} fill={GREEN} opacity={0.2 * o} />;
  const d = `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <g opacity={0.2 * o}>
      <path d={d} fill={GREEN} stroke={GREEN} strokeWidth={pad * 2} strokeLinejoin="round" />
    </g>
  );
};

const SvgText: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, o = 1, children }) => (
  <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o} textAnchor="middle" dominantBaseline="central" stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">
    {children}
  </text>
);

// ---------- motion helpers ----------
const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const fu = (f: number, start: number, mult = 1): React.CSSProperties => {
  const o = fadeUp(f, start);
  return { ...o, opacity: (o.opacity as number) * mult };
};
const sw = (f: number, a: number, b?: number): React.CSSProperties => ({ opacity: win(f, a, b), transform: `translateY(${(1 - ease(f, a, 14)) * 22}px)` });
const flash = (f: number, st: number) => Math.max(0, 1 - Math.abs(f - st - 15) / 15);

/** A maths row whose pieces appear when spoken (cumulative KaTeX), with an optional label. */
const EqS: React.FC<{ x: number; y: number; parts: [string, number][]; label?: string; size?: number; color?: string; lw?: number; o?: number }> = ({ x, y, parts, label, size = 56, color = C.ink, lw = 250, o = 1 }) => {
  const f = useCurrentFrame();
  const shown = parts.filter((p) => f >= p[1]);
  if (!shown.length) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', ...fu(f, parts[0][1], o) }}>
      {label && <div style={{ width: lw, fontSize: 48, fontWeight: 800, color: C.muted }}>{label}</div>}
      <Tex tex={shown.map((p) => p[0]).join('')} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; color: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const CHOICES = [T`\dfrac{45}{64}`, T`\dfrac{91}{128}`, T`\dfrac{23}{32}`, T`\dfrac34`, T`\dfrac{55}{64}`];
const CHOICES_FLAT = ['45/64', '91/128', '23/32', '3/4', '55/64'];
const QCompact: React.FC = () => (
  <>
    <Text x={600} y={135} w={1280} size={48} weight={700} style={{ lineHeight: 1.3 }}>
      5 people, 10 pairs, each friends with chance 1/2. Chance that any two are joined by a chain of friends?
    </Text>
    <Choices x={600} y={272} start={(i) => 8 + i * 3} items={CHOICES_FLAT.map((t, i) => <Tex key={i} tex={t} size={50} />)} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 0, 'someone');
  const n = Math.min(6, Math.max(0, Math.floor((f - 10) / 9) + 1));
  const pulse = 0.6 + 0.4 * Math.sin((f - t) / 4);
  return (
    <>
      <Stage>
        <Net
          pos={BIG}
          ring={(k) => (k === 4 && f >= t ? AMB : undefined)}
          edge={(i, j) => {
            const q = K4.indexOf(key(i, j));
            return q < 0 ? null : { k: 'g', p: ease(f, 10 + q * 9, 9) };
          }}
        />
        {f >= t && <circle cx={BIG[4][0]} cy={BIG[4][1]} r={50 + 8 * pulse} fill="none" stroke={AMB} strokeWidth={5} opacity={0.5} />}
        <SvgText x={BIG[4][0]} y={BIG[4][1] - 78} size={72} color={AMB} o={ease(f, wf(scene, 0, 'left'), 8)}>?</SvgText>
      </Stage>
      <Text x={1050} y={250} w={800} size={150} weight={900} color={GREEN} style={{ lineHeight: 1, opacity: ease(f, 10, 6) }}>{n}</Text>
      <Text x={1050} y={420} w={800} size={72} weight={900} style={{ opacity: ease(f, 10, 6) }}>friendships</Text>
      <Text x={1050} y={540} w={800} size={72} weight={900} color={AMB} style={sw(f, t)}>someone left out?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Net pos={pent(300, 470, 150)} nr={24} labels={false} edge={() => null} />
      </Stage>
      <div style={{ position: 'absolute', left: 600, top: 130, width: 1280, background: C.card, borderRadius: 28, padding: '26px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, L(0, 0.0)) }}>
        <div>
          <Mark on={wf(scene, 1, 'five people')}>Five people</Mark> are at a party.
        </div>
        <div style={{ marginTop: 8 }}>
          Each of the <Mark on={wf(scene, 2, 'ten pairs')}>10 pairs</Mark> is friends with chance{' '}
          <Mark on={wf(scene, 2, 'one over two')}>1/2</Mark>,
        </div>
        <div>each pair on its own.</div>
        <div style={{ marginTop: 8 }}>
          The party is connected if any two people are joined by a <Mark on={wf(scene, 3, 'chain')}>chain of friends</Mark>.
        </div>
        <div style={{ marginTop: 8 }}>
          <Mark on={wf(scene, 4, 'probability')}>What is the probability that the party is connected?</Mark>
        </div>
      </div>
      <Choices x={600} y={676} start={(i) => 10 + i * 5} items={CHOICES.map((t, i) => <Tex key={i} tex={t} size={50} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'green line');
  const b = wf(scene, 1, 'anyone');
  const lit = (k: number) => f >= b + k * 22;
  return (
    <>
      <Stage>
        <Net
          pos={SM}
          nr={30}
          ring={(k) => (lit(k) ? AMB : undefined)}
          edge={(i, j) => {
            const q = LINKED.indexOf(key(i, j));
            if (q < 0) return { k: 'ghost', o: ease(f, 8, 14) };
            const g = ease(f, b + q * 22, 14);
            return { k: 'g', p: ease(f, t0 + q * 16, 14), glow: g, w: 8 + 6 * g };
          }}
        />
      </Stage>
      <QCompact />
      <Chip x={780} y={450} color={GREEN} style={sw(f, t0)}>green line = friends</Chip>
      <Chip x={780} y={575} color={C.blue} style={sw(f, wf(scene, 1, 'linked'))}>connected = linked</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Net pos={SM} nr={30} labels={false} edge={() => null} />
    </Stage>
    <QCompact />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1300px 600px' }}>
      <Countdown scene={scene} seconds={5} x={1300} y={625} tick={TICK} />
    </div>
  </>
);

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = BIG;
  const tp = wf(scene, 0, 'ten pairs');
  const t2 = wf(scene, 0, 'two to the tenth');
  const t3 = wf(scene, 0, 'thousand twenty four');
  const pat = ease(f, L(3, 0.05), 14);
  const cutO = ease(f, wf(scene, 4, 'no green line'), 14);
  const left = win(f, 0, L(3, 0.0));
  const GROUP = [0, 1, 4];
  const inG = (k: number) => GROUP.includes(k);
  const rec = (st: number, text: string, col: string, y: number) => (
    <Chip x={1050} y={y} color={col} style={sw(f, st, L(6, 0.0))}>{text}</Chip>
  );
  return (
    <>
      <Stage>
        <Blob pts={[P[0], P[1], P[4]]} o={ease(f, wf(scene, 3, 'group'), 16)} />
        <Net
          pos={P}
          ring={(k) => (k === 0 && f >= L(3, 0) ? AMB : undefined)}
          edge={(i, j) => {
            const k = key(i, j);
            if (f < L(3, 0.05)) return { k: 'ghost', p: ease(f, tp + (i * 4 + j) * 3, 10), o: 1 };
            if (SPLIT.includes(k)) return { k: 'g', p: pat };
            const cross = inG(i) !== inG(j);
            if (cross && cutO > 0) return { k: 'cut', o: cutO };
            return { k: 'ghost' };
          }}
        />
        <SvgText x={215} y={235} color={GREEN} o={ease(f, wf(scene, 3, 'group'), 12)}>Ava's group</SvgText>
      </Stage>
      <Text x={1050} y={130} w={820} size={52} weight={800} style={{ ...fu(f, tp, left) }}>10 pairs, 2 ways each</Text>
      <div style={{ position: 'absolute', left: 1050, top: 205, whiteSpace: 'nowrap', opacity: f >= tp ? left : 0 }}>
        <Tex tex={T`2\times2\times\cdots\times2`} size={72} />
      </div>
      <div style={{ position: 'absolute', left: 1050, top: 305, whiteSpace: 'nowrap', opacity: f >= t2 ? left : 0 }}>
        <Tex tex={f >= t3 ? T`=2^{10}=1024` : T`=2^{10}`} size={72} />
      </div>
      <Chip x={1050} y={430} color={C.blue} style={sw(f, wf(scene, 1, 'equally'), L(3, 0))}>all equally likely</Chip>
      <Chip x={1050} y={532} color={GREEN} style={sw(f, wf(scene, 1, 'split'), L(3, 0))}>count: friends split</Chip>
      <div style={{ position: 'absolute', left: 1050, top: 645, whiteSpace: 'nowrap', ...sw(f, wf(scene, 2, 'linked is'), L(3, 0)) }}>
        <Tex tex={T`\text{linked}=\text{total}-\text{split}`} size={62} color={GREEN} />
      </div>
      <Text x={1050} y={150} w={820} size={52} weight={900} color={GREEN} style={sw(f, wf(scene, 3, 'everyone'), L(5, 0))}>her group = everyone she reaches by green</Text>
      <Text x={1050} y={340} w={820} size={52} weight={900} style={sw(f, wf(scene, 4, 'no green line'), L(5, 0))}>no green line out: 1 way</Text>
      {rec(wf(scene, 5, 'choose'), 'choose her group', AMB, 180)}
      {rec(wf(scene, 5, 'link'), '× linked inside', GREEN, 290)}
      {rec(wf(scene, 5, 'pairs outside'), '× any pattern outside', C.blue, 400)}
      <Table on={wf(scene, 6, 'build')} />
    </>
  );
};

// ---------- the table ----------
const TDATA: Record<number, { pat: string; split: string; linked: string }> = {
  1: { pat: '1', split: '0', linked: '1' },
  2: { pat: '2', split: '1', linked: '1' },
  3: { pat: '8', split: '4', linked: '4' },
  4: { pat: '64', split: '26', linked: '38' },
  5: { pat: '', split: '', linked: '' },
};
const TX = 990;
const TY = 130;
const COLS = { n: [TX, 170], pat: [TX + 170, 220], split: [TX + 390, 230], linked: [TX + 620, 230] } as const;
const RH = 88;

const Table: React.FC<{ on: number; cells?: Record<string, number>; flashes?: Record<string, number>; hi?: number }> = ({ on, cells = {}, flashes = {}, hi }) => {
  const f = useCurrentFrame();
  const head = [['n', 'people', C.muted], ['pat', 'patterns', C.muted], ['split', 'split', RED], ['linked', 'linked', GREEN]] as const;
  return (
    <div style={{ opacity: ease(f, on, 14) }}>
      <div style={{ position: 'absolute', left: TX - 24, top: TY - 14, width: 880, height: 80 + RH * 5 + 24, background: C.card, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {head.map(([c, t, col]) => (
        <div key={c} style={{ position: 'absolute', left: COLS[c][0], top: TY, width: COLS[c][1], textAlign: 'center', fontSize: 48, fontWeight: 900, color: col === RED ? C.ink : col }}>{t}</div>
      ))}
      {range(5).map((r0) => {
        const r = r0 + 1;
        const y = TY + 76 + r0 * RH;
        return (
          <div key={r}>
            {hi === r && <div style={{ position: 'absolute', left: TX - 8, top: y - 4, width: 848, height: RH - 6, borderRadius: 16, background: C.primarySoft }} />}
            <div style={{ position: 'absolute', left: COLS.n[0], top: y, width: COLS.n[1], height: RH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{r}</div>
            {(['pat', 'split', 'linked'] as const).map((c) => {
              const k = `${r}.${c}`;
              const st = cells[k];
              const fl = flashes[k];
              const pulse = fl === undefined ? 0 : flash(f, fl);
              const val = TDATA[r][c];
              return (
                <div key={c}>
                  {pulse > 0 && <div style={{ position: 'absolute', left: COLS[c][0] + 20, top: y, width: COLS[c][1] - 40, height: RH - 8, borderRadius: 16, background: AMB, opacity: 0.45 * pulse }} />}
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

const MiniTri: React.FC<{ x: number; y: number; missing: number | null }> = ({ x, y, missing }) => {
  const pts: Pt[] = [[x, y - 70], [x + 80, y + 62], [x - 80, y + 62]];
  const es: [number, number][] = [[0, 1], [1, 2], [0, 2]];
  return (
    <g>
      {es.map(([a, b], n) => (n === missing ? null : <line key={n} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />))}
      {pts.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={20} fill="#fff" stroke={C.ink} strokeWidth={5} />)}
    </g>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells = {
    '1.pat': L(0, 0.1), '1.split': L(0, 0.15), '1.linked': wf(scene, 0, 'one linked'),
    '2.pat': L(0, 0.55), '2.split': L(0, 0.6), '2.linked': wf(scene, 0, 'must'),
    '3.pat': wf(scene, 1, 'eight'), '3.split': wf(scene, 2, 'four split'), '3.linked': wf(scene, 2, 'linked'),
    '4.pat': wf(scene, 3, 'sixty four'), '4.split': wf(scene, 6, 'twenty six'), '4.linked': wf(scene, 6, 'thirty eight'),
  };
  const flashes = { '3.linked': wf(scene, 5, 'times four') };
  const hi = f < L(1, 0) ? 2 : f < L(3, 0) ? 3 : 4;
  const w0 = win(f, 4, L(1, 0.0));
  const w12 = win(f, L(1, 0.0), L(3, 0.0));
  const w3 = win(f, L(3, 0.0));
  const m = (n: number) => ease(f, wf(scene, 2, 'all') + n * 22, 12);
  return (
    <>
      <Table on={0} cells={cells} flashes={flashes} hi={hi} />
      <Stage>
        <g opacity={w0}>
          <circle cx={130} cy={210} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <line x1={130} y1={400} x2={290} y2={400} stroke={GREEN} strokeWidth={10} strokeLinecap="round" />
          <circle cx={130} cy={400} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <circle cx={290} cy={400} r={30} fill="#fff" stroke={C.ink} strokeWidth={5} />
        </g>
        <g opacity={w12 * ease(f, wf(scene, 2, 'all'), 12)}>
          {range(4).map((n) => (
            <g key={n} opacity={m(n)}>
              <MiniTri x={150 + n * 230} y={680} missing={n === 0 ? null : n - 1} />
            </g>
          ))}
        </g>
        {[wf(scene, 3, 'ava alone'), wf(scene, 4, 'ava plus one'), wf(scene, 5, 'ava plus two')].map((st, n) => {
          const x = 120 + n * 290;
          const pos: Pt[] = [[x, 680], [x + 130, 680], [x + 130, 800], [x, 800]];
          return (
            <g key={n} opacity={w3 * ease(f, st, 12)}>
              <Blob pts={pos.slice(0, n + 1)} pad={34} />
              <Net pos={pos} names={NAMES.slice(0, 4)} nr={18} labels={false} ring={(q) => (q === 0 ? AMB : undefined)}
                edge={(i, j) => (j <= n ? { k: j === i + 1 ? 'g' : 'ghost' } : i <= n ? { k: 'ghost' } : { k: 'amber', w: 6 })} />
            </g>
          );
        })}
      </Stage>
      <div style={{ opacity: w0 }}>
        <Text x={190} y={180} w={720} size={48} weight={800}>1 person: 1 way</Text>
        <Text x={340} y={370} w={600} size={48} weight={800}>2 people: must be friends</Text>
      </div>
      <div style={{ opacity: w12 }}>
        <Text x={70} y={140} w={860} size={52} weight={900}>3 people{f >= wf(scene, 1, 'eight') ? ', 8 patterns' : ''}</Text>
        <EqS x={70} y={225} label="Ava alone" parts={[[T`2^{1}=2`, wf(scene, 1, 'ava alone')]]} />
        <EqS x={70} y={305} label="Ava + 1" parts={[[T`2\times1\times1=2`, wf(scene, 1, 'plus one friend')]]} />
        <EqS x={70} y={385} parts={[[T`2+2=4\text{ split}`, wf(scene, 2, 'four split')]]} color={CUT} />
        <EqS x={70} y={465} parts={[[T`8-4=4\text{ linked}`, wf(scene, 2, 'linked')]]} color={GREEN} />
      </div>
      <div style={{ opacity: w3 }}>
        <Text x={70} y={140} w={860} size={52} weight={900}>4 people{f >= wf(scene, 3, 'sixty four') ? ', 64 patterns' : ''}</Text>
        <EqS x={70} y={225} label="Ava alone" parts={[[T`2^{3}=8`, wf(scene, 3, 'eight')]]} />
        <EqS x={70} y={305} label="Ava + 1" parts={[[T`3\times1\times2=6`, wf(scene, 4, 'six patterns')]]} />
        <EqS x={70} y={385} label="Ava + 2" parts={[[T`3\times4\times1=12`, wf(scene, 5, 'twelve')]]} />
        <EqS x={70} y={470} parts={[[T`8+6+12=26`, wf(scene, 6, 'twenty six')]]} color={CUT} />
        <EqS x={70} y={555} parts={[[T`64-26=38`, wf(scene, 6, 'thirty eight')]]} color={GREEN} />
      </div>
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = BIG;
  const k = f < L(1, 0) ? 0 : f < L(2, 0) ? 1 : f < L(3, 0) ? 2 : f < L(4, 0) ? 3 : 4;
  const grp = range(k + 1);
  const inG = (q: number) => q <= k && k < 4;
  const path = (i: number, j: number) => j === i + 1 && j <= k;
  const none = k >= 4;
  const t296 = wf(scene, 4, 'two hundred ninety six');
  const t6 = wf(scene, 6, 'ninety one');
  const rowO = 1 - ease(f, L(6, 0.0), 8);
  const pairs = ['BC', 'BD', 'BE', 'CD', 'CE', 'DE'];
  return (
    <>
      <Stage>
        {!none && <Blob pts={grp.map((q) => P[q])} pad={56} o={ease(f, L(k, 0.0), 12)} />}
        <Net
          pos={P}
          ring={(q) => (q === 0 && !none ? AMB : undefined)}
          edge={(i, j) => {
            if (none) return f >= t6 && LINKED.includes(key(i, j)) ? { k: 'g', p: ease(f, t6 + i * 6, 10) } : { k: 'ghost' };
            const a = inG(i);
            const b = inG(j);
            if (a && b) return path(i, j) ? { k: 'g' } : { k: 'ghost' };
            if (a !== b) return { k: 'cut' };
            return { k: 'amber' };
          }}
        />
      </Stage>
      <div style={{ position: 'absolute', left: 1050, top: 560, display: 'flex', gap: 14, ...sw(f, wf(scene, 2, 'six choices'), L(3, 0)) }}>
        {pairs.map((p) => (
          <div key={p} style={{ background: C.card, borderRadius: 16, padding: '4px 18px', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{p}</div>
        ))}
      </div>
      <EqS x={1050} y={130} label="Ava alone" o={rowO} parts={[[T`2^{6}`, wf(scene, 0, 'two to the sixth')], [T`=64`, wf(scene, 0, 'sixty four')]]} />
      <EqS x={1050} y={205} label="Ava + 1" o={rowO} parts={[[T`4\times1`, wf(scene, 1, 'four choices')], [T`\times2^{3}`, wf(scene, 1, 'three free')], [T`=32`, wf(scene, 1, 'thirty two')]]} />
      <EqS x={1050} y={280} label="Ava + 2" o={rowO} parts={[[T`6`, wf(scene, 2, 'six choices')], [T`\times4`, wf(scene, 2, 'times four', 1)], [T`\times2`, wf(scene, 2, 'times two', 1)], [T`=48`, wf(scene, 2, 'forty eight')]]} />
      <EqS x={1050} y={355} label="Ava + 3" o={rowO} parts={[[T`4`, wf(scene, 3, 'four choices')], [T`\times38\times1`, wf(scene, 3, 'thirty eight')], [T`=152`, wf(scene, 3, 'fifty two')]]} />
      <Text x={1050} y={450} w={820} size={48} weight={800} color={C.muted} style={sw(f, wf(scene, 2, 'four linked'), L(3, 0))}>3 people: <span style={{ color: GREEN }}>4 linked</span> (the table)</Text>
      <Text x={1050} y={450} w={820} size={48} weight={800} color={C.muted} style={sw(f, wf(scene, 3, 'thirty eight'), L(4, 0))}>4 people: <span style={{ color: GREEN }}>38 linked</span> (the table)</Text>
      <EqS x={1050} y={450} o={1 - ease(f, L(5, 0), 8)} parts={[[T`64+32+48+152`, wf(scene, 4, 'add')]]} color={CUT} />
      <EqS x={1050} y={530} o={1 - ease(f, L(5, 0), 8)} parts={[[T`=296\text{ split}`, t296]]} color={CUT} />
      <EqS x={1050} y={450} o={rowO} parts={[[T`1024-296`, wf(scene, 5, 'thousand twenty four')], [T`=728`, wf(scene, 5, 'seven hundred twenty eight')]]} color={GREEN} />
      {f >= wf(scene, 5, 'probability') && (
        <div style={{ position: 'absolute', left: 1050, top: 560, whiteSpace: 'nowrap', ...fu(f, wf(scene, 5, 'probability')) }}>
          <Tex tex={f >= t6 ? T`\dfrac{728}{1024}=\dfrac{91}{128}` : T`\dfrac{728}{1024}=\,?`} size={72} color={f >= t6 ? GREEN : C.ink} />
        </div>
      )}
      <Text x={1050} y={780} w={820} size={48} weight={800} color={C.muted} style={sw(f, wf(scene, 6, 'hundred'))}>divide both by 8</Text>
      <Answer x={1700} y={300} value="B" start={wf(scene, 6, 'choice')} chime={CHIME} />
    </>
  );
};

const Dots: React.FC<{ x: number; y: number; sizes: number[] }> = ({ x, y, sizes }) => {
  let cx = x;
  return (
    <g>
      {sizes.map((s, g) => {
        const w = s * 30 + 14;
        const x0 = cx;
        cx += w + 14;
        return (
          <g key={g}>
            <rect x={x0} y={y - 22} width={w} height={44} rx={22} fill={GREEN} opacity={0.16} />
            {range(s).map((d) => <circle key={d} cx={x0 + 22 + d * 30} cy={y} r={11} fill="#fff" stroke={C.ink} strokeWidth={4} />)}
          </g>
        );
      })}
    </g>
  );
};

const PairSq: React.FC<{ cx: number; cy: number; lines: [number, number][]; o: number }> = ({ cx, cy, lines, o }) => {
  const s = 46;
  const p: Pt[] = [[cx - s, cy - s], [cx + s, cy - s], [cx + s, cy + s], [cx - s, cy + s]];
  return (
    <g opacity={o}>
      {lines.map(([a, b]) => <line key={`${a}${b}`} x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />)}
      {p.map((q, k) => <circle key={k} cx={q[0]} cy={q[1]} r={12} fill="#fff" stroke={C.ink} strokeWidth={4} />)}
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = range(6).map((q) => 125 + 74 * q);
  const rows: { y: number; sizes: number[]; label: string; parts: [string, number][] }[] = [
    { y: ys[0], sizes: [4, 1], label: '4 + 1', parts: [[T`5`, wf(scene, 1, 'five choices')], [T`\times38`, wf(scene, 1, 'thirty eight')], [T`=190`, wf(scene, 1, 'one hundred ninety')]] },
    { y: ys[1], sizes: [3, 2], label: '3 + 2', parts: [[T`10`, wf(scene, 2, 'ten ways')], [T`\times4`, wf(scene, 2, 'times four', 1)], [T`=40`, wf(scene, 2, 'forty')]] },
    { y: ys[2], sizes: [3, 1, 1], label: '3 + 1 + 1', parts: [[T`10`, wf(scene, 3, 'ten ways')], [T`\times4`, wf(scene, 3, 'times four', 1)], [T`=40`, wf(scene, 3, 'forty')]] },
    { y: ys[3], sizes: [2, 2, 1], label: '2 + 2 + 1', parts: [[T`5`, wf(scene, 4, 'five choices')], [T`\times3`, wf(scene, 4, 'three ways')], [T`=15`, wf(scene, 4, 'fifteen')]] },
    { y: ys[4], sizes: [2, 1, 1, 1], label: '2 + 1 + 1 + 1', parts: [[T`10`, wf(scene, 5, 'ten ways')]] },
    { y: ys[5], sizes: [1, 1, 1, 1, 1], label: '1 + 1 + 1 + 1 + 1', parts: [[T`1`, wf(scene, 5, 'one way')]] },
  ];
  // every shape is listed (dimmed) in line 0, then lights up when its line counts it
  const rowO = (q: number) => 0.55 * ease(f, at(scene, 0, 0.1) + q * 10, 12) + 0.45 * ease(f, rows[q].parts[0][1], 12);
  const tSum = wf(scene, 6, 'add');
  const t296 = wf(scene, 6, 'two hundred ninety six');
  const tAns = wf(scene, 6, 'answer');
  const tp = wf(scene, 4, 'three ways');
  const sumTex = f >= t296 ? T`190+40+40+15+10+1=296` : T`190+40+40+15+10+1`;
  return (
    <>
      <Stage>
        {rows.map((r, q) => (
          <g key={q} opacity={rowO(q)}>
            <Dots x={70} y={r.y + 36} sizes={r.sizes} />
          </g>
        ))}
        <PairSq cx={1400} cy={ys[3] + 36} o={ease(f, tp, 10)} lines={[[0, 1], [3, 2]]} />
        <PairSq cx={1590} cy={ys[3] + 36} o={ease(f, tp + 12, 10)} lines={[[0, 3], [1, 2]]} />
        <PairSq cx={1780} cy={ys[3] + 36} o={ease(f, tp + 24, 10)} lines={[[0, 2], [1, 3]]} />
      </Stage>
      {rows.map((r, q) => (
        <div key={q} style={{ position: 'absolute', left: 440, top: r.y + 6, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: rowO(q) }}>
          {r.label}
        </div>
      ))}
      {rows.map((r, q) => <EqS key={q} x={900} y={r.y} parts={r.parts} />)}
      {f >= tSum && (
        <div style={{ position: 'absolute', left: 70, top: 578, whiteSpace: 'nowrap', ...fu(f, tSum) }}>
          <Tex tex={sumTex} size={60} color={CUT} />
        </div>
      )}
      {f >= tAns && (
        <div style={{ position: 'absolute', left: 70, top: 680, whiteSpace: 'nowrap', ...fu(f, tAns) }}>
          <Tex tex={T`1024-296=728,\ \ \dfrac{728}{1024}=\dfrac{91}{128}`} size={60} color={GREEN} />
        </div>
      )}
      <Chip x={1230} y={600} color={C.blue} style={sw(f, wf(scene, 7, 'small'))}>small party, or a check</Chip>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; tex: string; note: string; r1: string; r2: string; st: number; nst: number; r1t: number; r2t: number; hl?: boolean; pic?: boolean }> = ({
  x, y, letter, tex, note, r1, r2, st, nst, r1t, r2t, hl, pic,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 336, background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)', padding: '10px 30px', ...fu(f, st) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 104 }}>
        <div style={{ background: RED, color: '#fff', width: 72, height: 72, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, flex: 'none' }}>{letter}</div>
        <div style={{ position: 'relative', flex: 'none' }}>
          <Tex tex={tex} size={56} />
          <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 7, borderRadius: 4, background: RED, opacity: ease(f, r2t, 10), transform: 'rotate(-8deg)' }} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap', ...fu(f, nst) }}>{note}</div>
      </div>
      <div style={{ marginTop: 6, whiteSpace: 'nowrap', ...fu(f, r1t) }}>
        <Tex tex={r1.replace(/HL\{\$(.*?)\$\}/, T`\kern-0.3em\colorbox{${hl ? '#ffe08a' : '#ffffff'}}{$$$1$$}\kern-0.3em `)} size={56} />
      </div>
      <div style={{ marginTop: 6, whiteSpace: 'nowrap', ...fu(f, r2t) }}>
        <Tex tex={r2} size={56} />
      </div>
      {pic && (
        <svg width={150} height={90} viewBox="0 0 150 90" style={{ position: 'absolute', right: 20, top: 124, opacity: ease(f, r1t, 10) }}>
          {([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] as [number, number][]).map(([a, b]) => {
            const p: Pt[] = [[14, 14], [74, 14], [74, 74], [14, 74]];
            return <line key={`${a}${b}`} x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]} stroke={GREEN} strokeWidth={5} />;
          })}
          {([[14, 14], [74, 14], [74, 74], [14, 74], [130, 44]] as Pt[]).map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={11} fill="#fff" stroke={C.ink} strokeWidth={4} />)}
        </svg>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hl = f >= L(4, 0) && f < L(5, 0);
  return (
    <>
      <TrapCard x={50} y={128} letter="E" tex="55/64" note="forgot Ava + 3" pic
        r1={T`64+32+48=144`} r2={T`1024-144=880`}
        st={wf(scene, 0, 'choice')} nst={wf(scene, 0, 'forgot')} r1t={wf(scene, 1, 'hundred forty four')} r2t={wf(scene, 1, 'but')} />
      <TrapCard x={980} y={128} letter="A" tex="45/64" note="40, not 38" hl={hl}
        r1={T`HL{$4\times40$}=160`} r2={T`1024-304=720`}
        st={wf(scene, 2, 'choice')} nst={wf(scene, 2, 'forty linked')} r1t={wf(scene, 2, 'forty linked')} r2t={wf(scene, 2, 'patterns')} />
      <TrapCard x={50} y={478} letter="C" tex="23/32" note="36, not 38" hl={hl}
        r1={T`HL{$4\times36$}=144`} r2={T`1024-288=736`}
        st={wf(scene, 3, 'choice')} nst={wf(scene, 3, 'thirty six')} r1t={wf(scene, 3, 'thirty six')} r2t={wf(scene, 3, 'right count')} />
      <TrapCard x={980} y={478} letter="D" tex="3/4" note="needs 768, not 728"
        r1={T`3/4=768/1024`} r2={T`768\neq728`}
        st={wf(scene, 5, 'choice')} nst={wf(scene, 5, 'needs')} r1t={wf(scene, 5, 'needs')} r2t={wf(scene, 5, 'not')} />
    </>
  );
};

const VarNet: React.FC<{ o?: number; kinds?: (i: number, j: number) => Ed | null; labels?: boolean; nr?: number; ring?: (k: number) => string | undefined; pos?: Pt[] }> = ({ kinds, labels = true, nr = 34, ring, pos = SQ }) => (
  <Net pos={pos} names={NAMES.slice(0, 4)} nr={nr} labels={labels} ring={ring} edge={kinds ?? (() => null)} />
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tcut = wf(scene, 0, 'not');
  const tamb = wf(scene, 1, 'other');
  return (
    <>
      <Stage>
        <VarNet
          kinds={(i, j) => {
            if (i === 0 && j === 1) return { k: 'cut', p: ease(f, tcut, 12) };
            return { k: f >= tamb ? 'amber' : 'ghost', p: ease(f, f >= tamb ? tamb + 4 : 4, 14) };
          }}
        />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 190, width: 880, background: C.card, borderRadius: 28, padding: '30px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, L(0, 0.25)) }}>
        <Mark on={wf(scene, 0, 'four people')}>4 people</Mark>. Ava and Ben are <Mark on={tcut}>NOT friends</Mark>.
        <div style={{ marginTop: 14 }}>
          The other 5 pairs: friends with chance 1/2. Chance the party is connected?
        </div>
      </div>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VarNet nr={30} pos={SQ.map((p): Pt => [p[0] - 100, p[1] + 20])} labels={false} kinds={(i, j) => (i === 0 && j === 1 ? { k: 'cut' } : { k: 'amber' })} />
    </Stage>
    <Text x={800} y={125} w={1060} size={52} weight={800} style={{ lineHeight: 1.3 }}>
      4 people, Ava and Ben NOT friends. The other 5 pairs: friends with chance 1/2. Chance the party is connected?
    </Text>
    <Countdown scene={scene} seconds={5} x={1360} y={605} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tCal = wf(scene, 1, 'cal');
  const tDot = wf(scene, 1, 'dot');
  const t6 = wf(scene, 5, 'seven');
  const k = f < L(1, 0) ? 0 : f < L(2, 0) ? 1 : f < L(3, 0) ? 2 : f < L(4, 0) ? 3 : 4;
  const blob: Pt[] = k === 0 ? [SQ[0]] : k === 1 ? (f >= tDot ? [SQ[0], SQ[3]] : [SQ[0], SQ[2]]) : k === 2 ? (f >= wf(scene, 2, 'dot') ? [SQ[0], SQ[1], SQ[3]] : [SQ[0], SQ[1], SQ[2]]) : k === 3 ? [SQ[0], SQ[2], SQ[3]] : [];
  const dotIsOne = k === 1 && f >= tDot;
  // on a diagonal the X sits near the person outside the group, not where the two diagonals cross
  const cut = (i: number, j: number): Ed => ({ k: 'cut', xt: j !== i + 2 ? 0.5 : i === 1 && k !== 2 ? 0.3 : 0.7 });
  const kinds = (i: number, j: number): Ed | null => {
    const kk = key(i, j);
    if (kk === '0-1') return { k: 'cut' };
    if (k === 0) return i === 0 ? cut(i, j) : { k: 'amber' };
    if (k === 1) {
      const mate = dotIsOne ? 3 : 2;
      const other = dotIsOne ? 2 : 3;
      if (kk === key(0, mate)) return { k: 'g' };
      if (kk === key(1, other)) return { k: 'amber' };
      return cut(i, j);
    }
    if (k === 2) {
      const mid = f >= wf(scene, 2, 'dot') ? 3 : 2;
      if (kk === key(0, mid) || kk === key(1, mid)) return { k: 'g' };
      return cut(i, j);
    }
    if (k === 3) return i === 1 || j === 1 ? cut(i, j) : kk === '0-2' || kk === '0-3' || kk === '2-3' ? { k: 'g', o: 0.9 } : { k: 'ghost' };
    return { k: 'ghost' };
  };
  const fl = flash(f, wf(scene, 3, 'four linked'));
  return (
    <>
      <Stage>
        {blob.length > 0 && <Blob pts={blob} pad={56} o={ease(f, L(k, 0), 12)} />}
        <VarNet kinds={kinds} ring={(q) => (q === 0 && k < 4 ? AMB : undefined)} />
      </Stage>
      <EqS x={1010} y={120} parts={[[T`2^{5}=32`, wf(scene, 0, 'thirty two')]]} />
      <EqS x={1010} y={186} label="Ava alone" lw={330} parts={[[T`2^{3}=8`, wf(scene, 0, 'eight')]]} />
      <EqS x={1010} y={252} label="Ava + 1" lw={330} parts={[[T`2\times1\times2=4`, wf(scene, 1, 'four patterns')]]} />
      <EqS x={1010} y={318} label="Ava, Ben + 1" lw={330} parts={[[T`2`, wf(scene, 2, 'two patterns')]]} />
      <div style={{ position: 'absolute', left: 1010, top: 388, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22, ...fu(f, wf(scene, 3, 'four linked')) }}>
        <div style={{ width: 330, fontSize: 48, fontWeight: 800, color: C.muted }}>Ava, Cal, Dot</div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', inset: '-4px -14px', borderRadius: 14, background: AMB, opacity: 0.45 * fl }} />
          <Tex tex={T`4`} size={56} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>(3 people, table)</div>
      </div>
      <EqS x={1010} y={462} parts={[[T`8+4+2+4=18`, wf(scene, 4, 'eighteen')]]} color={CUT} />
      <EqS x={1010} y={528} parts={[[T`32-18=14`, wf(scene, 4, 'fourteen')]]} color={GREEN} />
      {f >= wf(scene, 4, 'fourteen', 0, 0, 1) && (
        <div style={{ position: 'absolute', left: 1010, top: 645, whiteSpace: 'nowrap', ...fu(f, wf(scene, 4, 'fourteen', 0, 0, 1)) }}>
          <Tex tex={f >= t6 ? T`\dfrac{14}{32}=\dfrac{7}{16}` : T`\dfrac{14}{32}=\,?`} size={72} color={f >= t6 ? GREEN : C.ink} />
        </div>
      )}
      <Sequence from={t6 + 22} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {pop(f, t6 + 22) > 0 && (
        <div style={{ position: 'absolute', left: 1580, top: 580, width: 250, height: 250, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, t6 + 22)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>7/16</div>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = ['1', '1', '4', '38', '728'];
  const R = pent(300, 360, 130);
  return (
    <>
      <Stage>
        <Blob pts={[R[0], R[1], R[4]]} pad={42} o={ease(f, L(0, 0.3), 16)} />
        <Net pos={R} nr={22} labels={false} edge={(i, j) => (SPLIT.includes(key(i, j)) ? { k: 'g', w: 6 } : { k: 'ghost' })} />
      </Stage>
      <div style={{ position: 'absolute', left: 600, top: 150, width: 1280, background: C.card, borderRadius: 32, border: `6px solid ${C.green}`, padding: '26px 40px', textAlign: 'center', boxShadow: '0 10px 36px rgba(33,196,93,0.18)', ...sw(f, L(0, 0.15)) }}>
        <div style={{ fontSize: 60, fontWeight: 900 }}>Take away the split ones</div>
        <div style={{ marginTop: 10 }}>
          <Tex tex={T`\text{linked}=\text{total}-\text{split}`} size={72} color={C.green} />
        </div>
      </div>
      <Text x={600} y={440} w={1280} size={50} weight={900} style={sw(f, wf(scene, 1, 'each'))}>Each group: linked inside, cut off outside.</Text>
      <div style={{ position: 'absolute', left: 600, top: 560, display: 'flex', alignItems: 'center', gap: 20 }}>
        {vals.map((v, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, ...fu(f, wf(scene, 1, 'small') + i * 8) }}>
            <div style={{ background: C.card, borderRadius: 20, padding: '10px 26px', fontSize: 56, fontWeight: 900, color: GREEN, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{v}</div>
            {i < vals.length - 1 && <div style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>→</div>}
          </div>
        ))}
      </div>
      <Text x={600} y={690} w={1280} size={48} weight={800} color={C.muted} style={sw(f, wf(scene, 1, 'build'))}>linked patterns for 1, 2, 3, 4 and 5 people</Text>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  count: Count,
  table: TableScene,
  five: Five,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four friends all linked, Eli alone with a "?", no answer.
export const Thumb: React.FC = () => {
  const P = pent(340, 330, 235);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Who's", 'Left', <span key="o" style={{ color: RED }}>Out?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Net pos={P} nr={30} labels={false} edge={(i, j) => (K4.includes(key(i, j)) ? { k: 'g', w: 13 } : null)} />
        <circle cx={P[4][0]} cy={P[4][1]} r={46} fill="#fff" stroke={AMB} strokeWidth={8} />
        <text x={P[4][0]} y={P[4][1] + 2} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central" fill={AMB}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
