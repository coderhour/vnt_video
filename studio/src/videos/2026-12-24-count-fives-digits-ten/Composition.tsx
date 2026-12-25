import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-24-count-fives-digits-ten';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const INF = 1e9;
const RED = C.red;
const ZERO = ['190', '280', '370', '460', '550', '640', '730', '820', '910'];
const FIVE = ['55', '145', '235', '325', '415', '505'];

type Col = 'g' | 'v' | 'n' | 'r';
const PAL: Record<Col, { bg: string; bd: string }> = {
  g: { bg: C.primarySoft, bd: C.primary },
  v: { bg: C.violetSoft, bd: C.violet },
  n: { bg: '#e8eaf1', bd: '#c9cfdd' },
  r: { bg: 'rgba(239,67,67,0.12)', bd: RED },
};

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

const Win: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; weight?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, weight = 800, color = C.ink, center = true, children,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 20}px)`, opacity: o, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 64, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 20}px)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; ring?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.primary, size = 46, ring, end = INF, children }) => {
  const f = useCurrentFrame();
  const r = ring === undefined ? 0 : ease(f, ring, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end, 10)), background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', outline: r ? `${8 * r}px solid ${RED}` : 'none', outlineOffset: 6 }}>
      {children}
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; text: string; start: number; end?: number; col?: Col; w?: number; h?: number; size?: number; drop?: number; dim?: boolean; strike?: boolean }> = ({
  x, y, text, start, end = INF, col = 'n', w = 190, h = 82, size = 52, drop = 0, dim, strike,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, drop ? 16 : 12);
  const s = drop ? 1 : 0.9 + 0.1 * p;
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - p) * drop, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: PAL[col].bg, border: `4px solid ${PAL[col].bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: p * (dim ? 0.3 : 1) * (1 - ease(f, end, 10)), transform: `scale(${s})`, textDecoration: strike ? 'line-through' : 'none', textDecorationThickness: 5, color: C.ink }}>
      {text}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; bad?: boolean }> = ({ x, y, start, bad }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : C.green} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** A big red X over a box. */
const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={`M12 12 L${w - 12} ${h - 12} M${w - 12} 12 L12 ${h - 12}`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 190 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

/** Three digit slots (hundreds, tens, ones). vals: text or '' (empty dashed). */
const Slots: React.FC<{ x: number; y: number; vals: string[]; cols: Col[]; start: number; flip?: boolean; labels?: boolean; size?: number }> = ({ x, y, vals, cols, start, flip, labels, size = 100 }) => {
  const f = useCurrentFrame();
  const names = ['hundreds', 'tens', 'ones'];
  return (
    <>
      {vals.map((v, i) => {
        const txt = flip && i === 2 ? (Math.floor(f / 24) % 2 === 0 ? '0' : '5') : v;
        const c: Col = flip && i === 2 ? (txt === '0' ? 'g' : 'v') : cols[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 180, top: y, width: 150, height: 180, boxSizing: 'border-box', borderRadius: 22, background: txt ? PAL[c].bg : 'transparent', border: `${txt ? 5 : 4}px ${txt ? 'solid' : 'dashed'} ${txt ? PAL[c].bd : C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, ...fadeUp(f, start + i * 3) }}>
            {txt}
          </div>
        );
      })}
      {labels && names.map((n, i) => <Label key={n} x={x + i * 180 + 75} y={y + 190} start={start} size={38} weight={700} color={C.muted}>{n}</Label>)}
    </>
  );
};

/** A tray of tiles, 3 per row. */
const Tray: React.FC<{ x: number; y: number; label: string; col: 'g' | 'v'; tiles: string[]; start: number; starts?: number[]; dimTray?: boolean; dimTile?: number; w?: number }> = ({ x, y, label, col, tiles, start, starts, dimTray, dimTile, w = 700 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 390, boxSizing: 'border-box', borderRadius: 32, background: PAL[col].bg, border: `5px solid ${PAL[col].bd}`, opacity: ease(f, start, 14) * (dimTray ? 0.25 : 1) }} />
      <Chip x={x + 30} y={y + 18} start={start} color={PAL[col].bd} size={42}>{label}</Chip>
      {tiles.map((t, i) => (
        <Tile key={t} x={x + 45 + (i % 3) * 210} y={y + 105 + Math.floor(i / 3) * 92} text={t} col={col} start={starts ? starts[i] : start + 8} dim={dimTray || dimTile === i} strike={dimTile === i} />
      ))}
    </>
  );
};

type OptsP = { x: number; y: number; start: (i: number) => number; hi?: number; hiAt?: number };
const Opts: React.FC<OptsP> = ({ x, y, start, hi, hiAt = INF }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {['9', '10', '14', '15', '19'].map((c, i) => {
        const on = hi === i ? h : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; start: number; n?: string }> = ({ x = 60, y = 150, w = 1700, size = 54, start, n = 'add up to 10' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 44px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      How many positive whole numbers less than <Tex tex="1000" size={size} /> are divisible by <Tex tex="5" size={size} /> and have digits that {n}?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = Math.min(3, Math.floor(f / 28));
  const n = (k + 1) * 5;
  const sums = [T`5`, T`1 + 0 = 1`, T`1 + 5 = 6`, T`2 + 0 = 2`];
  const blur = interpolate(f, [scene.frames - 40, scene.frames - 4], [0, 16], clamp);
  return (
    <div style={{ position: 'absolute', left: 0, top: 220, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 110, filter: `blur(${blur}px)`, opacity: 1 - 0.5 * ease(f, scene.frames - 30, 26) }}>
      <div style={{ width: 340, height: 300, borderRadius: 40, background: C.primarySoft, border: `6px solid ${C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900 }}>{n}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>digit sum</div>
        <Tex tex={sums[k]} size={96} />
      </div>
    </div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard start={L(1, 0.02)} />
      <Chip x={60} y={470} start={L(2, 0.45)} color={C.primary}>divisible by 5</Chip>
      <Chip x={520} y={470} start={L(2, 0.75)} color={C.violet}>digits add to 10</Chip>
      <Opts x={60} y={640} start={(i) => L(3, 0.1 + i * 0.16)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Tile x={80} y={250} text="325" col="n" w={200} h={96} size={60} start={L(0, 0.02)} />
        <Eq x={330} y={250} tex={T`325 = 5 \times 65`} size={60} start={L(0, 0.3)} />
        <Tick x={830} y={266} start={L(0, 0.45)} />
        <Eq x={930} y={250} tex={T`3 + 2 + 5 = 10`} size={60} start={L(0, 0.62)} />
        <Tick x={1470} y={266} start={L(0, 0.8)} />
        <Label x={960} y={500} start={L(0, 0.85)} size={56} color={C.green}>It counts!</Label>
      </Win>
      <Win from={L(1)} to={INF}>
        <Tile x={80} y={250} text="330" col="n" w={200} h={96} size={60} start={L(1, 0.02)} />
        <Eq x={330} y={250} tex={T`330 = 5 \times 66`} size={60} start={L(1, 0.2)} />
        <Tick x={830} y={266} start={L(1, 0.32)} />
        <Eq x={930} y={250} tex={T`3 + 3 + 0 = 6`} size={60} start={L(1, 0.5)} />
        <Tick x={1470} y={266} start={L(1, 0.7)} bad />
        <Label x={960} y={500} start={L(1, 0.75)} size={56} color={RED}>It's out.</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} size={48} start={0} />
    <Chip x={60} y={560} start={0} color={C.primary} size={44}>divisible by 5</Chip>
    <Chip x={500} y={560} start={0} color={C.violet} size={44}>digits add to 10</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-split ----------
const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Slots x={90} y={210} vals={['?', '?', '?']} cols={['n', 'n', 'n']} start={L(0, 0.05)} flip labels />
      <Label x={380} y={470} start={L(0, 0.5)} size={50} color={C.muted}>the last digit: 0 or 5</Label>
      <Tray x={760} y={170} w={500} label="ends in 0" col="g" tiles={[]} start={L(1, 0.35)} />
      <Tray x={1330} y={170} w={500} label="ends in 5" col="v" tiles={[]} start={L(1, 0.6)} />
    </>
  );
};

// ---------- sol1-zero ----------
const Zero: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pairs = ['1 + 9', '2 + 8', '3 + 7', '4 + 6', '5 + 5', '6 + 4', '7 + 3', '8 + 2', '9 + 1'];
  const tx = (i: number) => 100 + i * 186;
  const ts = (i: number) => L(2, 0.04 + i * 0.1);
  return (
    <>
      <Slots x={100} y={160} vals={['', '', '0']} cols={['n', 'n', 'g']} start={L(0, 0.05)} labels />
      <Label x={780} y={205} center={false} start={L(0, 0.6)} size={56}>other digits add to</Label>
      <Chip x={1330} y={196} start={L(0, 0.75)} color={C.violet}>10</Chip>
      {pairs.map((p, i) => (
        <Label key={p} x={tx(i) + 80} y={440} start={ts(i)} size={48} weight={800} color={C.violet}>{p}</Label>
      ))}
      {ZERO.map((z, i) => (
        <Tile key={z} x={tx(i)} y={510} w={170} text={z} col="g" size={56} start={ts(i) + 6} />
      ))}
      {f >= L(3, 0.6) && <Badge x={960} y={710} value="9" start={L(3, 0.6)} size={160} />}
    </>
  );
};

// ---------- sol1-five ----------
const Five: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tx = (i: number) => 100 + i * 214;
  const fiveStart = L(1, 0.12);
  return (
    <>
      <Win from={0} to={L(3)}>
        <Slots x={100} y={160} vals={['', '', '5']} cols={['n', 'n', 'v']} start={L(0, 0.05)} />
      </Win>
      <Win from={L(3)} to={INF}>
        <Slots x={100} y={160} vals={['', '5', '5']} cols={['n', 'v', 'v']} start={L(3, 0.05)} />
        <Label x={175} y={355} start={L(3, 0.1)} size={38} weight={700} color={C.muted}>no hundreds</Label>
      </Win>
      <Label x={780} y={205} center={false} start={L(0, 0.6)} size={56}>other digits add to</Label>
      <Chip x={1330} y={196} start={L(0, 0.75)} color={C.violet}>5</Chip>
      {FIVE.slice(1).map((t, i) => (
        <Tile key={t} x={tx(i)} y={470} w={190} text={t} col="v" size={56} start={fiveStart + i * Math.round(scene.lines[1].frames * 0.15)} />
      ))}
      <Win from={L(2)} to={L(3)}>
        <Tile x={100} y={650} w={190} text="6 _ 5" col="r" size={56} start={L(2, 0.3)} />
        <Label x={340} y={660} center={false} start={L(2, 0.55)} size={50} color={RED}>6 + 5 = 11, too much</Label>
      </Win>
      <Eq x={100} y={640} start={L(4, 0.05)} tex={T`5 + 5 = 10`} size={64} />
      <Eq x={600} y={640} start={L(4, 0.35)} tex={T`55 < 1000`} size={64} />
      <Tile x={tx(5)} y={470} w={190} text="55" col="v" size={56} start={L(3, 0.45)} drop={140} />
      {scene.frames > 0 && <Badge x={1600} y={680} value="6" start={L(4, 0.75)} size={160} />}
    </>
  );
};

// ---------- sol1-answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 1);
  const f = useCurrentFrame();
  return (
    <>
      <Tray x={120} y={150} label="ends in 0" col="g" tiles={ZERO} start={L(0, 0.05)} />
      <Tray x={1000} y={150} label="ends in 5" col="v" tiles={FIVE} start={L(0, 0.1)} />
      <Eq x={960} y={570} center start={L(0, 0.7)} end={L(1)} tex={T`9 + 6`} size={96} />
      <Eq x={960} y={570} center start={L(1, 0.05)} tex={T`9 + 6 = 15`} size={96} color={C.green} />
      <Opts x={380} y={730} start={() => 0} hi={3} hiAt={L(1, 0.5)} />
      {f >= end && <Confetti x={1560} y={700} start={end} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const colX = (i: number) => 300 + i * 152;
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = ['none', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const r0: (string | null)[] = [null, '190', '280', '370', '460', '550', '640', '730', '820', '910'];
  const r1: (string | null)[] = ['55', '145', '235', '325', '415', '505', null, null, null, null];
  const sA = (i: number) => (i === 0 ? L(1, 0.55) : i === 1 ? L(2, 0.5) : i <= 5 ? L(3, 0.05 + (i - 2) * 0.22) : i === 6 ? L(4, 0.5) : L(5, 0.05 + (i - 7) * 0.3));
  const hStart = (i: number) => (i === 0 ? L(0, 0.4) : i === 1 ? L(2, 0.1) : i <= 5 ? L(3, (i - 2) * 0.22) : i === 6 ? L(4, 0.2) : L(5, (i - 7) * 0.3));
  return (
    <>
      <Label x={60} y={178} center={false} start={L(0, 0.2)} size={40} weight={700} color={C.muted}>hundreds</Label>
      <Label x={60} y={310} center={false} start={L(0, 0.3)} size={42} weight={900} color={C.primary}>ends in 0</Label>
      <Label x={60} y={440} center={false} start={L(0, 0.35)} size={42} weight={900} color={C.violet}>ends in 5</Label>
      {hdr.map((h, i) => (
        <Label key={h} x={colX(i) + 72} y={168} start={hStart(i)} size={i === 0 ? 40 : 52} weight={900}>{h}</Label>
      ))}
      {hdr.map((h, i) => (
        <div key={'c' + h}>
          {r0[i] ? <Tile x={colX(i)} y={290} w={144} h={84} size={50} text={r0[i]!} col="g" start={sA(i)} /> : <Label x={colX(i) + 72} y={304} start={sA(i)} size={50} color={C.muted} weight={700}>–</Label>}
          {r1[i] ? <Tile x={colX(i) + 0} y={420} w={144} h={84} size={50} text={r1[i]!} col="v" start={i === 0 ? sA(0) : sA(i) + 4} /> : <Label x={colX(i) + 72} y={434} start={sA(i)} size={50} color={C.muted} weight={700}>–</Label>}
        </div>
      ))}
      <Win from={L(1)} to={L(1, 0.5)}>
        <Label x={960} y={600} start={L(1, 0.1)} size={46} color={C.muted}>no hundreds: a last 0 can't reach 10</Label>
      </Win>
      {[1, 2, 3, 4, 5].map((i) => <div key={'a' + i} style={{ position: 'absolute', left: colX(i), top: 530, width: 144, height: 14, borderRadius: 7, background: C.amber, opacity: ease(useCurrentFrame(), L(6, 0.15), 10) }} />)}
      {[0, 6, 7, 8, 9].map((i) => <div key={'b' + i} style={{ position: 'absolute', left: colX(i), top: 530, width: 144, height: 14, borderRadius: 7, background: C.blue, opacity: ease(useCurrentFrame(), L(6, 0.15), 10) }} />)}
      <Win from={L(2)} to={L(3)}><Label x={960} y={600} start={L(2, 0.3)} size={48} color={C.muted}>1 in front: last two add to 9</Label></Win>
      <Win from={L(4)} to={L(5)}><Label x={960} y={600} start={L(4, 0.3)} size={48} color={C.muted}>6 in front: last two add to 4</Label></Win>
      <Eq x={colX(1) + 40} y={560} start={L(6, 0.35)} tex={T`5 \times 2 = 10`} size={64} color={C.amber} />
      <Eq x={colX(6) - 20} y={560} start={L(6, 0.6)} tex={T`5 \times 1 = 5`} size={64} color={C.blue} />
      <Eq x={960} y={670} center start={L(6, 0.82)} tex={T`10 + 5 = 15`} size={80} color={C.green} />
      <Label x={960} y={775} start={L(7, 0.3)} size={46} weight={800} color={C.muted}>a full list you can check</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const trays = (dimV: boolean, dimTile?: number) => (
    <>
      <Tray x={120} y={160} label="ends in 0" col="g" tiles={ZERO} start={0} />
      <Tray x={1000} y={160} label="ends in 5" col="v" tiles={FIVE} start={0} dimTray={dimV} dimTile={dimTile} />
    </>
  );
  return (
    <>
      <Win from={0} to={L(1)}>
        {trays(true)}
        <Chip x={120} y={600} start={L(0, 0.55)} color={RED} size={56}>A = 9</Chip>
        <Label x={1350} y={600} start={L(0, 0.6)} size={46} color={C.muted}>this pile is missing</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        {trays(false, 0)}
        <Chip x={1000} y={600} start={L(1, 0.5)} color={RED} size={56}>C = 14</Chip>
        <Label x={1330} y={608} start={L(1, 0.6)} center={false} size={44} color={C.muted}>no 55</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={160} y={250} start={0} color={C.primary} size={54}>divisible by 5</Chip>
        <Chip x={160} y={410} start={0} color={C.violet} size={54} ring={L(2, 0.35)}>digits add to 10</Chip>
        <Chip x={160} y={600} start={L(2, 0.55)} color={RED} size={56}>B = 10</Chip>
        <Label x={560} y={612} start={L(2, 0.65)} center={false} size={46} color={C.muted}>that's the digit sum</Label>
      </Win>
      <Win from={L(3)} to={INF}>
        <Eq x={100} y={250} start={L(3, 0.1)} tex={T`19 - 9 = 10`} size={84} />
        <Label x={100} y={400} center={false} start={L(3, 0.45)} size={46} color={C.muted}>so 10 would end in 5</Label>
        <Tray x={1000} y={160} label="ends in 5" col="v" tiles={FIVE} start={L(3, 0.5)} />
        <Chip x={1000} y={600} start={L(3, 0.7)} color={RED} size={56}>E = 19</Chip>
        <Label x={1330} y={608} start={L(4, 0.35)} center={false} size={46} color={C.muted}>only 6 tiles</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={C.primary} size={56}>Your turn!</Chip>
    <Chip x={60} y={330} start={at(scene, 0, 0.7)} color={C.blue}>less than 1000</Chip>
    <Chip x={60} y={450} start={at(scene, 1, 0.3)} color={C.primary}>divisible by 5</Chip>
    <Chip x={60} y={570} start={at(scene, 1, 0.5)} color={C.violet}>digits add to 8</Chip>
    <Label x={1300} y={420} start={at(scene, 1, 0.85)} size={90} weight={900} color={C.primary}>How many?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={C.primary} size={50}>Your turn!</Chip>
    <Chip x={60} y={330} start={0} color={C.blue}>less than 1000</Chip>
    <Chip x={60} y={450} start={0} color={C.primary}>divisible by 5</Chip>
    <Chip x={60} y={570} start={0} color={C.violet}>digits add to 8</Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const V0 = ['170', '260', '350', '440', '530', '620', '710', '800'];
  const V5 = ['35', '125', '215', '305'];
  const x = (i: number) => 100 + i * 182;
  return (
    <>
      <Chip x={60} y={150} start={L(0, 0.05)} color={C.primary} size={40}>ends in 0</Chip>
      {V0.map((t, i) => <Tile key={t} x={x(i)} y={240} w={170} text={t} col="g" size={52} start={L(0, 0.2 + i * 0.07)} />)}
      <Tile x={x(8)} y={240} w={170} text="80" col="g" size={52} start={L(1, 0.35)} drop={120} />
      <Win from={L(0, 0.9)} to={L(1, 0.5)}><Badge x={1000} y={400} value="8" start={L(0, 0.9)} size={130} /></Win>
      <Win from={L(1, 0.5)} to={INF}><Badge x={1000} y={400} value="9" start={L(1, 0.7)} size={130} /></Win>
      <Chip x={60} y={500} start={L(2, 0.05)} color={C.violet} size={40}>ends in 5</Chip>
      {V5.map((t, i) => <Tile key={t} x={x(i)} y={590} w={170} text={t} col="v" size={52} start={L(2, 0.35 + i * 0.1)} />)}
      <Badge x={1000} y={760} value="4" start={L(2, 0.85)} size={110} />
      <Win from={L(3)} to={INF}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 880, background: C.bg, opacity: ease(f, L(3), 8) }} />
        <Eq x={960} y={330} center start={L(3, 0.1)} end={L(4)} tex={T`9 + 4`} size={140} />
        <Eq x={960} y={330} center start={L(4, 0.4)} tex={T`9 + 4 = 13`} size={140} color={C.green} />
      </Win>
      {f >= end && <Confetti x={960} y={640} start={end} seed={13} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tray x={120} y={170} label="ends in 0" col="g" tiles={ZERO} start={L(0, 0.2)} />
      <Tray x={1000} y={170} label="ends in 5" col="v" tiles={FIVE.slice(1)} start={L(0, 0.35)} />
      <Label x={960} y={620} start={L(0, 0.6)} size={60} weight={900}>split by the last digit</Label>
      <Tile x={1465} y={105 + 170 + 92} w={190} text="55" col="v" size={52} start={L(1, 0.35)} drop={180} />
      <Label x={960} y={720} start={L(1, 0.5)} size={56} color={C.muted}>and the short numbers!</Label>
      <SignOff start={at(scene, 2, 0.1)} text="High five!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-zero': Zero,
  'sol1-five': Five,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one tile with 3 2 5 and its digit sum. No piles, no 55, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fives', 'that', <span key="u" style={{ color: RED }}>fit?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
      <div style={{ display: 'flex', gap: 16 }}>
        {['3', '2', '5'].map((d) => (
          <div key={d} style={{ width: 170, height: 230, borderRadius: 28, background: C.primarySoft, border: `7px solid ${C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900 }}>{d}</div>
        ))}
      </div>
      <Tex tex={T`3 + 2 + 5 = 10`} size={84} />
    </div>
  </ThumbFrame>
);

export type { Scene };
