import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-two-ones-each-way';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const GREEN1 = '#0cc281';
const CC = [BLU, VIO, AMB]; // case colours: 1 same, 2 none, 3 one
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu'];
const KIDS = [{ n: 'Z', c: '#ef6c9a' }, { n: 'L', c: '#3c83f6' }, { n: 'I', c: '#7b61ff' }, { n: 'S', c: '#f59f0a' }];
const PX = 900;

// ---------- timing ----------
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- html building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = VIO, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Terms: React.FC<{ x: number; y: number; size: number; gap?: number; terms: { tex: string; start: number; color?: string }[] }> = ({ x, y, size, gap = 22, terms }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', alignItems: 'center' }}>
      {terms.map((t, i) => (
        <div key={i} style={{ opacity: ease(f, t.start, 8), transform: `translateY(${(1 - ease(f, t.start, 10)) * 14}px)` }}>
          <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};
/** A fading piece inside a flex row. */
const P: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e = INF, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: vis(f, s, e), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, whiteSpace: 'nowrap', display: f >= e ? 'none' : 'block' }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Static mini grid of 0/1 rows (case pictures, lists). */
const Mini: React.FC<{ x: number; y: number; rows: string[]; cs?: number; start: number; end?: number; hl?: number; dim?: boolean; cross?: number }> = ({ x, y, rows, cs = 48, start, end = INF, hl, dim = false, cross }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = Math.max(3, cs / 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: vis(f, start, end) * (dim ? 0.55 : 1), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      {rows.map((r, ri) => (
        <div key={ri} style={{ display: 'flex', gap, marginBottom: gap, outline: hl === ri ? `5px solid ${AMB}` : 'none', outlineOffset: 3, borderRadius: 8 }}>
          {r.split('').map((ch, ci) => (
            <div key={ci} style={{ width: cs, height: cs, borderRadius: cs / 5, background: ch === '1' ? GREEN1 : '#eceff5', color: ch === '1' ? '#fff' : '#9aa3b5', fontSize: cs * 0.55, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ch}</div>
          ))}
        </div>
      ))}
      {cross !== undefined && f >= cross && (
        <svg style={{ position: 'absolute', left: -10, top: -10 }} width={rows[0].length * (cs + gap) + 10} height={rows.length * (cs + gap) + 10}>
          <g stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={ease(f, cross, 10)}>
            <line x1={10} y1={10} x2={rows[0].length * (cs + gap)} y2={rows.length * (cs + gap)} />
            <line x1={rows[0].length * (cs + gap)} y1={10} x2={10} y2={rows.length * (cs + gap)} />
          </g>
        </svg>
      )}
    </div>
  );
};

// ---------- the grid ----------
const Paw: React.FC<{ cx: number; cy: number; s: number; op: number }> = ({ cx, cy, s, op }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s / 100}) translate(-50 -50)`} fill="#fff" opacity={op}>
    <ellipse cx={50} cy={68} rx={24} ry={19} />
    <circle cx={20} cy={44} r={10} />
    <circle cx={39} cy={26} r={11} />
    <circle cx={61} cy={26} r={11} />
    <circle cx={80} cy={44} r={10} />
  </g>
);

type GRow = { r: number; v: string; start: number; end?: number; snap?: boolean; op?: number; strike?: number; dy?: (f: number) => number };
type Band = { kind: 'row' | 'col'; i: number; start: number; end?: number; color: string; op?: number };
type RingT = { r: number; c: number; start: number; end?: number; color?: string };
type GridP = {
  n?: number; cs?: number; ox?: number; oy?: number; rows?: GRow[];
  kids?: boolean; days?: boolean; labels?: number; morph?: number;
  tally?: number; tallyEnd?: number; tintFrom?: number; tintTo?: number; emptyFrom?: number; emptyTo?: number; badges?: number; colBadges?: number;
  bands?: Band[]; rings?: RingT[]; plain?: boolean; bg?: number; // plain = no empty background lines
};

const Grid: React.FC<GridP> = ({ n = 4, cs = 120, ox = 300, oy = 190, rows = [], kids = false, days = false, labels, morph, tally, tallyEnd = INF, tintFrom = INF, tintTo = INF, emptyFrom = INF, emptyTo = INF, badges, colBadges, bands = [], rings = [], bg }) => {
  const f = useCurrentFrame();
  const idx = Array.from({ length: n }, (_, i) => i);
  const shown = (g: GRow) => f >= g.start && f < (g.end ?? INF);
  const counts = idx.map((c) => rows.reduce((a, g) => a + (shown(g) && g.v[c] === '1' ? 1 : 0), 0));
  const m = morph === undefined ? 1 : ease(f, morph, 14);
  const lo = labels ?? -30;
  const X = (c: number) => ox + c * cs;
  const Y = (r: number) => oy + r * cs;
  const ty = oy + n * cs + 22 + 52;
  const showTally = tally !== undefined && f >= tally && f < tallyEnd;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {idx.map((r) => idx.map((c) => (
        <rect key={`b${r}${c}`} x={X(c) + 4} y={Y(r) + 4} width={cs - 8} height={cs - 8} rx={cs / 7} fill="#fff" stroke={C.line} strokeWidth={3} opacity={bg === undefined ? 1 : ease(f, bg, 10)} />
      )))}
      {bands.map((b, i) => {
        if (f < b.start || f >= (b.end ?? INF)) return null;
        const o = (b.op ?? 0.18) * vis(f, b.start, b.end ?? INF);
        return b.kind === 'row'
          ? <rect key={`h${i}`} x={ox} y={Y(b.i)} width={n * cs} height={cs} rx={16} fill={b.color} opacity={o} />
          : <rect key={`h${i}`} x={X(b.i)} y={oy} width={cs} height={n * cs} rx={16} fill={b.color} opacity={o} />;
      })}
      {rows.map((g, gi) => {
        if (!shown(g)) return null;
        const p = g.snap ? 1 : ease(f, g.start, 10) * (1 - ease(f, (g.end ?? INF) - 6, 6));
        const dy = (1 - p) * -18 + (g.dy ? g.dy(f) : 0);
        const y = Y(g.r);
        return (
          <g key={gi} opacity={p * (g.op ?? 1)} transform={`translate(0 ${dy})`}>
            {g.v.split('').map((ch, c) => {
              if (ch === '.') return null;
              const cx = X(c) + cs / 2, cy = y + cs / 2;
              if (ch === '1') {
                return (
                  <g key={c}>
                    <rect x={X(c) + 7} y={y + 7} width={cs - 14} height={cs - 14} rx={cs / 7} fill={GREEN1} />
                    {morph !== undefined && <Paw cx={cx} cy={cy} s={cs * 0.62} op={1 - m} />}
                    <text x={cx} y={cy + cs * 0.18} fontSize={cs * 0.5} fontWeight={900} textAnchor="middle" fill="#fff" opacity={m}>1</text>
                  </g>
                );
              }
              if (ch === '0') {
                return (
                  <g key={c} opacity={m}>
                    <rect x={X(c) + 7} y={y + 7} width={cs - 14} height={cs - 14} rx={cs / 7} fill="#eceff5" />
                    <text x={cx} y={cy + cs * 0.16} fontSize={cs * 0.42} fontWeight={800} textAnchor="middle" fill="#9aa3b5">0</text>
                  </g>
                );
              }
              return (
                <g key={c}>
                  <rect x={X(c) + 7} y={y + 7} width={cs - 14} height={cs - 14} rx={cs / 7} fill={C.violetSoft} stroke={VIO} strokeWidth={3} strokeDasharray="10 8" />
                  <text x={cx} y={cy + cs * 0.17} fontSize={cs * 0.46} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>
                </g>
              );
            })}
            {g.strike !== undefined && f >= g.strike && (
              <g stroke={RED} strokeWidth={11} strokeLinecap="round" opacity={ease(f, g.strike, 8)}>
                <line x1={ox + 12} y1={y + 14} x2={ox + 12 + (n * cs - 24) * ease(f, g.strike, 14)} y2={y + cs - 14} />
                <line x1={ox + n * cs - 12} y1={y + 14} x2={ox + n * cs - 12 - (n * cs - 24) * ease(f, g.strike + 4, 14)} y2={y + cs - 14} />
              </g>
            )}
          </g>
        );
      })}
      {idx.map((c) => {
        const out = [] as React.ReactNode[];
        if (counts[c] === 2 && f >= tintFrom && f < tintTo) out.push(<rect key="t" x={X(c) + 2} y={oy + 2} width={cs - 4} height={n * cs - 4} rx={18} fill="rgba(110,118,135,0.30)" opacity={ease(f, tintFrom, 10)} />);
        if (counts[c] === 0 && f >= emptyFrom && f < emptyTo) out.push(<rect key="e" x={X(c) + 2} y={oy + 2} width={cs - 4} height={n * cs - 4} rx={18} fill="rgba(245,159,10,0.10)" stroke={AMB} strokeWidth={8} opacity={ease(f, emptyFrom, 10)} />);
        return <g key={`o${c}`}>{out}</g>;
      })}
      {rings.map((k, i) => {
        if (f < k.start || f >= (k.end ?? INF)) return null;
        return <rect key={`r${i}`} x={X(k.c) - 2} y={Y(k.r) - 2} width={cs + 4} height={cs + 4} rx={cs / 6} fill="none" stroke={k.color ?? AMB} strokeWidth={9} opacity={vis(f, k.start, k.end ?? INF) * (0.75 + 0.25 * Math.sin((f - k.start) / 5))} />;
      })}
      {days && idx.map((c) => (
        <text key={`d${c}`} x={X(c) + cs / 2} y={oy - 28} fontSize={42} fontWeight={800} textAnchor="middle" fill={C.ink} opacity={ease(f, lo, 10)}>{DAYS[c]}</text>
      ))}
      {!days && labels !== undefined && idx.map((c) => (
        <text key={`c${c}`} x={X(c) + cs / 2} y={oy - 24} fontSize={38} fontWeight={800} textAnchor="middle" fill={C.muted} opacity={ease(f, lo, 10)}>col {c + 1}</text>
      ))}
      {kids && idx.map((r) => (
        <g key={`k${r}`} opacity={ease(f, lo, 10)}>
          <circle cx={ox - 62} cy={Y(r) + cs / 2} r={40} fill={KIDS[r].c} />
          <text x={ox - 62} y={Y(r) + cs / 2 + 16} fontSize={46} fontWeight={900} textAnchor="middle" fill="#fff">{KIDS[r].n}</text>
        </g>
      ))}
      {!kids && labels !== undefined && idx.map((r) => (
        <text key={`r${r}`} x={ox - 20} y={Y(r) + cs / 2 + 13} fontSize={38} fontWeight={800} textAnchor="end" fill={C.muted} opacity={ease(f, lo, 10)}>row {r + 1}</text>
      ))}
      {showTally && idx.map((c) => {
        const full = counts[c] === 2 && f >= tintFrom && f < tintTo;
        const empty = counts[c] === 0 && f >= emptyFrom && f < emptyTo;
        return (
          <text key={`y${c}`} x={X(c) + cs / 2} y={ty} fontSize={56} fontWeight={900} textAnchor="middle" fill={full ? C.muted : empty ? AMB : C.ink} opacity={ease(f, tally!, 10)}>{counts[c]}</text>
        );
      })}
      {badges !== undefined && idx.map((r) => {
        const s = pop(f, badges + r * 6);
        const cx = ox + n * cs + 48, cy = Y(r) + cs / 2;
        return f >= badges + r * 6 ? (
          <g key={`bd${r}`} transform={`translate(${cx} ${cy}) scale(${s})`}>
            <circle r={34} fill={VIO} />
            <text y={16} fontSize={46} fontWeight={900} textAnchor="middle" fill="#fff">2</text>
          </g>
        ) : null;
      })}
      {colBadges !== undefined && idx.map((c) => {
        const s = pop(f, colBadges + c * 6);
        const cx = X(c) + cs / 2, cy = oy + n * cs + 52;
        return f >= colBadges + c * 6 ? (
          <g key={`cb${c}`} transform={`translate(${cx} ${cy}) scale(${s})`}>
            <circle r={34} fill={VIO} />
            <text y={16} fontSize={46} fontWeight={900} textAnchor="middle" fill="#fff">2</text>
          </g>
        ) : null;
      })}
    </svg>
  );
};

const row = (r: number, v: string, start: number, extra: Partial<GRow> = {}): GRow => ({ r, v, start, ...extra });

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; mark?: number; size?: number; three?: boolean }> = ({ x, y, w, start, mark, size = 44, three = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      {three
        ? <>Same rules on a <b>3×3 grid</b>: every row and every column has exactly two 1s. </>
        : <>Each square of a <b>4×4 grid</b> is filled with a 0 or a 1, so that every row and every column has exactly two 1s. </>}
      {mark !== undefined ? <Mark on={mark}>How many fillings?</Mark> : 'How many fillings?'}
    </div>
  );
};
const CHOICES = ['36', '48', '84', '90', '96'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size?: number; start: (i: number) => number }> = ({ x, y, w, size = 46, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: '#fff', borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the example grids (all checked in verify.py) ----------
const INTRO = ['1100', '0110', '1001', '0011'];
const ONE = ['1100', '1100', '0011', '0011'];
const TWO = ['1100', '0011', '1010', '0101'];
const THREE = ['1100', '1010', '0101', '0011'];
const ALL = (rs: string[], start: (r: number) => number, extra: Partial<GRow> = {}): GRow[] => rs.map((v, r) => row(r, v, start(r), extra));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const rowB = tf(scene, 0, 'twice');
  const colB = tf(scene, 1, 'two walkers');
  const q = tf(scene, 1, 'How many');
  const f = useCurrentFrame();
  return (
    <>
      <Grid kids days morph={INF} rows={ALL(INTRO, () => -30, { snap: true })} badges={rowB} colBadges={colB} />
      <div style={{ position: 'absolute', left: PX, top: 190, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, 6, 12) }}>
        <svg width={86} height={86}><rect width={86} height={86} rx={14} fill={GREEN1} /><Paw cx={43} cy={43} s={56} op={1} /></svg>
        <div style={{ fontSize: 50, fontWeight: 800 }}>= walks that day</div>
      </div>
      <Label x={1380} y={300} start={q} size={300} color={VIO} center weight={900}>?</Label>
      <Label x={1380} y={650} start={q} size={70} color={C.ink} center>How many schedules?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid kids days morph={L(0, 0.35)} rows={ALL(INTRO, () => -30, { snap: true })} />
      <Label x={PX} y={190} start={L(0, 0.4)} size={52} color={C.muted} w={960}>1 = walks · 0 = home</Label>
      {/* full question + choices on screen from the scene's first frames (question by ~8 s) */}
      <QCard x={PX} y={290} w={960} start={2} mark={tf(scene, 3, 'How many')} />
      <ChoiceRow x={PX} y={650} w={960} start={(i) => 10 + i * 4} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rowS = tf(scene, 1, 'Each row'), colS = tf(scene, 1, 'each column');
  const both = L(2, 0.0);
  return (
    <>
      <Grid kids days morph={-30} rows={ALL(INTRO, () => -30, { snap: true })}
        bands={[{ kind: 'row', i: 0, start: rowS, color: VIO, op: 0.2 }, { kind: 'col', i: 0, start: colS, color: VIO, op: 0.2 }]} />
      {/* brackets: right of row 1, under column 1 */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 800 198 q 20 0 20 20 v 20 q 0 12 14 12 q -14 0 -14 12 v 20 q 0 20 -20 20" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, rowS, 10)} />
        <path d="M 310 690 q 20 0 20 20 h 14 q 16 0 16 14 q 0 -14 16 -14 h 14 q 20 0 20 -20" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, colS, 10)} transform="translate(0 -4)" />
      </svg>
      <Chip x={PX + 20} y={200} start={rowS} color={VIO} size={52}>one row: two 1s</Chip>
      <Chip x={PX + 20} y={330} start={colS} color={VIO} size={52}>one column: two 1s</Chip>
      <Chip x={PX + 20} y={500} start={both} color={OK} size={56}>both rules, together</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Grid kids days morph={-30} rows={ALL(INTRO, () => -30, { snap: true, op: 0.0 })} />
    <QCard x={PX} y={90} w={960} start={-20} size={34} />
    <ChoiceRow x={PX} y={270} w={960} size={40} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1380} y={610} tick={TICK} />
  </>
);

const PAIR_LIST = ['1100', '1010', '1001', '0110', '0101', '0011'];
const SolRow1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const top = tf(scene, 1, 'top row');
  const listS = L(2, 0.0);
  const caseS = [tf(scene, 4, 'same two'), tf(scene, 4, 'just one'), tf(scene, 4, 'none')];
  const cardY = [280, 440, 600];
  const mk = (title: string, pair: string[], k: number, s: number, ci: number) => (
    <>
      <Box key={k} x={PX} y={cardY[k]} w={960} h={140} start={s} color={CC[ci]}>
        <div style={{ position: 'absolute', left: 26, top: 22 }} />
      </Box>
      <Mini x={PX + 34} y={cardY[k] + 24} rows={pair} cs={44} start={s + 4} />
      <Label x={PX + 290} y={cardY[k] + 38} start={s + 4} size={50} color={CC[ci]}>{title}</Label>
    </>
  );
  return (
    <>
      <Grid labels={-30} rows={[row(0, '1100', top)]} rings={[{ r: 0, c: 0, start: tf(scene, 1, 'picks'), end: tf(scene, 1, 'picks') + 40, color: AMB }, { r: 0, c: 1, start: tf(scene, 1, 'picks') + 10, end: tf(scene, 1, 'picks') + 50, color: AMB }]} />
      <Label x={PX} y={150} start={tf(scene, 1, 'two of the four')} end={L(3, 0.3)} size={54} color={C.ink}>top row: pick 2 of 4 columns</Label>
      {PAIR_LIST.map((v, i) => (
        <Mini key={i} x={PX + 20 + (i % 2) * 300} y={230 + Math.floor(i / 2) * 82} rows={[v]} cs={56} start={listS + 8 + i * 12} end={L(3, 0.0)} hl={i === 0 ? 0 : undefined} />
      ))}
      <Label x={PX + 20} y={500} start={tf(scene, 2, 'six ways')} end={L(3, 0.0)} size={58} color={VIO}>4 columns, pick 2 → 6</Label>
      <Label x={PX} y={170} start={L(3, 0.35)} size={52} color={C.ink} w={960}>Row 2 vs row 1: how do they overlap?</Label>
      {mk('Case 1 · same 2 columns', ['1100', '1100'], 0, caseS[0], 0)}
      {mk('Case 3 · share just 1', ['1100', '1010'], 2, caseS[1], 2)}
      {mk('Case 2 · share none', ['1100', '0011'], 1, caseS[2], 1)}
    </>
  );
};

const SolSame: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const r2 = tf(scene, 0, 'same two');
  const full = tf(scene, 1, 'full');
  const r3 = tf(scene, 2, 'both use');
  return (
    <>
      <Grid labels={-30} rows={[row(0, '1100', -30, { snap: true }), row(1, '1100', r2), row(2, '0011', r3), row(3, '0011', r3 + 18)]}
        tally={L(1, 0)} tintFrom={full} emptyFrom={L(2, 0.0)} emptyTo={r3 + 10} />
      <Chip x={PX} y={190} start={tf(scene, 0, 'Case one')} color={CC[0]} size={52}>Case 1 · same 2 columns</Chip>
      <Label x={PX} y={330} start={full} size={52} color={C.muted}>columns 1 and 2: full</Label>
      <Label x={PX} y={430} start={L(2, 0.0)} size={52} color={AMB} w={960}>columns 3 and 4: empty, so rows 3 and 4 must use them</Label>
      <Box x={PX} y={640} w={620} start={tf(scene, 3, 'one way')} color={CC[0]}>Case 1: <span style={{ color: OK }}>1 way</span></Box>
    </>
  );
};

const SIX_CYCLE = ['1100', '1001', '0110', '0101', '0011', '1010'];
const SolNone: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const r2 = tf(scene, 0, 'shares no');
  const r3 = tf(scene, 2, 'any two');
  const step = 11;
  const r4 = tf(scene, 3, 'takes');
  const rows3: GRow[] = SIX_CYCLE.map((v, i) => row(2, v, r3 + i * step, { snap: true, end: i === 5 ? INF : r3 + (i + 1) * step }));
  const k = Math.min(6, Math.max(0, Math.floor((f - r3) / step) + 1));
  return (
    <>
      <Grid labels={-30} rows={[row(0, '1100', -30, { snap: true }), row(1, '0011', r2), ...rows3, row(3, '0101', r4)]} tally={L(1, 0)} />
      <Chip x={PX} y={190} start={tf(scene, 0, 'Case two')} color={CC[1]} size={52}>Case 2 · share none</Chip>
      {[0, 1, 2, 3].map((c) => (
        <Label key={c} x={300 + c * 120 + 60} y={780} start={tf(scene, 1, 'needs one')} end={r3} size={44} color={AMB} center>+1</Label>
      ))}
      <Label x={PX} y={330} start={tf(scene, 1, 'needs one')} end={r3} size={52} color={AMB} w={960}>every column needs one more</Label>
      <Label x={PX} y={330} start={r3} size={52} color={C.ink}>row 3: any 2 columns</Label>
      {f >= r3 && k > 0 && <Label x={PX} y={410} start={r3} end={r4} size={130} color={VIO} weight={900}>× {k}</Label>}
      <Label x={PX} y={410} start={r4} size={52} color={C.ink} w={960}>row 4 takes the 2 columns left over</Label>
      <Box x={PX} y={640} w={620} start={tf(scene, 3, 'six ways in all')} color={CC[1]}>Case 2: <span style={{ color: OK }}>6 ways</span></Box>
    </>
  );
};

const FOUR_ROWS = ['1010', '1001', '0110', '0101'];
const SolOne: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const keep = tf(scene, 1, 'keeps');
  const add = tf(scene, 2, 'adds');
  const four = tf(scene, 2, 'four possible');
  const r2 = tf(scene, 2, 'second rows');
  const cnt = L(3, 0.0);
  const fullS = tf(scene, 3, 'one is full');
  const emptyS = tf(scene, 3, 'one is empty');
  const halfS = tf(scene, 3, 'two are half');
  const r34 = tf(scene, 4, 'rows three');
  const pick = tf(scene, 5, 'picks');
  const r4 = tf(scene, 6, 'Then row four');
  const rowsMid: GRow[] = [
    row(2, '...1', r34, { end: pick }),
    row(2, '0101', pick, { snap: true, end: pick + 24 }),
    row(2, '0011', pick + 24, { snap: true, end: pick + 48 }),
    row(2, '0101', pick + 48, { snap: true }),
    row(3, '...1', r34 + 14, { end: r4 }),
    row(3, '0011', r4, { snap: true }),
  ];
  return (
    <>
      <Grid labels={-30} rows={[row(0, '1100', -30, { snap: true }), row(1, '1010', r2), ...rowsMid]}
        tally={cnt} tintFrom={fullS} emptyFrom={emptyS}
        rings={[
          { r: 0, c: 0, start: keep, end: keep + 34, color: AMB }, { r: 0, c: 1, start: keep + 34, end: keep + 70, color: AMB },
          { r: 1, c: 2, start: add, end: add + 34, color: AMB }, { r: 1, c: 3, start: add + 34, end: add + 70, color: AMB },
        ]}
        bands={[{ kind: 'col', i: 2, start: add, end: r2, color: AMB, op: 0.12 }, { kind: 'col', i: 3, start: add, end: r2, color: AMB, op: 0.12 }]} />
      <Chip x={PX} y={190} start={tf(scene, 0, 'Case three')} color={CC[2]} size={52}>Case 3 · share just 1</Chip>
      <Label x={PX} y={320} start={keep} end={add} size={54} color={C.ink}>keep col 1 or col 2: 2 choices</Label>
      <Label x={PX} y={320} start={add} end={cnt} size={54} color={C.ink}>add col 3 or col 4: 2 choices</Label>
      <Label x={PX} y={320} start={cnt} end={r34} size={54} color={C.ink}>count the 1s in each column</Label>
      {FOUR_ROWS.map((v, i) => (
        <Mini key={i} x={PX + 20 + (i % 2) * 300} y={410 + Math.floor(i / 2) * 76} rows={[v]} cs={52} start={four - 30 + i * 8} end={cnt} hl={i === 0 ? 0 : undefined} />
      ))}
      <Label x={PX + 20} y={580} start={four} end={cnt} size={56} color={VIO}>2 × 2 = 4 second rows</Label>
      {[['full', C.muted], ['half', BLU], ['half', BLU], ['empty', AMB]].map(([t, col], c) => (
        <Label key={c} x={300 + c * 120 + 60} y={790} start={c === 0 ? fullS : c === 3 ? emptyS : halfS} end={r34} size={40} color={col} center>{t}</Label>
      ))}
      <Label x={PX} y={320} start={r34} end={pick} size={54} color={AMB} w={960}>column 4 needs two 1s: rows 3 and 4 both use it</Label>
      <Label x={PX} y={320} start={pick} end={r4} size={54} color={C.ink} w={960}>row 3 picks column 2 or column 3</Label>
      <Label x={PX} y={460} start={pick + 6} end={r4} size={120} color={VIO} weight={900}>× 2</Label>
      <Label x={PX} y={320} start={r4} size={54} color={C.ink} w={960}>row 4 is forced</Label>
      <Box x={PX} y={640} w={780} start={tf(scene, 6, 'four times two')} color={CC[2]}>Case 3: <Tex tex={T`4 \times 2 = 8`} size={56} color={OK} /></Box>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const one = tf(scene, 0, 'one plus'), six = tf(scene, 0, 'six plus'), eight = tf(scene, 0, 'eight makes'), fif = tf(scene, 0, 'fifteen');
  const ans = lineEnd(scene, 2);
  const f = useCurrentFrame();
  const bp = f >= ans ? pop(f, ans) : 0;
  return (
    <>
      {[ONE, TWO, THREE].map((g, i) => (
        <Mini key={i} x={140} y={150 + i * 230} rows={g} cs={44} start={[one, six, eight][i]} />
      ))}
      {['1 way', '6 ways', '8 ways'].map((t, i) => (
        <Label key={i} x={400} y={205 + i * 230} start={[one, six, eight][i]} size={60} color={CC[i]}>Case {i + 1}: {t}</Label>
      ))}
      <Terms x={PX + 20} y={200} size={90} terms={[
        { tex: '1', start: one }, { tex: '+\\,6', start: six }, { tex: '+\\,8', start: eight }, { tex: '=\\,15', start: fif, color: VIO },
      ]} />
      <Label x={PX + 20} y={320} start={one} size={44} color={C.muted}>ways for each top row</Label>
      <Terms x={PX + 20} y={400} size={90} terms={[
        { tex: '6', start: L(1, 0.02) }, { tex: T`\times\,15`, start: tf(scene, 1, 'times') }, { tex: '=\\,90', start: tf(scene, 1, 'ninety'), color: VIO },
      ]} />
      <Label x={PX + 20} y={520} start={L(1, 0.02)} size={44} color={C.muted}>6 top rows × 15</Label>
      {bp > 0 && (
        <div style={{ position: 'absolute', left: PX + 20, top: 600, padding: '12px 48px', borderRadius: 40, background: OK, color: '#fff', fontSize: 120, fontWeight: 900, transform: `scale(${bp})`, transformOrigin: '0 50%', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
          90 · D
        </div>
      )}
      <Confetti x={PX + 300} y={680} start={ans} seed={7} />
      <Chime start={ans} />
    </>
  );
};

// sol2: example tops per phase
const TOPS: string[][] = [['1100', '1100'], ['1100', '0011'], ['1100', '1010']];
const COUNTS = [[2, 2, 0, 0], [1, 1, 1, 1], [2, 1, 1, 0]];
const TX = 980;
const SolTwo: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cut = tf(scene, 0, 'cut');
  const t4 = L(4, 0), t5 = L(7, 0), t6 = L(10, 0), t7 = L(11, 0);
  const phase = f < t4 ? 2 : f < t5 ? 0 : f < t6 ? 1 : 2;
  const cnt = COUNTS[phase];
  const topS = tf(scene, 1, 'Count');
  const needS = [tf(scene, 2, 'two on top'), tf(scene, 2, 'One needs'), tf(scene, 2, 'One needs'), tf(scene, 2, 'Zero needs')];
  const mirror = L(3, 0.1);
  const ox = 300, oy = 190, cs = 120;
  const topRows: GRow[] = [];
  const spans: [number, number, number][] = [[2, -30, t4], [0, t4, t5], [1, t5, t6], [2, t6, INF]];
  spans.forEach(([ph, s, e]) => TOPS[ph].forEach((v, r) => topRows.push(row(r, v, s, { snap: true, end: e }))));
  const cx = (c: number) => ox + c * cs + cs / 2;
  const showNeed = (c: number) => (f >= t4 ? 1 : ease(f, needS[c], 10));
  const rowY = [230, 340, 450];
  const prodStyle: React.CSSProperties = { display: 'flex', gap: 16, alignItems: 'center', width: 500 };
  const line = (y: number, counts: string, prod: React.ReactNode, total: React.ReactNode, s: number) => (
    <div style={{ position: 'absolute', left: TX, top: y, width: 900, height: 90, display: 'flex', alignItems: 'center' }}>
      <div style={{ width: 260, fontSize: 56, fontWeight: 900, opacity: ease(f, s, 8), color: VIO }}>{counts}</div>
      <div style={prodStyle}>{prod}</div>
      <div style={{ width: 140 }}>{total}</div>
    </div>
  );
  return (
    <>
      <Grid labels={-30} rows={[...topRows, ...[0, 1].map((r) => row(r + 2, '????', cut, { snap: true }))]}
        bands={[{ kind: 'row', i: 0, start: cut, color: BLU, op: 0.1 }, { kind: 'row', i: 1, start: cut, color: BLU, op: 0.1 }, { kind: 'row', i: 2, start: cut, color: VIO, op: 0.1 }, { kind: 'row', i: 3, start: cut, color: VIO, op: 0.1 }]} />
      {f >= cut && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={ox - 30} y1={oy + 2 * cs} x2={ox - 30 + (4 * cs + 60) * ease(f, cut, 16)} y2={oy + 2 * cs} stroke={RED} strokeWidth={8} strokeDasharray="22 14" strokeLinecap="round" />
        </svg>
      )}
      <Label x={820} y={oy + 60} start={cut + 12} end={t4} size={44} color={BLU}>top</Label>
      <Label x={820} y={oy + 300} start={cut + 12} end={t4} size={44} color={VIO}>bottom</Label>
      {/* top counts */}
      <Label x={ox - 24} y={684} start={topS} size={40} color={BLU} w={0}>
        <span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>top ones</span>
      </Label>
      {[0, 1, 2, 3].map((c) => (
        <Label key={`t${c}`} x={cx(c)} y={684} start={topS} size={52} color={cnt[c] === 0 ? AMB : C.ink} center weight={900}>{cnt[c]}</Label>
      ))}
      {f >= mirror && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, mirror, 10)}>
          {[0, 1, 2, 3].map((c) => (
            <g key={c} stroke={C.muted} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M ${cx(c)} 748 v 24 M ${cx(c) - 12} 762 l 12 12 l 12 -12`} />
            </g>
          ))}
        </svg>
      )}
      <Label x={ox - 24} y={778} start={needS[0]} size={40} color={VIO} w={0}>
        <span style={{ position: 'absolute', right: 0, whiteSpace: 'nowrap' }}>bottom needs</span>
      </Label>
      {[0, 1, 2, 3].map((c) => {
        const nd = 2 - cnt[c];
        return (
          <div key={`n${c}`} style={{ position: 'absolute', left: cx(c) - 50, top: 778, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: showNeed(c) }}>{nd}</div>
        );
      })}
      {/* legend */}
      {[['top 2 → needs 0', needS[0]], ['top 1 → needs 1', needS[1]], ['top 0 → needs 2', needS[3]]].map(([t, s], i) => (
        <Label key={i} x={1000} y={220 + i * 100} start={s as number} end={t4} size={56} color={C.ink}>{t as string}</Label>
      ))}
      <Label x={1000} y={560} start={mirror} end={t4} size={50} color={C.muted} w={860}>top counts decide bottom needs</Label>
      {/* table */}
      <div style={{ position: 'absolute', left: TX, top: 140, width: 900, display: 'flex', fontSize: 34, fontWeight: 800, color: C.muted, opacity: ease(f, t4, 10) }}>
        <div style={{ width: 260 }}>top counts</div>
        <div style={{ width: 500 }}>orders × tops × bottoms</div>
        <div>total</div>
      </div>
      {line(rowY[0], '2, 2, 0, 0',
        <>
          <P s={tf(scene, 4, 'six column')}><Tex tex="6" size={58} /></P>
          <P s={tf(scene, 6, 'one top')}><Tex tex={T`\times 1`} size={58} /></P>
          <P s={tf(scene, 6, 'one bottom')}><Tex tex={T`\times 1`} size={58} /></P>
        </>,
        <P s={tf(scene, 6, "That's six")}><Tex tex="=6" size={62} color={VIO} /></P>, t4)}
      {line(rowY[1], '1, 1, 1, 1',
        <>
          <P s={t5 + 6}><Tex tex="1" size={58} /></P>
          <P s={tf(scene, 8, 'six tops')}><Tex tex={T`\times 6`} size={58} /></P>
          <P s={tf(scene, 9, 'six bottoms')}><Tex tex={T`\times 6`} size={58} /></P>
        </>,
        <P s={tf(scene, 9, 'thirty-six')}><Tex tex="=36" size={62} color={VIO} /></P>, t5)}
      {line(rowY[2], '2, 1, 1, 0',
        <>
          <P s={tf(scene, 10, 'four spots')} e={t7}><Tex tex={T`4\times 3=12`} size={58} /></P>
          <P s={t7 + 4}><Tex tex="12" size={58} /></P>
          <P s={tf(scene, 12, 'two tops')}><Tex tex={T`\times 2`} size={58} /></P>
          <P s={tf(scene, 12, 'two bottoms')}><Tex tex={T`\times 2`} size={58} /></P>
        </>,
        <P s={tf(scene, 12, 'forty-eight')}><Tex tex="=48" size={62} color={VIO} /></P>, t6)}
      <Terms x={TX + 10} y={575} size={78} terms={[
        { tex: '6', start: tf(scene, 13, 'Six plus') }, { tex: '+\\,36', start: tf(scene, 13, 'thirty-six') }, { tex: '+\\,48', start: tf(scene, 13, 'forty-eight') }, { tex: '=\\,90', start: tf(scene, 13, 'ninety'), color: OK },
      ]} />
      {/* why each tops/bottoms factor: one note per table row, cleared before the sum */}
      <Label x={TX} y={560} start={L(5, 0.05)} end={t5} size={44} color={BLU} w={900}>both top rows use the two full columns → 1 way</Label>
      <Label x={TX} y={560} start={L(7, 0.3)} end={t6} size={44} color={BLU} w={900}>row 1: any of 6 → row 2 forced</Label>
      <Label x={TX} y={560} start={L(11, 0.05)} end={L(13, 0)} size={44} color={BLU} w={900}>both use the full column; which row gets which half-full one? 2 ways</Label>
      <Puzzle s={tf(scene, 14, 'puzzle pieces') - 30} />
    </>
  );
};

const Puzzle: React.FC<{ s: number }> = ({ s }) => {
  const f = useCurrentFrame();
  if (f < s - 10) return null;
  const g = (1 - ease(f, s, 22)) * 90;
  const click = 1 + 0.07 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s - 22) / 12)));
  const y = 700, w = 230, h = 110, x0 = 1130;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, s - 10, 10) }} width={1920} height={1080}>
      <g transform={`translate(${x0 + w} ${y + h / 2}) scale(${click}) translate(${-(x0 + w)} ${-(y + h / 2)})`}>
        <rect x={x0 + w - g} y={y} width={w} height={h} rx={14} fill={VIO} />
        <circle cx={x0 + w - g} cy={y + h / 2} r={22} fill={C.bg} />
        <rect x={x0 - g} y={y} width={w} height={h} rx={14} fill={BLU} />
        <circle cx={x0 + w - g} cy={y + h / 2} r={22} fill={BLU} />
        <text x={x0 + w / 2 - g} y={y + h / 2 + 16} fontSize={44} fontWeight={900} textAnchor="middle" fill="#fff">top</text>
        <text x={x0 + w + w / 2 - g} y={y + h / 2 + 16} fontSize={44} fontWeight={900} textAnchor="middle" fill="#fff">bottom</text>
      </g>
    </svg>
  );
};

const TRAP_Y = [130, 300, 470, 640];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const S = [L(0, 0.05), L(1, 0.05), L(2, 0.05), L(3, 0.05)];
  const swap = tf(scene, 4, 'swap');
  const sw = ease(f, swap, 22);
  const card = (i: number, name: string, val: string, tex: string, note: string) => (
    <Box key={i} x={90} y={TRAP_Y[i]} w={900} h={150} start={S[i]} color={RED}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: -4 }}>
        <span style={{ color: C.muted, fontSize: 44 }}>{name}</span>
        <span style={{ fontSize: 58, fontWeight: 900 }}>{val}</span>
        <span style={{ color: RED, fontSize: 52 }}>✗</span>
        <Tex tex={tex} size={52} color={C.ink} />
      </div>
      <div style={{ fontSize: 38, color: C.muted, fontWeight: 700, marginTop: -2 }}>{note}</div>
    </Box>
  );
  return (
    <>
      {card(0, 'A', '36', T`=\,6\times 6`, 'case 2 only')}
      {card(1, 'B', '48', T`=\,6\times 8`, 'case 3 only')}
      {card(2, 'C', '84', T`=\,36+48`, 'missing case 1')}
      {card(3, 'E', '96', T`=\,36+48+12`, 'case 1 counted 6 × 2')}
      {/* right panel: the case-1 grid */}
      <Grid n={4} cs={84} ox={1170} oy={200} plain bg={S[2]}
        rows={[
          row(0, '1100', S[2], { snap: true }), row(1, '1100', S[2], { snap: true }),
          row(2, '0011', S[2], { snap: true, dy: () => sw * 84 }), row(3, '0011', S[2], { snap: true, dy: () => -sw * 84 }),
        ]}
        bands={[{ kind: 'row', i: 2, start: S[3], color: VIO, op: 0.22 }, { kind: 'row', i: 3, start: S[3], color: VIO, op: 0.22 }]} />
      {f >= tf(scene, 2, 'forgets') && f < S[3] && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, tf(scene, 2, 'forgets'), 10) * (1 - ease(f, S[3] - 8, 8))}>
          <g stroke={RED} strokeWidth={12} strokeLinecap="round">
            <line x1={1180} y1={210} x2={1500} y2={520} /><line x1={1500} y1={210} x2={1180} y2={520} />
          </g>
        </svg>
      )}
      <Label x={1170} y={540} start={tf(scene, 2, 'forgets')} end={S[3]} size={46} color={RED}>case 1 left out</Label>
      <Label x={1550} y={330} start={S[3]} size={90} color={VIO} weight={900}>⇅</Label>
      <TexAt x={1170} y={560} start={S[3]} end={swap} tex={T`6\times 2=12`} size={64} color={RED} />
      <Label x={1170} y={560} start={swap} size={52} color={OK}>same grid!</Label>
      <div style={{ position: 'absolute', left: 1170, top: 640, opacity: ease(f, swap + 16, 10), display: 'flex', gap: 28, alignItems: 'center', fontSize: 92, fontWeight: 900 }}>
        <span style={{ color: RED, textDecoration: 'line-through' }}>12</span><span style={{ color: C.muted }}>→</span><span style={{ color: OK }}>6</span>
      </div>
    </>
  );
};

const VB = { n: 3, cs: 130, ox: 300, oy: 190 };
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid {...VB} labels={-30} badges={L(0, 0.55)} colBadges={L(0, 0.6)} />
      <QCard x={800} y={190} w={1050} start={L(0, 0.02)} mark={L(0, 0.7)} size={48} three />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Grid {...VB} labels={-30} badges={-30} colBadges={-30} />
    <QCard x={800} y={110} w={1050} start={-20} size={44} three />
    <Countdown scene={scene} seconds={5} x={1330} y={640} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const top = tf(scene, 0, 'top row');
  const copy = tf(scene, 1, 'copy');
  const need = tf(scene, 1, 'would need');
  const sh = tf(scene, 2, 'shares one');
  const forced = tf(scene, 2, 'forced');
  const R2 = L(2, 0.0) - 6;
  return (
    <>
      <Grid {...VB} labels={-30} tally={copy}
        rows={[row(0, '110', top), row(1, '110', copy, { end: R2, op: 0.4, strike: need }), row(2, '???', need, { end: R2, snap: false }), row(1, '101', sh), row(2, '011', forced)]}
        emptyFrom={need} emptyTo={R2} />
      {[['110', 0], ['101', 1], ['011', 2]].map(([v, i]) => (
        <Mini key={i as number} x={PX + 20 + (i as number) * 230} y={220} rows={[v as string]} cs={64} start={tf(scene, 0, 'three ways') - 10 + (i as number) * 10} hl={i === 0 ? 0 : undefined} />
      ))}
      <Label x={PX + 20} y={320} start={tf(scene, 0, 'three ways')} size={56} color={VIO}>3 ways for the top row</Label>
      <Label x={PX} y={420} start={need} end={R2} size={52} color={RED} w={960}>row 3 would need two 1s in one column ✗</Label>
      <Label x={PX} y={420} start={sh} size={52} color={C.ink} w={960}>row 2: 101 or 011, so 2 ways</Label>
      <Label x={PX} y={510} start={forced} size={52} color={C.ink} w={960}>row 3 is forced</Label>
      <Terms x={PX + 10} y={620} size={96} terms={[
        { tex: '3', start: tf(scene, 3, 'Three') }, { tex: T`\times\,2`, start: tf(scene, 3, 'times two') }, { tex: '=\\,6', start: tf(scene, 3, 'six fillings'), color: OK },
      ]} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Box x={160} y={150} w={1600} h={170} start={L(0, 0.15)} color={VIO}>
        <div style={{ fontSize: 50, whiteSpace: 'nowrap' }}>Fixed row and column totals → <span style={{ color: VIO }}>split on how two rows overlap</span></div>
      </Box>
      {[['Case 1 · same', ['1100', '1100'], 0], ['Case 2 · share none', ['1100', '0011'], 1], ['Case 3 · share just 1', ['1100', '1010'], 2]].map(([t, pair, ci], i) => (
        <div key={i}>
          <Box x={160 + i * 540} y={400} w={520} h={300} start={L(1, 0.0) + i * 12} color={CC[ci as number]}>
            <div style={{ fontSize: 42, color: CC[ci as number], marginBottom: 14, whiteSpace: 'nowrap' }}>{t as string}</div>
          </Box>
          <Mini x={160 + i * 540 + 140} y={500} rows={pair as string[]} cs={64} start={L(1, 0.0) + i * 12 + 6} />
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-row1': SolRow1,
  'sol1-same': SolSame,
  'sol1-none': SolNone,
  'sol1-one': SolOne,
  'sol1-total': SolTotal,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big 4x4 grid, top rows 1100 / 1010 filled, bottom two rows "?", grey column counts. No answer, no choices.
export const Thumb: React.FC = () => {
  const cs = 128, ox = 70, oy = 22;
  const rows = ['1100', '1010', '????', '????'];
  const counts = [2, 1, 1, 0];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="b">It’s <span style={{ color: RED }}>84</span>?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660">
        {rows.map((r, ri) => r.split('').map((ch, c) => {
          const x = ox + c * cs, y = oy + ri * cs;
          const fill = ch === '1' ? GREEN1 : ch === '0' ? '#e3e7ef' : C.violetSoft;
          return (
            <g key={`${ri}${c}`}>
              <rect x={x + 5} y={y + 5} width={cs - 10} height={cs - 10} rx={20} fill={fill} stroke={ch === '?' ? VIO : 'none'} strokeWidth={4} strokeDasharray="12 9" />
              <text x={x + cs / 2} y={y + cs / 2 + 22} fontSize={ch === '?' ? 70 : 64} fontWeight={900} textAnchor="middle" fill={ch === '1' ? '#fff' : ch === '0' ? '#9aa3b5' : VIO}>{ch}</text>
            </g>
          );
        }))}
        {counts.map((v, c) => (
          <text key={c} x={ox + c * cs + cs / 2} y={oy + 4 * cs + 62} fontSize={62} fontWeight={900} textAnchor="middle" fill={C.muted}>{v}</text>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
