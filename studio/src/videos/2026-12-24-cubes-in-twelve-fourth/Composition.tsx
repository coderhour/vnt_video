import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cubes-in-twelve-fourth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const TWO = C.violet;
const THREE = '#f59e0b';
const CHOICES = [2, 4, 6, 9, 45];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const mk = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const tc = (c: string, x: string) => T`\textcolor{${c}}{${x}}`;

// ---------- building blocks (all absolutely positioned; x, y = top-left unless `center`) ----------
/** Fades a group in at `s` and out at `e`. */
const W: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = 0, e = INF, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, s, 10) * (1 - ease(f, e - 7, 7)) }}>{children}</div>;
};
const Eq: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, s, e = INF, tex, size = 64, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, s, 12)) * 16}px)`, opacity: ease(f, s, 10) * (1 - ease(f, e - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; s: number; e?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, s, e = INF, size = 46, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, s, 10) * (1 - ease(f, e - 7, 7)) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; s: number; e?: number; color: string; size?: number; soft?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, s, e = INF, color, size = 52, soft = false, strike, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, s)})`, transformOrigin: '0 50%', opacity: ease(f, s, 6) * (1 - ease(f, e - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 8, borderRadius: 4, background: C.ink, transformOrigin: '0 50%', transform: `scaleX(${ease(f, strike, 8)})` }} />}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** A prime chip: a circle with the prime inside. */
const Dot: React.FC<{ x: number; y: number; s: number; e?: number; v: 2 | 3; size?: number; ring?: number }> = ({ x, y, s, e = INF, v, size = 76, ring }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const col = v === 2 ? TWO : THREE;
  const r = ring !== undefined ? ease(f, ring, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, transform: `scale(${pop(f, s)})`, boxShadow: r ? `0 0 0 ${6 * r}px ${C.ink}55` : '0 3px 10px rgba(30,40,80,0.15)', boxSizing: 'border-box' }}>{v}</div>
  );
};
/** A dashed tray holding prime chips (`mix` = [twos, threes]). */
const Tray: React.FC<{ x: number; y: number; w: number; h: number; s: number; e?: number; mix?: [number, number]; color?: string; size?: number }> = ({ x, y, w, h, s, e = INF, mix = [0, 0], color = C.muted, size = 60 }) => {
  const dots: (2 | 3)[] = [...Array(mix[0]).fill(2), ...Array(mix[1]).fill(3)];
  return (
    <W s={s} e={e}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${color}`, borderRadius: 28, background: '#ffffffcc' }} />
      {dots.map((v, i) => <Dot key={i} x={x + w / 2 + (i - (dots.length - 1) / 2) * (size + 14)} y={y + h / 2} s={s + 4 + i * 3} v={v} size={size} />)}
    </W>
  );
};
/** A row of exponent pills 0..n; at `hl` the `keep` ones turn green and the rest dim. `over` = the one-past-the-end value, crossed out. */
const OptRow: React.FC<{ x: number; y: number; n: number; keep: number[]; s: number; hl: number; over: number; e?: number; tint: string; label?: string; labelAt?: number }> = ({ x, y, n, keep, s, hl, over, e = INF, tint, label, labelAt }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const P = 100;
  const items = Array.from({ length: n + 1 }, (_, v) => v);
  const o = ease(f, s, 8) * (1 - ease(f, e - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {items.map((v) => {
        const on = f >= hl && keep.includes(v);
        const dim = f >= hl && !keep.includes(v);
        return <div key={v} style={{ position: 'absolute', left: x + v * P, top: y, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 20, background: on ? OK : '#fff', color: on ? '#fff' : C.ink, border: `5px solid ${on ? OK : tint}`, opacity: dim ? 0.4 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, s + v * 2)})` }}>{v}</div>;
      })}
      {f >= hl + 6 && (
        <div style={{ position: 'absolute', left: x + (n + 1) * P + (over >= 10 ? 40 : 0), top: y, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 20, background: '#fff', color: C.red, border: `5px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, hl + 6)})` }}>
          {over}
          <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: C.red, transform: `scaleX(${ease(f, hl + 14, 8)})`, transformOrigin: '0 50%' }} />
        </div>
      )}
      {label && labelAt !== undefined && <Label x={x + (n + 2) * P + (over >= 10 ? 70 : 20)} y={y + 10} s={labelAt} size={52} color={OK}>{label}</Label>}
    </div>
  );
};
/** The 3 × 2 table of cubes: columns = twos used, rows = threes used. Values show from `cellAt[k]` (row-major). */
const COLS = [0, 3, 6];
const ROWS = [0, 3];
const VAL = [[1, 8, 64], [27, 216, 1728]];
const CubeTable: React.FC<{ x: number; y: number; s: number; e?: number; cellAt?: number[]; badCol?: number; badAt?: number }> = ({ x, y, s, e = INF, cellAt = [], badCol, badAt = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const RW = 260, CW = 200, H = 100;
  const bad = (c: number) => badCol === c && f >= badAt;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, s, 10) * (1 - ease(f, e - 7, 7)) }}>
      {COLS.map((c, ci) => <div key={c} style={{ position: 'absolute', left: x + RW + ci * CW, top: y, width: CW, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: bad(ci) ? C.red : TWO }}>{c} twos</div>)}
      {ROWS.map((r, ri) => <div key={r} style={{ position: 'absolute', left: x, top: y + H * (ri + 1), width: RW, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: THREE }}>{r} threes</div>)}
      {ROWS.map((_, ri) => COLS.map((_, ci) => {
        const k = ri * 3 + ci;
        const show = cellAt[k] !== undefined && f >= cellAt[k];
        return (
          <div key={k} style={{ position: 'absolute', left: x + RW + ci * CW, top: y + H * (ri + 1), width: CW, height: H, boxSizing: 'border-box', border: `4px solid ${bad(ci) ? C.red : C.line}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: bad(ci) ? C.red : C.ink }}>
            {show && <span style={{ transform: `scale(${pop(f, cellAt[k])})`, position: 'relative' }}>{VAL[ri][ci]}
              {bad(ci) && <span style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 7, background: C.red, borderRadius: 4 }} />}
            </span>}
          </div>
        );
      }))}
    </div>
  );
};

// ---------- prompt card ----------
const PromptCard: React.FC<{ x: number; y: number; w: number; s: number; size: number; variant?: boolean }> = ({ x, y, w, s, size, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 28, padding: '20px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.06)', opacity: ease(f, s, 10) }}>
      How many positive factors of {variant ? 18 : 12}<sup style={{ fontSize: '0.7em', lineHeight: 0 }}>{variant ? 5 : 4}</sup> are perfect cubes? Count 1 as a perfect cube.
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number; size?: number; w?: number }> = ({ x, y, start, pulse, size = 52, w = 220 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((v, i) => {
        const s = start + i * 4;
        if (f < s) return null;
        const pl = pulse !== undefined ? 1 + 0.07 * Math.max(0, Math.sin(((f - pulse - i * 5) / 12) * Math.PI)) * (f >= pulse + i * 5 && f < pulse + i * 5 + 12 ? 1 : 0) : 1;
        return <div key={i} style={{ position: 'absolute', left: x + i * (w + 20), top: y, width: w, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 999, padding: '6px 0', fontSize: size, fontWeight: 900, transform: `scale(${pop(f, s) * pl})` }}><span style={{ color: C.muted }}>{LETTERS[i]}</span> {v}</div>;
      })}
    </>
  );
};

// ---------- intro ----------
const TILES: [number, number, number][] = [[8, 220, 170], [12, 1560, 190], [36, 300, 560], [64, 1500, 560], [48, 760, 680], [27, 1150, 690]];
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', opacity: ease(f, 0, 8) }}><Tex tex={T`12^4`} size={240} color={C.ink} /></div>
      {TILES.map(([v, x, y], i) => (
        <div key={v} style={{ position: 'absolute', left: x + Math.sin(f / 22 + i) * 22, top: y + Math.cos(f / 27 + i * 2) * 18, width: 170, height: 120, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${i % 2 ? THREE : TWO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, 6 + i * 5)})`, boxShadow: '0 6px 18px rgba(30,40,80,0.1)' }}>
          {v}<span style={{ position: 'absolute', top: -22, right: -14, width: 54, height: 54, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
        </div>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  return (
    <>
      <Eq x={90} y={150} s={0} tex={T`12^4`} size={200} />
      <PromptCard x={560} y={100} w={1260} s={0} size={50} />
      <ChoiceRow x={560} y={400} start={l(2, 0.9)} pulse={l(4, 0.05)} />
      <Eq x={90} y={470} s={l(3, 0.35)} tex={T`1 \times 1 \times 1 = 1`} size={64} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  return (
    <>
      <Eq x={960} y={110} center s={l(0, 0.1)} tex={T`12 \times 12 \times 12 \times 12`} size={100} />
      <Eq x={960} y={300} center s={l(1, 0.5)} tex={T`2 \times 2 \times 2 = 8`} size={100} color={C.violet} />
      <Chip x={380} y={560} s={l(2, 0.3)} color={C.primary} size={56} soft>divides 12⁴</Chip>
      <Label x={880} y={570} s={l(2, 0.5)} size={50} color={C.muted}>and</Label>
      <Chip x={1000} y={560} s={l(2, 0.65)} color={TWO} size={56} soft>a perfect cube</Chip>
    </>
  );
};

// ---------- pause cards ----------
const PauseLayout: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    <PromptCard x={60} y={130} w={1180} s={0} size={52} variant={variant} />
    <Eq x={60} y={variant ? 430 : 380} s={0} tex={variant ? T`18^5` : T`12^4`} size={150} />
    {!variant && <ChoiceRow x={60} y={640} start={0} size={48} w={210} />}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <PauseLayout scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseLayout scene={scene} variant />;

// ---------- solution 1: count the prime options ----------
const Sol1: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  const up = l(7); // the upper block leaves when the table arrives
  const dotAt = (k: number) => l(1, 0.4) + k * 4;
  const cellAt = [0.08, 0.2, 0.3, 0.42, 0.58, 0.78].map((t) => l(9, t));
  return (
    <>
      <W e={up}>
        <Eq x={130} y={140} s={l(0, 0.4)} tex={T`12 = ${tc(TWO, '2')} \times ${tc(TWO, '2')} \times ${tc(THREE, '3')}`} size={64} />
        <Eq x={1000} y={140} s={l(1, 0.65)} tex={T`${tc(TWO, '2^8')} \times ${tc(THREE, '3^4')}`} size={64} />
        {Array.from({ length: 8 }, (_, k) => <Dot key={k} x={170 + 100 * k} y={325} s={dotAt(k)} v={2} ring={k < 3 ? l(2, 0.25) : undefined} />)}
        {Array.from({ length: 4 }, (_, k) => <Dot key={k} x={170 + 100 * k} y={440} s={dotAt(8 + k)} v={3} ring={k < 2 ? l(2, 0.25) : undefined} />)}
        <Label x={1030} y={303} s={l(4, 0.2)} size={46} color={TWO}>multiple of 3</Label>
        <Label x={1030} y={418} s={l(4, 0.55)} size={46} color={THREE}>multiple of 3</Label>
        <Tray x={130} y={560} w={700} h={150} s={l(2, 0.35)} e={l(3)} mix={[3, 2]} />
        <Label x={130} y={730} s={l(2, 0.5)} e={l(3)} size={46} color={C.muted}>one factor takes some of the chips</Label>
        {[0, 1, 2].map((k) => <Tray key={k} x={130 + k * 410} y={560} w={380} h={150} s={l(3, 0.2 + 0.2 * k)} e={l(4)} mix={[2, 1]} size={64} />)}
        <Label x={130} y={730} s={l(3, 0.6)} e={l(4)} size={46} color={C.muted}>three equal groups, one for each copy</Label>
        <OptRow x={130} y={620} n={8} keep={[0, 3, 6]} s={l(5, 0.05)} hl={l(5, 0.4)} over={9} e={l(6)} tint={TWO} label="3 options" labelAt={l(5, 0.8)} />
        <Label x={130} y={560} s={l(5, 0.05)} e={l(6)} size={44} color={TWO}>how many twos</Label>
        <OptRow x={130} y={620} n={4} keep={[0, 3]} s={l(6, 0.05)} hl={l(6, 0.4)} over={6} e={up} tint={THREE} label="2 options" labelAt={l(6, 0.8)} />
        <Label x={130} y={560} s={l(6, 0.05)} e={up} size={44} color={THREE}>how many threes</Label>
      </W>
      <CubeTable x={130} y={170} s={up} cellAt={cellAt} />
      <Eq x={1230} y={190} s={l(7, 0.35)} e={l(8)} tex={T`3 \times 2 = ?`} size={96} />
      <Eq x={1230} y={190} s={l(8, 0.1)} tex={T`3 \times 2 = 6`} size={96} color={OK} />
      <Chip x={1230} y={350} s={l(8, 0.55)} color={OK} size={64}>✓ Choice C</Chip>
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- solution 2: find what gets cubed ----------
const ROOTS = [1, 2, 3, 4, 6, 12];
const Sol2: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  const up = l(5);
  return (
    <>
      <W e={up}>
        <Eq x={960} y={125} center s={l(0, 0.4)} tex={T`\text{root}^3 = \text{cube}`} size={88} />
        {[0, 1, 2].map((k) => (
          <div key={k}>
            <Tray x={130 + k * 410} y={290} w={380} h={130} s={l(1, 0.25 + 0.25 * k)} mix={[1, 1]} size={70} />
            <Label x={130 + k * 410 + 190} y={435} center s={l(1, 0.3 + 0.25 * k)} size={40} color={C.muted}>root</Label>
          </div>
        ))}
        <Eq x={130} y={510} s={l(2, 0.3)} tex={T`3 \times (\text{twos}) \le 8`} size={64} color={TWO} />
        <Chip x={900} y={510} s={l(2, 0.75)} color={TWO} size={50} soft>at most 2 twos</Chip>
        <Eq x={130} y={610} s={l(3, 0.3)} tex={T`3 \times (\text{threes}) \le 4`} size={64} color={THREE} />
        <Chip x={900} y={610} s={l(3, 0.75)} color={THREE} size={50} soft>at most 1 three</Chip>
        <Eq x={130} y={715} s={l(4, 0.3)} tex={T`2 \times 2 \times 3 = 12`} size={72} />
      </W>
      {ROOTS.map((r, k) => {
        const s = l(5, 0.12 + 0.11 * k);
        return (
          <W key={r} s={s}>
            <div style={{ position: 'absolute', left: 270 + k * 270 - 100, top: 150, width: 200, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>{r}</div>
            <svg width={60} height={110} style={{ position: 'absolute', left: 270 + k * 270 - 30, top: 260 }}>
              <line x1={30} y1={4} x2={30} y2={90} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
              <polygon points="10,76 50,76 30,106" fill={C.muted} />
            </svg>
            <div style={{ position: 'absolute', left: 270 + k * 270 - 130, top: 385, width: 260, textAlign: 'center', fontSize: 68, fontWeight: 900, color: OK }}>{r ** 3}</div>
          </W>
        );
      })}
      <Label x={50} y={175} s={l(5, 0.1)} size={36} color={C.muted}>root</Label>
      <Label x={50} y={405} s={l(5, 0.1)} size={36} color={C.muted}>cube</Label>
      <Label x={960} y={530} center s={l(5, 0.8)} size={64} color={OK}>6 roots, 6 cubes</Label>
      <W s={l(6, 0.2)}>
        <div style={{ position: 'absolute', left: 260, top: 640, width: 1400, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.primary}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 50, fontWeight: 800, padding: '0 30px', lineHeight: 1.2 }}>
          Pick this when the biggest root is small: its factors are quick to list.
        </div>
      </W>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  return (
    <>
      <W e={l(1)}>
        <Chip x={130} y={135} s={0} color={C.red} size={60} strike={l(0, 0.85)}>E · 45</Chip>
        <Eq x={130} y={290} s={l(0, 0.3)} tex={T`\underbrace{9}_{\text{0 to 8 twos}} \times \underbrace{5}_{\text{0 to 4 threes}} = 45`} size={96} />
        <Label x={130} y={600} s={l(0, 0.6)} size={46} color={C.muted}>that counts every factor, cubes or not</Label>
      </W>
      <W s={l(1)} e={l(3)}>
        <Chip x={130} y={135} s={l(1)} color={C.red} size={60} strike={l(2, 0.9)}>D · 9</Chip>
        <Eq x={130} y={265} s={l(1, 0.3)} tex={T`3 \times 3 = 9`} size={96} />
        <Label x={130} y={430} s={l(1, 0.55)} size={44} color={THREE}>threes used:</Label>
        {[0, 1, 2].map((v) => (
          <Chip key={v} x={470 + v * 150} y={418} s={l(1, 0.6 + 0.08 * v)} color={v === 0 ? OK : C.red} size={52} soft strike={v > 0 ? l(2, 0.45) : undefined}>{v}</Chip>
        ))}
        {[0, 1, 2].map((k) => <Tray key={k} x={130 + k * 410} y={560} w={380} h={130} s={l(2, 0.15 + 0.1 * k)} mix={k === 0 ? [0, 1] : [0, 0]} size={70} color={k === 0 ? C.muted : C.red} />)}
        <Label x={130} y={720} s={l(2, 0.55)} size={46} color={C.red}>one 3 can't fill three trays</Label>
      </W>
      <W s={l(3)} e={l(4)}>
        <Chip x={130} y={135} s={l(3)} color={C.red} size={60} strike={l(3, 0.9)}>B · 4</Chip>
        <CubeTable x={130} y={260} s={l(3)} cellAt={[0, 0, 0, 0, 0, 0].map((_, k) => l(3, 0.05 + 0.04 * k))} badCol={2} badAt={l(3, 0.55)} />
        <Label x={1100} y={330} s={l(3, 0.55)} size={48} color={C.red}>no 6 twos: 64 and 1728 are lost</Label>
        <Eq x={1100} y={420} s={l(3, 0.8)} tex={T`64 \times 27 = 1728`} size={64} color={C.red} />
      </W>
      <W s={l(4)}>
        <Chip x={130} y={135} s={l(4)} color={C.red} size={60} strike={l(5, 0.9)}>A · 2</Chip>
        <Label x={130} y={290} s={l(4, 0.25)} size={52} color={THREE}>options for the threes only: 0 and 3</Label>
        <Eq x={130} y={430} s={l(5, 0.15)} tex={T`1 \quad 27`} size={110} />
        <Label x={130} y={620} s={l(5, 0.55)} size={50} color={C.red}>missing: every cube with twos in it</Label>
      </W>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  return (
    <>
      <Eq x={120} y={230} s={0} tex={T`18^5`} size={210} />
      <PromptCard x={700} y={160} w={1100} s={l(0, 0.1)} size={54} variant />
    </>
  );
};
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  const dotAt = (k: number) => l(0, 0.5) + k * 3;
  return (
    <>
      <Eq x={130} y={140} s={l(0, 0.4)} tex={T`18 = ${tc(TWO, '2')} \times ${tc(THREE, '3')} \times ${tc(THREE, '3')}`} size={64} />
      <Eq x={1000} y={140} s={l(0, 0.75)} tex={T`${tc(TWO, '2^5')} \times ${tc(THREE, '3^{10}')}`} size={64} />
      {Array.from({ length: 5 }, (_, k) => <Dot key={k} x={170 + 90 * k} y={290} s={dotAt(k)} v={2} size={72} />)}
      {Array.from({ length: 10 }, (_, k) => <Dot key={k} x={170 + 90 * k} y={385} s={dotAt(5 + k)} v={3} size={72} />)}
      <OptRow x={130} y={455} n={5} keep={[0, 3]} s={l(1, 0.05)} hl={l(1, 0.4)} over={6} tint={TWO} label="2 options" labelAt={l(1, 0.8)} />
      <OptRow x={130} y={560} n={10} keep={[0, 3, 6, 9]} s={l(2, 0.05)} hl={l(2, 0.5)} over={12} tint={THREE} label="4 options" labelAt={l(2, 0.85)} />
      <Eq x={130} y={680} s={l(3, 0.35)} e={l(4)} tex={T`2 \times 4 = ?`} size={96} />
      <Eq x={130} y={680} s={l(4, 0.1)} tex={T`2 \times 4 = 8`} size={96} color={OK} />
      <Chip x={820} y={695} s={l(4, 0.3)} color={OK} size={60}>8 perfect cubes</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = mk(scene);
  return (
    <>
      <Eq x={130} y={140} s={l(0, 0.05)} tex={T`12^4 = ${tc(TWO, '2^8')} \times ${tc(THREE, '3^4')}`} size={72} />
      <Label x={130} y={300} s={l(0, 0.5)} size={50} color={TWO}>twos</Label>
      {[0, 3, 6].map((v, k) => <Chip key={v} x={330 + k * 130} y={290} s={l(0, 0.55 + 0.1 * k)} color={TWO} size={52} soft>{v}</Chip>)}
      <Label x={130} y={430} s={l(0, 0.7)} size={50} color={THREE}>threes</Label>
      {[0, 3].map((v, k) => <Chip key={v} x={330 + k * 130} y={420} s={l(0, 0.75 + 0.1 * k)} color={THREE} size={52} soft>{v}</Chip>)}
      <Label x={960} y={560} center s={l(1, 0.45)} size={110} color={TWO}>0, 3, 6, 9, …</Label>
      <Label x={960} y={700} center s={l(1, 0.7)} size={50} color={C.muted}>multiples of 3, and zero counts</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy factor hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 12⁴ with loose number tiles marked "?"; no ticks, no count, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="s">Ones <span style={{ color: C.red }}>Fit?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 320, top: 190, transform: 'translateX(-50%)' }}><Tex tex={T`12^4`} size={190} /></div>
      {([[8, 10, 20, TWO], [12, 400, 40, THREE], [36, 110, 440, THREE]] as [number, number, number, string][]).map(([v, x, y, col]) => (
        <div key={v} style={{ position: 'absolute', left: x, top: y, width: 200, height: 140, boxSizing: 'border-box', borderRadius: 30, background: '#fff', border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
          {v}<span style={{ position: 'absolute', top: -28, right: -20, width: 66, height: 66, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</span>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
