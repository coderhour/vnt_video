import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-hundred-cube-remainders';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const RED = '#d62f2f';
const GREEN_T = '#119c47';
const VIO_T = '#5b3fe0';
const COLS = ['#7b61ff', '#0cc281', '#f59e0b', '#3b82f6'];
const COLT = ['#5b3fe0', '#0a9a66', '#c27a00', '#2563eb'];
const COLBG = ['rgba(123,97,255,0.14)', 'rgba(12,194,129,0.16)', 'rgba(245,158,11,0.18)', 'rgba(59,130,246,0.15)'];
const FORM = ['3m+1', '5m+3', '7m+6', 'm+1'];
const STEP = [3, 5, 7, 1];
const VAL = (m: number, c: number) => [1 + 3 * m, 3 + 5 * m, 6 + 7 * m, 1 + m][c];
const SUM = (m: number) => 16 * m + 11;
const CH = ['4950', '5050', '5075', '5100', '5125'];

// ---------- small UI pieces ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, at: a, size = 38, color = C.muted, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12) }}>{children}</Text>;
};
const Chip: React.FC<{ x: number; y: number; w?: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, at: a, bg = C.violet, color = '#fff', border, size = 40, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: h ? 28 : 999, padding: h ? 0 : '6px 28px', fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; at: number; border?: string; bg?: string; dim?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, at: a, border = C.line, bg = C.card, dim = 1, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `6px solid ${border}`, borderRadius: 24, boxSizing: 'border-box', opacity: dim, transform: `scale(${Math.min(1.05, s)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Fades its children out from frame `from`. */
const FadeOut: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, from, 12);
  if (o <= 0) return null;
  return <div style={{ opacity: o }}>{children}</div>;
};

/** The five answer chips. `st(i)` marks a chip: win (green), bad (red ✗ + tag), slip (amber + tag). */
type Mk = { kind: 'win' | 'bad' | 'slip'; at: number; tag?: string };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; st?: (i: number) => Mk | undefined }> = ({ x, y, start, st }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const m = st?.(i);
        const on = m !== undefined && f >= m.at ? m : undefined;
        const bg = on?.kind === 'win' ? C.green : on?.kind === 'bad' ? '#fde8e8' : on?.kind === 'slip' ? '#fff1d6' : C.card;
        const fg = on?.kind === 'win' ? '#fff' : on?.kind === 'bad' ? RED : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, start(i), 10) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: bg, color: fg, borderRadius: 18, padding: '6px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: on?.kind === 'bad' ? `4px solid ${RED}` : on?.kind === 'slip' ? '4px solid #e8a21b' : '4px solid transparent', transform: on ? `scale(${Math.min(1.06, pop(f, on.at))})` : undefined }}>
              <span style={{ color: on?.kind === 'win' ? '#fff' : C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={50} />
              {on?.kind === 'bad' && <span style={{ fontSize: 50, fontWeight: 900, color: RED, marginLeft: 4 }}>✗</span>}
            </div>
            {on?.tag && <div style={{ position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', fontSize: 32, fontWeight: 900, color: on.kind === 'slip' ? '#b27400' : RED, whiteSpace: 'nowrap' }}>{on.tag}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the remainder table ----------
type Geo = { lx: number; cx0: number; pitch: number; w: number; sx: number | null; hdrSize: number; valSize: number };
const G1: Geo = { lx: 50, cx0: 190, pitch: 195, w: 185, sx: 970, hdrSize: 40, valSize: 52 };
const GSTART: Geo = { lx: 880, cx0: 1020, pitch: 200, w: 190, sx: null, hdrSize: 40, valSize: 52 };
const G2: Geo = { lx: 1200, cx0: 1330, pitch: 146, w: 138, sx: null, hdrSize: 38, valSize: 48 };
const HY = 118;
const RH = 84;
const rowY = (slot: number) => 190 + slot * 96;
const cellX = (g: Geo, c: number) => g.cx0 + c * g.pitch;

type TRow = { m: number; slot: number; at: number; sumAt?: number; hideCells?: boolean };
const RTable: React.FC<{ g: Geo; rows: TRow[]; headAt?: number; hdrForm?: (c: number) => number | undefined; sumHeadAt?: number; sumHead?: string; showN?: boolean; gapAt?: number; dim?: { col: number; from: number; to: number }; cellsFrom?: (m: number, c: number) => number }> = ({ g, rows, headAt = 0, hdrForm, sumHeadAt, sumHead = 'row sum', showN = true, gapAt, dim, cellsFrom }) => {
  const f = useCurrentFrame();
  const dimOn = dim ? ease(f, dim.from, 10) * (1 - ease(f, dim.to, 10)) : 0;
  return (
    <>
      {range(4).map((c) => {
        const fa = hdrForm?.(c);
        const form = fa !== undefined && f >= fa;
        return (
          <div key={c} style={{ position: 'absolute', left: cellX(g, c), top: HY, width: g.w, height: 56, borderRadius: 16, background: COLS[c], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.hdrSize, fontWeight: 900, whiteSpace: 'nowrap', transform: form ? `scale(${Math.min(1.1, pop(f, fa!))})` : undefined, ...fadeUp(f, headAt, 10) }}>
            {form ? <span style={{ fontSize: g.hdrSize + 10 }}>{FORM[c]}</span> : g === G2 ? `4m+${c + 1}` : `n=4m+${c + 1}`}
          </div>
        );
      })}
      {g.sx !== null && sumHeadAt !== undefined && (
        <div style={{ position: 'absolute', left: g.sx, top: HY, width: 200, height: 56, borderRadius: 16, background: C.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, sumHeadAt, 10) }}>{sumHead}</div>
      )}
      {rows.map((r) => (
        <div key={r.m}>
          <div style={{ position: 'absolute', left: g.lx, top: rowY(r.slot), width: g.cx0 - g.lx - 10, height: RH, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, r.at, 10) }}>m={r.m}</div>
          {!r.hideCells &&
            range(4).map((c) => {
              const a = cellsFrom ? cellsFrom(r.m, c) : r.at + c * 3;
              return (
                <div key={c} style={{ position: 'absolute', left: cellX(g, c), top: rowY(r.slot), width: g.w, height: RH, borderRadius: 18, background: COLBG[c], boxSizing: 'border-box', ...fadeUp(f, a, 12), opacity: ease(f, a, 12) * (dim && dim.col !== c ? 1 - 0.65 * dimOn : 1) }}>
                  {showN && <div style={{ position: 'absolute', left: 12, top: 6, fontSize: 28, fontWeight: 800, color: C.muted }}>n={4 * r.m + c + 1}</div>}
                  <div style={{ position: 'absolute', left: 0, right: 0, top: showN ? 18 : 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.valSize, fontWeight: 900, color: COLT[c] }}>{VAL(r.m, c)}</div>
                </div>
              );
            })}
          {g.sx !== null && r.sumAt !== undefined && (
            <div style={{ position: 'absolute', left: g.sx, top: rowY(r.slot), width: 200, height: RH, borderRadius: 18, background: '#fff', border: `4px solid ${C.ink}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.06, pop(f, r.sumAt))})`, opacity: f < r.sumAt ? 0 : 1 }}>
              {SUM(r.m)}
            </div>
          )}
        </div>
      ))}
      {gapAt !== undefined && (
        <div style={{ position: 'absolute', left: g.cx0, width: 4 * g.pitch - 10 + (g.sx !== null ? 210 : 0), top: rowY(4), height: RH, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: `${RH}px`, ...fadeUp(f, gapAt, 10) }}>⋮</div>
      )}
    </>
  );
};

/** "+k" pills on the boundary between row slots a and b of column c (c = 4 → the row-sum column). */
const StepPill: React.FC<{ g: Geo; c: number; a: number; b: number; at: number; small?: boolean }> = ({ g, c, a: _a, b, at: a, small }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  const sum = c === 4;
  const x = sum ? (g.sx ?? 0) + 200 - 100 : cellX(g, c) + g.w - 80;
  return (
    <div style={{ position: 'absolute', left: x, top: rowY(b) - 28, width: sum ? 96 : 76, height: 42, borderRadius: 999, background: sum ? C.ink : COLS[c], color: '#fff', fontSize: small ? 28 : 32, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(30,40,80,0.25)', transform: `scale(${Math.min(1.1, s)})`, opacity: small ? 0.9 : 1 }}>
      {sum ? '+16' : `+${STEP[c]}`}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const p = ease(f, L(1, 0.05), 14);
  const sc = 1 - 0.62 * p;
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 400, width: 1620, height: 360, background: C.card, borderRadius: 32, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', ...fadeUp(f, 0, 8) }} />
      <TX x={230} y={455} at={2} tex={tx`r(n)=\text{remainder of } n^3 \div (2n+1)`} size={66} />
      <TX x={230} y={590} at={6} tex={tx`r(1)+r(2)+\cdots+r(100)=\,?`} size={66} />
      {f >= 12 && (
        <div style={{ position: 'absolute', left: 560 + p * 880, top: 110 + p * 150, transform: `rotate(-6deg) scale(${Math.min(1.1, pop(f, 12)) * sc})`, transformOrigin: 'left top', display: 'flex', alignItems: 'center', gap: 26 }}>
          <div style={{ border: `14px solid ${RED}`, color: RED, borderRadius: 30, padding: '0 46px', fontSize: 170, fontWeight: 900, lineHeight: '210px', background: 'rgba(255,255,255,0.9)', whiteSpace: 'nowrap' }}>5050?</div>
          <div style={{ width: 190, height: 190, borderRadius: '50%', background: RED, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1, opacity: ease(f, 24, 8) }}>✗</div>
        </div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 125, width: 1740, height: 440, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '34px 50px', opacity: ease(f, 0, 8) }}>
        <div style={{ ...fadeUp(f, 4), fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>
          For each positive integer <Tex tex="n" size={48} />, let <Tex tex="r(n)" size={48} /> be the remainder when <Tex tex="n^3" size={48} /> is divided by <Tex tex="2n+1" size={48} />.
        </div>
        <div style={{ ...fadeUp(f, L(1, 0.02)), marginTop: 34 }}>
          <div style={{ fontSize: 46, fontWeight: 700, marginBottom: 10 }}>What is the value of</div>
          <Tex tex={tx`r(1)+r(2)+r(3)+\cdots+r(100)\,?`} size={60} />
        </div>
      </div>
      <ChoiceRow x={125} y={680} start={(i) => (i < 2 ? L(2, 0.12 + i * 0.4) : i < 4 ? L(3, 0.12 + (i - 2) * 0.4) : L(4, 0.15))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 130, width: 1620, height: 270, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', padding: '30px 50px', boxSizing: 'border-box', ...fadeUp(f, 0) }}>
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.5 }}>
          <Tex tex="r(n)" size={52} /> = <Mark on={L(0, 0.05)}>remainder</Mark> of <Tex tex={tx`n^3 \div (2n+1)`} size={52} />
        </div>
        <div style={{ marginTop: 14 }}>
          <Mark on={L(0, 0.12)}><Tex tex={tx`r(1)+r(2)+\cdots+r(100)`} size={56} /></Mark>
        </div>
      </div>
      <Chip x={150} y={500} w={460} h={130} at={L(0, 0.3)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={44}>100 divisions</Chip>
      <LB x={625} y={525} at={L(0, 0.38)} size={80} color={C.ink} w={100}>→</LB>
      <Chip x={750} y={500} w={460} h={130} at={L(0, 0.45)} bg="rgba(12,194,129,0.16)" color={GREEN_T} border={C.primary} size={44}>100 remainders</Chip>
      <LB x={1225} y={525} at={L(0, 0.52)} size={80} color={C.ink} w={100}>→</LB>
      <Chip x={1350} y={500} w={420} h={130} at={L(0, 0.58)} bg="rgba(245,158,11,0.18)" color="#a86a00" border={C.amber} size={44}>add them</Chip>
      <Chip x={720} y={690} at={L(0, 0.78)} bg={C.amber} size={52}>Pattern?</Chip>
    </>
  );
};

const makePause = (prompt: string[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 110, top: 140 + i * 105, whiteSpace: 'nowrap', ...fadeUp(f, 6 + i * 8) }}>
          <Tex tex={p} size={58} />
        </div>
      ))}
      {showChoices && <ChoiceRow x={90} y={600} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1480} y={450} tick={TICK} />
    </>
  );
};

const Sol1Start: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const divs = [[1, 3, 1], [8, 5, 3], [27, 7, 6], [64, 9, 1]];
  const dAt = [0.32, 0.5, 0.66, 0.85];
  const FLY = 18;
  const fl = (i: number) => L(2, 0.12 + i * 0.2);
  return (
    <>
      {range(4).map((i) => {
        const y = 190 + i * 118;
        const [a, b, r] = divs[i];
        const t = L(1, dAt[i]);
        const landed = f >= fl(i) + FLY;
        return (
          <div key={i}>
            <LB x={70} y={y + 14} at={t} size={36} w={130}>n={i + 1}</LB>
            <TX x={210} y={y} at={t} tex={tx`${a}\div ${b}`} size={62} />
            <TX x={500} y={y} at={L(2, 0.02 + i * 0.2)} tex={tx`\to\ \text{remainder}`} size={44} color={C.muted} style={{ top: y + 10 }} />
            {f >= L(2, 0.02 + i * 0.2) && !landed && f < fl(i) && (
              <div style={{ position: 'absolute', left: 790, top: y + 4, width: 76, height: 76, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, L(2, 0.02 + i * 0.2)))})` }}>{r}</div>
            )}
            {f >= fl(i) && !landed && (
              <div style={{ position: 'absolute', left: 790 + (cellX(GSTART, i) + 57 - 790) * ease(f, fl(i), FLY), top: y + 4 + (rowY(0) + 4 - (y + 4)) * ease(f, fl(i), FLY), width: 76, height: 76, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{r}</div>
            )}
          </div>
        );
      })}
      <RTable g={GSTART} rows={[{ m: 0, slot: 0, at: 9999, hideCells: true }]} headAt={4} showN={false} />
      <div style={{ position: 'absolute', left: GSTART.lx, top: rowY(0), height: RH, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 900, color: C.muted, ...fadeUp(f, 6) }}>m=0</div>
      {range(4).map((c) => {
        const landed = f >= fl(c) + FLY;
        return (
          <div key={c} style={{ position: 'absolute', left: cellX(GSTART, c), top: rowY(0), width: GSTART.w, height: RH, borderRadius: 18, boxSizing: 'border-box', border: landed ? 'none' : `4px dashed ${COLS[c]}`, background: landed ? COLBG[c] : 'transparent', opacity: f < 6 ? 0 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: COLT[c] }}>
            {landed ? divs[c][2] : ''}
          </div>
        );
      })}
      <LB x={900} y={310} at={L(2, 0.7)} size={44} color={C.ink} w={900}>remainders go into row m=0</LB>
    </>
  );
};

const Sol1Table: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rows: TRow[] = range(4).map((m) => ({ m, slot: m, at: L(0, 0.12 + m * 0.2) }));
  const pillAt = (c: number) => (c === 0 ? L(1, 0.5) : L(2, [0, 0.12, 0.4, 0.72][c]));
  return (
    <>
      <RTable g={G1} rows={rows} />
      {range(4).map((c) => range(3).map((i) => <StepPill key={`${c}-${i}`} g={G1} c={c} a={i} b={i + 1} at={pillAt(c) + i * 6} />))}
      {range(4).map((c) => (
        <Chip key={c} x={1260} y={150 + c * 120} w={540} h={96} at={pillAt(c)} bg={COLBG[c]} color={COLT[c]} border={COLS[c]} size={42}>
          column {c + 1}: +{STEP[c]} each step
        </Chip>
      ))}
    </>
  );
};

const Sol1Rows: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rows: TRow[] = [
    ...range(4).map((m) => ({ m, slot: m, at: 0, sumAt: m === 0 ? L(0, 0.75) : L(1, [0, 0.38, 0.62, 0.86][m]) })),
    { m: 24, slot: 5, at: L(3, 0.4), sumAt: L(4, 0.75) },
  ];
  const termC = (i: number, t: string) => `\\textcolor{${COLT[i]}}{${t}}`;
  return (
    <>
      <RTable g={G1} rows={rows} cellsFrom={(m, c) => (m === 24 ? L(3, 0.4) + c * 6 : 0)} sumHeadAt={0} gapAt={L(3, 0.2)} />
      {range(4).map((c) => range(3).map((i) => <StepPill key={`${c}-${i}`} g={G1} c={c} a={i} b={i + 1} at={0} small />))}
      {range(3).map((i) => <StepPill key={`s${i}`} g={G1} c={4} a={i} b={i + 1} at={L(2, 0.05 + i * 0.1)} />)}
      <TX x={1240} y={140} at={L(0, 0.35)} tex={tx`1+3+6+1=11`} size={58} />
      <TX x={1240} y={270} at={L(2, 0.35)} tex={`${termC(0, '3')}+${termC(1, '5')}+${termC(2, '7')}+${termC(3, '1')}=16`} size={58} />
      <Chip x={1240} y={420} at={L(3, 0.5)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={40}>25 rows</Chip>
      <TX x={1240} y={540} at={L(3, 0.7)} tex={tx`n=97,98,99,100`} size={50} color={C.muted} />
      <TX x={1240} y={680} at={L(4, 0.2)} tex={tx`11+24\times 16=395`} size={58} />
      <div style={{ position: 'absolute', left: 1240, top: 770, ...fadeUp(f, L(4, 0.9)) }} />
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const arc = ease(f, L(0, 0.25), 24);
  return (
    <>
      <Box x={150} y={230} w={440} h={160} at={4} border={C.ink}>
        <div style={{ fontSize: 36, color: C.muted, fontWeight: 800 }}>first row</div>
        <div style={{ fontSize: 80, fontWeight: 900 }}>11</div>
      </Box>
      <Box x={1330} y={230} w={440} h={160} at={L(0, 0.15)} border={C.ink}>
        <div style={{ fontSize: 36, color: C.muted, fontWeight: 800 }}>last row</div>
        <div style={{ fontSize: 80, fontWeight: 900 }}>395</div>
      </Box>
      <Stage>
        <path d="M 370 225 Q 960 20 1550 225" stroke={C.violet} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="1400" strokeDashoffset={1400 * (1 - arc)} />
      </Stage>
      <TX x={680} y={240} at={L(0, 0.55)} tex={tx`11+395=406`} size={70} />
      <TX x={560} y={420} at={L(1, 0.08)} tex={tx`406\div 2=203`} size={64} />
      <LB x={1130} y={440} at={L(1, 0.12)} size={38} w={700}>the average row</LB>
      <TX x={560} y={520} at={L(1, 0.5)} tex={tx`25\times 203=5075`} size={72} color={f >= L(1, 0.9) ? GREEN_T : undefined} />
      <Chip x={620} y={650} at={L(2, 0.35)} bg="#fff1d6" color="#8a5a00" border="#e8a21b" size={40}>a pattern in 16 numbers = a guess?</Chip>
      <ChoiceRow x={125} y={745} start={() => L(1, 0.6)} st={(i) => (i === 2 ? { kind: 'win', at: L(1, 0.9) } : undefined)} />
      <Chime at={L(1, 0.93)} />
    </>
  );
};

const Sol2Trick: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const M = (t: string) => `\\textcolor{${VIO_T}}{${t}}`;
  const boxA = pop(f, L(5, 0.45));
  return (
    <>
      <TX x={70} y={125} at={L(0, 0.4)} tex={tx`2n=(2n+1)-1`} size={62} />
      <TX x={70} y={225} at={L(1, 0.15)} tex={tx`(2n)^3=\big((2n+1)-1\big)^3`} size={52} />
      <TX x={70} y={315} at={L(1, 0.5)} tex={`=${M('(2n+1)^3-3(2n+1)^2+3(2n+1)')}\\,\\textcolor{${RED}}{-1}`} size={50} />
      <Chip x={90} y={405} at={L(1, 0.75)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={34}>↑ multiples of (2n+1)</Chip>
      <Chip x={720} y={405} at={L(1, 0.85)} bg="#fde8e8" color={RED} border={RED} size={34}>↑ just −1</Chip>
      <TX x={70} y={500} at={L(2, 0.35)} tex={`8n^3=${M('(\\text{multiple of }2n+1)')}\\,\\textcolor{${RED}}{-1}`} size={52} />
      <LB x={1260} y={128} at={L(3, 0.05)} size={36} w={700}>check n = 3</LB>
      <TX x={1260} y={190} at={L(3, 0.3)} tex={tx`8\times 27=216`} size={52} />
      <TX x={1260} y={275} at={L(3, 0.6)} tex={tx`217=31\times 7`} size={52} />
      <TX x={1260} y={360} at={L(3, 0.85)} tex={tx`216=217-1`} size={52} />
      <TX x={1260} y={470} at={L(4, 0.15)} tex={tx`n^3=q(2n+1)+r`} size={52} />
      <TX x={1260} y={560} at={L(4, 0.6)} tex={tx`8n^3=8q(2n+1)+8r`} size={52} />
      {f >= L(5, 0.45) && (
        <div style={{ position: 'absolute', left: 70, top: 660, width: 1780, height: 130, borderRadius: 30, background: C.card, border: `7px solid ${C.violet}`, boxShadow: '0 10px 30px rgba(123,97,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.04, boxA)})`, boxSizing: 'border-box' }}>
          <Tex tex={tx`8r+1\ \text{is a multiple of }(2n+1)`} size={70} />
        </div>
      )}
    </>
  );
};

const Sol2Copies: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rows: TRow[] = range(4).map((m) => ({ m, slot: m, at: 0 }));
  const kk = [1, 3, 5, 7];
  const rem = [3, 1, 7, 5];
  const hdr = (c: number) => (c === 0 ? L(4, 0.7) : L(6, [0, 0.12, 0.4, 0.7][c]));
  const gone = L(5, 0);
  return (
    <>
      <RTable g={G2} rows={rows} headAt={0} hdrForm={hdr} showN={false} dim={{ col: 0, from: L(2, 0.3), to: L(5, 0) }} cellsFrom={() => 0} />
      {/* L4: formula flies onto column 1 */}
      <FadeOut from={gone}>
        <TX x={70} y={125} at={L(0, 0.3)} tex={tx`0\le r\le 2n\ \Rightarrow\ 8r+1\le 16n+1<8(2n+1)`} size={48} />
        <TX x={70} y={205} at={L(1, 0.12)} tex={tx`8r+1\text{ is odd}\Rightarrow 1,\,3,\,5\text{ or }7\text{ copies}`} size={48} />
        <TX x={70} y={285} at={L(1, 0.65)} tex={tx`8r+1\text{ leaves }1\text{ on }\div 8`} size={48} />
        <TX x={70} y={385} at={L(2, 0.25)} tex={tx`n=4m+1\Rightarrow 2n+1=8m+3`} size={50} color={VIO_T} />
        <TX x={70} y={455} at={L(3, 0.03)} tex={tx`k(8m+3)=8mk+3k`} size={48} color={C.muted} />
        <LB x={70} y={528} at={L(3, 0.2)} size={48} w={200}>k</LB>
        <LB x={70} y={590} at={L(3, 0.2)} size={48} w={200}>k·3</LB>
        <LB x={70} y={665} at={L(3, 0.5)} size={48} w={200}>mod 8</LB>
        {kk.map((k, i) => (
          <div key={k}>
            <LB x={290 + i * 200} y={522} at={L(3, 0.2 + i * 0.1)} size={48} w={160} align="center" color={C.muted}>{k}</LB>
            <LB x={290 + i * 200} y={572} at={L(3, 0.2 + i * 0.1)} size={56} w={160} align="center" color={C.ink} weight={900}>{3 * k}</LB>
            <Chip x={330 + i * 200} y={652} at={L(3, 0.55 + i * 0.1)} bg={i === 1 ? C.green : '#e8eaf2'} color={i === 1 ? '#fff' : C.ink} size={50}>{rem[i]}</Chip>
          </div>
        ))}
        <TX x={70} y={750} at={L(4, 0.05)} tex={tx`8r+1=3(8m+3)=24m+9\Rightarrow r=3m+1`} size={46} color={COLT[0]} />
      </FadeOut>
      {f >= gone && (
        <>
          <TX x={70} y={140} at={L(5, 0.12)} tex={tx`2n+1=8m+5:\ 5\cdot 5=25`} size={50} color={COLT[1]} />
          <Chip x={900} y={140} at={L(5, 0.22)} bg="rgba(12,194,129,0.16)" color={COLT[1]} size={36}>leaves 1</Chip>
          <TX x={70} y={260} at={L(5, 0.45)} tex={tx`2n+1=8m+7:\ 7\cdot 7=49`} size={50} color={COLT[2]} />
          <Chip x={900} y={260} at={L(5, 0.55)} bg="rgba(245,158,11,0.18)" color={COLT[2]} size={36}>leaves 1</Chip>
          <TX x={70} y={380} at={L(5, 0.75)} tex={tx`2n+1=8m+9:\ 1\cdot 1=1`} size={50} color={COLT[3]} />
          <Chip x={900} y={380} at={L(5, 0.85)} bg="rgba(59,130,246,0.15)" color={COLT[3]} size={36}>leaves 1</Chip>
          <TX x={70} y={520} at={L(6, 0.1)} tex={tx`r=5m+3,\ \ 7m+6,\ \ m+1`} size={54} />
          <Chip x={70} y={640} at={L(6, 0.7)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={40}>exactly our table!</Chip>
        </>
      )}
    </>
  );
};

const Sol2Sum: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fc = (c: number, t: string) => (
    <span style={{ background: COLS[c], color: '#fff', borderRadius: 18, padding: '2px 22px' }}><Tex tex={t} size={52} /></span>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 125, display: 'flex', alignItems: 'center', gap: 18, ...fadeUp(f, L(0, 0.1)) }}>
        {fc(0, '3m+1')}<span style={{ fontSize: 52, fontWeight: 900 }}>+</span>{fc(1, '5m+3')}<span style={{ fontSize: 52, fontWeight: 900 }}>+</span>{fc(2, '7m+6')}<span style={{ fontSize: 52, fontWeight: 900 }}>+</span>{fc(3, 'm+1')}
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(0, 0.55), 8) }}>=</span>
        <span style={{ opacity: ease(f, L(0, 0.55), 10), background: C.ink, color: '#fff', borderRadius: 18, padding: '2px 22px' }}><Tex tex="16m+11" size={52} /></span>
      </div>
      <TX x={90} y={285} at={L(1, 0.15)} tex={tx`m=0,1,\ldots,24`} size={56} color={C.muted} />
      <TX x={90} y={385} at={L(1, 0.55)} tex={tx`0+1+\cdots+24=300`} size={64} />
      <LB x={900} y={400} at={L(1, 0.7)} size={38} w={900}>25 values of m, so 25 elevens</LB>
      <TX x={90} y={520} at={L(2, 0.3)} tex={tx`16\times 300+25\times 11=4800+275=5075`} size={64} color={f >= L(2, 0.8) ? GREEN_T : undefined} />
      <Chip x={90} y={680} at={L(3, 0.45)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={44}>Pick it when a pattern needs a reason</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const sums = [11, 27, 43, 59, null, 395];
  const st = (i: number): Mk | undefined =>
    i === 2 ? { kind: 'win', at: 0 }
    : i === 0 ? { kind: 'bad', at: L(2, 0.35), tag: 'even' }
    : i === 3 ? { kind: 'bad', at: L(2, 0.65), tag: 'even' }
    : i === 1 ? { kind: 'bad', at: L(3, 0.3), tag: 'even' }
    : i === 4 ? { kind: 'slip', at: L(5, 0.3), tag: 'sign slip' }
    : undefined;
  return (
    <>
      <ChoiceRow x={125} y={115} start={() => 0} st={st} />
      <FadeOut from={L(5, 0)}>
        {sums.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: 125 + i * 200, top: 270, width: 180, textAlign: 'center', ...fadeUp(f, L(0, 0.25 + i * 0.11), 10) }}>
            {v === null ? (
              <div style={{ fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: '84px' }}>⋯</div>
            ) : (
              <>
                <div style={{ height: 84, borderRadius: 18, background: '#fff', border: `4px solid ${C.ink}`, boxSizing: 'border-box', fontSize: 52, fontWeight: 900, lineHeight: '76px' }}>{v}</div>
                <div style={{ fontSize: 32, fontWeight: 900, color: '#b27400', marginTop: 6, opacity: ease(f, L(0, 0.55 + i * 0.07), 8) }}>odd</div>
              </>
            )}
          </div>
        ))}
        <TX x={125} y={430} at={L(1, 0.3)} tex={tx`25\text{ odd numbers}\Rightarrow\text{ odd total}`} size={62} />
        <Box x={80} y={560} w={860} h={190} at={L(3, 0.35)} border={RED} bg="#fff">
          <div style={{ textAlign: 'center' }}>
            <Tex tex={tx`1+2+\cdots+100=5050`} size={54} />
            <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 4 }}>the famous look-alike</div>
          </div>
        </Box>
        <Box x={980} y={560} w={860} h={190} at={L(4, 0.45)} border={RED} bg="#fff">
          <div style={{ textAlign: 'center' }}>
            <Tex tex={tx`r(1)+\cdots+r(99)=5050`} size={50} />
            <div style={{ fontSize: 38, fontWeight: 900, color: RED, marginTop: 4 }}>forgot r(100) = 25</div>
          </div>
        </Box>
      </FadeOut>
      {f >= L(5, 0) && (
        <>
          <TX x={125} y={290} at={L(5, 0.35)} tex={`8n^3=(\\text{multiple of }2n+1)\\ \\textcolor{${RED}}{+1}`} size={58} />
          <TX x={125} y={430} at={L(6, 0.25)} tex={tx`\text{each remainder becomes }(2n+1)-r`} size={58} />
          <TX x={125} y={560} at={L(7, 0.1)} tex={tx`\sum_{n=1}^{100}(2n+1)=10200`} size={58} />
          <TX x={125} y={690} at={L(7, 0.5)} tex={tx`10200-5075=5125`} size={64} />
        </>
      )}
    </>
  );
};

const VARIANT_Q = (a: number) => (
  <>
    <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, height: 300, background: C.card, borderRadius: 32, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', opacity: ease(a, 0, 8) }} />
    <TX x={230} y={140} at={0} tex={tx`r(n)=\text{remainder of } n^2 \div (2n+1)`} size={66} />
    <TX x={230} y={255} at={0} tex={tx`r(1)+r(2)+\cdots+r(20)=\,?`} size={66} />
  </>
);
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, height: 300, background: C.card, borderRadius: 32, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', opacity: ease(f, 0, 8) }} />
      <TX x={230} y={140} at={L(0, 0.35)} tex={tx`r(n)=\text{remainder of } n^2 \div (2n+1)`} size={66} />
      <TX x={230} y={255} at={L(1, 0.15)} tex={tx`r(1)+r(2)+\cdots+r(20)=\,?`} size={66} />
      <Chip x={720} y={520} at={L(1, 0.6)} bg={C.amber} size={48}>Same trick, new numbers</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VARIANT_Q(f)}
      <Countdown scene={scene} seconds={5} x={960} y={740} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const M = (t: string) => `\\textcolor{${VIO_T}}{${t}}`;
  const TW = 820;
  const px = 1040;
  return (
    <>
      <TX x={70} y={125} at={L(0, 0.3)} tex={`(2n)^2=\\big((2n+1)-1\\big)^2=${M('\\text{multiple}')}\\,\\textcolor{${RED}}{+1}`} size={48} />
      <TX x={70} y={215} at={L(0, 0.65)} tex={`4n^2=${M('\\text{multiple of }(2n+1)')}\\,\\textcolor{${RED}}{+1}`} size={50} />
      <TX x={70} y={330} at={L(1, 0.25)} tex={tx`4r-1=1\text{ or }3\text{ copies of }(2n+1)`} size={50} />
      {/* pairs table */}
      {[['n = 2m+1', 0], ['n = 2m+2', 1]].map(([t, c]) => (
        <div key={c as number} style={{ position: 'absolute', left: px + 160 + (c as number) * 330, top: 118, width: 310, height: 56, borderRadius: 16, background: COLS[c === 0 ? 0 : 1], color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(3, 0.05)) }}>{t}</div>
      ))}
      <LB x={px} y={196} at={L(3, 0.2)} size={48} w={150}>r =</LB>
      <Chip x={px + 160} y={188} w={310} h={72} at={L(3, 0.25)} bg={COLBG[0]} color={COLT[0]} size={48}>m+1</Chip>
      <Chip x={px + 490} y={188} w={310} h={72} at={L(3, 0.35)} bg={COLBG[1]} color={COLT[1]} size={48}>3m+4</Chip>
      <LB x={px} y={300} at={L(3, 0.6)} size={48} w={150}>m=0</LB>
      <LB x={px} y={390} at={L(3, 0.8)} size={48} w={150}>m=1</LB>
      {[[1, 4], [2, 7]].map(([a, b], i) => (
        <div key={i}>
          <Chip x={px + 160} y={285 + i * 90} w={310} h={72} at={L(3, 0.6 + i * 0.2)} bg="#fff" color={C.ink} border={C.line} size={46}>n={2 * i + 1}: {a}</Chip>
          <Chip x={px + 490} y={285 + i * 90} w={310} h={72} at={L(3, 0.65 + i * 0.2)} bg="#fff" color={C.ink} border={C.line} size={46}>n={2 * i + 2}: {b}</Chip>
        </div>
      ))}
      <TX x={70} y={555} at={L(4, 0.1)} tex={tx`(m+1)+(3m+4)=4m+5`} size={54} />
      <TX x={70} y={625} at={L(4, 0.35)} tex={tx`m=0,\ldots,9:\ 4\times 45+10\times 5`} size={52} />
      <TX x={70} y={695} at={L(4, 0.8)} tex={tx`=180+50=230`} size={58} color={f >= L(4, 0.86) ? GREEN_T : undefined} />
      {f >= L(4, 0.86) && (
        <div style={{ position: 'absolute', left: 1470, top: 560, width: 380, height: 180, borderRadius: 30, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${Math.min(1.08, pop(f, L(4, 0.86)))})` }}>
          <Tex tex="=230" size={96} />
        </div>
      )}
      <Chime at={L(4, 0.99)} />
      <TX x={70} y={405} at={L(2, 0.3)} tex={tx`n=2m+1:\ 4m+3\to 1\text{ copy}`} size={50} />
      <TX x={70} y={475} at={L(2, 0.65)} tex={tx`n=2m+2:\ 4m+5\to 3\text{ copies}`} size={50} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 150, width: 1520, height: 520, background: C.card, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', ...fadeUp(f, 4) }} />
      <Text x={270} y={175} w={1380} size={50} weight={900} color={C.violet} style={fadeUp(f, 8)}>The big idea</Text>
      <div style={{ position: 'absolute', left: 270, top: 275, whiteSpace: 'nowrap', ...fadeUp(f, L(0, 0.3)) }}>
        <Tex tex={tx`2n=(2n+1)-1\ \Rightarrow\ 2n\text{ acts like }-1`} size={62} />
      </div>
      <Text x={270} y={430} w={1380} size={56} weight={900} style={fadeUp(f, L(1, 0.2))}>Multiply (× 8, × 4) to make 2n appear, then find which copy fits.</Text>
      <SignOff start={at(s, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([tx`r(n)=\text{remainder of } n^3 \div (2n+1)`, tx`r(1)+r(2)+\cdots+r(100)=\,?`], true),
  'sol1-start': Sol1Start,
  'sol1-table': Sol1Table,
  'sol1-rows': Sol1Rows,
  'sol1-sum': Sol1Sum,
  'sol2-trick': Sol2Trick,
  'sol2-copies': Sol2Copies,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): n³ ÷ (2n+1) over the first 3 table rows, a faded ⋯ row, "Σ = ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>5050?</span>]}>
    <div style={{ width: 660, textAlign: 'center' }}>
      <div style={{ marginBottom: 14 }}><Tex tex={tx`n^3\div(2n+1)`} size={84} /></div>
      {[[1, 3, 6, 1], [4, 8, 13, 2], [7, 13, 20, 3]].map((row, i) => (
        <div key={i} style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 10 }}>
          {row.map((v, c) => (
            <div key={c} style={{ width: 150, height: 92, borderRadius: 18, background: COLBG[c], border: `4px solid ${COLS[c]}`, boxSizing: 'border-box', color: COLT[c], fontSize: 66, fontWeight: 900, lineHeight: '84px' }}>{v}</div>
          ))}
        </div>
      ))}
      <div style={{ fontSize: 66, fontWeight: 900, color: C.muted, opacity: 0.45, lineHeight: '60px' }}>⋯</div>
      <div style={{ display: 'inline-block', marginTop: 14, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 72, fontWeight: 900 }}>Σ = ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
