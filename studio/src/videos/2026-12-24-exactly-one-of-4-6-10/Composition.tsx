import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-exactly-one-of-4-6-10';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // counted regions
const BLUE = C.blue; // circle 4
const VIO = C.violet; // circle 6
const AMB = C.amber; // circle 10
const RED = C.red; // traps / taken out
const OK = C.green; // the answer
const INK = C.ink;
const GREY = '#8a91a0';
const MINUS = '−';
const INF = 1e9;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** Start of line i; throws on a stale index. */
const L = (s: Scene, i: number) => {
  if (i >= s.lines.length) throw new Error(`no line ${i} in ${s.id}`);
  return at(s, i);
};

// ---------- numbers (same as verify.py) ----------
// 1..600, exactly one of 4,6,10: 80+40+20 = 140. Variant 1..180, 6,9,15: 16+8+4 = 28.
const ANSWERS = ['110', '140', '170', '210', '310'];

// ---------- Venn geometry ----------
const R = 200;
const CIRC = [
  { x: 420, y: 380 },
  { x: 660, y: 380 },
  { x: 540, y: 590 },
];
const COLS = [BLUE, VIO, AMB];
const PAIRS: [number, number][] = [
  [0, 1], // 4&6 (top lens)
  [0, 2], // 4&10 (lower-left lens)
  [1, 2], // 6&10 (lower-right lens)
];
const LAB: [number, number][] = [
  [540, 300],
  [424, 540],
  [656, 540],
];
const CEN: [number, number] = [540, 455];
const NAME: [number, number][] = [
  [300, 305],
  [780, 305],
  [540, 636],
];
const CNT: [number, number][] = [
  [310, 400],
  [770, 400],
  [540, 724],
];

const pulse = (f: number, t0: number, dur = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / dur)));
const Halo: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; o?: number; weight?: number }> = ({ x, y, t, size = 52, color = INK, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {t}
    </text>
  );

type Three = [number, number, number];
type VP = {
  id: string;
  names?: [string, string, string];
  only?: Three; // counted outer regions, green
  grey?: Three; // whole pair (lens + centre) greyed out
  lens?: number; // all lenses grey: not counted
  cen?: number; // centre grey
  cenFlash?: number;
  outline?: Three; // whole pair outlined
  ring?: Three; // circle highlighted
  texts?: [string, string, string, string]; // lens labels + centre
  tO?: [number, number, number, number];
  counts?: [string, string, string];
  cO?: Three;
  children?: React.ReactNode;
};

const VennG: React.FC<VP> = ({ id, names = ['4', '6', '10'], only = [0, 0, 0], grey = [0, 0, 0], lens = 0, cen = 0, cenFlash = 0, outline = [0, 0, 0], ring = [0, 0, 0], texts = ['12s', '20s', '30s', '60s'], tO = [0, 0, 0, 0], counts = ['', '', ''], cO = [0, 0, 0], children }) => {
  const clip2 = (a: number, b: number, node: React.ReactNode, key: number) => (
    <g key={key} clipPath={`url(#${id}c${a})`}>
      <g clipPath={`url(#${id}c${b})`}>{node}</g>
    </g>
  );
  const full = (fill: string, o: number) => <rect x={0} y={0} width={1000} height={900} fill={fill} opacity={o} />;
  return (
    <g>
      <defs>
        {CIRC.map((c, i) => (
          <clipPath id={`${id}c${i}`} key={i}>
            <circle cx={c.x} cy={c.y} r={R} />
          </clipPath>
        ))}
        {CIRC.map((_, i) => (
          <mask id={`${id}o${i}`} key={i} maskUnits="userSpaceOnUse" x={0} y={0} width={1000} height={900}>
            <rect x={0} y={0} width={1000} height={900} fill="#fff" />
            {CIRC.map((c, j) => (j === i ? null : <circle key={j} cx={c.x} cy={c.y} r={R} fill="#000" />))}
          </mask>
        ))}
      </defs>
      {CIRC.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={R} fill={COLS[i]} fillOpacity={0.1} />
      ))}
      {PAIRS.map(([a, b], k) => (lens > 0 || grey[k] > 0 ? clip2(a, b, full(GREY, 0.3 * Math.max(lens, grey[k])), k) : null))}
      {cen > 0 && clip2(0, 1, <g clipPath={`url(#${id}c2)`}>{full(GREY, 0.45 * cen)}</g>, 8)}
      {cenFlash > 0 && clip2(0, 1, <g clipPath={`url(#${id}c2)`}>{full(RED, 0.6 * cenFlash)}</g>, 9)}
      {CIRC.map((c, i) =>
        only[i] > 0 ? (
          <g key={i}>
            <g clipPath={`url(#${id}c${i})`}>
              <rect x={0} y={0} width={1000} height={900} mask={`url(#${id}o${i})`} fill={GRN} opacity={0.38 * only[i]} />
            </g>
          </g>
        ) : null,
      )}
      {CIRC.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={R} fill="none" stroke={COLS[i]} strokeWidth={6 + 10 * ring[i]} />
      ))}
      {outline.map((o, k) => {
        if (o <= 0) return null;
        const [a, b] = PAIRS[k];
        return (
          <g key={k} opacity={o}>
            <g clipPath={`url(#${id}c${b})`}>
              <circle cx={CIRC[a].x} cy={CIRC[a].y} r={R} fill="none" stroke={INK} strokeWidth={14} />
            </g>
            <g clipPath={`url(#${id}c${a})`}>
              <circle cx={CIRC[b].x} cy={CIRC[b].y} r={R} fill="none" stroke={INK} strokeWidth={14} />
            </g>
          </g>
        );
      })}
      {names.map((n, i) => (
        <Halo key={i} x={NAME[i][0]} y={NAME[i][1]} t={n} size={72} color={COLS[i]} />
      ))}
      {LAB.map(([x, y], k) => (
        <Halo key={k} x={x} y={y} t={texts[k]} size={48} o={tO[k]} />
      ))}
      <Halo x={CEN[0]} y={CEN[1]} t={texts[3]} size={48} o={tO[3]} />
      {CNT.map(([x, y], i) => (
        <Halo key={i} x={x} y={y} t={counts[i]} size={64} o={cO[i]} />
      ))}
      {children}
    </g>
  );
};

const Venn: React.FC<VP & { x?: number; y?: number; k?: number }> = ({ x = 0, y = 0, k = 1, ...p }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <VennG {...p} />
    </g>
  </svg>
);

const Full: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
    {children}
  </svg>
);

// ---------- html helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 60, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = INK, weight = 800, end, w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: w ? 'normal' : 'nowrap', width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; fill?: boolean; size?: number; pad?: number; end?: number; pulseAt?: number; dim?: number; children: React.ReactNode }> = ({ x, y, start, color = INK, fill = false, size = 52, pad = 30, end, pulseAt, dim = 1, children }) => {
  const f = useCurrentFrame();
  const pz = pulseAt === undefined ? 0 : pulse(f, pulseAt, 26);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: fill ? color : C.card, border: `5px solid ${color}`, color: fill ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: pz > 0.05 ? `0 0 0 ${6 * pz}px ${color}55` : '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${1 + 0.07 * pz})`, transformOrigin: 'left center', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * dim * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start = 0, size = 48, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(color && { border: `5px solid ${color}` }), ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulseAt?: (i: number) => number; size?: number }> = ({ x, y, start, pulseAt, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {ANSWERS.map((v, i) => {
        const on = pulseAt ? pulse(f, pulseAt(i), 26) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', border: '5px solid transparent', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCARD = (m1 = 9999, m2 = 9999) => (
  <>
    How many whole numbers <Mark on={m1}>from 1 to 600</Mark> are multiples of <Mark on={m2}>exactly one</Mark> <span style={{ whiteSpace: 'nowrap' }}>of the numbers 4, 6 and 10?</span>
  </>
);
const VQ = (m1 = 9999, m2 = 9999) => (
  <>
    Whole numbers <span style={{ whiteSpace: 'nowrap' }}><Mark on={m1}>from 1 to 180</Mark></span>: how many are multiples of <Mark on={m2}>exactly one</Mark> of 6, 9 and 15?
  </>
);

// small Venn used under the question card
const VK = 0.62;
const VX = -26;
const VY = 348;
const ALL: Three = [1, 1, 1];

const Tag: React.FC<{ ok: boolean; children: React.ReactNode; start: number }> = ({ ok, children, start }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ marginRight: 26, opacity: ease(f, start, 8) }}>
      {children}
      <span style={{ color: ok ? OK : RED, marginLeft: 6 }}>{ok ? '✓' : '✗'}</span>
    </span>
  );
};

// ---------- side table: label + equation rows ----------
type Row = { label: string; color?: string; tex: string; at: number; res?: string; resAt?: number };
const Rows: React.FC<{ rows: Row[]; y?: number; gap?: number; size?: number; labelW?: number; x?: number; end?: number }> = ({ rows, y = 170, gap = 82, size = 58, labelW = 230, x = 990, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) =>
        f < r.at || f >= end ? null : (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * gap, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, r.at, 10) * (end === INF ? 1 : 1 - ease(f, end - 8, 8)) }}>
            <span style={{ width: labelW, fontSize: 48, fontWeight: 900, color: r.color ?? INK }}>{r.label}</span>
            <Tex tex={r.tex} size={size} />
            {r.res && (
              <span style={{ marginLeft: 14, opacity: ease(f, r.resAt ?? r.at, 8) }}>
                <Tex tex={r.res} size={size} />
              </span>
            )}
          </div>
        ),
      )}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = sq(scene, 0, 'four six ten');
  const just = wf(scene, 0, 'just one');
  const lists = [
    { t: '4, 8, 12, …', c: BLUE },
    { t: '6, 12, 18, …', c: VIO },
    { t: '10, 20, 30, …', c: AMB },
  ];
  return (
    <>
      <Card x={120} y={130} w={1680} size={48} start={-100}>
        {QCARD()}
      </Card>
      <ChoiceRow x={120} y={345} start={() => -100} />
      {lists.map((l, i) => (
        <Chip key={i} x={120 + i * 570} y={520} start={0} color={l.c} size={60} pulseAt={marks[i]} pad={44}>
          {l.t}
        </Chip>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontSize: 100, fontWeight: 900, color: GRN, opacity: ease(f, just, 10), transform: `scale(${1 + 0.12 * pulse(f, just, 30)})` }}>
        just one?
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pz = [...sq(scene, 3, 'one one one'), ...sq(scene, 4, 'two three')];
  return (
    <>
      <Card x={120} y={130} w={1680} size={48} start={-100}>
        {QCARD(wf(scene, 1, 'from one'), wf(scene, 2, 'exactly one'))}
      </Card>
      <ChoiceRow x={120} y={345} start={() => -100} pulseAt={(i) => pz[i]} />
      <Venn x={VX} y={VY} k={VK} id="qu" />
      <div style={{ position: 'absolute', left: 660, top: 560, ...fadeUp(f, L(scene, 0) + 4) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 110, color: VIO }}>Vantee</span>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 6 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items = [
    {
      n: '8', dest: [310, 405] as [number, number], col: GRN, t0: wf(scene, 0, 'eight'), flyAt: wf(scene, 0, 'exactly one'),
      tags: [[true, wf(scene, 0, 'four')], [false, wf(scene, 0, 'six')], [false, wf(scene, 0, 'ten')]] as [boolean, number][],
      badge: 'counts: exactly one', bcol: OK, badgeAt: wf(scene, 0, 'counts'),
    },
    {
      n: '12', dest: LAB[0], col: RED, t0: L(scene, 1), flyAt: wf(scene, 1, "that's two"),
      tags: [[true, wf(scene, 1, 'four')], [true, wf(scene, 1, 'six')], [false, wf(scene, 1, "that's two")]] as [boolean, number][],
      badge: '2 lists: no', bcol: RED, badgeAt: wf(scene, 1, 'not count'),
    },
    {
      n: '60', dest: CEN, col: RED, t0: L(scene, 2), flyAt: wf(scene, 2, 'all three'),
      tags: [[true, wf(scene, 2, 'all three')], [true, wf(scene, 2, 'all three')], [true, wf(scene, 2, 'all three')]] as [boolean, number][],
      badge: '3 lists: no', bcol: RED, badgeAt: wf(scene, 2, "doesn't count"),
    },
  ];
  return (
    <>
      <Venn id="as" only={[ease(f, items[0].badgeAt, 14), ease(f, items[0].badgeAt, 14), ease(f, items[0].badgeAt, 14)]} lens={ease(f, items[1].badgeAt, 14)} cen={ease(f, items[2].badgeAt, 14)}>
        {items.map((it, i) => {
          const y = 250 + i * 215;
          const fly = ease(f, it.flyAt, 22);
          const cx = 1030 + (it.dest[0] - 1030) * fly;
          const cy = y + (it.dest[1] - y) * fly;
          const o = ease(f, it.t0, 10);
          return (
            <g key={i}>
              <g opacity={o}>
                <circle cx={cx} cy={cy} r={46} fill={C.card} stroke={it.col} strokeWidth={6} />
                <Halo x={cx} y={cy + 2} t={it.n} size={52} />
              </g>
            </g>
          );
        })}
      </Venn>
      {items.map((it, i) => {
        const y = 250 + i * 215;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 1130, top: y - 62, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
              {['÷4', '÷6', '÷10'].map((d, k) => (
                <Tag key={d} ok={it.tags[k][0]} start={it.tags[k][1]}>
                  {d}
                </Tag>
              ))}
            </div>
            <Chip x={1130} y={y + 12} start={it.badgeAt} color={it.bcol} fill size={48} pad={26}>
              {it.badge}
            </Chip>
          </div>
        );
      })}
    </>
  );
};

const Pause: React.FC<{ scene: Scene; choices?: boolean; children: React.ReactNode }> = ({ scene, choices, children }) => (
  <>
    <Card x={100} y={170} w={1100} size={50}>
      {children}
    </Card>
    {choices && <ChoiceRow x={100} y={520} start={() => 10} size={52} />}
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} choices>{QCARD()}</Pause>;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene}>{VQ()}</Pause>;

const Lists: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = wf(scene, 1, 'divided');
  const t4r = wf(scene, 1, 'is one');
  const t6 = wf(scene, 2, 'one hundred');
  const t10 = wf(scene, 2, 'sixty');
  const t12 = wf(scene, 3, 'twelve');
  const tNot = wf(scene, 3, 'not twenty');
  const lbl12 = wf(scene, 4, 'twelve');
  const r12 = wf(scene, 4, 'is fifty');
  const lbl20 = wf(scene, 5, 'meet at twenty', 2);
  const r20 = wf(scene, 5, "that's thirty");
  const lbl30 = wf(scene, 5, 'meet at thirty', 2);
  const r30 = wf(scene, 5, "that's twenty");
  const lbl60 = wf(scene, 6, 'sixty');
  const r60 = wf(scene, 6, 'ten numbers');
  const stripsEnd = L(scene, 4);
  const ring = [0, 1, 2].map((k) => pulse(f, L(scene, 0) + 40 + k * 18, 24)) as Three;
  const rows: Row[] = [
    { label: '4', color: BLUE, tex: '600 \\div 4', at: t4, res: '= 150', resAt: t4r },
    { label: '6', color: VIO, tex: '600 \\div 6 = 100', at: t6 },
    { label: '10', color: AMB, tex: '600 \\div 10 = 60', at: t10 },
    { label: '4 & 6', tex: '600 \\div 12', at: lbl12, res: '= 50', resAt: r12 },
    { label: '4 & 10', tex: '600 \\div 20 = 30', at: r20 },
    { label: '6 & 10', tex: '600 \\div 30 = 20', at: r30 },
    { label: 'all three', tex: '600 \\div 60 = 10', at: r60 },
  ];
  const strip = (nums: number[], y: number, color: string, start: number) =>
    nums.map((n, i) => {
      const hit = n === 12 && f >= t12;
      return (
        <div key={n} style={{ position: 'absolute', left: 1200 + i * 120, top: y, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, borderRadius: 18, border: `5px solid ${color}`, background: hit ? color : C.card, color: hit ? '#fff' : INK, opacity: ease(f, start + i * 5, 8) * (1 - ease(f, stripsEnd - 8, 8)) }}>
          {n}
        </div>
      );
    });
  return (
    <>
      <Venn
        id="li"
        ring={ring}
        outline={[ease(f, lbl12, 14) * (1 - ease(f, L(scene, 5), 10)), 0, 0]}
        texts={['12s', '20s', '30s', '60s']}
        tO={[ease(f, t12, 10), ease(f, lbl20, 10), ease(f, lbl30, 10), ease(f, lbl60, 10)]}
      />
      <Rows rows={rows} />
      {f >= L(scene, 3) && f < stripsEnd && (
        <>
          <TextRow x={1000} y={468} start={L(scene, 3) + 30} color={BLUE} size={56} end={stripsEnd - 10}>
            4s:
          </TextRow>
          {strip([4, 8, 12], 460, BLUE, wf(scene, 3, 'four'))}
          <TextRow x={1000} y={580} start={L(scene, 3) + 40} color={VIO} size={56} end={stripsEnd - 10}>
            6s:
          </TextRow>
          {strip([6, 12], 572, VIO, wf(scene, 3, 'six'))}
          <div style={{ position: 'absolute', left: 1600, top: 500, width: 120, height: 120, opacity: ease(f, tNot, 10) * (1 - ease(f, stripsEnd - 8, 8)) }}>
            <div style={{ fontSize: 72, fontWeight: 900, textAlign: 'center', color: GREY }}>24</div>
            <svg width={120} height={96} style={{ position: 'absolute', left: 0, top: 0 }}>
              <line x1={20} y1={78} x2={100} y2={18} stroke={RED} strokeWidth={10} strokeLinecap="round" />
            </svg>
          </div>
        </>
      )}
    </>
  );
};

const Only: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m50 = wf(scene, 1, 'fifty');
  const m30 = wf(scene, 1, 'thirty');
  const tw = wf(scene, 2, 'twice');
  const back = wf(scene, 3, 'put them back');
  const q = sq(scene, 3, 'one fifty thirty ten eighty', 'back once');
  const six = sq(scene, 4, 'one fifty twenty ten forty');
  const ten = sq(scene, 5, 'sixty thirty twenty ten twenty', 'ten');
  const sum = sq(scene, 6, 'eighty forty twenty', 'add');
  const rev = wf(scene, 7, 'one hundred forty');
  const end = lineEnd(scene, 7);
  const l4 = L(scene, 4);
  const l5 = L(scene, 5);
  const l6 = L(scene, 6);
  const t4 = L(scene, 0) + 20;
  const r0 = wf(scene, 0, 'one hundred fifty');
  // circle highlighted while its row is built
  const cur: Three = [f < l4 ? 1 : 0, f >= l4 && f < l5 ? 1 : 0, f >= l5 && f < l6 ? 1 : 0];
  const done: Three = [ease(f, q[4], 10), ease(f, six[4], 10), ease(f, ten[4], 10)];
  const grey: Three = [
    f < l4 ? ease(f, m50, 10) * (1 - ease(f, l4 - 10, 10)) : f < l5 ? ease(f, six[1], 10) : 0,
    f < l4 ? ease(f, m30, 10) * (1 - ease(f, l4 - 10, 10)) : f >= l5 && f < l6 ? ease(f, ten[1], 10) : 0,
    f >= l4 && f < l5 ? ease(f, six[2], 10) : f >= l5 && f < l6 ? ease(f, ten[2], 10) : 0,
  ];
  const Term: React.FC<{ tex: string; t: number; color?: string }> = ({ tex, t, color }) => (
    <span style={{ opacity: ease(f, t, 8), marginRight: 14 }}>
      <Tex tex={tex} size={60} color={color} />
    </span>
  );
  const row = (y: number, label: string, color: string, start: number, terms: [string, number, string?][]) =>
    f < start ? null : (
      <div style={{ position: 'absolute', left: 950, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <span style={{ width: 90, fontSize: 56, fontWeight: 900, color }}>{label}</span>
        {terms.map(([tex, t, c], i) => (
          <Term key={i} tex={tex} t={t} color={c} />
        ))}
      </div>
    );
  return (
    <>
      <Venn
        id="on"
        only={done}
        outline={[0, 0, 0]}
        ring={[cur[0] * 0.8, cur[1] * 0.8, cur[2] * 0.8]}
        grey={grey}
        cenFlash={Math.max(pulse(f, tw - 20, 20), pulse(f, tw + 2, 20)) * (f < back ? 1 : 0)}
        tO={[1, 1, 1, 1]}
        counts={['80', '40', '20']}
        cO={done}
        lens={ease(f, l6 + 6, 24)}
        cen={ease(f, l6 + 6, 24)}
      />
      {row(180, '4', BLUE, t4, [['150', r0], ['{}- 50', m50], ['{}- 30', m30], ['{}+ 10', q[3]], ['= 80', q[4], '#0a8f5e']])}
      {row(305, '6', VIO, l4, [['100', six[0]], ['{}- 50', six[1]], ['{}- 20', six[2]], ['{}+ 10', six[3]], ['= 40', six[4], '#0a8f5e']])}
      {row(430, '10', AMB, l5, [['60', ten[0]], ['{}- 30', ten[1]], ['{}- 20', ten[2]], ['{}+ 10', ten[3]], ['= 20', ten[4], '#0a8f5e']])}
      <TextRow x={950} y={310} start={wf(scene, 2, 'so we took')} color={RED} size={54} end={l4 - 12}>
        the 60s were taken out 2 times
      </TextRow>
      <TextRow x={950} y={400} start={back} color={OK} size={54} end={l4 - 12}>
        put them back once
      </TextRow>
      {f >= l6 && (
        <div style={{ position: 'absolute', left: 950, top: 600, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
          <Term tex="80" t={sum[0]} />
          <Term tex="{}+ 40" t={sum[1]} />
          <Term tex="{}+ 20" t={sum[2]} />
          <Term tex="= 140" t={rev} color="#0a8f5e" />
        </div>
      )}
      <Confetti x={1730} y={640} start={end} seed={7} />
      <Answer x={1750} y={730} value="B" start={end} chime={CHIME} />
    </>
  );
};

// ---------- blocks of sixty ----------
const tileXY = (n: number): [number, number] => [120 + ((n - 1) % 10) * 89, 190 + Math.floor((n - 1) / 10) * 92];

const Tile: React.FC<{ x: number; y: number; n: number; on: number; col: string; o: number }> = ({ x, y, n, on, col, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={80} height={80} rx={12} fill={C.card} stroke={C.line} strokeWidth={4} />
      {on > 0 && <rect x={x} y={y} width={80} height={80} rx={12} fill={col} fillOpacity={0.3} stroke={col} strokeWidth={7} opacity={on} />}
      <Halo x={x + 40} y={y + 42} t={`${n}`} size={48} />
    </g>
  );

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2);
  const l5 = L(scene, 5);
  const l6 = L(scene, 6);
  const q4 = sq(scene, 2, 'four eight sixteen twenty thirty forty fifty fifty', 'alone');
  const q6 = sq(scene, 3, 'six eighteen forty fifty', 'alone');
  const q10 = sq(scene, 4, 'ten fifty', 'alone');
  const hi: Record<number, [number, string]> = {};
  [4, 8, 16, 28, 32, 44, 52, 56].forEach((n, i) => (hi[n] = [q4[i], BLUE]));
  [6, 18, 42, 54].forEach((n, i) => (hi[n] = [q6[i], VIO]));
  [10, 50].forEach((n, i) => (hi[n] = [q10[i], AMB]));
  const c8 = wf(scene, 2, "that's eight", 1);
  const c4 = wf(scene, 3, "that's four", 1);
  const c2 = wf(scene, 4, "that's two", 1);
  const c14 = wf(scene, 4, 'fourteen');
  const t600 = wf(scene, 5, 'six hundred');
  const t10x = wf(scene, 5, 'ten times');
  const t140 = wf(scene, 5, 'one hundred forty');
  const tm = wf(scene, 5, 'matches');
  const demo = wf(scene, 1, 'adding sixty');
  const same = wf(scene, 1, 'never changes');
  const gridO = ease(f, l2, 12) * (1 - ease(f, l6 - 6, 10));
  return (
    <>
      <TextRow x={0} y={200} w={1920} start={wf(scene, 0, 'sixty')} end={l2 - 10} size={64}>
        <div style={{ textAlign: 'center' }}>60 is in all three lists</div>
      </TextRow>
      <TexRow x={560} y={320} tex="60 = 4 \times 15 = 6 \times 10 = 10 \times 6" start={wf(scene, 0, 'multiple')} size={60} end={demo} />
      <Full o={ease(f, demo, 10) * (1 - ease(f, l2 - 8, 8))}>
        <rect x={620} y={360} width={150} height={130} rx={18} fill={C.card} stroke={BLUE} strokeWidth={7} />
        <Halo x={695} y={427} t="8" size={76} />
        <path d="M 800 425 L 1100 425 m -30 -22 l 30 22 l -30 22" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        <Halo x={950} y={375} t="+60" size={64} />
        <rect x={1140} y={360} width={150} height={130} rx={18} fill={C.card} stroke={BLUE} strokeWidth={7} />
        <Halo x={1215} y={427} t="68" size={76} />
      </Full>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: k ? 1040 : 470, top: 540, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: 1 - ease(f, l2 - 8, 8) }}>
          <Tag ok start={same}>÷4</Tag>
          <Tag ok={false} start={same}>÷6</Tag>
          <Tag ok={false} start={same}>÷10</Tag>
        </div>
      ))}
      <TextRow x={0} y={660} w={1920} start={wf(scene, 1, 'pattern')} end={l2 - 10} size={64} color={OK}>
        <div style={{ textAlign: 'center' }}>the pattern repeats every 60</div>
      </TextRow>
      <Full o={gridO}>
        {range(60).map((i) => {
          const n = i + 1;
          const [x, y] = tileXY(n);
          const h = hi[n];
          return <Tile key={n} x={x} y={y} n={n} on={h ? ease(f, h[0], 8) : 0} col={h ? h[1] : INK} o={ease(f, l2 + (i % 10) * 2 + Math.floor(i / 10) * 3, 8)} />;
        })}
      </Full>
      {[
        { t: '4 only', v: '8', c: BLUE, at0: c8 },
        { t: '6 only', v: '4', c: VIO, at0: c4 },
        { t: '10 only', v: '2', c: AMB, at0: c2 },
      ].map((r, i) => (
        <div key={i}>
          <TextRow x={1140} y={200 + i * 100} start={r.at0} size={56} color={r.c} end={l6 - 8}>
            {r.t}
          </TextRow>
          <Chip x={1500} y={196 + i * 100} start={r.at0} color={r.c} fill size={50} pad={36} end={l6 - 8}>
            {r.v}
          </Chip>
        </div>
      ))}
      <TexRow x={1140} y={510} tex="8 + 4 + 2 = 14" start={c14} size={68} end={l6 - 8} />
      <Eq x={1140} y={620} size={60} end={l6 - 8} parts={[{ tex: '600 = 10 \\times 60', start: t600 }]} />
      <Eq x={1140} y={720} size={60} end={l6 - 8} parts={[{ tex: '10 \\times 14', start: t10x }, { tex: '= 140', start: t140, color: '#0a8f5e' }]} />
      <TextRow x={1660} y={722} start={tm} size={72} color={OK} end={l6 - 8}>
        ✓
      </TextRow>
      {f >= l6 && (
        <>
          <Card x={310} y={260} w={1300} size={60} start={l6} color={GRN}>
            When would you use blocks? When one block is quick to list.
          </Card>
          <Card x={310} y={560} w={1300} size={60} start={wf(scene, 6, 'also a great')} color={VIO}>
            It is also a great double check.
          </Card>
        </>
      )}
    </>
  );
};

// ---------- traps ----------
const OPTIONS = [
  { letter: 'E', tex: '150 + 100 + 60 = 310', y: 150 },
  { letter: 'D', tex: '310 - 100 = 210', y: 275 },
  { letter: 'A', tex: '310 - 2 \\cdot 100 = 110', y: 400 },
  { letter: 'B', tex: '110 + 3 \\cdot 10 = 140', y: 525, good: true },
  { letter: 'C', tex: '110 + 2 \\cdot 30 = 170', y: 650 },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l6 = wf(scene, 6, 'test one'); // the table stays until the habit card
  const aFrom = wf(scene, 3, 'takes');
  const cFrom = wf(scene, 5, 'if you added');
  const e12 = wf(scene, 1, 'counted twice');
  const e60 = wf(scene, 1, 'three times');
  const d = wf(scene, 2, 'counts once');
  const a12 = wf(scene, 3, 'fixed');
  const a60 = wf(scene, 3, 'minus three');
  const b = wf(scene, 4, 'is one hundred forty');
  const c = wf(scene, 5, 'twice');
  // [frame, times 12 is counted, times 60 is counted]
  const states: [number, string, string][] = [
    [0, '?', '?'],
    [e12, '2', '?'],
    [e60, '2', '3'],
    [L(scene, 2), '?', '?'],
    [d, '1', '0'],
    [aFrom, '?', '?'],
    [a12, '0', '?'],
    [a60, '0', `${MINUS}3`],
    [b, '0', '0'],
    [cFrom, '?', '?'],
    [c, '0', '3'],
  ];
  const [since, v12, v60] = [...states].reverse().find((s) => f >= s[0])!;
  const optAt = [wf(scene, 0, 'three hundred ten'), wf(scene, 2, 'choice d'), wf(scene, 3, 'choice a'), wf(scene, 4, 'so add'), wf(scene, 5, 'choice c')];
  const texAt = [wf(scene, 0, 'adds'), wf(scene, 2, 'takes'), wf(scene, 3, 'takes'), wf(scene, 4, 'one hundred ten'), wf(scene, 5, 'added')];
  const markAt = [wf(scene, 0, 'stops'), wf(scene, 2, 'just once'), a60, b, wf(scene, 5, 'added')];
  const tableEnd = 1 - ease(f, l6 - 6, 10);
  const col = (v: string) => (v === '?' ? C.muted : v === '0' ? OK : RED);
  return (
    <>
      <div style={{ opacity: tableEnd }}>
        <TextRow x={120} y={170} start={L(scene, 0) + 10} size={52}>
          How many times is it counted?
        </TextRow>
        {[
          { n: '12', sub: 'in 2 lists', v: v12, y: 300 },
          { n: '60', sub: 'in 3 lists', v: v60, y: 500 },
        ].map((r) => (
          <div key={r.n}>
            <div style={{ position: 'absolute', left: 140, top: r.y, width: 240, textAlign: 'center' }}>
              <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1 }}>{r.n}</div>
              <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: 8 }}>{r.sub}</div>
            </div>
            <div style={{ position: 'absolute', left: 520, top: r.y, width: 260, height: 160, borderRadius: 28, background: C.card, border: `7px solid ${col(r.v)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: col(r.v), transform: `scale(${1 + 0.1 * (r.v === '?' ? 0 : pulse(f, since, 20))})` }}>
              {r.v}
            </div>
          </div>
        ))}
        <TextRow x={140} y={725} start={wf(scene, 1, 'zero')} size={52} color={OK} end={L(scene, 2)}>
          we want 0 and 0
        </TextRow>
        <TexRow x={140} y={715} tex="50 + 30 + 20 = 100" start={wf(scene, 2, 'add')} size={60} end={aFrom} />
        <TextRow x={140} y={725} start={b} size={52} color={OK} end={cFrom}>
          both 0: neither is counted ✓
        </TextRow>
        {OPTIONS.map((r, i) => {
          const o = ease(f, optAt[i], 12);
          const marked = f >= markAt[i];
          const c0 = !marked ? C.line : r.good ? OK : RED;
          return (
            <div key={r.letter} style={{ position: 'absolute', left: 960, top: r.y, width: 900, height: 108, background: marked && r.good ? '#e3f7ea' : C.card, border: `6px solid ${c0}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxSizing: 'border-box', opacity: o, transform: `translateX(${(1 - o) * 40}px)` }}>
              <div style={{ fontSize: 56, fontWeight: 900, color: C.muted, width: 44 }}>{r.letter}</div>
              <div style={{ opacity: ease(f, texAt[i], 10) }}>
                <Tex tex={r.tex} size={58} />
              </div>
              <div style={{ marginLeft: 'auto', fontSize: 64, fontWeight: 900, color: c0, opacity: marked ? 1 : 0 }}>{r.good ? '✓' : '✗'}</div>
            </div>
          );
        })}
      </div>
      <Card x={260} y={300} w={1400} size={60} start={l6} color={GRN}>
        Test one number, like 60: how many times did you count it?
      </Card>
    </>
  );
};

const VNAMES: [string, string, string] = ['6', '9', '15'];

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={960} y={170} w={900} size={56} start={-100}>
      {VQ(wf(scene, 0, 'from one'), wf(scene, 1, 'exactly one'))}
    </Card>
    <Venn id="va" names={VNAMES} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const full = sq(scene, 0, 'thirty twenty twelve');
  const meet = sq(scene, 1, 'eighteen thirty forty');
  const counts = sq(scene, 2, 'ten six four');
  const c90 = wf(scene, 2, 'ninety');
  const two = wf(scene, 2, 'two numbers');
  const l3 = L(scene, 3);
  const q6 = sq(scene, 3, 'thirty ten six two sixteen');
  const nine = wf(scene, 4, 'eight');
  const fifteen = wf(scene, 4, 'has four');
  const sum = sq(scene, 4, 'sixteen eight four', 'fifteen alone has four');
  const rev = wf(scene, 5, 'twenty eight');
  const end = lineEnd(scene, 5);
  const rows: Row[] = [
    { label: '6', color: BLUE, tex: '180 \\div 6 = 30', at: full[0] },
    { label: '9', color: VIO, tex: '180 \\div 9 = 20', at: full[1] },
    { label: '15', color: AMB, tex: '180 \\div 15 = 12', at: full[2] },
    { label: '6 & 9', tex: '180 \\div 18 = 10', at: counts[0] },
    { label: '6 & 15', tex: '180 \\div 30 = 6', at: counts[1] },
    { label: '9 & 15', tex: '180 \\div 45 = 4', at: counts[2] },
    { label: 'all three', tex: '180 \\div 90 = 2', at: two },
  ];
  const Term: React.FC<{ tex: string; t: number; color?: string }> = ({ tex, t, color }) => (
    <span style={{ opacity: ease(f, t, 8), marginRight: 14 }}>
      <Tex tex={tex} size={60} color={color} />
    </span>
  );
  const row = (y: number, label: string, color: string, start: number, terms: [string, number][]) =>
    f < start ? null : (
      <div style={{ position: 'absolute', left: 950, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <span style={{ width: 90, fontSize: 56, fontWeight: 900, color }}>{label}</span>
        {terms.map(([tex, t], i) => (
          <Term key={i} tex={tex} t={t} color={tex.startsWith('=') ? '#0a8f5e' : undefined} />
        ))}
      </div>
    );
  const done: Three = [ease(f, q6[4], 10), ease(f, nine, 10), ease(f, fifteen, 10)];
  return (
    <>
      <Venn
        id="vb"
        names={VNAMES}
        lens={ease(f, l3, 14)}
        cen={ease(f, l3, 14)}
        only={done}
        texts={['18s', '30s', '45s', '90s']}
        tO={[ease(f, meet[0], 10), ease(f, meet[1], 10), ease(f, meet[2], 10), ease(f, c90, 10)]}
        counts={['16', '8', '4']}
        cO={done}
      />
      <Rows rows={rows} end={q6[0]} />
      {row(180, '6', BLUE, q6[0], [['30', q6[0]], ['{}- 10', q6[1]], ['{}- 6', q6[2]], ['{}+ 2', q6[3]], ['= 16', q6[4]]])}
      {row(305, '9', VIO, wf(scene, 4, 'nine'), [['20 - 10 - 4 + 2', wf(scene, 4, 'nine')], ['= 8', nine]])}
      {row(430, '15', AMB, wf(scene, 4, 'fifteen'), [['12 - 6 - 4 + 2', wf(scene, 4, 'fifteen')], ['= 4', fifteen]])}
      {f >= sum[0] && (
        <div style={{ position: 'absolute', left: 950, top: 600, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
          <Term tex="16" t={sum[0]} />
          <Term tex="{}+ 8" t={sum[1]} />
          <Term tex="{}+ 4" t={sum[2]} />
          <Term tex="= 28" t={rev} color="#0a8f5e" />
        </div>
      )}
      <Confetti x={1730} y={640} start={end} seed={11} />
      <Answer x={1750} y={730} value="28" start={end} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Venn id="rc" only={ALL} lens={1} cen={1} />
    <TextRow x={960} y={200} start={wf(scene, 0, 'exactly one')} size={64}>
      For exactly one:
    </TextRow>
    <Chip x={960} y={330} start={wf(scene, 0, 'exactly one') + 8} color={BLUE} size={60}>
      each full list
    </Chip>
    <Chip x={960} y={465} start={wf(scene, 0, 'take out')} color={RED} size={60}>
      {MINUS} what's shared
    </Chip>
    <Chip x={960} y={600} start={wf(scene, 0, 'put back')} color={GRN} size={60}>
      + what you took out twice
    </Chip>
    <SignOff start={L(scene, 1)} text="Keep checking!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-lists': Lists,
  'sol1-only': Only,
  sol2: Blocks,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: plain Venn with a "?", nothing shaded. No counts, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', <span key="t" style={{ color: RED }}>Stays?</span>]}>
    <svg viewBox="200 160 680 660" style={{ width: '100%', height: '100%' }}>
      <VennG id="th" />
      <Halo x={CEN[0]} y={CEN[1] + 4} t="?" size={110} color={VIO} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
