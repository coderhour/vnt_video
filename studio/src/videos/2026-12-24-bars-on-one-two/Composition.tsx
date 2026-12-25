import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bars-on-one-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa3b8';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- small building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A line of KaTeX that fades in at `start`, out at `end`. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({
  x, y, tex, start, end = INF, size = 52, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- the decimal rows ----------
type RowData = { tag: string; digits: string; n0: number; bar: [number, number] | null };
const MAIN: RowData[] = [
  { tag: 'a', digits: '12121212', n0: 2, bar: [0, 2] },
  { tag: 'b', digits: '12222222', n0: 2, bar: [1, 2] },
  { tag: 'c', digits: '120000', n0: 2, bar: null },
  { tag: 'd', digits: '12112112', n0: 3, bar: [0, 3] },
  { tag: 'e', digits: '12111111', n0: 3, bar: [2, 3] },
];
const VAR: RowData[] = [
  { tag: 'a', digits: '373737', n0: 2, bar: [0, 2] },
  { tag: 'b', digits: '377777', n0: 2, bar: [1, 2] },
  { tag: 'c', digits: '370000', n0: 2, bar: null },
  { tag: 'd', digits: '377377', n0: 3, bar: [0, 3] },
  { tag: 'e', digits: '373333', n0: 3, bar: [2, 3] },
];
const SY = (k: number) => 195 + 134 * k; // slot k (0..4) row top; 96 px tiles, so a bar sits 20 px clear of the row above
const TX = 340; // first digit column x
const PITCH = 96;
const colX = (c: number) => TX + c * PITCH;

type RC = {
  id: number; y: number; from: number; to?: number;
  ys?: [number, number][]; // [frame, new y]
  full?: boolean; ur?: number; barEnd?: number; // full = six digits at once, no bar; ur = frame the extra digits unroll
  mark?: [number, number, string]; // [start, end, colour] frame around the row
  greys?: [number, number][]; // [column, frame] column turns grey
  cutMark?: number; cut?: number; // sol2: front two digits get cut
  win?: [number, number, string]; // green frame (the winner)
};
const Rows: React.FC<{ data: RowData[]; rows: RC[] }> = ({ data, rows }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((rc, k) => {
        if (f < rc.from - 1 || f >= (rc.to ?? INF)) return null;
        const d = data[rc.id];
        let cy = rc.y;
        for (const [kf, ny] of rc.ys ?? []) {
          if (f >= kf + 16) cy = ny;
          else { cy = cy + (ny - cy) * ease(f, kf, 16); break; }
        }
        const op = ease(f, rc.from, 8) * (1 - ease(f, (rc.to ?? INF) - 7, 7));
        const shift = rc.cut !== undefined ? 2 * ease(f, rc.cut + 4, 18) : 0;
        const barOn = !rc.full && d.bar && f < (rc.barEnd ?? rc.ur ?? INF) + 6 && (rc.cut === undefined || f < rc.cut);
        const barOp = 1 - (rc.barEnd !== undefined || rc.ur !== undefined ? ease(f, rc.barEnd ?? rc.ur ?? INF, 8) : 0);
        const mk = rc.mark && f >= rc.mark[0] && f < rc.mark[1] ? rc.mark[2] : null;
        const wn = rc.win && f >= rc.win[0] ? rc.win[2] : null;
        const tiles = [];
        for (let c = 0; c < (rc.cut !== undefined ? d.digits.length : 6); c++) {
          let o: number;
          if (rc.full || c < d.n0) o = 1;
          else if (rc.ur !== undefined) o = ease(f, rc.ur + 5 * (c - d.n0), 8);
          else o = 0;
          if (o <= 0) continue;
          if (c > 5) o = ease(f, (rc.cut ?? INF) + 16, 8); // digits 7, 8 slide in after the cut
          if (o <= 0) continue;
          if (rc.cut !== undefined && c < 2) o *= 1 - ease(f, rc.cut, 10);
          const grey = (rc.greys ?? []).some(([gc, gf]) => gc === c && f >= gf);
          const zero = c >= d.n0 && d.bar === null;
          const cutted = rc.cutMark !== undefined && c < 2 && f >= rc.cutMark;
          tiles.push(
            <div key={c} style={{ position: 'absolute', left: colX(c - shift) - TX, top: 0, width: 84, height: 96, boxSizing: 'border-box', opacity: o, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900,
              background: grey || zero ? '#eef0f5' : VT, color: grey || zero ? GREY : C.ink, border: `5px solid ${cutted ? RED : grey || zero ? '#d4d9e6' : VIO}` }}>{d.digits[c]}</div>,
          );
        }
        const dots = d.bar && (rc.full || (rc.ur !== undefined && f >= rc.ur + 5 * 3));
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: cy, width: 1920, height: 96, opacity: op }}>
            {(mk || wn) && <div style={{ position: 'absolute', left: 84, top: wn ? -10 : -26, width: 900, height: wn ? 116 : 132, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${wn ?? mk}`, background: `${wn ?? mk}14` }} />}
            <div style={{ position: 'absolute', left: 100, top: 6, width: 84, height: 84, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 58, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d.tag}</div>
            <div style={{ position: 'absolute', left: 210, top: 4, fontSize: 70, fontWeight: 900, color: C.ink }}>0.</div>
            <div style={{ position: 'absolute', left: TX, top: 0 }}>{tiles}</div>
            {dots && <div style={{ position: 'absolute', left: colX(6), top: 8, fontSize: 66, fontWeight: 900, color: C.ink }}>…</div>}
            {barOn && d.bar && (
              <div style={{ position: 'absolute', left: colX(d.bar[0]) + 2, top: -18, width: (d.bar[1] - d.bar[0]) * PITCH - 14, height: 10, borderRadius: 5, background: VIO, opacity: barOp }} />
            )}
          </div>
        );
      })}
    </>
  );
};

/** A lit column behind the rows, from y1 to y2. */
const Band: React.FC<{ col: number; y1: number; y2: number; start: number; end?: number; color?: string }> = ({ col, y1, y2, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: colX(col) - 10, top: y1 - 14, width: 104, height: y2 - y1 + 28, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${color}`, background: `${color}22`, opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) * (0.75 + 0.25 * Math.sin(f / 5)) }} />
  );
};

/** The "?" cover over a slot: hides the row under it until the reveal. */
const Cover: React.FC<{ slot: number; start: number; end: number }> = ({ slot, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 84, top: SY(slot) - 8, width: 900, height: 112, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px dashed ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: AMB, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)) }}>?</div>
  );
};

/** Five empty places, least to greatest; the middle one is a "?". Letters can drop in. */
const Slots: React.FC<{ x: number; y: number; size?: number; start: number; end?: number; fills?: [number, string, number, string?][]; ask?: boolean; labels?: boolean }> = ({
  x, y, size = 110, start, end = INF, fills = [], ask = true, labels = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = 16;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3, 4].map((k) => {
        const fill = fills.find((q) => q[0] === k);
        const on = fill && f >= fill[2];
        return (
          <div key={k} style={{ position: 'absolute', left: x + k * (size + gap), top: y, width: size, height: size + 20, boxSizing: 'border-box', borderRadius: 22, border: `5px ${on ? 'solid' : 'dashed'} ${on ? (fill![3] ?? VIO) : k === 2 && ask ? AMB : '#c3c9da'}`, background: on ? VT : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: k === 2 && !on ? AMB : VIO, fontStyle: 'italic', transform: k === 2 && ask && !on ? `scale(${1 + 0.05 * Math.sin(f / 6)})` : undefined }}>
            {on ? fill![1] : k === 2 && ask ? <span style={{ fontStyle: 'normal' }}>?</span> : ''}
          </div>
        );
      })}
      {labels && (
        <>
          <div style={{ position: 'absolute', left: x, top: y + size + 36, fontSize: 48, fontWeight: 800, color: C.ink }}>least</div>
          <div style={{ position: 'absolute', left: x + 4 * (size + gap) + size, top: y + size + 36, transform: 'translateX(-100%)', fontSize: 48, fontWeight: 800, color: C.ink }}>greatest</div>
        </>
      )}
    </div>
  );
};

const Choices: React.FC<{ x: number; y: number; start: number; green?: number; goodAt?: number }> = ({ x, y, start, green = -1, goodAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: ease(f, start, 8) }}>
      {['A', 'B', 'C', 'D', 'E'].map((l, i) => {
        const ok = i === green && f >= goodAt;
        return (
          <div key={l} style={{ width: 120, height: 96, borderRadius: 20, background: ok ? OK : '#fff', color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : '#d4d9e6'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: ok ? `scale(${Math.min(1.12, pop(f, goodAt))})` : undefined }}>{l}{ok ? ' ✓' : ''}</div>
        );
      })}
    </div>
  );
};

const Chap: React.FC = () => null;
void Chap;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = at(scene, 0, 0.5);
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => {
        const cx = 360 + k * 300;
        const p = pop(f, 6 + k * 5);
        return (
          <div key={k} style={{ position: 'absolute', left: cx - 120, top: 230, width: 240, height: 150, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${p})`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 18, fontSize: 80, fontWeight: 900, color: C.ink }}>
            0.12
            <div style={{ position: 'absolute', left: 78, top: 18, width: 100, height: 10, borderRadius: 5, border: `3px dashed ${VIO}`, boxSizing: 'border-box' }} />
          </div>
        );
      })}
      <Slots x={603} y={500} size={130} start={L} labels={false} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const mk = (i: number, t: number): RC['mark'] => [at(scene, i, t), at(scene, i, t) + 70, AMB];
  const rows: RC[] = [
    { id: 0, y: SY(0), from: 0, mark: mk(2, 0.05) },
    { id: 1, y: SY(1), from: 0, mark: mk(2, 0.55) },
    { id: 2, y: SY(2), from: 0, mark: mk(3, 0.2) },
    { id: 3, y: SY(3), from: 0, mark: mk(4, 0.05) },
    { id: 4, y: SY(4), from: 0, mark: mk(4, 0.6) },
  ];
  return (
    <>
      <Rows data={MAIN} rows={rows} />
      <Slots x={1010} y={250} start={0} />
      <Choices x={1010} y={520} start={0} />
      <Label x={1010} y={690} center={false} start={at(scene, 1, 0.3)} size={56} color={VIO}>a bar means: repeat forever</Label>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Slots x={420} y={320} size={190} start={at(scene, 0, 0.2)} labels={false} />
    <Label x={420 + 190 + 8} y={590} start={at(scene, 0, 0.5)} size={64} color={VIO}>2 smaller</Label>
    <Label x={420 + 4 * 206 - 8} y={590} start={at(scene, 0, 0.75)} size={64} color={VIO}>2 bigger</Label>
  </>
);

const mainRows = (extra: Partial<RC> = {}): RC[] => MAIN.map((_, i) => ({ id: i, y: SY(i), from: 0, ...extra }));

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Rows data={MAIN} rows={mainRows()} />
    <Countdown scene={scene} seconds={5} x={1560} y={460} tick={TICK} />
  </>
);

const Write: SceneComponent = ({ scene }) => {
  const u = [at(scene, 1, 0.05), at(scene, 1, 0.5), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0.1)];
  const mk = (i: number, line: number): [number, number, string] => [at(scene, line, 0), at(scene, line + 1, 0), AMB];
  const lines = [1, 1, 2, 3, 4];
  const rows: RC[] = u.map((ur, i) => ({ id: i, y: SY(i), from: 0, ur, mark: i === 1 ? [at(scene, 1, 0.45), at(scene, 2, 0), AMB] : mk(i, lines[i]) }));
  return (
    <>
      <Rows data={MAIN} rows={rows} />
      <Chip x={1010} y={300} start={at(scene, 2, 0.55)} end={at(scene, 3, 0)} color={GREY} soft size={52}>zeros fill in</Chip>
    </>
  );
};

const Compare: SceneComponent = ({ scene }) => {
  const [l0, l1, l2, l3, l4, l5, l6] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const k1 = at(scene, 1, 0.4), k2 = at(scene, 3, 0.1), k3 = at(scene, 5, 0.2);
  const g: [number, number][] = [[0, at(scene, 0, 0.55)], [1, at(scene, 0, 0.55)]];
  const row = (id: number, ys: [number, number][]): RC => ({ id, y: SY(id), from: 0, full: true, greys: g, ys: ys.map(([f, s]) => [f, SY(s)]) });
  const rows: RC[] = [
    row(0, [[k1, 1], [k2, 3]]), row(1, [[k1, 4]]), row(2, [[k1, 0]]), row(3, [[k1, 2], [k2, 1], [k3, 2]]), row(4, [[k1, 3], [k2, 2], [k3, 1]]),
  ];
  rows[3].win = [l6 + 6, 0, OK];
  const end = endOf(scene, 6);
  return (
    <>
      <Band col={2} y1={SY(0)} y2={SY(4) + 96} start={l1} end={l2} />
      <Band col={3} y1={SY(1)} y2={SY(3) + 96} start={l2} end={l3} />
      <Band col={4} y1={SY(1)} y2={SY(2) + 96} start={l4} end={l5} />
      <Rows data={MAIN} rows={rows} />
      <Cover slot={2} start={l5 + 4} end={l6 + 4} />
      <Label x={1010} y={SY(0) + 20} center={false} start={k1 + 16} size={48} color={GREY}>least</Label>
      <Label x={1010} y={SY(4) + 20} center={false} start={k1 + 16} size={48} color={GREY}>greatest</Label>
      <Chip x={1010} y={330} start={at(scene, 0, 0.6)} end={l1} color={GREY} soft size={52}>first two match</Chip>
      <Chip x={1010} y={330} start={l1 + 10} end={l2} color={AMB} soft size={52}>3rd: c 0, b 2</Chip>
      <Chip x={1010} y={330} start={l2 + 10} end={l4} color={AMB} soft size={52}>4th: a 2, d 1, e 1</Chip>
      <Chip x={1010} y={330} start={l4 + 10} end={l5} color={AMB} soft size={52}>5th: d 2, e 1</Chip>
      <Confetti x={1560} y={440} start={end} seed={3} />
      <Badge x={1560} y={440} value="D" sub="middle" start={end} />
      <Chime start={end} />
    </>
  );
};

const SubFrac: React.FC<{ y: number; start: number; tex: string; end?: number }> = ({ y, start, tex, end }) => (
  <Eq x={1010} y={y + 20} start={start} end={end} tex={tex} size={50} />
);

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // which rule line is lit, by the fraction being named
  const lit = ([[2, 0.3, 0], [2, 0.65, 1], [3, 0.3, 0], [3, 0.65, 1], [4, 0.3, 1], [5, 0.4, 2]] as const).reduce<number>((v, [i, t, k]) => (f >= at(scene, i, t) ? k : v), -1);
  const [l1, l7, l8] = [1, 7, 8].map((i) => at(scene, i));
  const rows: RC[] = mainRows({ full: true, cutMark: at(scene, 0, 0.5), cut: l1 + 4, to: l7 });
  const e = SY(4), d = SY(3), b = SY(1), a = SY(0), c = SY(2);
  return (
    <>
      <Rows data={MAIN} rows={rows} />
      <SubFrac y={c} start={at(scene, 1, 0.6)} end={l7} tex="= 0" />
      <SubFrac y={e} start={at(scene, 2, 0.3)} end={l7} tex={T`= 1/9`} />
      <Eq x={1190} y={e + 20} start={at(scene, 2, 0.65)} end={l7} tex={T`= 11/99`} size={50} />
      <Eq x={1420} y={e + 20} start={at(scene, 6, 0.35)} end={l7} tex={T`= 111/999`} size={50} />
      <SubFrac y={b} start={at(scene, 3, 0.3)} end={l7} tex={T`= 2/9`} />
      <Eq x={1190} y={b + 20} start={at(scene, 3, 0.65)} end={l7} tex={T`= 22/99`} size={50} />
      <SubFrac y={a} start={at(scene, 4, 0.3)} end={l7} tex={T`= 12/99`} />
      <Eq x={1240} y={a + 20} start={at(scene, 4, 0.6)} end={l7} tex={T`= e + 1/99`} size={50} color={VIO} />
      <SubFrac y={d} start={at(scene, 5, 0.4)} end={l7} tex={T`= 112/999`} />
      <Eq x={1306} y={d + 20} start={at(scene, 6, 0.65)} end={l7} tex={T`= e + 1/999`} size={50} color={VIO} />
      <Win from={at(scene, 2)} to={l7}>
        <div style={{ position: 'absolute', left: 1430, top: 322, width: 456, height: 254, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `4px solid ${VIO}`, padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {['1 digit repeats: /9', '2 digits: /99', '3 digits: /999'].map((t, k) => (
            <div key={t} style={{ fontSize: 48, lineHeight: '70px', fontWeight: 800, whiteSpace: 'nowrap', borderRadius: 16, padding: '0 10px', color: lit === k ? '#fff' : C.ink, background: lit === k ? VIO : 'transparent' }}>{t}</div>
          ))}
        </div>
      </Win>
      <Win from={l7} to={INF}>
        <div style={{ position: 'absolute', left: 200, top: 490, width: 1500, height: 10, borderRadius: 5, background: '#c3c9da' }} />
        {[['e', 300, T`111/999`, GREY], ['d', 740, T`112/999`, OK], ['a', 1500, T`12/99`, GREY]].map(([t, x, tex, col]) => (
          <div key={t as string}>
            <div style={{ position: 'absolute', left: (x as number) - 40, top: 455, width: 80, height: 80, borderRadius: '50%', background: col === OK ? OK : VIO, color: '#fff', fontSize: 56, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
            <div style={{ position: 'absolute', left: x as number, top: 555, transform: 'translateX(-50%)' }}><Tex tex={tex as string} size={50} /></div>
          </div>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M315 442 V395 H740 V442 M726 426 L740 442 L754 426 M285 442 V280 H1500 V442 M1486 426 L1500 442 L1514 426" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Eq x={528} y={320} center tex={T`+1/999`} start={l7 + 6} size={50} color={VIO} />
        <Eq x={893} y={205} center tex={T`+1/99`} start={l7 + 6} size={50} color={VIO} />
        <Label x={960} y={640} start={l7 + 20} size={48} color={GREY}>not to scale</Label>
      </Win>
      <Chip x={960} y={732} center start={l8 + 10} color={GRN} soft size={56}>exact fractions: no long rows</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const [l0, l1, l2, l3, l4] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const rowAD = (id: number, y: number): RC => ({ id, y, from: l1 + 4, to: l2, full: true });
  return (
    <>
      <Win from={l0} to={l1}>
        <div style={{ position: 'absolute', left: 100, top: 260, width: 640, height: 150, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={T`121 > 12\ ?`} size={84} />
        </div>
      </Win>
      <Chip x={100} y={150} start={l0 + 6} end={l1} color={RED} size={60}>A ✗</Chip>
      <Rows data={MAIN} rows={[rowAD(0, SY(0) + 60), rowAD(3, SY(1) + 60),
        { id: 1, y: SY(0) + 60, from: l2 + 4, to: l3, full: true },
        ...[0, 1, 2, 3, 4].map((i) => ({ id: i, y: SY(i), from: l3 + 4, to: l4, barEnd: at(scene, 3, 0.45) } as RC)),
        { id: 3, y: SY(0) + 60, from: l4 + 4, full: true }, { id: 4, y: SY(1) + 60, from: l4 + 4, full: true }]} />
      <Band col={3} y1={SY(0) + 60} y2={SY(1) + 156} start={l1 + 20} end={l2} />
      <Chip x={1010} y={330} start={l1 + 30} end={l2} color={OK} soft size={52}>a: 2, d: 1</Chip>
      <Chip x={1010} y={200} start={l2 + 6} end={l3} color={RED} size={60}>B ✗</Chip>
      <Band col={2} y1={SY(0) + 60} y2={SY(0) + 156} start={l2 + 20} end={l3} />
      <Slots x={1010} y={320} size={110} start={l2 + 20} end={l3} ask={false} fills={[[4, 'b', at(scene, 2, 0.6)]]} />
      <Chip x={1010} y={200} start={l3 + 6} end={l4} color={RED} size={60}>C ✗</Chip>
      <Chip x={1010} y={330} start={at(scene, 3, 0.55)} end={l4} color={AMB} soft size={52}>middle = 0.12?</Chip>
      <Chip x={1010} y={200} start={l4 + 6} color={RED} size={60}>E ✗</Chip>
      <Band col={4} y1={SY(0) + 60} y2={SY(1) + 156} start={at(scene, 4, 0.55)} color={AMB} />
      <Chip x={1010} y={330} start={at(scene, 4, 0.35)} color={GREY} soft size={52}>4 digits tie</Chip>
      <Chip x={1010} y={440} start={at(scene, 4, 0.7)} color={OK} soft size={52}>5th: d 2, e 1</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2].map((i) => at(scene, i));
  const rows: RC[] = [
    { id: 0, y: SY(0), from: at(scene, 0, 0.15), mark: [at(scene, 0, 0.15), at(scene, 0, 0.15) + 70, AMB] },
    { id: 1, y: SY(1), from: at(scene, 0, 0.42), mark: [at(scene, 0, 0.42), at(scene, 0, 0.42) + 70, AMB] },
    { id: 2, y: SY(2), from: at(scene, 0, 0.7), mark: [at(scene, 0, 0.7), at(scene, 0, 0.7) + 70, AMB] },
    { id: 3, y: SY(3), from: at(scene, 1, 0.18), mark: [at(scene, 1, 0.18), at(scene, 1, 0.18) + 70, AMB] },
    { id: 4, y: SY(4), from: at(scene, 1, 0.7), mark: [at(scene, 1, 0.7), at(scene, 1, 0.7) + 70, AMB] },
  ];
  return (
    <>
      <Chip x={1010} y={200} start={4} color={GRN} size={60}>Your turn!</Chip>
      <Rows data={VAR} rows={rows} />
      <Slots x={1010} y={380} start={l[2] + 6} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Rows data={VAR} rows={mainRows()} />
    <Countdown scene={scene} seconds={5} x={1560} y={460} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [l0, l1, l2, l3, l4] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const k1 = at(scene, 1, 0.5), k3 = at(scene, 3, 0.25);
  const row = (id: number, ys: [number, number][]): RC => ({ id, y: SY(id), from: 0, ur: at(scene, 0, 0.05 + 0.04 * id), ys: ys.map(([f, s]) => [f, SY(s)]) });
  const rows: RC[] = [row(0, [[k1, 1], [k3, 2]]), row(1, [[k1, 4]]), row(2, [[k1, 0]]), row(3, [[k1, 3]]), row(4, [[k1, 2], [k3, 1]])];
  const end = endOf(scene, 4);
  rows[0].win = [l4 + 8, 0, OK];
  return (
    <>
      <Band col={2} y1={SY(0)} y2={SY(4) + 96} start={at(scene, 0, 0.4)} end={l1} />
      <Band col={3} y1={SY(1)} y2={SY(2) + 96} start={l2} end={l3} />
      <Rows data={VAR} rows={rows} />
      <Cover slot={2} start={l3 + 4} end={l4 + 6} />
      <Chip x={1010} y={330} start={at(scene, 0, 0.45)} end={l1} color={AMB} soft size={52}>3rd: c 0, a e 3, b d 7</Chip>
      <Chip x={1010} y={330} start={l1 + 10} end={l2} color={GREY} soft size={52}>c first; b, d last</Chip>
      <Chip x={1010} y={330} start={l2 + 10} end={l3} color={AMB} soft size={52}>4th: a 7, e 3</Chip>
      <Confetti x={1560} y={440} start={end} seed={7} />
      <Badge x={1560} y={440} value="A" sub="middle" start={end} />
      <Chime start={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const l1 = at(scene, 1);
  const steps = ['write out', 'line up', 'compare'];
  return (
    <>
      {steps.map((s, i) => (
        <Chip key={s} x={330 + i * 630} y={340} center start={at(scene, 0, 0.3 + i * 0.22)} end={l1 + 400} color={i === 2 ? GRN : VIO} size={72}>{i + 1}. {s}</Chip>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-write': Write,
  'sol1-compare': Compare,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the five numbers in bar notation, letter order. No digits written out, no order.
const TH: [string, string][] = [
  ['a', T`0.\overline{\textcolor{#7b61ff}{12}}`],
  ['b', T`0.1\overline{\textcolor{#7b61ff}{2}}`],
  ['c', T`0.12`],
  ['d', T`0.\overline{\textcolor{#7b61ff}{121}}`],
  ['e', T`0.12\overline{\textcolor{#7b61ff}{1}}`],
];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Rank', <span key="u" style={{ color: RED }}>Them!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {TH.map(([t, tex]) => (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 24, padding: '8px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', width: 560 }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 46, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
          <Tex tex={tex} size={72} />
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
void endOf;
