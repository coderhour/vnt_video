import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-tiling-3x5-board';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GREEN = C.primary;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const EMPTY = '#f3f4f6';
const GRID = '#333333';

// ---------- numbers (same as verify.py): ways to tile a 3 x n board ----------
const ways = (n: number): number => (n <= 0 ? 1 : n === 1 ? 1 : ways(n - 1) + 2 * ways(n - 2));

// ---------- helpers ----------
const pulseAt = (f: number, t: number, d = 22) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const step = (f: number, times: number[]) => times.filter((t) => f >= t).length;

type Big = { c: number; p: 0 | 1; o?: number; ghost?: boolean; red?: boolean };

/** SVG group that fades in at t (and out at `out`). */
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
/** HTML layer that fades in at t (and out at `out`); children are absolutely positioned. */
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 12);
  const o = p * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - p) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string }> = ({ x, y, tex, size = 64, color = C.ink }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; stroke?: boolean }> = ({ p, text, color = C.ink, size = 48, anchor = 'middle', stroke = true }) => (
  <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={stroke ? C.bg : 'none'} strokeWidth={stroke ? 8 : 0} strokeLinejoin="round">
    {text}
  </text>
);

// ---------- tiles and boards ----------
const SmallTile: React.FC<{ x: number; y: number; size: number; o?: number }> = ({ x, y, size, o = 1 }) =>
  o <= 0 ? null : <rect x={x + size * 0.03} y={y + size * 0.03} width={size * 0.94} height={size * 0.94} rx={size * 0.05} fill="#fff" stroke={C.muted} strokeWidth={Math.max(1.5, size / 60)} opacity={o} />;

const BigTile: React.FC<{ x: number; y: number; cell: number; o?: number; ghost?: boolean; red?: boolean; text?: string }> = ({ x, y, cell, o = 1, ghost, red, text }) => {
  if (o <= 0) return null;
  const s = cell * 2;
  const col = red ? RED : VIO;
  if (ghost || red) {
    return (
      <g opacity={o}>
        <rect x={x + 3} y={y + 3} width={s - 6} height={s - 6} rx={cell * 0.08} fill={red ? 'rgba(239,67,67,0.14)' : C.violetSoft} stroke={col} strokeWidth={Math.max(2, cell / 24)} strokeDasharray={`${cell / 7} ${cell / 10}`} />
        {ghost && <Lbl p={[x + cell, y + cell]} text="?" color={col} size={cell * 0.9} stroke={false} />}
      </g>
    );
  }
  return (
    <g opacity={o}>
      <rect x={x + cell * 0.03} y={y + cell * 0.03} width={s - cell * 0.06} height={s - cell * 0.06} rx={cell * 0.1} fill={VIO} fillOpacity={0.88} />
      <rect x={x + cell * 0.1} y={y + cell * 0.1} width={s - cell * 0.2} height={s - cell * 0.2} rx={cell * 0.07} fill="none" stroke="#fff" strokeWidth={Math.max(1.5, cell / 30)} />
      {text && <Lbl p={[x + cell, y + cell]} text={text} color="#fff" stroke={false} />}
    </g>
  );
};

/** A 3-row board, cols wide. Small tiles fill every cell the big squares don't cover. */
const Cover: React.FC<{
  x: number;
  y: number;
  cell: number;
  cols: number;
  bigs?: Big[];
  o?: number;
  small?: number | ((c: number, r: number) => number);
  lw?: number;
  spare?: number[];
  tags?: string;
}> = ({ x, y, cell, cols, bigs = [], o = 1, small = 1, lw, spare = [], tags }) => {
  const cov = new Set<string>();
  bigs.forEach((b) => [0, 1].forEach((dc) => [0, 1].forEach((dr) => cov.add(`${b.c + dc},${b.p + dr}`))));
  const w = lw ?? Math.max(1.5, cell / 40);
  const so = (c: number, r: number) => (typeof small === 'number' ? small : small(c, r));
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={cols * cell} height={3 * cell} fill={EMPTY} />
      {Array.from({ length: cols }).flatMap((_, c) =>
        [0, 1, 2].map((r) => (cov.has(`${c},${r}`) ? null : <SmallTile key={`${c}${r}`} x={x + c * cell} y={y + r * cell} size={cell} o={so(c, r)} />)),
      )}
      {Array.from({ length: cols + 1 }).map((_, i) => <line key={`v${i}`} x1={x + i * cell} y1={y} x2={x + i * cell} y2={y + 3 * cell} stroke={GRID} strokeWidth={w} />)}
      {[0, 1, 2, 3].map((i) => <line key={`h${i}`} x1={x} y1={y + i * cell} x2={x + cols * cell} y2={y + i * cell} stroke={GRID} strokeWidth={w} />)}
      {spare.map((c) => (
        <g key={`sp${c}`}>
          <rect x={x + c * cell} y={y} width={cell} height={3 * cell} fill="rgba(60,131,246,0.16)" />
          <rect x={x + c * cell + 2} y={y + 2} width={cell - 4} height={3 * cell - 4} fill="none" stroke={BLU} strokeWidth={Math.max(2, cell / 20)} strokeDasharray={`${cell / 6} ${cell / 9}`} />
        </g>
      ))}
      {bigs.map((b, i) => (
        <BigTile key={i} x={x + b.c * cell} y={y + b.p * cell} cell={cell} o={b.o} ghost={b.ghost} red={b.red} text={i === 0 ? tags : undefined} />
      ))}
    </g>
  );
};

// the main board (bank figure x4): cell 120, 600 x 360, top-left (160, 170)
const BX = 160;
const BY = 170;
const CELL = 120;
const Main: React.FC<{ bigs?: Big[]; small?: number | ((c: number, r: number) => number); o?: number; spare?: number[]; tags?: string }> = (p) => (
  <Cover x={BX} y={BY} cell={CELL} cols={5} lw={3} {...p} />
);
const bx = (c: number) => BX + c * CELL;

const ColNums: React.FC<{ x: number; y: number; cell: number; n: number; o?: number; size?: number }> = ({ x, y, cell, n, o = 1, size = 48 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {Array.from({ length: n }).map((_, i) => <Lbl key={i} p={[x + (i + 0.5) * cell, y]} text={String(i + 1)} color={C.muted} size={size} stroke={false} />)}
    </g>
  );

const Bracket: React.FC<{ x1: number; x2: number; y: number; color?: string }> = ({ x1, x2, y, color = C.ink }) => (
  <path d={`M ${x1} ${y - 16} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 16}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
);

// ---------- tally rows ----------
const Tally: React.FC<{ x: number; y: number; label: string; tex?: string; t: number; tl?: number; color?: string; size?: number; out?: number; slot?: boolean }> = ({ x, y, label, tex, t, tl, color = GREEN, size = 56, out, slot = true }) => {
  const f = useCurrentFrame();
  const lo = ease(f, tl ?? t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  const vo = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, opacity: lo, fontSize: 52, fontWeight: 800, color: C.ink, lineHeight: 1.1 }}>{label}</div>
      {slot && tex && vo < 0.99 && <div style={{ position: 'absolute', left: x + 190, top: y - 2, width: 100, height: 66, border: `4px dashed ${C.line}`, borderRadius: 14, opacity: lo * (1 - vo) }} />}
      {tex && vo > 0 && (
        <div style={{ position: 'absolute', left: x + 200, top: y - 6, opacity: vo, transform: `translateY(${(1 - vo) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.1 }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      )}
    </>
  );
};

// ---------- answer chips ----------
const CH = ['8', '11', '16', '21', '43'];
type CState = 'right' | 'wrong' | undefined;
const Chips: React.FC<{ x: number; y: number; start?: (i: number) => number; pulse?: (i: number) => number; state?: (i: number) => CState; size?: number }> = ({ x, y, start, pulse, state, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CH.map((v, i) => {
        const st = state?.(i);
        const on = pulse ? pulseAt(f, pulse(i), 26) : 0;
        const bg = st === 'right' ? OK : C.card;
        const col = st === 'right' ? '#fff' : st === 'wrong' ? RED : C.ink;
        const ring = st === 'wrong' ? `0 0 0 5px ${RED}` : on > 0.05 ? `0 0 0 ${6 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        return (
          <div key={v} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: bg, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', boxShadow: ring, color: col, fontSize: size, fontWeight: 900, transform: `scale(${1 + 0.06 * on})` }}>
            <span style={{ color: st === 'right' ? '#fff' : C.muted, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the hook cards (intro, and again at the end of Solution 1) ----------
const HookCards: React.FC<{ x: number; y: number; tOne: number; tTwo: number; nums?: boolean; win?: number }> = ({ x, y, tOne, tTwo, nums, win }) => {
  const f = useCurrentFrame();
  const g = win === undefined ? 0 : ease(f, win, 14);
  const card = (cx: number, t: number, title: string, noun: string, bigs: Big[], num: string, grow: number) => {
    const o = ease(f, t, 12);
    const s = 1 + 0.08 * grow;
    return (
      <g opacity={o} transform={`translate(${cx + 200} ${y + 200 + (1 - o) * 20}) scale(${s}) translate(${-(cx + 200)} ${-(y + 200)})`}>
        <rect x={cx} y={y} width={400} height={400} rx={30} fill={C.card} stroke={grow > 0 ? OK : 'none'} strokeWidth={10 * grow} style={{ filter: 'drop-shadow(0 8px 24px rgba(30,40,80,0.10))' }} />
        <Lbl p={[cx + 200, y + 70]} text={title} color={VIO} size={92} stroke={false} />
        <Lbl p={[cx + 200, y + 150]} text={noun} color={C.ink} size={48} stroke={false} />
        <Cover x={cx + 110} y={y + 195} cell={36} cols={5} bigs={bigs} lw={1.5} />
        {nums && <Lbl p={[cx + 200, y + 352]} text={num} color={OK} size={88} stroke={false} />}
      </g>
    );
  };
  return (
    <>
      {card(x, tOne, 'ONE', 'big square', [{ c: 0, p: 0 }], '8', 0)}
      {card(x + 520, tTwo, 'TWO', 'big squares', [{ c: 0, p: 0 }, { c: 2, p: 1 }], '12', g)}
    </>
  );
};

// =============================== scenes ===============================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Main small={0} />
        <HookCards x={900} y={170} tOne={s(0, 0.16)} tTwo={s(0, 0.34)} />
        <G t={s(0, 0.3)}>
          <Lbl p={[1340, 370]} text="?" color={AMB} size={130} stroke={false} />
        </G>
      </Stage>
      <Pill x={1130} y={620} color={AMB} style={{ opacity: ease(f, s(0, 0.8), 12), fontSize: 52 }}>
        Guess now!
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Main small={0} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 170, width: 880, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        How many ways can we cover this{' '}
        <Mark on={s(1, 0.55)}>
          <Tex tex="3 \times 5" size={56} />
        </Mark>{' '}
        board?
      </div>
      <div style={{ position: 'absolute', left: 900, top: 410, width: 880, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 8) }}>
        Use{' '}
        <Mark on={s(2, 0.12)}>
          <Tex tex="1 \times 1" size={56} />
        </Mark>{' '}
        and{' '}
        <Mark on={s(2, 0.28)}>
          <Tex tex="2 \times 2" size={56} />
        </Mark>{' '}
        squares, with <Mark on={s(2, 0.5)}>no gaps or overlaps</Mark>.
        <div style={{ fontSize: 46, fontWeight: 700, color: C.muted, marginTop: 8 }}>Same-size tiles look alike.</div>
      </div>
      <Chips x={160} y={690} start={(i) => 8 + 2 * i} pulse={(i) => s(3, 0.06 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const k = step(f, [s(1, 0.3), s(1, 0.68)]);
  const bigs: Big[] = k === 1 ? [{ c: 1, p: 0 }] : [];
  return (
    <>
      <Stage>
        <Main small={ease(f, s(1, 0.08), 10)} bigs={bigs} />
        {[0, 1, 2].map((r) => (
          <G key={r} t={s(0, 0.12 + 0.1 * r)}>
            <Lbl p={[BX - 14, BY + (r + 0.5) * CELL]} text={`row ${r + 1}`} color={C.muted} size={44} anchor="end" stroke={false} />
          </G>
        ))}
        {[0, 1, 2, 3, 4].map((c) => (
          <G key={c} t={s(0, 0.4 + 0.05 * c)}>
            <Lbl p={[BX + (c + 0.5) * CELL, BY + 3 * CELL + 42]} text={String(c + 1)} color={C.muted} size={48} stroke={false} />
          </G>
        ))}
      </Stage>
      <H t={s(0, 0.68)}>
        <Tx x={900} y={190} tex="3 \times 5 = \textcolor{#0cc281}{15}" size={96} />
        <Text x={900} y={310} size={46} color={C.muted}>little cells to cover</Text>
      </H>
      <H t={s(2, 0.05)}>
        <div style={{ position: 'absolute', left: 900, top: 420, width: 900, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 28, padding: '24px 36px', fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>
          A covering = where the <span style={{ color: VIO }}>big squares</span> go
        </div>
      </H>
      <Stage>
        <G t={s(2, 0.4)}>
          <Cover x={900} y={650} cell={36} cols={5} bigs={[{ c: 1, p: 0 }]} lw={1.5} />
          <Cover x={1180} y={650} cell={36} cols={5} bigs={[{ c: 3, p: 1 }]} lw={1.5} />
          <Lbl p={[1130, 704]} text="≠" color={C.muted} size={60} stroke={false} />
          <Lbl p={[1130, 800]} text="2 different coverings" color={C.muted} size={36} stroke={false} />
        </G>
      </Stage>
    </>
  );
};

const PauseBoard: React.FC<{ scene: Scene; cols?: number; cell?: number; tex: string; chips?: boolean }> = ({ scene, cols = 5, cell = CELL, tex, chips = true }) => (
  <>
    <Stage>
      <Cover x={BX} y={BY} cell={cell} cols={cols} lw={3} />
    </Stage>
    <Tx x={160} y={570} tex={tex} size={60} />
    <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} />
    {chips && <Chips x={160} y={680} />}
  </>
);

const Pause1: SceneComponent = ({ scene }) => <PauseBoard scene={scene} tex={'\\text{Ways to cover } 3 \\times 5\\,?'} />;

const Sol1One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const t2a = s(2, 0.3);
  const t2b = s(2, 0.62);
  const t3 = [s(3, 0.2), s(3, 0.4), s(3, 0.6), s(3, 0.78)];
  const k = step(f, t3);
  let bigs: Big[] = [];
  let tag: string | undefined;
  if (f >= t2a && f < t2b) { bigs = [{ c: 0, p: 0 }]; tag = 'top'; }
  else if (f >= t2b && f < t3[0]) { bigs = [{ c: 0, p: 1 }]; tag = 'bottom'; }
  else if (f >= t3[0] && f < s(4, 0)) bigs = [{ c: k - 1, p: 0 }];
  const inLine3 = f >= t3[0] && f < s(4, 0);
  const gallery = Array.from({ length: 8 }).map((_, i) => ({ c: i % 4, p: (i < 4 ? 0 : 1) as 0 | 1 }));
  return (
    <>
      <Stage>
        <Main bigs={bigs} tags={tag} />
        <ColNums x={BX} y={BY + 3 * CELL + 42} cell={CELL} n={5} o={ease(f, s(3, 0), 12)} />
        {inLine3 &&
          Array.from({ length: Math.max(0, k - 1) }).map((_, c) => <circle key={c} cx={bx(c) + CELL} cy={BY - 22} r={13} fill={VIO} opacity={0.45} />)}
        <G t={s(3, 0.88)}>
          <BigTile x={bx(4)} y={BY} cell={CELL} red />
          <XMark at={[bx(4) + 160, BY + 120]} opacity={1} />
        </G>
        {gallery.map((g, i) => (
          <G key={i} t={s(4, 0.1 + 0.05 * i)}>
            <Cover x={900 + (i % 4) * 220} y={560 + Math.floor(i / 4) * 140} cell={40} cols={5} bigs={[g]} lw={2} />
          </G>
        ))}
      </Stage>
      <Pill x={900} y={165} color={VIO} style={{ opacity: ease(f, s(0, 0.25), 12), fontSize: 40 }}>
        sort by number of big squares
      </Pill>
      <Tally x={900} y={260} label="0 big:" tex="1" t={s(1, 0.78)} tl={s(0, 0.5)} />
      <Tally x={900} y={350} label="1 big:" tex="8" t={s(4, 0.78)} tl={s(0, 0.55)} />
      <Tally x={900} y={440} label="2 big:" tex="12" t={s(7, 0)} tl={s(0, 0.6)} />
      {inLine3 && (
        <div style={{ position: 'absolute', left: 160, top: 685, opacity: ease(f, t3[0], 8) }}>
          <Tex tex={`\\times ${k}`} size={80} color={GREEN} />
        </div>
      )}
      <H t={s(4, 0.3)}>
        <Tx x={160} y={685} tex="4 \times 2 = 8" size={80} />
      </H>
    </>
  );
};

const Sol1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const band = ease(f, s(1, 0.05), 12) * fadeTo(f, s(3, 0), 0, 10);
  const ver = step(f, [s(6, 0.25), s(6, 0.4), s(6, 0.55), s(6, 0.7)]);
  let bigs: Big[] = [];
  if (f >= s(0, 0.3) && f < s(1, 0.28)) bigs = f < s(1, 0) ? [{ c: 0, p: 0 }, { c: 0, p: 1 }] : [];
  if (f >= s(1, 0.28) && f < s(1, 0.62)) bigs = [{ c: 1, p: 0 }];
  else if (f >= s(1, 0.62) && f < s(2, 0)) bigs = [{ c: 1, p: 1 }];
  else if (f >= s(2, 0) && f < s(2, 0.62)) bigs = [{ c: 0, p: 0 }, { c: 0, p: 1 }];
  else if (f >= s(2, 0.62) && f < s(6, 0.25)) bigs = [{ c: 0, p: 0 }, { c: 2, p: 0 }];
  else if (f >= s(6, 0.25)) {
    const v = Math.max(1, ver) - 1;
    bigs = [{ c: 0, p: (v >> 1) as 0 | 1 }, { c: 2, p: (v & 1) as 0 | 1 }];
  }
  const sparePh = ease(f, s(3, 0.6), 12);
  const spareOut = fadeTo(f, s(6, 0), 0, 10);
  const arr: { b: Big[]; label: string; where: string; spare: number[] }[] = [
    { b: [{ c: 1, p: 0 }, { c: 3, p: 0 }], label: '2 & 4', where: 'left', spare: [0] },
    { b: [{ c: 0, p: 0 }, { c: 3, p: 0 }], label: '1 & 4', where: 'middle', spare: [2] },
    { b: [{ c: 0, p: 0 }, { c: 2, p: 0 }], label: '1 & 3', where: 'right', spare: [4] },
  ];
  const tbs: [0 | 1, 0 | 1][] = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const overlapT = s(2, 0.2);
  const showOverlap = bigs.length === 2 && bigs[0].c === 0 && bigs[1].c === 0;
  return (
    <>
      <Stage>
        <defs>
          <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={16} height={16} fill="rgba(239,67,67,0.25)" />
            <line x1={0} y1={0} x2={0} y2={16} stroke={RED} strokeWidth={6} />
          </pattern>
        </defs>
        <Main bigs={bigs} />
        {showOverlap && <rect x={BX} y={BY + CELL} width={2 * CELL} height={CELL} fill="url(#hatch)" opacity={ease(f, f < s(2, 0) ? s(0, 0.3) : overlapT, 8)} />}
        {band > 0 && <rect x={BX} y={BY + CELL} width={5 * CELL} height={CELL} fill="rgba(245,159,10,0.2)" stroke={AMB} strokeWidth={8} opacity={band} />}
        {showOverlap && f >= overlapT && f < s(2, 0.62) && <XMark at={[BX + CELL, BY + 1.5 * CELL]} size={70} opacity={pulseAt(f, overlapT, 30) + 0.25} />}
        <G t={s(0, 0.5)} out={s(1, 0)}>
          <Lbl p={[840, 290]} text="?" color={VIO} size={130} stroke={false} />
        </G>
        <G t={s(3, 0.15)} out={s(6, 0)}>
          <Bracket x1={bx(0) + 6} x2={bx(4) - 6} y={BY + 3 * CELL + 36} />
          <Lbl p={[bx(2), BY + 3 * CELL + 82]} text="4 columns used" size={48} stroke={false} />
        </G>
        {sparePh > 0 && (
          <g opacity={sparePh * spareOut}>
            <rect x={bx(4)} y={BY} width={CELL} height={3 * CELL} fill="rgba(60,131,246,0.16)" />
            <rect x={bx(4) + 2} y={BY + 2} width={CELL - 4} height={3 * CELL - 4} fill="none" stroke={BLU} strokeWidth={6} strokeDasharray="20 13" />
          </g>
        )}
        <G t={s(3, 0.65)} out={s(6, 0)}>
          <Lbl p={[bx(4) + CELL / 2, BY + 3 * CELL + 82]} text="spare" color={BLU} size={48} stroke={false} />
        </G>
        {[1, 3].map((c, i) => (
          <G key={c} t={s(4, 0.3 + 0.3 * i)} out={s(5, 0)}>
            <rect x={bx(c) + 2} y={BY + 2} width={CELL - 4} height={3 * CELL - 4} fill="rgba(239,67,67,0.14)" stroke={RED} strokeWidth={6} strokeDasharray="20 13" />
            <XMark at={[bx(c) + CELL / 2, BY + 1.5 * CELL]} size={50} opacity={1} />
          </G>
        ))}
        {arr.map((a, i) => (
          <G key={i} t={s(5, 0.22 + 0.2 * i)} out={s(8, 0)}>
            <Cover x={900 + i * 230} y={400} cell={40} cols={5} bigs={a.b} spare={a.spare} lw={2} />
            <Lbl p={[1000 + i * 230, 540]} text={a.label} size={44} stroke={false} />
            <Lbl p={[1000 + i * 230, 584]} text={`spare ${a.where}`} color={BLU} size={32} stroke={false} />
          </G>
        ))}
        {tbs.map(([a, b], i) => (
          <G key={i} t={s(6, 0.25 + 0.15 * i)} out={s(7, 0)}>
            <Cover x={900 + i * 190} y={625} cell={32} cols={5} bigs={[{ c: 0, p: a }, { c: 2, p: b }]} lw={1.5} />
          </G>
        ))}
        <HookCards x={920} y={190} tOne={s(8, 0.1)} tTwo={s(8, 0.3)} nums win={s(8, 0.62)} />
      </Stage>
      <Tally x={900} y={165} label="0 big:" tex="1" t={s(0, 0)} out={s(8, 0)} slot={false} />
      <Tally x={900} y={240} label="1 big:" tex="8" t={s(0, 0)} out={s(8, 0)} slot={false} />
      <Tally x={900} y={315} label="2 big:" tex="12" t={s(7, 0.6)} tl={s(0, 0)} out={s(8, 0)} />
      <H t={s(4, 0.5)} out={s(5, 0)}>
        <Text x={900} y={450} w={900} size={46} weight={800} color={RED}>a lone column is too thin</Text>
      </H>
      <H t={s(5, 0.85)} out={s(8, 0)}>
        <Text x={1610} y={450} w={260} size={56} weight={900} color={GREEN}>3 ways</Text>
      </H>
      <H t={s(6, 0.5)} out={s(7, 0)}>
        <Tx x={900} y={745} tex="2 \times 2 = 4" size={64} />
      </H>
      <H t={s(7, 0.1)} out={s(8, 0)}>
        <Tx x={900} y={640} tex="3 \times 4 = 12" size={80} color={GREEN} />
      </H>
      <H t={s(8, 0.05)}>
        <Text x={1330} y={240} w={140} size={64} weight={900} color={C.muted} align="center">vs</Text>
      </H>
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const three = step(f, [s(0, 0.2), s(0, 0.34), s(0, 0.48)]);
  const all: Big[] = [{ c: 0, p: 0 }, { c: 2, p: 0 }];
  const bigs: Big[] = f < s(1, 0) ? all.slice(0, Math.min(2, three)) : [];
  const reveal = s(1, 0.84);
  const r = ease(f, reveal, 12);
  return (
    <>
      <Stage>
        <Main bigs={bigs} />
        <G t={s(0, 0.5)} out={s(1, 0)}>
          <BigTile x={bx(4)} y={BY} cell={CELL} red />
        </G>
        <G t={s(0, 0.74)} out={s(1, 0)}>
          <XMark at={[bx(4) + 160, BY + 120]} opacity={1} />
        </G>
      </Stage>
      <H t={s(0, 0.6)} out={s(1, 0)}>
        <Tx x={940} y={260} tex="3 \times 2 = 6 > 5" size={88} />
        <Text x={940} y={390} w={880} size={50} color={RED}>6 columns needed, only 5</Text>
      </H>
      <H t={s(1, 0.08)}>
        <div style={{ position: 'absolute', left: 900, top: 290, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="1 + 8 + 12 =" size={88} />
          <div style={{ opacity: ease(f, s(1, 0.6), 10) }}>
            <Tex tex="21" size={88} color={r > 0.5 ? OK : C.ink} />
          </div>
        </div>
      </H>
      <Answer x={1640} y={560} value="D" start={reveal} chime={CHIME} />
      <Chips x={160} y={690} state={(i) => (i === 3 && r > 0.5 ? 'right' : undefined)} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const C70 = 70;
  const stripN = Math.max(1, step(f, [s(0, 0.15), s(0, 0.3), s(0, 0.45), s(0, 0.6), s(0, 0.75)]));
  const Y1 = 250;
  const Y2 = 570;
  // long board states
  const big = f >= s(5, 0.25) && f < s(7, 0) + 9999;
  const bottom = f >= s(5, 0.62) && !(f >= s(6, 0) && f < s(6, 0.5));
  const bigsL: Big[] = big ? [{ c: 0, p: (bottom ? 1 : 0) as 0 | 1 }] : [];
  const br1 = f >= s(4, 0) && f < s(5, 0);
  const br2 = f >= s(5, 0);
  const forced = ease(f, s(6, 0.2), 12);
  const leftoverRow = bottom ? 0 : 2;
  const smallL = (c: number, r: number) => {
    if (br1) return c === 0 ? ease(f, s(4, 0.1) + r * 4, 10) : 0;
    if (br2) return c <= 1 && r === leftoverRow ? forced : 0;
    return 0;
  };
  return (
    <>
      <Stage>
        <G t={0}>
          <Pill x={0} y={0} color={VIO} style={{ display: 'none' }}>x</Pill>
        </G>
        {/* the teaser strip */}
        <G out={s(1, 0)}>
          <Cover x={160} y={Y1} cell={C70} cols={stripN} lw={2} />
        </G>
        {/* 3x1 */}
        <G t={s(1, 0.3)}>
          <Cover x={160} y={Y1} cell={C70} cols={1} lw={2} />
          <Lbl p={[310, Y1 + 3 * C70 + 40]} text="3×1:" size={48} stroke={false} anchor="end" />
          <Lbl p={[330, Y1 + 3 * C70 + 40]} text="1 way" color={GREEN} size={48} stroke={false} anchor="start" />
        </G>
        {/* 3x2 trio */}
        {[[], [{ c: 0, p: 0 }], [{ c: 0, p: 1 }]].map((b, i) => (
          <G key={i} t={s(2, 0.3 + 0.2 * i)}>
            <Cover x={520 + i * 180} y={Y1} cell={C70} cols={2} bigs={b as Big[]} lw={2} />
          </G>
        ))}
        <G t={s(2, 0.88)}>
          <Lbl p={[670, Y1 + 3 * C70 + 40]} text="3×2:" size={48} stroke={false} anchor="end" />
          <Lbl p={[690, Y1 + 3 * C70 + 40]} text="3 ways" color={GREEN} size={48} stroke={false} anchor="start" />
        </G>
        {/* long board */}
        <G t={s(3, 0.05)}>
          <Cover x={160} y={Y2} cell={C70} cols={5} bigs={bigsL} small={smallL} lw={2} />
        </G>
        <G t={s(3, 0.5)}>
          <rect x={162} y={Y2 + 2} width={C70 - 4} height={3 * C70 - 4} fill="none" stroke={GREEN} strokeWidth={7} strokeDasharray="16 10" rx={6} />
        </G>
        {br1 && (
          <G t={s(4, 0.35)}>
            <rect x={160 + C70} y={Y2} width={4 * C70} height={3 * C70} fill={C.primarySoft} stroke={GREEN} strokeWidth={5} strokeDasharray="14 9" />
            <Lbl p={[160 + 3 * C70, Y2 + 1.5 * C70]} text="1 shorter" size={44} />
          </G>
        )}
        {br2 && f >= s(6, 0.45) && (
          <G t={s(6, 0.45)}>
            <rect x={160 + 2 * C70} y={Y2} width={3 * C70} height={3 * C70} fill={C.primarySoft} stroke={GREEN} strokeWidth={5} strokeDasharray="14 9" />
            <Lbl p={[160 + 3.5 * C70, Y2 + 1.5 * C70]} text="2 shorter" size={42} />
          </G>
        )}
      </Stage>
      <Pill x={160} y={150} color={GREEN} style={{ opacity: ease(f, s(0, 0.2), 12), fontSize: 40 }}>grow the board</Pill>
      <H t={s(5, 0.7)}>
        <Text x={620} y={660} w={500} size={52} weight={900} color={VIO}>2 choices</Text>
      </H>
      <H t={s(6, 0.25)}>
        <Text x={620} y={730} w={500} size={52} weight={900} color={GREEN}>forced</Text>
      </H>
      <H t={s(7, 0.2)}>
        <Tx x={1180} y={300} tex={'\\text{ways} = (\\text{1 shorter})'} size={60} />
        <Tx x={1180} y={400} tex={'\\;+\\; 2 \\times (\\text{2 shorter})'} size={60} />
      </H>
    </>
  );
};

const Sol2Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const X = (i: number) => 160 + i * 215;
  const Y = 270;
  const vals = [1, 3, 5, 11, 21];
  const shown = (i: number) => (i < 2 ? 0 : s(i - 2, 0.62));
  const eq = ['3 + 2 \\times 1 = ', '5 + 2 \\times 3 = ', '11 + 2 \\times 5 = '];
  const curve = (a: number, b: number, dy: number) => `M ${X(a) + 95} ${Y + 130} Q ${(X(a) + X(b)) / 2 + 95} ${Y + 130 + dy} ${X(b) + 95} ${Y + 130}`;
  return (
    <>
      <Stage>
        {vals.map((v, i) => {
          const t = shown(i);
          const o = i < 2 ? 1 : ease(f, t, 12);
          const last = i === 4 && f >= s(2, 0.62);
          return (
            <g key={i}>
              <Lbl p={[X(i) + 95, 215]} text={`3×${i + 1}`} color={C.muted} size={48} stroke={false} />
              <rect x={X(i)} y={Y} width={190} height={130} rx={22} fill={C.card} stroke={last ? OK : C.line} strokeWidth={last ? 8 : 4} />
              <Lbl p={[X(i) + 95, Y + 68]} text={String(v)} color={last ? OK : GREEN} size={76} stroke={false} />
              {i >= 2 && <rect x={X(i)} y={Y} width={190} height={130} rx={22} fill={C.bg} opacity={1 - o} />}
            </g>
          );
        })}
        {[0, 1, 2].map((k) => {
          const i = k + 2;
          const t = s(k, 0.12);
          return (
            <G key={k} t={t} out={s(k + 1, 0)}>
              <path d={curve(i - 1, i, 80)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
              <path d={curve(i - 2, i, 150)} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
              <Lbl p={[(X(i - 1) + X(i)) / 2 + 95, Y + 195]} text="+" size={52} stroke={false} />
              <Lbl p={[(X(i - 2) + X(i)) / 2 + 95, Y + 252]} text="×2" color={VIO} size={52} stroke={false} />
            </G>
          );
        })}
      </Stage>
      {[0, 1, 2].map((k) => (
        <H key={k} t={s(k, 0.1)} out={s(k + 1, 0)}>
          <div style={{ position: 'absolute', left: 160, top: 560, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
            <Tex tex={eq[k]} size={80} />
            <div style={{ opacity: ease(f, s(k, 0.62), 10) }}>
              <Tex tex={String(vals[k + 2])} size={80} color={GREEN} />
            </div>
          </div>
        </H>
      ))}
      <H t={s(2, 0.8)}>
        <div style={{ position: 'absolute', left: 1230, top: 280, display: 'flex', alignItems: 'center', gap: 16, fontSize: 46, fontWeight: 900, color: GREEN }}>
          <svg width={54} height={54} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={GREEN} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          matches Solution 1
        </div>
      </H>
      <H t={s(3, 0.1)}>
        <Pill x={160} y={720} color={GREEN} style={{ fontSize: 50 }}>long board? use the rule</Pill>
      </H>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cur = f < s(1, 0) ? 0 : f < s(2, 0) ? 1 : f < s(4, 0) ? 2 : f < s(5, 0) ? 4 : -1;
  const st = (i: number): CState => (i === 3 ? 'right' : i === cur ? 'wrong' : undefined);
  const eight = Array.from({ length: 8 }).map((_, i) => ({ c: i % 4, p: (i < 4 ? 0 : 1) as 0 | 1 }));
  const CX = (i: number) => 520 + i * 220;
  const red = [1, 2, 4, 8, 16];
  const tru = [1, 3, 5, 11, 21];
  const showCard = cur !== -1;
  return (
    <>
      <Chips x={150} y={150} state={st} />
      {showCard && <div style={{ position: 'absolute', left: 150, top: 270, width: 1620, height: 490, background: C.card, borderRadius: 30, borderLeft: `16px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }} />}
      <Stage>
        {/* A */}
        <G t={s(0, 0.1)} out={s(1, 0)}>
          {eight.map((g, i) => (
            <G key={i} t={s(0, 0.12 + 0.03 * i)}>
              <Cover x={210 + (i % 4) * 200} y={320 + Math.floor(i / 4) * 130} cell={36} cols={5} bigs={[g]} lw={1.5} />
            </G>
          ))}
        </G>
        {/* B */}
        <G t={s(1, 0.1)} out={s(2, 0)}>
          <Cover x={210} y={340} cell={70} cols={5} lw={2} />
          <Lbl p={[385, 600]} text="3×5" color={C.muted} size={52} stroke={false} />
          <Cover x={700} y={340} cell={70} cols={4} lw={2} />
          <rect x={700 + 4 * 70 + 2} y={342} width={66} height={206} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
          <Lbl p={[840, 600]} text="3×4:" color={RED} size={60} stroke={false} anchor="end" />
          <Lbl p={[860, 600]} text="11" color={RED} size={60} stroke={false} anchor="start" />
        </G>
        {/* C */}
        <G t={s(2, 0.1)} out={s(3, 0)}>
          {[[], [{ c: 0, p: 0 }], [{ c: 0, p: 1 }]].map((b, i) => (
            <Cover key={i} x={210 + i * 200} y={340} cell={70} cols={2} bigs={b as Big[]} lw={2} />
          ))}
        </G>
        <G t={s(2, 0.6)} out={s(3, 0)}>
          <XMark at={[280, 445]} size={90} opacity={1} />
          <Lbl p={[930, 445]} text="only 2 ways? ✗" color={RED} size={60} stroke={false} anchor="start" />
        </G>
        {/* E */}
        <G t={s(4, 0.1)} out={s(5, 0)}>
          <Cover x={210} y={340} cell={70} cols={6} lw={2} />
          <rect x={210 + 5 * 70 + 2} y={342} width={66} height={206} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
          <Lbl p={[420, 600]} text="3×6" color={RED} size={60} stroke={false} />
        </G>
        {/* chain */}
        <G t={s(3, 0.1)} out={s(4, 0)}>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <Lbl p={[CX(i), 340]} text={`3×${i + 1}`} color={C.muted} size={44} stroke={false} />
              <Lbl p={[CX(i), 420]} text={String(red[i])} color={RED} size={72} stroke={false} />
              <Lbl p={[CX(i), 520]} text={String(tru[i])} color={GREEN} size={72} stroke={false} />
            </g>
          ))}
          <Lbl p={[330, 420]} text="wrong" color={RED} size={44} stroke={false} />
          <Lbl p={[330, 520]} text="true" color={GREEN} size={44} stroke={false} />
        </G>
      </Stage>
      <H t={s(0, 0.45)} out={s(1, 0)}>
        <Tx x={1100} y={330} tex={'\\text{0 big}: 1 \\quad\\text{(left out)}'} size={52} color={C.muted} />
        <Tx x={1100} y={420} tex={'\\text{2 big}: 12 \\quad\\text{(left out)}'} size={52} color={C.muted} />
        <Text x={1100} y={520} w={600} size={52} weight={900} color={RED}>cases left out</Text>
      </H>
      <H t={s(1, 0.5)} out={s(2, 0)}>
        <Text x={1100} y={380} w={620} size={52} weight={800}>one column short</Text>
      </H>
      <H t={s(3, 0.5)} out={s(4, 0)}>
        <Tx x={260} y={620} tex={'2 + 2 \\times 1 = 4'} size={52} color={RED} />
        <Tx x={760} y={620} tex={'4 + 2 \\times 2 = 8'} size={52} color={RED} />
        <Tx x={1260} y={620} tex={'8 + 2 \\times 4 = 16'} size={52} color={RED} />
      </H>
      <H t={s(4, 0.5)} out={s(5, 0)}>
        <Tx x={760} y={420} tex={'21 + 2 \\times 11 = 43'} size={64} />
      </H>
      <H t={s(5, 0.05)}>
        <div style={{ position: 'absolute', left: 150, top: 330, width: 1620, background: C.card, border: `8px solid ${GREEN}`, borderRadius: 32, padding: '50px 60px', fontSize: 66, fontWeight: 900, textAlign: 'center', lineHeight: 1.25 }}>
          Check your rule on the <span style={{ color: GREEN }}>tiniest boards</span> first.
        </div>
      </H>
    </>
  );
};

// ---------- variant ----------
const Board7: React.FC<{ y?: number }> = ({ y = 200 }) => (
  <Stage>
    <Cover x={160} y={y} cell={100} cols={7} lw={3} />
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board7 />
      <H t={s(0, 0.4)}>
        <Tx x={960} y={230} tex="3 \times 7" size={110} />
      </H>
      <H t={s(1, 0.1)}>
        <Text x={900} y={420} w={900} size={80} weight={900} color={VIO}>How many ways?</Text>
      </H>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board7 />
    <Tx x={160} y={540} tex={'\\text{Ways to cover } 3 \\times 7\\,?'} size={60} />
    <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} />
  </>
);

const PAIRS: [number, number][] = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 5]];
const TRIPLES: number[][] = [[0, 2, 4], [0, 2, 5], [0, 3, 5], [1, 3, 5]];

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const TX = (i: number) => 160 + i * 125;
  const vals = [1, 3, 5, 11, 21, 43, 85];
  const reveal7 = s(1, 0.83);
  const r7 = ease(f, reveal7, 12);
  const six = ease(f, s(0, 0.62), 12);
  const k = step(f, [0, 1, 2, 3, 4, 5].map((j) => s(2, 0.3 + 0.1 * j)));
  const pj = step(f, PAIRS.map((_, j) => s(3, 0.22 + 0.06 * j)));
  const board: Big[] =
    f >= s(2, 0.3) && f < s(3, 0) ? [{ c: Math.max(0, k - 1), p: 0 }] : f >= s(3, 0.22) && f < s(5, 0) && pj > 0 ? PAIRS[pj - 1].flatMap((c) => [{ c, p: 0 as 0 | 1 }]) : [];
  const spare = f >= s(3, 0.22) && f < s(5, 0) && pj > 0 ? [0, 1, 2, 3, 4, 5, 6].filter((c) => !PAIRS[pj - 1].some((b) => c === b || c === b + 1)) : [];
  const TY = 190;
  return (
    <>
      <Stage>
        {vals.map((v, i) => {
          const o = i < 5 ? 1 : i === 5 ? six : r7;
          const last = i === 6;
          return (
            <g key={i}>
              <Lbl p={[TX(i) + 55, TY]} text={`3×${i + 1}`} color={C.muted} size={44} stroke={false} />
              <rect x={TX(i)} y={TY + 40} width={110} height={100} rx={18} fill={C.card} stroke={last && r7 > 0.5 ? OK : C.line} strokeWidth={last && r7 > 0.5 ? 7 : 4} />
              <g opacity={o}>
                <Lbl p={[TX(i) + 55, TY + 92]} text={String(v)} color={last ? OK : GREEN} size={56} stroke={false} />
              </g>
            </g>
          );
        })}
        <G t={s(2, 0)} out={s(5, 0)}>
          <Cover x={160} y={560} cell={60} cols={7} bigs={board} spare={spare} lw={2} />
        </G>
        <G t={s(3, 0.15)} out={s(5, 0)}>
          <Lbl p={[660, 525]} text="start columns of the 2 big squares" color={C.muted} size={34} anchor="start" stroke={false} />
        </G>
        <G t={s(5, 0.15)} out={s(7, 0)}>
          <Lbl p={[160, 510]} text="start columns of the 3 big squares" color={C.muted} size={34} anchor="start" stroke={false} />
        </G>
        {/* chips of start-column pairs */}
        {PAIRS.map(([a, b], j) => (
          <G key={j} t={s(3, 0.22 + 0.06 * j)} out={s(5, 0)}>
            <rect x={660 + (j % 5) * 150} y={560 + Math.floor(j / 5) * 80} width={136} height={64} rx={16} fill={C.card} stroke={VIO} strokeWidth={4} />
            <Lbl p={[660 + (j % 5) * 150 + 68, 560 + Math.floor(j / 5) * 80 + 34]} text={`${a + 1}&${b + 1}`} size={44} stroke={false} />
          </G>
        ))}
        {/* three big squares: four places */}
        {TRIPLES.map((t, i) => (
          <G key={i} t={s(5, 0.25 + 0.15 * i)} out={s(7, 0)}>
            <Cover x={160 + i * 290} y={540} cell={36} cols={7} bigs={t.map((c) => ({ c, p: 0 as 0 | 1 }))} spare={[0, 1, 2, 3, 4, 5, 6].filter((c) => !t.some((b) => c === b || c === b + 1))} lw={1.5} />
            <Lbl p={[160 + i * 290 + 126, 690]} text={t.map((c) => c + 1).join(',')} size={44} stroke={false} />
          </G>
        ))}
      </Stage>
      <Sequence from={reveal7} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 160, top: 385, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <Tex tex="43 + 2 \times 21 =" size={72} />
          <div style={{ opacity: r7 }}>
            <Tex tex="85" size={72} color={OK} />
          </div>
        </div>
      </H>
      <Tally x={1100} y={190} label="0 big:" tex="1" t={s(2, 0.15)} slot={false} />
      <Tally x={1100} y={275} label="1 big:" tex={'6 \\times 2 = 12'} t={s(2, 0.88)} slot={false} />
      <Tally x={1100} y={360} label="2 big:" tex={'10 \\times 4 = 40'} t={s(4, 0.7)} slot={false} />
      <Tally x={1100} y={445} label="3 big:" tex={'4 \\times 8 = 32'} t={s(6, 0.85)} slot={false} />
      <H t={s(2, 0.45)} out={s(3, 0)}>
        <Tx x={620} y={640} tex={`\\times ${Math.max(1, k)}`} size={80} color={GREEN} />
      </H>
      <H t={s(3, 0.92)} out={s(5, 0)}>
        <Text x={1500} y={600} w={300} size={80} weight={900} color={GREEN}>10</Text>
      </H>
      <H t={s(4, 0.2)} out={s(5, 0)}>
        <Tx x={660} y={715} tex={'2 \\times 2 = 4 \\text{ each}'} size={56} />
      </H>
      <H t={s(5, 0.88)} out={s(7, 0)}>
        <Text x={1350} y={560} w={450} size={64} weight={900} color={GREEN}>4 places</Text>
      </H>
      <H t={s(6, 0.1)} out={s(7, 0)}>
        <Tx x={160} y={745} tex={'2 \\times 2 \\times 2 = 8'} size={60} />
      </H>
      <H t={s(6, 0.6)} out={s(7, 0)}>
        <Tx x={760} y={745} tex={'4 \\times 8 = 32'} size={60} />
      </H>
      <H t={s(7, 0.12)}>
        <Tx x={160} y={580} tex={'1 + 12 + 40 + 32 = 85'} size={84} />
        <div style={{ position: 'absolute', left: 160, top: 710, display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 900, color: GREEN }}>
          <svg width={54} height={54} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={GREEN} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          same as the rule!
        </div>
      </H>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rows = [
    { y: 190, text: 'Sort by how many big squares.', color: VIO },
    { y: 370, text: "On 3 rows, big squares can't share a column, so they sit side by side.", color: AMB },
    { y: 550, text: 'Each big square picks top or bottom: multiply.', color: GREEN },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: r.y, width: 1680, height: 150, background: C.card, borderRadius: 28, borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 40px 0 300px', fontSize: 50, fontWeight: 900, lineHeight: 1.2, color: C.ink, ...fadeUp(f, s(i, 0.1)) }}>
          {r.text}
        </div>
      ))}
      <Stage>
        <G t={s(0, 0.2)}>
          <Cover x={170} y={211} cell={36} cols={5} bigs={[{ c: 1, p: 0 }]} lw={1.5} />
        </G>
        <G t={s(1, 0.2)}>
          <Cover x={170} y={391} cell={36} cols={5} bigs={[{ c: 0, p: 0 }, { c: 2, p: 1 }]} lw={1.5} />
          <rect x={170} y={391 + 36} width={180} height={36} fill="rgba(245,159,10,0.25)" stroke={AMB} strokeWidth={4} />
        </G>
      </Stage>
      <H t={s(2, 0.2)}>
        <Tx x={170} y={575} tex={'\\times\\, 2'} size={84} color={GREEN} />
      </H>
      <SignOff start={at(scene, 3, 0.1)} text="Happy tiling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-one': Sol1One,
  'sol1-two': Sol1Two,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  'sol2-table': Sol2Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3x5 board, one big square placed, a "?" ghost for the second. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[
      <span key="a"><span style={{ color: VIO }}>ONE</span> big</span>,
      'square or',
      <span key="c" style={{ color: VIO }}>TWO?</span>,
    ]}
  >
    <svg viewBox="0 0 640 420" style={{ width: '100%', height: '100%' }}>
      <Cover x={20} y={30} cell={120} cols={5} lw={4} bigs={[{ c: 0, p: 0 }, { c: 3, p: 1, ghost: true }]} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
