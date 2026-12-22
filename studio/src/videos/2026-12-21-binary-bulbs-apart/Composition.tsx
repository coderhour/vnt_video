import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-binary-bulbs-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GLOW = 'rgba(12, 194, 129, 0.6)';

/** Frame (scene-relative) just before the end of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

// ---------- bulbs ----------
const Spark: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = 0.75 + 0.25 * Math.sin((f - start) / 2.2);
  return (
    <svg style={{ position: 'absolute', left: x - 36, top: y - 100, opacity: ease(f, start, 4), transform: `scale(${k})` }} width={72} height={96} viewBox="0 0 24 32">
      <path d="M14 0 L2 18 H11 L8 32 L22 12 H13 Z" fill={C.amber} stroke="#fff" strokeWidth={1} />
    </svg>
  );
};

const Bulb: React.FC<{ x: number; y: number; s: number; lit: number; dim?: boolean; digit?: boolean; dsz?: number }> = ({ x, y, s, lit, dim = false, digit = true, dsz = 56 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s + dsz + 10, opacity: dim ? 0.35 : 1 }}>
    <div style={{ width: s, height: s, borderRadius: '50%', boxSizing: 'border-box', background: '#d9dde6', border: '5px solid #b8bfd0', position: 'relative' }}>
      <div style={{ position: 'absolute', inset: -5, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #5fe3b0, ${GRN} 65%)`, opacity: lit, boxShadow: `0 0 ${Math.round(s * 0.45)}px ${Math.round(s * 0.14)}px ${GLOW}` }} />
    </div>
    {digit && (
      <div style={{ marginTop: 6, textAlign: 'center', fontSize: dsz, fontWeight: 900, lineHeight: 1, color: lit > 0.5 ? '#087f55' : MET }}>{lit > 0.5 ? '1' : '0'}</div>
    )}
  </div>
);

const bx0 = (n: number, s: number, g: number, cx: number) => cx - (n * s + (n - 1) * g) / 2;

/** A row of bulbs. `seq` = [frame, digits] changes; lit bulbs glow. */
const BulbRow: React.FC<{
  cx: number; y: number; s?: number; gap?: number; seq: [number, string][]; start?: number;
  dimN?: number; dimFrom?: number; reds?: [number, number, number][]; spark?: boolean; dsz?: number; digits?: boolean;
}> = ({ cx, y, s = 90, gap = 30, seq, start = 0, dimN = 0, dimFrom = INF, reds = [], spark = false, dsz = 56, digits = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let k = 0;
  seq.forEach(([t], i) => { if (f >= t) k = i; });
  const [t0, cur] = seq[k];
  const prev = k > 0 ? seq[k - 1][1] : cur;
  const n = cur.length;
  const x0 = bx0(n, s, gap, cx);
  return (
    <div style={{ opacity: ease(f, start, 6) }}>
      {cur.split('').map((d, i) => {
        const was = prev[i] === '1' ? 1 : 0;
        const is = d === '1' ? 1 : 0;
        const lit = was + (is - was) * ease(f, t0, 8);
        return <Bulb key={i} x={x0 + i * (s + gap)} y={y} s={s} lit={lit} dim={i < dimN && f >= dimFrom} digit={digits} dsz={dsz} />;
      })}
      {reds.map(([a, b, rs], i) => {
        if (f < rs) return null;
        const w = (b - a + 1) * s + (b - a) * gap + 36;
        const k2 = 1 + 0.025 * Math.sin((f - rs) / 4);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x0 + a * (s + gap) - 18, top: y - 18, width: w, height: s + dsz + 46, boxSizing: 'border-box', border: `8px solid ${RED}`, borderRadius: 40, opacity: ease(f, rs, 6), transform: `scale(${k2})` }} />
            {spark && <Spark x={x0 + a * (s + gap) - 18 + w / 2} y={y - 6} start={rs} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- digit tiles ----------
const tw = (n: number, s: number, g: number) => n * s + (n - 1) * g;
const Tiles: React.FC<{
  digits: string; x: number; y: number; s?: number; gap?: number; start?: number; sub?: boolean;
  colors?: Record<number, string>; fadeIdx?: number[]; fadeAt?: number; strike?: boolean; dashedFrom?: number; ring?: string;
}> = ({ digits, x, y, s = 64, gap = 6, start = 0, sub = false, colors = {}, fadeIdx = [], fadeAt = INF, ring }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1, pop(f, start));
  const fs = Math.max(48, Math.round(s * 0.62));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6), transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: '0 50%' }}>
      {ring && <div style={{ position: 'absolute', left: -12, top: -12, width: tw(digits.length, s, gap) + 24, height: s + 24, border: `6px solid ${ring}`, borderRadius: 20, boxSizing: 'border-box' }} />}
      {digits.split('').map((d, i) => {
        const one = d === '1';
        const bg = colors[i] ?? (one ? GRN : NEU);
        const faded = fadeIdx.includes(i) ? ease(f, fadeAt, 10) : 0;
        const forced = colors[i] !== undefined;
        return (
          <div key={i} style={{ position: 'absolute', left: i * (s + gap), top: 0, width: s, height: s, borderRadius: Math.round(s * 0.2), background: bg, color: one || forced ? '#fff' : C.ink, fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - 0.85 * faded }}>
            {d}
          </div>
        );
      })}
      {sub && <div style={{ position: 'absolute', left: tw(digits.length, s, gap) + 4, top: s * 0.5, fontSize: 44, fontWeight: 900, color: C.muted }}>2</div>}
    </div>
  );
};

const Blank: React.FC<{ x: number; y: number; s: number; start: number }> = ({ x, y, s, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: Math.round(s * 0.2), border: '5px dashed #b8bfd0', boxSizing: 'border-box', background: '#fff', color: MET, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6) }}>_</div>;
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '88'], ['B', '142'], ['C', '143'], ['D', '144'], ['E', '232']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ cx, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        return (
          <div key={l} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const A = at(scene, 0, 0.55);
  return (
    <>
      <BulbRow cx={960} y={300} s={100} gap={22} seq={[[0, '0000000000'], [A, '0000000101'], [L2 + 4, '0000000110']]} reds={[[7, 8, L2 + 6]]} spark />
      <Win from={0} to={L2 + 4}><Label x={1760} y={330} start={A + 6} size={96} weight={900} color={GRN}>{'= 5'}</Label></Win>
      <Win from={L2 + 4}><Label x={1760} y={330} start={L2 + 4} size={96} weight={900} color={RED}>{'= 6'}</Label></Win>
      <Label x={960} y={600} start={at(scene, 1, 0.5)} size={84} weight={900} color={RED}>Which numbers are safe?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const pulses = [0.04, 0.2, 0.4, 0.62, 0.84].map((t) => at(scene, 1, t));
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={58} start={0}>
        How many <Mark on={at(scene, 0, 0.3)}>integers from 1 to 1000</Mark> have <Mark on={at(scene, 0, 0.55)}>no two 1s next to each other</Mark> when written in base 2?
      </QCard>
      <ChoiceRow cx={960} y={470} size={76} start={L2 - 4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const PV = [512, 256, 128, 64, 32, 16, 8, 4, 2, 1];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 110, G = 50, cx = 960;
  const x0 = bx0(10, S, G, cx);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      {PV.map((v, i) => {
        const st = at(scene, 0, 0.25 + 0.07 * (9 - i));
        const col = (f >= L1 && f < L2 && (i === 7 || i === 9)) || (f >= L2 && (i === 7 || i === 8));
        const red = f >= L2 && (i === 7 || i === 8);
        return f >= st ? (
          <div key={i} style={{ position: 'absolute', left: x0 + i * (S + G) - 30, width: S + 60, top: 160, textAlign: 'center', fontSize: 56, fontWeight: 900, color: red ? RED : col ? GRN : MET, opacity: ease(f, st, 6), transform: `scale(${Math.min(1.1, pop(f, st))})` }}>{v}</div>
        ) : null;
      })}
      <BulbRow cx={cx} y={250} s={S} gap={G} seq={[[0, '0000000000'], [L1, '0000000101'], [L2, '0000000110']]} reds={[[7, 8, at(scene, 2, 0.45)]]} />
      <Win from={L1} to={L2}>
        <Eq x={960} y={500} tex={T`5 = 101_2 = 4 + 1`} start={at(scene, 1, 0.1)} size={92} />
        <Tick x={960} y={650} start={at(scene, 1, 0.65)}>safe: the 1s are apart</Tick>
      </Win>
      <Win from={L2}>
        <Eq x={960} y={500} tex={T`6 = 110_2 = 4 + 2`} start={at(scene, 2, 0.1)} size={92} />
        <Cross x={640} y={690} start={at(scene, 2, 0.6)} />
        <Label x={1020} y={660} start={at(scene, 2, 0.6)} size={60} color={RED} weight={900}>out: the 1s touch</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={50}>
      How many integers from 1 to 1000 have no two 1s next to each other when written in base 2?
    </QCard>
    <ChoiceRow cx={680} y={470} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: lists ----------
const CXS = [260, 600, 940, 1280, 1620];
const TS = 56, TG = 4;
const COLS: string[][] = [['1'], ['10'], ['100', '101'], ['1000', '1001', '1010'], ['10000', '10001', '10010', '10100', '10101']];
const RY = (r: number) => 260 + r * 70;
const SolLists: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  // appear times for each string
  const st: number[][] = [
    [at(scene, 2, 0.2)],
    [at(scene, 2, 0.55)],
    [at(scene, 3, 0.3), at(scene, 3, 0.55)],
    [at(scene, 4, 0.1), at(scene, 4, 0.2), at(scene, 4, 0.3)],
    [0.5, 0.58, 0.66, 0.74, 0.82].map((t) => at(scene, 4, t)),
  ];
  const chips: [string, number][] = [['1', at(scene, 2, 0.8)], ['1', at(scene, 2, 0.9)], ['2', at(scene, 3, 0.85)], ['3', at(scene, 4, 0.42)], ['5', at(scene, 4, 0.95)]];
  const glow = ease(f, at(scene, 5), 10);
  const pulse = glow * (0.5 + 0.5 * Math.sin(f / 5));
  const tx = 960 - tw(5, 80, 10) / 2;
  return (
    <>
      {COLS.map((_, k) => (
        <Label key={k} x={CXS[k]} y={175} start={at(scene, 0, 0.3 + 0.12 * k)} size={50} color={C.muted} weight={900}>{k + 1} digit{k ? 's' : ''}</Label>
      ))}
      {COLS.map((col, k) =>
        col.map((s, r) => <Tiles key={`${k}${r}`} digits={s} x={CXS[k] - tw(s.length, TS, TG) / 2} y={RY(r)} s={TS} gap={TG} start={st[k][r]} />)
      )}
      {chips.map(([c, s], k) => (
        <Chip key={k} x={CXS[k]} y={640} start={s} color={GRN} size={64}>
          <span style={{ display: 'inline-block', transform: `scale(${1 + 0.18 * pulse})` }}>{c}</span>
        </Chip>
      ))}
      {glow > 0 && <div style={{ position: 'absolute', left: 130, top: 622, width: 1660, height: 112, borderRadius: 56, border: `6px solid ${VIO}`, boxSizing: 'border-box', opacity: glow * (0.55 + 0.45 * pulse) }} />}
      <Win from={L1} to={L2}>
        <Card x={470} y={540} w={980} h={290} start={L1} color={VIO} />
        <Tiles digits="1" x={tx} y={575} s={80} gap={10} start={at(scene, 1, 0.25)} />
        <Tiles digits="0" x={tx + 90} y={575} s={80} gap={10} start={at(scene, 1, 0.45)} colors={{ 0: VIO }} />
        {[2, 3, 4].map((i) => <Blank key={i} x={tx + i * 90} y={575} s={80} start={at(scene, 1, 0.6)} />)}
        <Label x={960} y={690} start={at(scene, 1, 0.5)} size={56} color={VIO} weight={900}>a 1 must be followed by 0</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: why Fibonacci ----------
const G5 = ['10000', '10001', '10010', '10100', '10101'];
const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const LX = 520, RX = 1330;
  const rowY = (r: number) => 250 + r * 76;
  const greenRows = [0, 2, 3], purpleRows = [1, 4];
  const dropG = at(scene, 1, 0.35), dropP = at(scene, 2, 0.6);
  return (
    <>
      <Win from={0} to={L5}>
        <Label x={LX} y={170} start={0} size={50} color={C.muted} weight={900}>5 digits</Label>
        {G5.map((s, r) => {
          const gi = greenRows.indexOf(r), pi = purpleRows.indexOf(r);
          const band = gi >= 0 ? ease(f, L1 + 4, 10) : pi >= 0 ? ease(f, L2 + 4, 10) : 0;
          const color = gi >= 0 ? OK : VIO;
          return (
            <div key={r}>
              <div style={{ position: 'absolute', left: LX - 190, top: rowY(r) - 8, width: 380, height: TS + 16, borderRadius: 18, background: gi >= 0 ? 'rgba(33,196,93,0.18)' : 'rgba(123,97,255,0.16)', opacity: band, border: `4px solid ${color}`, boxSizing: 'border-box' }} />
              <Tiles digits={s} x={LX - tw(5, TS, TG) / 2} y={rowY(r)} s={TS} gap={TG} start={4 + r * 3} fadeIdx={gi >= 0 ? [4] : [3, 4]} fadeAt={gi >= 0 ? dropG : dropP} />
            </div>
          );
        })}
        <Label x={RX} y={170} start={at(scene, 1, 0.55)} size={50} color={OK} weight={900}>4 digits</Label>
        {['1000', '1001', '1010'].map((s, i) => (
          <Tiles key={s} digits={s} x={RX - tw(4, TS, TG) / 2} y={rowY(i)} s={TS} gap={TG} start={at(scene, 1, 0.6 + 0.08 * i)} ring={OK} />
        ))}
        <Label x={RX} y={500} start={at(scene, 3, 0.2)} size={50} color={VIO} weight={900}>3 digits</Label>
        {['100', '101'].map((s, i) => (
          <Tiles key={s} digits={s} x={RX - tw(3, TS, TG) / 2} y={rowY(i + 3) + 90} s={TS} gap={TG} start={at(scene, 3, 0.3 + 0.12 * i)} ring={VIO} />
        ))}
        <Label x={930} y={rowY(2) - 20} start={at(scene, 1, 0.45)} size={48} color={OK} weight={900}>drop 0</Label>
        <Label x={930} y={rowY(4) - 30} start={at(scene, 2, 0.7)} size={48} color={VIO} weight={900}>drop 01</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={690} tex={T`5 = \textcolor{#21c45d}{3} + \textcolor{#7b61ff}{2}`} start={at(scene, 4, 0.4)} size={96} />
      </Win>
      <Win from={L5}>
        <Eq x={960} y={200} tex={T`a_k = \text{safe numbers with } k \text{ digits}`} start={L5} size={64} />
        <Eq x={960} y={380} tex={T`a_k = a_{k-1} + a_{k-2}`} start={at(scene, 5, 0.2)} size={120} />
        <Chip x={960} y={600} start={at(scene, 5, 0.65)} color={GRN} size={96}>Fibonacci!</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: count ----------
const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55];
const KX = (i: number) => 960 + (i - 4.5) * 170;
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const st = (i: number) => (i < 5 ? 0 : at(scene, 0, 0.3 + 0.13 * (i - 5)));
  const hi = ease(f, L1, 10);
  const q = f >= L3 && f < L4;
  const bigEnd = at(scene, 3);
  const row1 = at(scene, 2, 0.12), row2 = at(scene, 2, 0.58);
  return (
    <>
      {FIB.map((v, i) => (
        <div key={i}>
          <Label x={KX(i)} y={165} start={0} size={48} color={C.muted} weight={900}>{`k = ${i + 1}`}</Label>
          {f >= st(i) && (
            <div style={{ position: 'absolute', left: KX(i) - 70, top: 225, width: 140, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 22, fontSize: 76, fontWeight: 900, color: i === 9 && hi > 0 ? '#fff' : C.ink,
              background: i === 9 && hi > 0 ? GRN : '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, st(i), 8), transform: `scale(${Math.min(1.12, 0.7 + 0.3 * pop(f, st(i))) + (i === 9 ? 0.12 * hi : 0)})` }}>{v}</div>
          )}
          {i >= 5 && f >= st(i) && (
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, st(i), 8) }} width={1920} height={400}>
              <path d={`M ${KX(i - 2)} 326 Q ${(KX(i - 2) + KX(i)) / 2} 392 ${KX(i) - 14} 326`} stroke={VIO} strokeWidth={5} fill="none" />
              <path d={`M ${KX(i - 1)} 326 Q ${(KX(i - 1) + KX(i)) / 2} 366 ${KX(i) + 14} 326`} stroke={OK} strokeWidth={5} fill="none" />
            </svg>
          )}
        </div>
      ))}
      {!q && <Label x={KX(9)} y={405} start={at(scene, 1, 0.1)} size={52} color={GRN} weight={900}>10 digits</Label>}
      {q && <Chip x={KX(9)} y={400} start={L3} color={RED} size={64} soft>?</Chip>}

      <Win from={L2} to={L3}>
        <Eq x={170} y={470} tex={T`1000 =`} start={row1} size={72} center={false} />
        <Tiles digits="1111101000" x={440} y={470} s={64} gap={6} start={row1 + 4} sub />
        <Label x={440 + tw(10, 64, 6) / 2} y={550} start={row1 + 14} size={52} color={GRN} weight={900}>10 digits</Label>
        <Eq x={170} y={640} tex={T`1024 =`} start={row2} size={72} center={false} />
        <Tiles digits="10000000000" x={470} y={640} s={64} gap={6} start={row2 + 4} sub colors={{ 0: RED }} />
        <Chip x={1520} y={642} start={row2 + 16} color={RED} size={56}>too big</Chip>
        <Label x={470 + tw(11, 64, 6) / 2} y={720} start={row2 + 14} size={52} color={RED} weight={900}>11 digits</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Tiles digits="1010101010" x={460} y={470} s={64} gap={6} start={at(scene, 4, 0.15)} sub />
        <Eq x={460 + tw(10, 64, 6) + 70} y={470} tex={T`= 682`} start={at(scene, 4, 0.5)} size={80} center={false} />
        <Tick x={960} y={620} start={at(scene, 4, 0.7)}>{'682 ≤ 1000: they all fit'}</Tick>
      </Win>
      <Win from={L5}>
        <Eq x={960} y={520} tex={T`1+1+2+3+5+8+13+21+34+55`} start={at(scene, 5, 0.1)} size={72} />
        <Eq x={960} y={640} tex={T`= 143`} start={at(scene, 6, 0.1)} size={130} color={OK} />
      </Win>
      <Answer x={1640} y={700} value="C" start={lineEnd(scene, 6)} chime={CHIME} />
      <Confetti x={1640} y={700} start={lineEnd(scene, 6)} seed={5} />
    </>
  );
};

// ---------- solution 2: pad to ten bulbs ----------
const SolPad: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <BulbRow cx={1010} y={200} s={90} gap={30} seq={[[0, '0000000000'], [L1 + 40, '0000000101']]} dimN={7} dimFrom={at(scene, 1, 0.5)} />
      <Eq x={90} y={235} tex={T`5 \to`} start={L1 + 6} size={80} center={false} />
      <Label x={960} y={470} start={at(scene, 1, 0.55)} size={56} color={C.muted} weight={900}>leading zeros never touch a 1</Label>
      <Win from={L2}>
        <Eq x={960} y={580} tex={T`0 \to 0000000000 \;\dots\; 1023 \to 1111111111`} start={at(scene, 2, 0.15)} size={64} />
        <Eq x={960} y={690} tex={T`2^{10} = 1024 \text{ rows, one per number}`} start={at(scene, 2, 0.5)} size={72} color={VIO} />
      </Win>
    </>
  );
};

// ---------- solution 2: count ----------
const SN = [2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
const SolCount2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L6 = at(scene, 6);
  const BS = 90, BG = 30;
  const pairs = ['00', '01', '10'];
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={960} y={175} start={4} size={56} color={C.muted} weight={900}>1 bulb</Label>
        <BulbRow cx={760} y={280} seq={[[0, '0']]} s={110} start={at(scene, 0, 0.2)} />
        <BulbRow cx={1160} y={280} seq={[[0, '1']]} s={110} start={at(scene, 0, 0.45)} />
        <Chip x={960} y={600} start={at(scene, 0, 0.8)} color={GRN} size={80}>2 ways</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={960} y={175} start={L1 + 4} size={56} color={C.muted} weight={900}>2 bulbs</Label>
        {pairs.map((p, i) => (
          <BulbRow key={p} cx={330 + i * 330} y={280} s={BS} gap={20} seq={[[0, p]]} start={at(scene, 1, 0.12 + 0.18 * i)} />
        ))}
        <BulbRow cx={330 + 3 * 330} y={280} s={BS} gap={20} seq={[[0, '11']]} start={at(scene, 1, 0.65)} reds={[[0, 1, at(scene, 1, 0.7)]]} />
        <Chip x={960} y={600} start={at(scene, 1, 0.85)} color={GRN} size={80}>3 ways</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={175} start={L2 + 4} size={56} color={C.muted} weight={900}>n bulbs</Label>
        {/* green: ... off */}
        <div style={{ position: 'absolute', left: 90, top: 270, width: 700, height: BS + 70, border: `6px dashed ${OK}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: OK, opacity: ease(f, at(scene, 2, 0.25), 8) }}>any safe row: n−1 bulbs</div>
        <BulbRow cx={950} y={270} s={BS} gap={20} seq={[[0, '0']]} start={at(scene, 2, 0.3)} />
        <Label x={1180} y={300} start={at(scene, 2, 0.35)} size={56} color={OK} weight={900} center={false}>…off</Label>
        {/* purple: ... off, on */}
        <div style={{ position: 'absolute', left: 90, top: 450, width: 700, height: BS + 70, border: `6px dashed ${VIO}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: VIO, opacity: ease(f, at(scene, 2, 0.45), 8) }}>any safe row: n−2 bulbs</div>
        <BulbRow cx={1000} y={450} s={BS} gap={20} seq={[[0, '01']]} start={at(scene, 2, 0.5)} />
        <Label x={1180} y={480} start={at(scene, 2, 0.55)} size={56} color={VIO} weight={900} center={false}>…off, on</Label>
        <Eq x={960} y={690} tex={T`s_n = s_{n-1} + s_{n-2}`} start={at(scene, 2, 0.72)} size={84} />
      </Win>
      <Win from={L3} to={L6}>
        {SN.map((v, i) => {
          const st = at(scene, 3, 0.2 + 0.075 * i);
          const last = i === 9;
          return (
            <div key={i}>
              <Label x={KX(i)} y={165} start={at(scene, 3, 0.1)} size={48} color={C.muted} weight={900}>{`n = ${i + 1}`}</Label>
              {f >= st && (
                <div style={{ position: 'absolute', left: KX(i) - 70, top: 225, width: 140, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 22, fontSize: 76, fontWeight: 900,
                  color: last ? '#fff' : C.ink, background: last ? GRN : '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, st, 8), transform: `scale(${last ? Math.min(1.14, 0.7 + 0.3 * pop(f, st)) : 0.7 + 0.3 * Math.min(1, pop(f, st))})` }}>{v}</div>
              )}
            </div>
          );
        })}
        <Win from={at(scene, 4)} to={L6}>
          <BulbRow cx={760} y={400} s={BS} gap={20} seq={[[0, '0000000000']]} start={at(scene, 4, 0.05)} dsz={48} />
          <Eq x={1460} y={405} tex={T`= 0`} start={at(scene, 4, 0.15)} size={96} center={false} />
          <div style={{ position: 'absolute', left: 90, top: 478 - 4, width: 1240, height: 10, background: RED, borderRadius: 5, opacity: ease(f, at(scene, 4, 0.4), 8) }} />
        </Win>
        <Eq x={140} y={610} tex={T`144 - 1 = 143`} start={at(scene, 5, 0.15)} size={110} center={false} color={C.ink} />
        <Eq x={140} y={760} tex={T`1+1+2+\dots+55 = 144 - 1`} start={at(scene, 5, 0.5)} size={56} center={false} color={C.muted} />
        <Answer x={1620} y={700} value="C" start={lineEnd(scene, 5)} chime={CHIME} />
      </Win>
      <Win from={L6}>
        <BulbRow cx={620} y={190} s={BS} gap={20} seq={[[0, '1010101010']]} dsz={48} />
        <Eq x={1560} y={195} tex={T`= 682`} start={at(scene, 6, 0.25)} size={80} center={false} />
        <Tick x={960} y={430} start={at(scene, 6, 0.5)}>{'682 ≤ 1000'}</Tick>
        <Chip x={960} y={600} start={at(scene, 7, 0.15)} color={VIO} size={68}>Same number of slots → pad with zeros</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t2 = at(scene, 2), t3 = at(scene, 3), t5 = at(scene, 5);
  const head = (start: number, txt: string) => <Chip x={960} y={205} start={start} color={RED} size={64}>{txt}</Chip>;
  return (
    <>
      <Win from={0} to={t2}>
        <Card x={170} y={160} w={1580} h={650} start={0} />
        {head(at(scene, 0, 0.05), 'Choice A · 88')}
        <Eq x={960} y={310} tex={T`1+1+2+3+5+8+13+21+34 = 88`} start={at(scene, 0, 0.35)} size={62} />
        <Eq x={960} y={450} tex={T`\textcolor{#ef4343}{\text{missing: } +55}`} start={at(scene, 1, 0.2)} size={84} />
        <Tiles digits="1000000000" x={430} y={590} s={64} gap={6} start={at(scene, 1, 0.5)} sub />
        <Eq x={430 + tw(10, 64, 6) + 70} y={590} tex={T`= 512`} start={at(scene, 1, 0.55)} size={72} center={false} />
        <Label x={960} y={690} start={at(scene, 1, 0.6)} size={52} color={RED} weight={900}>10 digits, left out</Label>
      </Win>
      <Win from={t2} to={t3}>
        <Card x={170} y={160} w={1580} h={650} start={t2} />
        {head(t2 + 6, 'Choice D · 144')}
        <Eq x={960} y={320} tex={T`143 + \textcolor{#ef4343}{1}`} start={at(scene, 2, 0.45)} size={120} />
        <BulbRow cx={660} y={500} s={80} gap={16} seq={[[0, '0000000000']]} start={at(scene, 2, 0.55)} dsz={48} />
        <Eq x={1210} y={520} tex={T`= 0`} start={at(scene, 2, 0.6)} size={88} center={false} color={RED} />
        <Label x={960} y={700} start={at(scene, 2, 0.7)} size={56} color={RED} weight={900}>0 is not from 1 to 1000</Label>
      </Win>
      <Win from={t3} to={t5}>
        <Card x={170} y={160} w={1580} h={650} start={t3} />
        {head(t3 + 6, 'Choice E · 232')}
        <Eq x={960} y={320} tex={T`143 + \textcolor{#ef4343}{89} = 232`} start={at(scene, 3, 0.4)} size={112} />
        <Label x={960} y={500} start={at(scene, 4, 0.05)} size={56} color={C.ink} weight={900}>89 = safe numbers with 11 digits</Label>
        <Eq x={960} y={610} tex={T`\textcolor{#ef4343}{\text{all} \ge 1024 > 1000}`} start={at(scene, 4, 0.45)} size={84} />
      </Win>
      <Win from={t5}>
        <Card x={170} y={160} w={1580} h={650} start={t5} />
        {head(t5 + 6, 'Choice B · 142')}
        <Eq x={960} y={320} tex={T`143 - \textcolor{#ef4343}{1} = 142`} start={at(scene, 5, 0.4)} size={112} />
        <Label x={960} y={480} start={at(scene, 5, 0.65)} size={60} color={RED} weight={900}>threw out 1 too</Label>
        <Eq x={700} y={600} tex={T`1 = 1_2`} start={at(scene, 6, 0.25)} size={84} />
        <Tick x={1300} y={610} start={at(scene, 6, 0.55)}>no neighbor: safe</Tick>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={300} w={1800} sz={60}>
      How many integers from <Mark on={10}>1 to 100</Mark> have <Mark on={40}>no two 1s next to each other</Mark> in base 2?
    </QCard>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={1240} sz={52}>
      How many integers from 1 to 100 have no two 1s next to each other in base 2?
    </QCard>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  return (
    <>
      <Win from={0} to={L3}>
        <Eq x={110} y={185} tex={T`100 =`} start={at(scene, 0, 0.1)} size={72} center={false} />
        <Tiles digits="1100100" x={400} y={190} s={80} gap={8} start={at(scene, 0, 0.35)} sub />
        <Label x={400 + tw(7, 80, 8) / 2} y={285} start={at(scene, 0, 0.6)} size={52} color={GRN} weight={900}>7 digits</Label>
        <Eq x={110} y={365} tex={T`128 =`} start={L1 + 6} size={72} center={false} />
        <Tiles digits="10000000" x={400} y={370} s={80} gap={8} start={at(scene, 1, 0.3)} sub colors={{ 0: RED }} />
        <Chip x={1300} y={372} start={at(scene, 1, 0.5)} color={RED} size={56} center={false}>too big</Chip>
        <Tiles digits="1010101" x={400} y={550} s={80} gap={8} start={L2 + 6} sub />
        <Eq x={400 + tw(7, 80, 8) + 80} y={545} tex={T`= 85 \le 100`} start={at(scene, 2, 0.5)} size={72} center={false} />
        <Tick x={960} y={690} start={at(scene, 2, 0.7)}>every 7-digit safe number fits</Tick>
      </Win>
      <Win from={L3}>
        <Eq x={960} y={230} tex={T`1+1+2+3+5+8+13`} start={at(scene, 3, 0.45)} size={110} />
        <Eq x={960} y={400} tex={T`= 33`} start={at(scene, 4, 0.08)} size={130} color={OK} />
        <Eq x={960} y={580} tex={T`34 - 1 = 33`} start={at(scene, 4, 0.5)} size={90} color={C.ink} />
        <Answer x={1640} y={480} value="33" start={lineEnd(scene, 4)} chime={CHIME} />
        <Confetti x={1640} y={480} start={lineEnd(scene, 4)} seed={7} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={190} start={at(scene, 0, 0.05)} size={76} weight={900} w={1600}>No touching 1s</Label>
        <Label x={960} y={310} start={at(scene, 0, 0.25)} size={60} weight={800} color={GRN} w={1800}>counts grow like Fibonacci: each adds the two before</Label>
        <Eq x={960} y={520} tex={T`1,\ 1,\ 2,\ 3,\ 5,\ 8,\ \dots`} start={at(scene, 0, 0.6)} size={104} />
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={960} y={220} start={at(scene, 1, 0.2)} color={OK} soft size={80}>✓ drop 0</Chip>
        <Chip x={960} y={400} start={at(scene, 1, 0.55)} color={OK} soft size={80}>✓ nothing past the limit</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lists': SolLists,
  'sol1-why': SolWhy,
  'sol1-count': SolCount,
  'sol2-pad': SolPad,
  'sol2-count': SolCount2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a safe 10-bulb row (1010010100, not a choice) and a crossed-out touching pair. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>144?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <BulbRow cx={330} y={60} s={54} gap={12} seq={[[-30, '1010010100']]} start={-30} dsz={40} />
      <BulbRow cx={330} y={290} s={130} gap={30} seq={[[-30, '11']]} start={-30} reds={[[0, 1, -30]]} spark dsz={0} digits={false} />
      <div style={{ position: 'absolute', left: 330, top: 365, transform: 'translate(-50%, -50%)', width: 120, height: 120, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900 }}>✕</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
