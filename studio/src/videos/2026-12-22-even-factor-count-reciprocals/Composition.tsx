import { useCurrentFrame, staticFile } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-even-factor-count-reciprocals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const V = C.violet; // ODD
const G = C.primary; // EVEN
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const GREY = '#aab2c5';

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A tile (rounded white box) with centred content. */
const Tile: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; glow?: boolean; children: React.ReactNode }> = ({
  x, y, w, h, start, end = INF, color = C.line, fill = '#fff', glow = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px solid ${color}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: glow ? `0 0 0 8px ${AMB}88` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Mover: React.FC<{ from: [number, number]; to: [number, number]; a: number; b: number; children: React.ReactNode }> = ({ from, to, a, b, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, b - a);
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, opacity: ease(f, a, 4) }}>{children}</div>;
};

const BadgeEO: React.FC<{ v: 'E' | 'O'; size?: number; faded?: boolean }> = ({ v, size = 76, faded = false }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: v === 'E' ? G : V, color: '#fff', fontSize: size * 0.58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: faded ? 0.5 : 1, flex: 'none' }}>{v}</div>
);

// ---------- the balance scale ----------
type ScaleGeo = { half: number; depth: number; trayW: number; tileW: number; tileH: number; perRow: number[]; tex: number; label: number; stand?: number };
const GEO: ScaleGeo = { half: 480, depth: 300, trayW: 740, tileW: 136, tileH: 128, perRow: [5], tex: 56, label: 56 };
const TILES_E = ['1', T`\dfrac14`, T`\dfrac16`, T`\dfrac19`, T`\dfrac1{10}`];
const TILES_O = [T`\dfrac12`, T`\dfrac13`, T`\dfrac15`, T`\dfrac18`, T`\dfrac1{12}`];

const Scale: React.FC<{
  cx: number; cy: number; s?: number; geo?: ScaleGeo; angle?: number; // degrees, negative = tips toward EVEN
  tilesE?: string[]; tilesO?: string[]; hiE?: number; hiFrom?: number; start?: number;
  subs?: [string, string]; subAt?: number; vals?: [string, string]; valAt?: number; q?: number; plain?: boolean;
}> = ({ cx, cy, s = 1, geo = GEO, angle = 0, tilesE = TILES_E, tilesO = TILES_O, hiE = -1, hiFrom = 0, start = -20, subs, subAt = INF, vals, valAt = INF, q = INF, plain = false }) => {
  const f = useCurrentFrame();
  const a = (angle * Math.PI) / 180;
  const ex = (side: -1 | 1) => cx + side * geo.half * Math.cos(a);
  const ey = (side: -1 | 1) => cy + side * geo.half * Math.sin(a);
  const sides: [-1 | 1, string[], string, string][] = [[-1, tilesE, 'EVEN', G], [1, tilesO, 'ODD', V]];
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${s})`, opacity: ease(f, start, 6) }}>
      {/* stand */}
      <div style={{ position: 'absolute', left: cx - 14, top: cy, width: 28, height: geo.depth + (geo.stand ?? 200), background: '#c9cfdd', borderRadius: 8 }} />
      {(geo.stand ?? 200) >= 100 && <div style={{ position: 'absolute', left: cx - 200, top: cy + geo.depth + (geo.stand ?? 200) - 10, width: 400, height: 26, background: '#c9cfdd', borderRadius: 14 }} />}
      {/* strings */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {sides.map(([sd]) => (
          <g key={sd} stroke="#9aa3b8" strokeWidth={5} strokeLinecap="round">
            <line x1={ex(sd)} y1={ey(sd)} x2={ex(sd) - geo.trayW / 2} y2={ey(sd) + geo.depth} />
            <line x1={ex(sd)} y1={ey(sd)} x2={ex(sd) + geo.trayW / 2} y2={ey(sd) + geo.depth} />
          </g>
        ))}
      </svg>
      {/* beam */}
      <div style={{ position: 'absolute', left: cx - geo.half - 20, top: cy - 12, width: geo.half * 2 + 40, height: 24, borderRadius: 12, background: '#7e88a3', transformOrigin: '50% 50%', transform: `rotate(${angle}deg)` }} />
      <div style={{ position: 'absolute', left: cx - 28, top: cy - 28, width: 56, height: 56, borderRadius: '50%', background: '#5d6785', border: '8px solid #fff' }} />
      {/* pans */}
      {sides.map(([sd, tiles, name, col]) => {
        const x = ex(sd), y = ey(sd) + geo.depth;
        return (
          <div key={sd}>
            <div style={{ position: 'absolute', left: x - geo.trayW / 2, top: y, width: geo.trayW, height: 20, borderRadius: 10, background: col }} />
            {tiles.map((t, i) => {
              let row = 0, k = i, first = 0;
              while (row < geo.perRow.length - 1 && k >= geo.perRow[row]) { k -= geo.perRow[row]; first += geo.perRow[row]; row++; }
              const inRow = Math.min(geo.perRow[row], tiles.length - first);
              const tx = x + (k - (inRow - 1) / 2) * (geo.tileW + 8) - geo.tileW / 2;
              const ty = y - (row + 1) * (geo.tileH + 8) + 2;
              const hi = sd === -1 && i === hiE && f >= hiFrom;
              return (
                <div key={i} style={{ position: 'absolute', left: tx, top: ty, width: geo.tileW, height: geo.tileH, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${hi ? AMB : col}`, background: hi ? '#fff6e0' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: hi ? `0 0 0 8px ${AMB}77` : '0 4px 10px rgba(30,40,80,0.08)' }}>
                  <Tex tex={t} size={geo.tex} color={C.ink} />
                </div>
              );
            })}
            <div style={{ position: 'absolute', left: x - 260, top: y + 28, width: 520, textAlign: 'center', fontSize: geo.label, fontWeight: 900, color: col }}>{name}</div>
            {!plain && subs && f >= subAt && (
              <div style={{ position: 'absolute', left: x - 300, top: y + 28 + geo.label + 10, width: 600, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, subAt, 10) }}>{sd === -1 ? subs[0] : subs[1]}</div>
            )}
            {vals && f >= valAt && (
              <div style={{ position: 'absolute', left: x - 260, top: y + 28 + geo.label + 14, width: 520, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, valAt, 10) }}>
                <Tex tex={sd === -1 ? vals[0] : vals[1]} size={80} color={col} />
              </div>
            )}
          </div>
        );
      })}
      {f >= q && (
        <div style={{ position: 'absolute', left: cx - 200, top: cy - 250, width: 400, textAlign: 'center', fontSize: 190, fontWeight: 900, color: V, lineHeight: 1, transform: `scale(${pop(f, q)})`, opacity: ease(f, q, 6) }}>?</div>
      )}
    </div>
  );
};

// ---------- question card and choices ----------
const CH = [T`\dfrac5{12}`, T`\dfrac53`, T`\dfrac{15}8`, T`\dfrac{25}{12}`, T`\dfrac{15}4`];

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; h0?: number; h1?: number; h3?: number; start?: number }> = ({ x, y, w, size = 52, h0 = INF, h1 = INF, h3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const hl = (on: number, col = AMB): React.CSSProperties => ({ background: `${col}${Math.round(60 * ease(f, on, 12)).toString(16).padStart(2, '0')}`, borderRadius: 12, padding: '0 8px' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${V}`, borderRadius: 34, padding: '22px 34px', lineHeight: 1.4, fontSize: size, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, start) }}>
      Positive integers whose <span style={hl(h0)}>only prime factors are 2, 3 and 5</span> are kept if they have an{' '}
      <span style={hl(h1, G)}>EVEN number of prime factors</span>, counted with repetition. What is the <span style={{ ...hl(h3), textDecoration: ease(f, h3, 12) > 0.5 ? `underline ${V} 6px` : 'none' }}>sum of the reciprocals</span> of all of them?
    </div>
  );
};

type Mk = { i: number; from: number; to?: number; color?: string };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; marks?: Mk[]; good?: number; goodFrom?: number; bad?: { i: number; from: number }[] }> = ({
  x, y, start, size = 56, gap = 22, marks = [], good = -1, goodFrom = INF, bad = [],
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const m = marks.find((k) => k.i === i && f >= k.from && (k.to === undefined || f < k.to));
        const isGood = i === good && f >= goodFrom;
        const isBad = bad.some((b) => b.i === i && f >= b.from);
        const col = isGood ? OK : isBad ? RED : m ? m.color ?? AMB : C.line;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 14, boxSizing: 'border-box', background: isGood ? '#e6f9ee' : isBad ? '#fdecec' : '#fff', border: `6px solid ${col}`, borderRadius: 22, padding: '8px 24px', fontWeight: 800,
            boxShadow: m || isGood ? `0 0 0 6px ${col}44` : '0 4px 14px rgba(30,40,80,0.07)', opacity: undefined }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Scale cx={960} cy={300} subs={['even # of prime factors', 'odd # of prime factors']} subAt={L(0, 0.35)} q={L(1, 0.15)} />
      <Chip x={1500} y={110} start={L(1, 0.05)} color={V} size={56} center>Guess now</Chip>
    </>
  );
};

// ---------- question ----------
const EXS: [string, string][] = [['1', 'no primes'], ['4', '2·2'], ['6', '2·3'], ['10', '2·5'], ['9', '3·3'], ['15', '3·5'], ['25', '5·5'], ['16', '2·2·2·2']];
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const marks: Mk[] = [
    { i: 0, from: L(4, 0.0), to: L(4, 0.34) }, { i: 1, from: L(4, 0.34), to: L(4, 0.66) }, { i: 2, from: L(4, 0.66), to: L(5, 0) },
    { i: 3, from: L(5, 0.0), to: L(5, 0.5) }, { i: 4, from: L(5, 0.5), to: L(6, 0) },
  ];
  return (
    <>
      <QCard x={110} y={110} w={1700} size={50} h0={L(0, 0.3)} h1={L(1, 0.3)} h3={L(3, 0.35)} />
      {EXS.map(([n, fx], i) => (
        <Tile key={n} x={95 + i * 218} y={440} w={200} h={150} start={L(2, 0.08 + i * 0.1)} color={G}>
          <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
            <div style={{ fontSize: 60 }}>{n}</div>
            <div style={{ fontSize: 34, color: C.muted, fontWeight: 800 }}>{fx}</div>
          </div>
        </Tile>
      ))}
      <ChoiceRow x={150} y={650} start={(i) => L(4) + i * 6} marks={marks} size={60} gap={26} />
    </>
  );
};

// ---------- asked ----------
const PILE_Y = 520;
const slotX = (box: number, i: number) => box + 40 + i * 106;
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const EX = 150, OX = 1070;
  const f = useCurrentFrame();
  const a0 = L(0, 0.86), a1 = L(1, 0.8);
  return (
    <>
      {[[EX, 'EVEN pile', G, ['4', '6', '9', '10']], [OX, 'ODD pile', V, ['2', '3', '5', '8']]].map(([bx, name, col, nums]) => (
        <div key={name as string}>
          <div style={{ position: 'absolute', left: bx as number, top: PILE_Y, width: 700, height: 300, boxSizing: 'border-box', border: `6px solid ${col}`, borderRadius: 30, background: '#fff' }} />
          <div style={{ position: 'absolute', left: (bx as number) + 30, top: PILE_Y + 18, fontSize: 52, fontWeight: 900, color: col as string }}>{name as string}</div>
          {(nums as string[]).map((n, i) => (
            <Tile key={n} x={slotX(bx as number, i)} y={PILE_Y + 120} w={96} h={90} start={4 + i * 4} color={col as string}>{n}</Tile>
          ))}
        </div>
      ))}
      {/* line 1: 12 */}
      <Win from={0} to={a0 + 6}>
        <div style={{ position: 'absolute', left: 0, top: 120, width: 1920, height: 300, opacity: 1 - ease(f, a0 - 2, 8) }}>
          <div style={{ position: 'absolute', left: 520, top: 20, fontSize: 96, fontWeight: 900 }}>12 =</div>
          {[2, 2, 3].map((p, i) => (
            <div key={i}>
              <Tile x={800 + i * 200} y={20} w={110} h={110} start={L(0, 0.15 + i * 0.1)} color={V}>{p}</Tile>
              {i < 2 && <div style={{ position: 'absolute', left: 925 + i * 200, top: 30, fontSize: 80, fontWeight: 900, color: C.muted }}>×</div>}
              <Tile x={827 + i * 200} y={150} w={56} h={56} start={L(0, 0.4 + i * 0.12)} color={AMB} fill={AMB}><span style={{ fontSize: 40, color: '#fff' }}>{i + 1}</span></Tile>
            </div>
          ))}
          <Chip x={960} y={235} start={L(0, 0.7)} color={RED} size={52} center>3 factors → odd → out</Chip>
        </div>
      </Win>
      <Mover from={[820, 150]} to={[slotX(OX, 4), PILE_Y + 120]} a={a0} b={a0 + 18}>
        <div style={{ width: 96, height: 90, boxSizing: 'border-box', border: `5px solid ${V}`, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>12</div>
      </Mover>
      {/* line 2: 1 */}
      <Win from={L(1)} to={a1 + 6}>
        <div style={{ position: 'absolute', left: 0, top: 120, width: 1920, height: 300, opacity: 1 - ease(f, a1 - 2, 8) }}>
          <div style={{ position: 'absolute', left: 560, top: 20, fontSize: 96, fontWeight: 900 }}>1</div>
          <Label x={680} y={50} start={L(1, 0.15)} size={56} weight={900} color={C.muted}>has 0 prime factors</Label>
          <Chip x={960} y={185} start={L(1, 0.45)} color={G} size={52} center>0 is even ✓ → in</Chip>
        </div>
      </Win>
      <Mover from={[560, 140]} to={[slotX(EX, 4), PILE_Y + 120]} a={a1} b={a1 + 18}>
        <div style={{ width: 96, height: 90, boxSizing: 'border-box', border: `5px solid ${G}`, borderRadius: 22, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>1</div>
      </Mover>
      {/* line 3: goal */}
      <Eq x={960} y={215} start={L(2, 0.1)} tex={T`\dfrac11+\dfrac14+\dfrac16+\dfrac19+\dfrac1{10}+\cdots=\;?`} size={72} center />
      <Label x={960} y={445} start={L(2, 0.5)} size={52} weight={800} color={C.muted} center>reciprocals of the EVEN pile, forever</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1250} size={44} />
    <ChoiceRow x={60} y={520} start={() => 0} size={48} gap={16} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const segs = [{ w: 600, t: T`1` }, { w: 300, t: T`\dfrac12` }, { w: 150, t: T`\dfrac14` }, { w: 75, t: T`\dfrac18` }];
  let acc = 0;
  return (
    <>
      <Eq x={960} y={80} start={4} tex={T`1+\dfrac12+\dfrac14+\dfrac18+\cdots=2`} size={76} center />
      {segs.map((sg, i) => {
        const x = 360 + acc;
        acc += sg.w;
        const st = L(0, 0.3 + i * 0.14);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: 310, width: sg.w * ease(f, st, 12), height: 100, boxSizing: 'border-box', background: i % 2 ? V : G, border: '4px solid #fff', borderRadius: 14 }} />
            <div style={{ position: 'absolute', left: x, top: 420, width: sg.w, textAlign: 'center', opacity: ease(f, st + 6, 8) }}><Tex tex={sg.t} size={52} /></div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 360 + 1125, top: 310, width: 75, height: 100, opacity: ease(f, L(0, 0.9), 8), fontSize: 60, fontWeight: 900, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>…</div>
      <Label x={1560} y={320} start={L(0, 0.9)} size={80} weight={900} color={V}>= 2</Label>
      <Eq x={300} y={590} start={L(1, 0.15)} tex={T`\dfrac{\text{first term}}{1-\text{ratio}}`} size={64} />
      <Eq x={1050} y={590} start={L(1, 0.6)} tex={T`\dfrac{1}{1-\frac12}=2`} size={72} />
    </>
  );
};

const CELL_X = [220, 900];
const ROW_Y = [190, 390, 590];
const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells: [number, number, string, number][] = [
    [0, 0, T`1+\dfrac14+\dfrac1{16}+\cdots=\dfrac43`, L(1, 0.1)],
    [0, 1, T`\dfrac12+\dfrac18+\cdots=\dfrac23`, L(2, 0.1)],
    [1, 0, T`1+\dfrac19+\dfrac1{81}+\cdots=\dfrac98`, L(3, 0.1)],
    [1, 1, T`\dfrac13+\dfrac1{27}+\cdots=\dfrac38`, L(3, 0.55)],
    [2, 0, T`1+\dfrac1{25}+\cdots=\dfrac{25}{24}`, L(4, 0.1)],
    [2, 1, T`\dfrac15+\dfrac1{125}+\cdots=\dfrac5{24}`, L(4, 0.55)],
  ];
  const ratios = [T`\times\dfrac14`, T`\times\dfrac19`, T`\times\dfrac1{25}`];
  const rAt = [L(1, 0.55), L(3, 0.8), L(4, 0.8)];
  const rowAt = [L(0, 0.2), L(3, 0), L(4, 0)];
  return (
    <>
      <Label x={CELL_X[0] + 310} y={105} start={4} size={52} weight={900} color={G} center>even powers</Label>
      <Label x={CELL_X[1] + 310} y={105} start={4} size={52} weight={900} color={V} center>odd powers</Label>
      <Label x={1680} y={105} start={4} size={48} weight={800} color={C.muted} center>ratio</Label>
      {[0, 1, 2].map((r) => (
        <div key={r}>
          <Tile x={60} y={ROW_Y[r] + 35} w={100} h={100} start={rowAt[r]} color={C.ink}>{[2, 3, 5][r]}</Tile>
          {[0, 1].map((c) => (
            <div key={c} style={{ position: 'absolute', left: CELL_X[c], top: ROW_Y[r], width: 620, height: 170, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${c ? V : G}`, background: c ? C.violetSoft : C.primarySoft, opacity: ease(f, rowAt[r], 10) }} />
          ))}
          <Chip x={1680} y={ROW_Y[r] + 30} start={rAt[r]} color={C.muted} soft size={48} center><Tex tex={ratios[r]} size={52} /></Chip>
        </div>
      ))}
      {/* hints on line 1 */}
      <Label x={CELL_X[0] + 310} y={ROW_Y[0] + 55} start={L(0, 0.4)} end={L(1, 0.1)} size={48} weight={800} color={C.muted} center>exponents 0, 2, 4, …</Label>
      <Label x={CELL_X[1] + 310} y={ROW_Y[0] + 55} start={L(0, 0.5)} end={L(2, 0.1)} size={48} weight={800} color={C.muted} center>exponents 1, 3, 5, …</Label>
      {cells.map(([r, c, tex, st], i) => (
        <Eq key={i} x={CELL_X[c] + 310} y={ROW_Y[r] + 20} start={st} tex={tex} size={52} center />
      ))}
      <Chip x={870} y={ROW_Y[0] + 172} start={L(2, 0.5)} end={L(3)} color={V} size={48} center><Tex tex={T`\dfrac12`} size={52} color="#fff" /> of the even cell</Chip>
    </>
  );
};

const Sol1Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const good: ('E' | 'O')[][] = [['E', 'E', 'E'], ['E', 'O', 'O'], ['O', 'E', 'O'], ['O', 'O', 'E']];
  const badp: ('E' | 'O')[][] = [['O', 'E', 'E'], ['E', 'O', 'E'], ['E', 'E', 'O'], ['O', 'O', 'O']];
  return (
    <>
      <Eq x={960} y={90} start={4} tex={T`n=2^a\cdot3^b\cdot5^c`} size={96} center />
      <Eq x={960} y={250} start={L(1, 0.05)} tex={T`\text{count}=a+b+c`} size={72} center />
      <Eq x={960} y={370} start={L(1, 0.5)} tex={T`12=2^2\cdot3^1\;\Rightarrow\;2+1+0=3`} size={64} center />
      <Win from={L(2)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <Eq x={960} y={70} start={L(2, 0.0)} tex={T`n=2^a\cdot3^b\cdot5^c`} size={72} center />
        <Label x={440} y={175} start={L(2, 0.05)} size={52} weight={900} color={OK} center>even total ✓</Label>
        <Label x={1400} y={175} start={L(2, 0.5)} size={52} weight={900} color={RED} center>odd total ✗</Label>
        {good.map((p, r) => (
          <div key={r} style={{ position: 'absolute', left: 440 - 160, top: 300 + r * 110, display: 'flex', gap: 34, alignItems: 'center', opacity: ease(f, L(2, 0.1 + r * 0.14), 10) }}>
            {p.map((v, i) => <BadgeEO key={i} v={v} size={86} />)}
          </div>
        ))}
        {badp.map((p, r) => (
          <div key={r} style={{ position: 'absolute', left: 1400 - 160, top: 300 + r * 110, display: 'flex', gap: 34, alignItems: 'center', opacity: ease(f, L(2, 0.55 + r * 0.08), 10) }}>
            {p.map((v, i) => <BadgeEO key={i} v={v} size={86} faded />)}
            <div style={{ position: 'absolute', left: -30, top: 4, width: 330, height: 78, borderRadius: 14, background: RED, opacity: 0.12 }} />
            <div style={{ position: 'absolute', left: 0, top: 41, width: 280, height: 8, background: RED, borderRadius: 4, opacity: 0.8 }} />
          </div>
        ))}
        <Chip x={960} y={750} start={L(3, 0.2)} color={V} size={56} center>4 cases to add up</Chip>
      </Win>
    </>
  );
};

const SERIES: [string, string][] = [
  [T`\left(1+\dfrac12+\dfrac14+\dfrac18+\cdots\right)`, T`\left(1+\dfrac12+\fcolorbox{#7b61ff}{#ece8ff}{$\dfrac14$}+\dfrac18+\cdots\right)`],
  [T`\left(1+\dfrac13+\dfrac19+\dfrac1{27}+\cdots\right)`, T`\left(\fcolorbox{#7b61ff}{#ece8ff}{$1$}+\dfrac13+\dfrac19+\dfrac1{27}+\cdots\right)`],
  [T`\left(1+\dfrac15+\dfrac1{25}+\dfrac1{125}+\cdots\right)`, T`\left(1+\dfrac15+\fcolorbox{#7b61ff}{#ece8ff}{$\dfrac1{25}$}+\dfrac1{125}+\cdots\right)`],
];
const SY = [100, 315, 530];
const Sol1Multiply: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {SERIES.map(([plain, boxed], i) => (
        <div key={i}>
          <Eq x={190} y={SY[i]} start={L(0, 0.15 + i * 0.2)} end={L(1, 0.05 + i * 0.12)} tex={plain} size={52} />
          <Eq x={190} y={SY[i]} start={L(1, 0.05 + i * 0.12)} tex={boxed} size={52} />
          {i > 0 && <Label x={70} y={SY[i] + 30} start={L(0, 0.15 + i * 0.2)} size={72} weight={900} color={C.muted}>×</Label>}
        </div>
      ))}
      <Eq x={1500} y={190} start={L(1, 0.4)} tex={T`\dfrac14\cdot1\cdot\dfrac1{25}=\dfrac1{100}`} size={72} center />
      <Chip x={1500} y={450} start={L(1, 0.7)} color={G} size={40} center>100 = 2·2·5·5: four factors, even ✓</Chip>
      <Chip x={960} y={735} start={L(2, 0.2)} color={V} size={48} center soft>unique factorization → each number once</Chip>
    </>
  );
};

const Sol1Cases: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: { p: ('E' | 'O')[]; tex: string; n: string }[] = [
    { p: ['E', 'E', 'E'], tex: T`\dfrac43\cdot\dfrac98\cdot\dfrac{25}{24}=\dfrac{25}{16}`, n: T`=\dfrac{900}{576}` },
    { p: ['E', 'O', 'O'], tex: T`\dfrac43\cdot\dfrac38\cdot\dfrac5{24}=\dfrac5{48}`, n: T`=\dfrac{60}{576}` },
    { p: ['O', 'E', 'O'], tex: T`\dfrac23\cdot\dfrac98\cdot\dfrac5{24}=\dfrac5{32}`, n: T`=\dfrac{90}{576}` },
    { p: ['O', 'O', 'E'], tex: T`\dfrac23\cdot\dfrac38\cdot\dfrac{25}{24}=\dfrac{25}{96}`, n: T`=\dfrac{150}{576}` },
  ];
  const ansAt = L(6) + scene.lines[6].frames - 6;
  const RY = (i: number) => 120 + i * 135;
  return (
    <>
      {rows.map((r, i) => (
        <div key={i}>
          <Win from={L(i, 0.05)}>
            <div style={{ position: 'absolute', left: 50, top: RY(i) + 28, display: 'flex', gap: 8 }}>{r.p.map((v, k) => <BadgeEO key={k} v={v} size={60} />)}</div>
          </Win>
          <Eq x={290} y={RY(i)} start={L(i, 0.12)} tex={r.tex} size={48} />
          <Eq x={1030} y={RY(i)} start={L(4, 0.2 + i * 0.15)} tex={r.n} size={48} />
        </div>
      ))}
      <Eq x={290} y={680} start={L(4, 0.8)} tex={T`\dfrac{900+60+90+150}{576}`} size={60} />
      <Eq x={1010} y={680} start={L(5, 0.1)} tex={T`\overset{\div 48}{=}\dfrac{1200}{576}=\dfrac{25}{12}`} size={60} />
      <Win from={L(5, 0.6)}>
        {CH.map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: 1540, top: 125 + i * 100, width: 330, height: 84, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap',
            border: `6px solid ${i === 3 && ansAt <= 0 ? OK : C.line}`, background: '#fff' }}>
            <span style={{ color: C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>{['5/12', '5/3', '15/8', '25/12', '15/4'][i]}
          </div>
        ))}
      </Win>
      <GoodPill start={ansAt} />
      <Answer x={1720} y={730} value="D" start={ansAt} chime={CHIME} />
      <Confetti x={1720} y={730} start={ansAt} seed={11} />
    </>
  );
};

const GoodPill: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: 1540, top: 125 + 3 * 100, width: 330, height: 84, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${OK}`, background: '#e6f9ee', boxShadow: `0 0 0 6px ${OK}44`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', fontSize: 48, fontWeight: 800, color: OK }}>
    <span style={{ fontSize: 36 }}>D</span>25/12
  </div>;
};

// ---------- solution 2 ----------
const Sol2Full: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const fs = [[480, T`2`, 'all powers of 2'], [960, T`\dfrac32`, 'all powers of 3'], [1440, T`\dfrac54`, 'all powers of 5']] as const;
  return (
    <>
      {fs.map(([x, tex, lab], i) => (
        <div key={i}>
          <Eq x={x} y={110} start={L(0, 0.35 + i * 0.12)} tex={tex} size={100} center />
          <Label x={x} y={360} start={L(0, 0.4 + i * 0.12)} size={48} weight={800} color={C.muted} center w={380}>{lab}</Label>
          {i < 2 && <Label x={x + 240} y={135} start={L(0, 0.35 + i * 0.12)} size={100} weight={900} color={C.muted} center>·</Label>}
        </div>
      ))}
      <Eq x={960} y={470} start={L(1, 0.15)} tex={T`=\dfrac{15}{4}`} size={110} center />
      <Chip x={960} y={760} start={L(1, 0.45)} color={G} size={56} center>EVEN <span style={{ opacity: 0.8 }}>+</span> <span style={{ background: V, borderRadius: 999, padding: '0 20px' }}>ODD</span></Chip>
    </>
  );
};

const Sol2Signed: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    [T`\left(1-\dfrac12+\dfrac14-\dfrac18+\cdots\right)`, T`-\dfrac12`],
    [T`\left(1-\dfrac13+\dfrac19-\dfrac1{27}+\cdots\right)`, T`-\dfrac13`],
    [T`\left(1-\dfrac15+\dfrac1{25}-\dfrac1{125}+\cdots\right)`, T`-\dfrac15`],
  ];
  const demo: [string, string, string, string][] = [
    [T`-\dfrac12`, '1 factor', '−', RED], [T`+\dfrac14=\left(-\dfrac12\right)\left(-\dfrac12\right)`, '2 factors', '+', OK], [T`-\dfrac1{12}=\left(-\dfrac12\right)\left(-\dfrac12\right)\left(-\dfrac13\right)`, '3 factors', '−', RED],
  ];
  const sums = [[340, T`\dfrac{1}{1+\frac12}=\dfrac23`], [960, T`\dfrac{1}{1+\frac13}=\dfrac34`], [1580, T`\dfrac{1}{1+\frac15}=\dfrac56`]] as const;
  return (
    <>
      <Win from={0} to={L(1, 0.02)}>
        {rows.map(([tex, rat], i) => (
          <div key={i}>
            <Eq x={190} y={SY[i]} start={L(0, 0.2 + i * 0.18)} tex={tex} size={56} />
            <Chip x={1350} y={SY[i] + 40} start={L(0, 0.35 + i * 0.18)} color={RED} size={48} center>ratio <Tex tex={rat} size={52} color="#fff" /></Chip>
          </div>
        ))}
      </Win>
      <Win from={L(1)} to={L(2, 0.02)}>
        {demo.map(([tex, lab, sg, col], i) => (
          <div key={i}>
            <Eq x={200} y={130 + i * 200} start={L(1, 0.1 + i * 0.25)} tex={tex} size={60} />
            <Label x={1180} y={180 + i * 200} start={L(1, 0.15 + i * 0.25)} size={52} weight={800} color={C.muted}>{lab}</Label>
            <Chip x={1620} y={160 + i * 200} start={L(1, 0.25 + i * 0.25)} color={col} size={80} center>{sg}</Chip>
          </div>
        ))}
      </Win>
      {sums.map(([x, tex], i) => <Eq key={i} x={x} y={120} start={L(2, 0.15 + i * 0.22)} tex={tex} size={64} center />)}
      <Eq x={960} y={400} start={L(3, 0.15)} tex={T`\dfrac23\cdot\dfrac34\cdot\dfrac56=\dfrac5{12}`} size={90} center />
      <Chip x={960} y={650} start={L(3, 0.5)} color={G} size={60} center>EVEN <span style={{ opacity: 0.8 }}>−</span> <span style={{ background: V, borderRadius: 999, padding: '0 20px' }}>ODD</span></Chip>
    </>
  );
};

const Sol2Combine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const E = T`\textcolor{#0cc281}{E}`, O = T`\textcolor{#7b61ff}{O}`;
  const tipAt = L(3, 0.15);
  const ang = -6 * ease(f, tipAt, 24);
  return (
    <>
      <Win from={0} to={L(3, 0.0)}>
        <Chip x={1250} y={115} start={L(0, 0.05)} color={G} size={48} center>E = even pile</Chip>
        <Chip x={1650} y={115} start={L(0, 0.05)} color={V} size={48} center>O = odd pile</Chip>
        <Eq x={80} y={210} start={L(0, 0.25)} end={L(1, 0.2)} tex={`${E}+${O}=\\dfrac{15}{4}`} size={72} />
        <Eq x={80} y={210} start={L(1, 0.2)} tex={`${E}+\\cancel{${O}}=\\dfrac{15}{4}`} size={72} />
        <Eq x={80} y={430} start={L(0, 0.6)} end={L(1, 0.2)} tex={`${E}-${O}=\\dfrac{5}{12}`} size={72} />
        <Eq x={80} y={430} start={L(1, 0.2)} tex={`${E}-\\cancel{${O}}=\\dfrac{5}{12}`} size={72} />
        <Eq x={1000} y={240} start={L(1, 0.5)} tex={`2${E}=\\dfrac{15}{4}+\\dfrac{5}{12}`} size={64} />
        <Eq x={1000} y={440} start={L(2, 0.1)} tex={T`=\dfrac{50}{12}`} size={64} />
        <Eq x={1000} y={610} start={L(2, 0.5)} tex={`${E}=\\dfrac{25}{12}`} size={90} />
      </Win>
      <Win from={L(3, 0.0)} to={L(4, 0.0)}>
        <Scale cx={960} cy={110} s={0.8} angle={ang} vals={[T`\dfrac{25}{12}`, T`\dfrac53`]} valAt={tipAt + 20} />
        <Eq x={960} y={640} start={tipAt + 40} tex={`${O}=\\dfrac{15}{4}-\\dfrac{25}{12}=\\dfrac53`} size={64} center />
      </Win>
      <Win from={L(4, 0.0)}>
        <Label x={960} y={110} start={L(4, 0.1)} size={56} weight={900} color={C.muted} center>keeping only even terms, or only odd terms?</Label>
        <Eq x={960} y={230} start={L(4, 0.3)} tex={T`\dfrac{\text{plain}\;\pm\;\text{signed}}{2}`} size={110} center />
        <Chip x={960} y={560} start={L(4, 0.55)} color={G} size={56} center>plain + signed → even terms</Chip>
        <Chip x={960} y={670} start={L(4, 0.7)} color={V} size={56} center>plain − signed → odd terms</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: { i: number; at: number; y: number; tex: string; lab: string }[] = [
    { i: 0, at: L(0, 0.25), y: 285, tex: T`\dfrac5{12}`, lab: 'E − O only' },
    { i: 1, at: L(1, 0.2), y: 423, tex: T`\dfrac{15}4-\dfrac{25}{12}=\dfrac53`, lab: 'the odd pile' },
    { i: 2, at: L(2, 0.2), y: 561, tex: T`\dfrac12\cdot\dfrac{15}4=\dfrac{15}8`, lab: 'assumes E = O' },
    { i: 4, at: L(4, 0.2), y: 699, tex: T`2\cdot\dfrac32\cdot\dfrac54=\dfrac{15}4`, lab: 'E + O: all' },
  ];
  const tipAt = L(3, 0.1);
  return (
    <>
      <ChoiceRow x={40} y={125} start={() => 0} size={48} gap={14} good={3} goodFrom={0} bad={cards.map((c) => ({ i: c.i, from: c.at }))} />
      {cards.map((c) => (
        <Win key={c.i} from={c.at}>
          <div style={{ position: 'absolute', left: 40, top: c.y, width: 960, height: 130, boxSizing: 'border-box', background: '#fdecec', border: `6px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px' }}>
            <div style={{ width: 76, height: 76, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{'ABCDE'[c.i]}</div>
            <Tex tex={c.tex} size={44} />
            <div style={{ marginLeft: 'auto', fontSize: 44, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{c.lab}</div>
          </div>
        </Win>
      ))}
      <Win from={tipAt}>
        <Scale cx={1450} cy={380} s={0.5} angle={-6} hiE={0} hiFrom={tipAt + 12} vals={[T`\dfrac{25}{12}`, T`\dfrac53`]} valAt={tipAt} />
        <Label x={1450} y={160} start={tipAt + 14} size={52} weight={900} color={AMB} center w={700}>the even pile holds the whole 1</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; h?: number }> = ({ x, y, w, size = 56, h = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${V}`, borderRadius: 34, padding: '22px 34px', lineHeight: 1.4, fontSize: size, fontWeight: 800, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 0) }}>
      Use only the primes <span style={{ color: G }}>2</span> and <span style={{ color: G }}>3</span>. What is the sum of the reciprocals of the numbers with an{' '}
      <span style={{ color: V, background: `${V}${Math.round(40 * ease(f, h, 12)).toString(16).padStart(2, '0')}`, borderRadius: 12, padding: '0 8px' }}>ODD</span> number of prime factors?
    </div>
  );
};
const VEX: [string, string][] = [['2', '2'], ['3', '3'], ['8', '2·2·2'], ['12', '2·2·3'], ['18', '2·3·3'], ['27', '3·3·3']];
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0}><VCard x={160} y={110} w={1600} size={60} h={L(1, 0.5)} /></Win>
      {VEX.map(([n, fx], i) => (
        <Tile key={n} x={190 + i * 260} y={500} w={230} h={160} start={L(1, 0.35 + i * 0.08)} color={V}>
          <div style={{ textAlign: 'center', lineHeight: 1.1 }}><div style={{ fontSize: 64 }}>{n}</div><div style={{ fontSize: 44, color: C.muted, fontWeight: 800 }}>{fx}</div></div>
        </Tile>
      ))}
      <Label x={960} y={700} start={L(1, 0.6)} size={52} weight={800} color={C.muted} center>some ODD numbers made from 2s and 3s</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1250} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ansAt = L(3) + scene.lines[3].frames - 6;
  const E = T`\textcolor{#0cc281}{E}`, O = T`\textcolor{#7b61ff}{O}`;
  return (
    <>
      <Eq x={120} y={125} start={L(0, 0.2)} tex={T`2\cdot\dfrac32=3`} size={64} />
      <Chip x={560} y={150} start={L(0, 0.55)} color={C.muted} size={48}>E + O (all)</Chip>
      <Eq x={120} y={290} start={L(1, 0.2)} tex={T`\dfrac23\cdot\dfrac34=\dfrac12`} size={64} />
      <Chip x={560} y={315} start={L(1, 0.55)} color={RED} size={48}>E − O (signed)</Chip>
      <Eq x={120} y={455} start={L(2, 0.15)} tex={T`3-\dfrac12=\dfrac52`} size={64} />
      <Eq x={1000} y={300} start={L(2, 0.5)} tex={`(${E}+${O})-(${E}-${O})=2${O}`} size={60} />
      <Eq x={1000} y={450} start={L(3, 0.1)} tex={`${O}=\\dfrac54`} size={90} />
      <Answer x={1650} y={700} value="5/4" start={ansAt} chime={CHIME} />
      <Confetti x={1650} y={700} start={ansAt} seed={5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2) + 6}>
        <Label x={480} y={140} start={L(0, 0.05)} size={64} weight={900} color={G} center>Even counts</Label>
        <Eq x={480} y={290} start={L(0, 0.3)} tex={T`\dfrac{\text{plain}+\text{signed}}{2}`} size={96} center />
        <Label x={1440} y={140} start={L(1, 0.05)} size={64} weight={900} color={V} center>Odd counts</Label>
        <Eq x={1440} y={290} start={L(1, 0.3)} tex={T`\dfrac{\text{plain}-\text{signed}}{2}`} size={96} center />
        <Chip x={960} y={640} start={L(1, 0.7)} color={C.muted} soft size={52} center>signed = every prime factor flips the sign</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'sol1-tool': Sol1Tool,
  'sol1-split': Sol1Split,
  'sol1-parity': Sol1Parity,
  'sol1-multiply': Sol1Multiply,
  'sol1-cases': Sol1Cases,
  'sol2-full': Sol2Full,
  'sol2-signed': Sol2Signed,
  'sol2-combine': Sol2Combine,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big LEVEL balance scale, EVEN pan vs ODD pan, "?" over the beam. No sums, no answer.
const TG: ScaleGeo = { half: 190, depth: 350, trayW: 290, tileW: 134, tileH: 158, perRow: [2, 2], tex: 58, label: 56, stand: 60 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: V }}>Guess</span>, <span key="b" style={{ color: V }}>First!</span>]}>
    <div style={{ position: 'relative', width: 690, height: 660 }}>
      <div style={{ position: 'absolute', left: -(960 - 345), top: -30 }}>
        <div style={{ position: 'relative', width: 1920, height: 1080 }}>
          <Scale cx={960} cy={250} geo={TG} tilesE={[T`\dfrac16`, T`\dfrac19`, '1', T`\dfrac14`]} tilesO={[T`\dfrac15`, T`\dfrac18`, T`\dfrac12`, T`\dfrac13`]} q={-30} plain />
        </div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
