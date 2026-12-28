import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-polynomial-copies-3k-five-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (phrase: string) => phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i; throws when the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- maths (same numbers as verify.py) ----------
const ROWS = [
  ['1', '3', '9', '27', '81'],
  ['2', '6', '18', '54'],
  ['4', '12', '36'],
  ['8', '24'],
  ['16'],
];
const EXT = ['211', '130', '76', '40', '16']; // k = 5 column, row 0..4
const REAL = ['243', '162', '108', '72', '48']; // real 3^k, k = 5 column, row 0..4
const VROWS_T = [['1', '5', '25'], ['4', '20'], ['16']];
const VEXT = ['61', '36', '16']; // k = 3 column, row 0..2
const K5 = ['1', '3', '9', '27', '81'];

const pulseAt = (f: number, a: number, dur = 18) => ((f - a) / dur > 0 && (f - a) / dur < 1 ? Math.sin((Math.PI * (f - a)) / dur) : 0);
const fo = (f: number, out?: number) => (out === undefined ? 1 : 1 - ease(f, out, 10));

// ---------- helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 120, size = 56, color = C.ink, out, center = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = p * fo(f, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; out?: number }> = ({ x, y, parts, size = 64, center = false, color = C.ink, lastColor, out }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || fo(f, out) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: fo(f, out), transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; border?: string; out?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, border = C.line, out, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start), ...(out !== undefined ? { opacity: ease(f, start, 14) * fo(f, out) } : {}) }}>
      {children}
    </div>
  );
};

const Check: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, Math.round(start))} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- the row of boxes (1 3 9 27 81 ?) ----------
const BoxRow: React.FC<{
  y: number; vals: string[]; h?: number; x0?: number; pitch?: number; w?: number; font?: number; q?: boolean;
  pulses?: number[]; ticks?: number[]; labels?: boolean; qPulse?: number; opacity?: number; qOut?: number;
}> = ({ y, vals, h = 130, x0 = 175, pitch = 230, w = 190, font = 64, q = true, pulses, ticks, labels = true, qPulse, opacity = 1, qOut }) => {
  const f = useCurrentFrame();
  const all = q ? [...vals, '?'] : vals;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {all.map((v, i) => {
        const isQ = q && i === vals.length;
        const p = !isQ && pulses ? pulseAt(f, pulses[i], 20) : isQ && qPulse !== undefined ? pulseAt(f, qPulse, 24) : 0;
        const x = x0 + pitch * i;
        return (
          <div key={i}>
            <div style={{
              position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24,
              background: p > 0 ? (isQ ? C.violetSoft : C.primarySoft) : C.card,
              border: isQ ? `6px dashed ${C.violet}` : `5px solid ${p > 0 ? C.primary : C.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: isQ ? font * 1.25 : font, fontWeight: 900, color: isQ ? C.violet : C.ink,
              transform: `scale(${1 + 0.1 * p})`, boxShadow: '0 6px 20px rgba(30,40,80,0.07)',
              opacity: isQ ? fo(f, qOut) : 1,
            }}>{v}</div>
            {labels && (
              <div style={{ position: 'absolute', left: x, top: y + h + 12, width: w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: isQ ? fo(f, qOut) : 1 }}>{`k = ${i}`}</div>
            )}
            {ticks && !isQ && i < ticks.length && <Check x={x + w / 2} y={y + h + 112} start={ticks[i]} size={64} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the difference table ----------
type TC = { r: number; i: number; v: string; s: number; color?: string; conn?: number; box?: 'dash' | 'green'; out?: number };
type Ring = { r: number; i: number; color: string; start: number; end?: number };
const OX = 230;
const TXp = (r: number, i: number, ox = OX) => ox + 100 * r + 200 * i;
const TYp = (r: number) => 210 + 105 * r;

const Tbl: React.FC<{ cells: TC[]; ox?: number; rings?: Ring[] }> = ({ cells, ox = OX, rings = [] }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {cells.map((c, n) => {
        const o = ease(f, c.s, 12) * fo(f, c.out);
        const oc = ease(f, c.conn ?? c.s, 12) * fo(f, c.out);
        const x = TXp(c.r, c.i, ox), y = TYp(c.r);
        return (
          <g key={n}>
            {c.r > 0 && oc > 0 && (
              <g stroke={C.muted} strokeWidth={3} opacity={0.65 * oc}>
                <line x1={x - 100 + 16} y1={y - 105 + 34} x2={x - 16} y2={y - 38} />
                <line x1={x + 100 - 16} y1={y - 105 + 34} x2={x + 16} y2={y - 38} />
              </g>
            )}
            {o > 0 && c.box && (
              <rect x={x - 78} y={y - 36} width={156} height={72} rx={18} opacity={o}
                fill={c.box === 'dash' ? C.violetSoft : 'rgba(33,196,93,0.12)'}
                stroke={c.box === 'dash' ? C.violet : C.green} strokeWidth={5} strokeDasharray={c.box === 'dash' ? '10 8' : undefined} />
            )}
            {o > 0 && (
              <text x={x} y={y} opacity={o} fill={c.color ?? C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central">{c.v}</text>
            )}
          </g>
        );
      })}
      {rings.map((g, n) => {
        const o = ease(f, g.start, 10) * fo(f, g.end);
        return o > 0 ? <rect key={n} x={TXp(g.r, g.i, ox) - 84} y={TYp(g.r) - 40} width={168} height={80} rx={22} fill="none" stroke={g.color} strokeWidth={7} opacity={o} /> : null;
      })}
    </Stage>
  );
};

const KLabels: React.FC<{ n: number; start?: number[]; ox?: number }> = ({ n, start, ox = OX }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: ox - 190, top: 120, width: 120, textAlign: 'right', lineHeight: 1, fontSize: 48, fontWeight: 800, color: C.muted }}>k</div>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: TXp(0, i, ox) - 50, top: 120, width: 100, textAlign: 'center', lineHeight: 1, fontSize: 48, fontWeight: 800, color: C.muted, opacity: start ? ease(f, start[i], 10) : 1 }}>{i}</div>
      ))}
    </>
  );
};

const RowLabel: React.FC<{ r: number; start: number }> = ({ r, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 40, top: TYp(r) - 30, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, start, 10) }}>{`row ${r}`}</div>;
};

// full base table cells (already on screen)
const baseCells = (): TC[] => ROWS.flatMap((row, r) => row.map((v, i) => ({ r, i, v, s: -20, color: r === 4 ? C.green : C.ink })));

// ---------- question / choices ----------
const CHOICE_V = ['179', '211', '227', '243', '275'];
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; w?: number; h?: number; hl?: number }> = ({ i, x, y, start, w = 330, h = 110, hl }) => {
  const f = useCurrentFrame();
  const g = hl === undefined ? 0 : ease(f, hl, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...fadeUp(f, start, 10), background: g > 0.5 ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${g > 0.5 ? C.green : C.line}`, borderRadius: 18, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.06 * g})` }}>
      <span style={{ color: g > 0.5 ? C.green : C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <span style={{ fontSize: 56, fontWeight: 900, color: g > 0.5 ? C.green : C.ink }}>{CHOICE_V[i]}</span>
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; rows: string[]; starts: number[]; size?: number; hls?: [number, number][] }> = ({ x, y, w, rows, starts, size = 56, hls }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', gap: 4 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', minHeight: size * 1.5, display: 'flex', alignItems: 'center', borderRadius: 18, margin: '0 -16px', padding: '0 16px', background: hls && f >= hls[i][0] && f < hls[i][1] ? C.violetSoft : 'transparent', ...fadeUp(f, starts[i]) }}>
          <Tex tex={r} size={size} color={i === rows.length - 1 ? C.violet : C.ink} />
        </div>
      ))}
    </div>
  );
};

const QROWS = ['P(x)\\text{ has degree at most } 4', 'P(k) = 3^k,\\quad k = 0, 1, 2, 3, 4', 'P(5) = \\,?'];
const VROWS = ['Q(x)\\text{ has degree at most } 2', 'Q(k) = 5^k,\\quad k = 0, 1, 2', 'Q(3) = \\,?'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = pop(f, wf(scene, 0, 'two hundred forty three'));
  const strike = ease(f, wf(scene, 0, 'wrong'), 14);
  const swap = wf(scene, 1, 'promise'); // the big figure gives way to the question card, so the full question is up before 8 s
  const bigO = 1 - ease(f, swap, 12);
  const t0 = wf(scene, 1, 'five');
  const qT = wf(scene, 1, 'matches', 0, 8);
  return (
    <>
      <BoxRow y={380} vals={K5} h={150} opacity={bigO} ticks={[0, 1, 2, 3, 4].map((i) => t0 + i * 6)} />
      <div style={{ position: 'absolute', left: 1420 - 230, top: 110, width: 460, textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', transform: `scale(${sp})`, opacity: bigO }}>243?</div>
      <div style={{ position: 'absolute', left: 175 + 5 * 230, top: 380 + 150 + 112 - 40, width: 190, textAlign: 'center', fontSize: 72, fontWeight: 900, color: C.muted, opacity: ease(f, qT, 10) * bigO }}>?</div>
      <Stage>
        <line x1={1420 - 220} y1={205} x2={1420 - 220 + 440 * strike} y2={205 - 20 * strike} stroke="#b91c1c" strokeWidth={16} strokeLinecap="round" opacity={strike > 0 ? bigO : 0} />
      </Stage>
      <div style={{ opacity: ease(f, swap + 4, 14) }}>
        <BoxRow y={130} h={100} font={52} labels={false} vals={K5} />
        <QCard x={300} y={255} w={1320} rows={QROWS} starts={[-30, -30, -30]} />
        {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={110 + i * 350} y={630} start={-30} />)}
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <BoxRow y={130} h={100} font={52} labels={false} vals={K5} />
    <QCard x={300} y={255} w={1320} rows={QROWS} starts={[-30, -30, -30]} hls={[0, 1, 2].map((i) => [at(scene, i, 0), at(scene, i + 1, 0)] as [number, number])} />
    {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={110 + i * 350} y={630} start={-30} />)}
    <Chip x={120} y={765} start={wf(scene, 5, 'hi')} color={C.violet} border={C.violet}>Hi, I'm Vantee.</Chip>
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <BoxRow y={130} h={100} font={52} labels={false} vals={K5}
      pulses={[wf(scene, 0, 'one'), wf(scene, 0, 'three'), wf(scene, 0, 'nine'), wf(scene, 0, 'twenty seven'), wf(scene, 0, 'eighty one')]}
      qPulse={wf(scene, 1, 'five')} />
    <QCard x={300} y={255} w={1320} rows={QROWS} starts={[-30, -30, -30]} />
    {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={110 + i * 350} y={585} start={-30} />)}
    <Chip x={40} y={715} start={wf(scene, 1, 'but')} color={C.primary} border={C.primary}>
      <Tex tex="P(x)\text{: polynomial, degree} \le 4" size={52} color={C.primary} />
    </Chip>
    <Chip x={1000} y={715} start={wf(scene, 1, 'three to the x')} color={C.red} border={C.red}>
      <Tex tex="3^x\text{: not a polynomial}" size={52} color={C.red} />
    </Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={130} w={1180} size={56} rows={QROWS} starts={[0, 0, 0]} />
    <BoxRow y={450} h={110} x0={80} pitch={170} w={150} font={48} vals={K5} />
    {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={80 + i * 240} y={700} start={0} w={230} h={100} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---- solution 1 ----
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 1, 'five'), b = wf(scene, 1, 'row');
  const rowT = [0, 1, 2, 3, 4].map((i) => lerp(a, b, i / 4));
  const row0: TC[] = ROWS[0].map((v, i) => ({ r: 0, i, v, s: rowT[i] }));
  const demo: TC = { r: 1, i: 0, v: '2', s: wf(scene, 1, 'before'), color: C.green, conn: wf(scene, 1, 'minus') };
  const slot = ease(f, wf(scene, 3, 'row four'), 12);
  return (
    <>
      <BoxRow y={380} vals={K5} q={false} x0={290} opacity={1 - ease(f, at(scene, 1, 0) - 6, 10)} />
      <Text x={1240} y={180} w={600} size={64} weight={900} color={C.violet} style={fadeUp(f, wf(scene, 0, 'difference'))}>Difference table</Text>
      <div style={{ opacity: ease(f, rowT[0], 10) }}><KLabels n={5} start={rowT} /></div>
      <Tbl cells={[...row0, demo]} rings={[{ r: 0, i: 0, color: C.amber, start: wf(scene, 1, 'under'), end: at(scene, 2, 0) }, { r: 0, i: 1, color: C.amber, start: wf(scene, 1, 'under'), end: at(scene, 2, 0) }]} />
      <Eq x={470} y={285} size={56} color={C.green} start={wf(scene, 1, 'minus')} tex="3 - 1 = 2" />
      <Chip x={1000} y={330} start={wf(scene, 2, 'lowers')} color={C.violet} border={C.violet}>each row: degree {'−'} 1</Chip>
      <Chip x={1000} y={450} start={wf(scene, 3, 'degree')} color={C.violet} border={C.violet}>degree {'≤'} 4 {'→'} row 4 constant</Chip>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: slot }}>
        <rect x={TXp(4, 0) - 78} y={TYp(4) - 40} width={156} height={80} rx={18} fill="none" stroke={C.green} strokeWidth={6} strokeDasharray="12 9" />
      </svg>
      <Text x={TXp(4, 0)} y={TYp(4) - 26} w={156} size={56} weight={900} color={C.green} align="center" style={{ opacity: slot }}>?</Text>
    </>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells: TC[] = [];
  ROWS[0].forEach((v, i) => cells.push({ r: 0, i, v, s: -20 }));
  const t1 = [wf(scene, 0, 'two'), wf(scene, 0, 'six'), wf(scene, 0, 'eighteen'), wf(scene, 0, 'fifty four')];
  ROWS[1].forEach((v, i) => cells.push({ r: 1, i, v, s: t1[i] }));
  const t2 = [wf(scene, 1, 'four'), wf(scene, 1, 'twelve'), wf(scene, 1, 'thirty six')];
  ROWS[2].forEach((v, i) => cells.push({ r: 2, i, v, s: t2[i] }));
  const t3 = [wf(scene, 3, 'eight'), wf(scene, 3, 'twenty four')];
  ROWS[3].forEach((v, i) => cells.push({ r: 3, i, v, s: t3[i] }));
  const c4 = ease(f, wf(scene, 4, "that's"), 10);
  cells.push({ r: 4, i: 0, v: '16', s: wf(scene, 4, 'sixteen'), color: c4 > 0.5 ? C.green : C.ink, box: c4 > 0.5 ? 'green' : undefined });
  const a0 = wf(scene, 2, 'row above');
  const arrows = [0, 1, 2].map((i) => ({ i, s: a0 + i * 10 }));
  return (
    <>
      <KLabels n={5} />
      {[wf(scene, 0, 'row'), wf(scene, 1, 'row'), wf(scene, 3, 'row'), wf(scene, 4, 'row')].map((s, n) => <RowLabel key={n} r={n + 1} start={s} />)}
      <Tbl cells={cells} />
      <Stage>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.violet} /></marker>
        </defs>
        {arrows.map(({ i, s }) => {
          const x1 = TXp(1, i) + 14, y1 = TYp(1) + 36, x2 = TXp(2, i) - 14, y2 = TYp(2) - 40;
          const p = ease(f, s, 12);
          return p > 0 ? <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.violet} strokeWidth={7} markerEnd="url(#ah)" strokeLinecap="round" /> : null;
        })}
      </Stage>
      {arrows.map(({ i, s }) => (
        <div key={i} style={{ position: 'absolute', left: TXp(1, i) + 102, top: 344, lineHeight: '52px', background: C.bg, fontSize: 48, fontWeight: 900, color: C.violet, opacity: ease(f, s + 6, 10) }}>{'×'}2</div>
      ))}
      <Chip x={1250} y={330} start={wf(scene, 2, 'times')} color={C.violet} border={C.violet}>row = row above {'×'} 2</Chip>
      <Text x={740} y={TYp(4) - 36} w={400} size={52} weight={900} color={C.green} style={fadeUp(f, wf(scene, 4, 'constant'))}>constant</Text>
    </>
  );
};

const Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // st[j] = when the new entry of row 4 - j is said: 16, 40, 76, 130, 211
  const st = [wf(scene, 0, 'sixteen'), wf(scene, 1, 'forty'), wf(scene, 1, 'seventy six'), wf(scene, 2, 'one hundred thirty'), wf(scene, 3, 'two hundred eleven')];
  const op = [-1, wf(scene, 1, 'twenty four'), wf(scene, 1, 'thirty six'), wf(scene, 2, 'fifty four'), wf(scene, 3, 'eighty one')]; // when the addends are named
  const hlB = wf(scene, 4, 'b');
  const SUMS = ['', '24{+}16{=}40', '36{+}40{=}76', '54{+}76{=}130', '81{+}130{=}211'];
  const cells: TC[] = [
    ...baseCells(),
    ...EXT.map((v, r) => ({
      r, i: 5 - r, v, s: st[4 - r],
      conn: r === 4 ? st[1] : r === 0 ? undefined : st[4 - r + 1],
      color: r === 0 && f >= hlB ? C.green : C.violet,
      box: (r === 0 && f >= hlB ? 'green' : 'dash') as 'dash' | 'green',
    })),
  ];
  const rings: Ring[] = [];
  for (let k = 1; k <= 4; k++) {
    const r = 4 - k; // row of the new entry
    const end = k < 4 ? op[k + 1] : hlB;
    rings.push({ r, i: 4 - r, color: C.amber, start: op[k], end }); // the addend from the old table
    rings.push({ r: r + 1, i: 5 - (r + 1), color: C.amber, start: op[k], end }); // the addend just built
    rings.push({ r, i: 5 - r, color: C.violet, start: st[k], end });
  }
  return (
    <>
      <KLabels n={6} start={[-20, -20, -20, -20, -20, wf(scene, 0, 'another')]} />
      <Tbl cells={cells} rings={rings} />
      {SUMS.map((t, k) => (k === 0 ? null : <Eq key={k} x={1520} y={TYp(4 - k) - 30} size={48} start={st[k]} tex={t} color={k === 4 ? C.violet : C.ink} />))}
      {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={40 + i * 215} y={722} w={200} h={72} start={-20} hl={i === 1 ? hlB : undefined} />)}
      <Eq x={1200} y={716} size={60} color={C.green} start={wf(scene, 4, 'two hundred eleven')} tex="P(5) = 211" />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells: TC[] = [...baseCells(), ...EXT.map((v, r) => ({ r, i: 5 - r, v, s: -20, color: C.violet, box: 'dash' as const, conn: -20 }))];
  const a = wf(scene, 2, 'thirty two'), b = wf(scene, 2, 'table');
  const tagT = (r: number) => lerp(a, b, (4 - r) / 4); // row 4 first, then up the column
  const valT = (r: number) => (r === 4 ? wf(scene, 1, 'forty eight') : tagT(r));
  return (
    <>
      <KLabels n={6} />
      <Tbl cells={cells} />
      <Eq x={1600} y={300} size={48} color={C.red} start={wf(scene, 0, 'real')} tex="\text{real } 3^k" />
      <Eq x={1600} y={380} size={52} color={C.red} start={wf(scene, 0, 'forty three')} tex="3^5 = 243" />
      {REAL.map((v, r) => {
        const x = TXp(r, 5 - r), y = TYp(r);
        return (
          <div key={r}>
            <Eq x={x + 285} center y={y - 34} size={52} color={C.red} start={valT(r)} tex={v} />
            {f >= tagT(r) && (
              <div style={{ position: 'absolute', left: x + 86, top: y - 30, background: C.red, borderRadius: 999, padding: '0 16px', whiteSpace: 'nowrap', opacity: ease(f, tagT(r), 10) }}>
                <Tex tex="+32" size={48} color="#fff" />
              </div>
            )}
          </div>
        );
      })}
      <EqSplit x={120} y={775} size={64} parts={[
        [`\\textcolor{#ef4343}{243}`, wf(scene, 3, 'fifth')],
        [`=\\textcolor{#21c45d}{211}+\\textcolor{#ef4343}{32}`, wf(scene, 3, 'thirty two')], // one part: "243 = 211" alone is false
      ]} />
    </>
  );
};

// ---- solution 2 ----
const PICK = [2, 1, 2, 1, 1];
const PASC = ['1', '5', '10', '10', '5', '1'];
const POW = ['1', '2', '4', '8', '16', '32'];
const TERM = ['1', '10', '40', '80', '80', '32'];
const cj = (j: number) => 380 + 200 * j;

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const midOut = at(scene, 4, 0.0);
  const mo = fo(f, midOut);
  const boxed = ease(f, wf(scene, 6, 'last'), 12);
  const pascT = sq(scene, 4, 'one five ten ten five one', 'row is');
  const termT = sq(scene, 5, 'one ten forty eighty eighty thirty', 'are');
  return (
    <>
      <Text x={960} y={380} w={1000} size={96} weight={900} color={C.violet} align="center" style={{ opacity: ease(f, 4, 12) * fo(f, at(scene, 1, 0) - 8) }}>A faster way</Text>
      <Eq x={960} center y={40} size={72} start={wf(scene, 0, 'one plus two')} tex="3 = 1 + 2" />
      <Eq x={960} center y={130} size={56} start={wf(scene, 1, 'one plus two')} tex="3^k = \underbrace{(1+2)(1+2)\cdots(1+2)}_{\displaystyle k\text{ times}}" />
      {/* example picks for k = 5 */}
      <div style={{ opacity: fo(f, wf(scene, 3, "that's")) }}>
        {PICK.map((p, i) => {
          const s = lerp(wf(scene, 2, 'expand'), wf(scene, 2, 'from'), i / 4);
          const pick = ease(f, lerp(wf(scene, 2, 'take'), wf(scene, 2, 'two'), i / 4), 10);
          const a = p === 1 ? (pick > 0.5 ? '#21c45d' : '#333333') : '#c4c9d6';
          const b = p === 2 ? (pick > 0.5 ? '#7b61ff' : '#333333') : '#c4c9d6';
          return (
            <div key={i} style={{ position: 'absolute', left: 150 + i * 280, top: 370, width: 250, height: 92, boxSizing: 'border-box', background: C.card, borderRadius: 20, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, s, 10) }}>
              <Tex tex={`(\\textcolor{${a}}{1}+\\textcolor{${b}}{2})`} size={56} />
            </div>
          );
        })}
        <Eq x={150} y={485} size={52} color={C.violet} start={wf(scene, 2, 'two')} tex="\text{one pick: } 2\cdot 1\cdot 2\cdot 1\cdot 1 = 2^2" />
      </div>
      <div style={{ opacity: mo }}>
        <Eq x={960} center y={400} size={80} start={wf(scene, 3, 'choose')} tex="\binom{k}{j}\cdot 2^j" />
        <Eq x={200} y={540} size={52} color={C.violet} start={wf(scene, 3, 'ways')} tex="\binom{k}{j}\text{ ways to pick } j \text{ twos}" />
        <Eq x={200} y={635} size={52} color={C.green} start={wf(scene, 3, 'worth')} tex="\text{each pick is worth } 2^j" />
      </div>
      {/* the k = 5 table */}
      <Eq x={50} y={400} size={48} color={C.muted} start={wf(scene, 4, 'pascal\'s')} tex="\binom{5}{j}" />
      <Eq x={50} y={490} size={48} color={C.muted} start={at(scene, 5, 0.05)} tex="2^j" />
      <Eq x={50} y={582} size={48} color={C.muted} start={at(scene, 5, 0.1)} tex="\text{term}" />
      {PASC.map((v, j) => (
        <div key={j}>
          <div style={{ position: 'absolute', left: cj(j) - 60, top: 340, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, pascT[j], 10) }}>{`j = ${j}`}</div>
          <Eq x={cj(j)} center y={400} size={56} start={pascT[j]} tex={v} />
          <Eq x={cj(j)} center y={487} size={52} color={C.muted} start={at(scene, 5, 0.05 + j * 0.04)} tex={POW[j]} />
          <Eq x={cj(j)} center y={575} size={60} color={j === 5 ? C.violet : C.ink} start={termT[j]} tex={TERM[j]} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: cj(5) - 80, top: 565, width: 160, height: 90, boxSizing: 'border-box', border: `6px solid ${C.violet}`, borderRadius: 20, opacity: boxed }} />
      <Eq x={cj(5) - 60} center y={680} size={48} color={C.violet} start={wf(scene, 6, 'two to the fifth')} tex="2^5 = 32" />
      <Eq x={120} y={745} size={56} start={wf(scene, 6, 'two hundred forty three')} tex="1+10+40+80+80+32 = \textcolor{#7b61ff}{243}" />
    </>
  );
};

const Poly: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ao = fo(f, at(scene, 6, 0.0));
  const tk = wf(scene, 4, 'all');
  return (
    <>
      <div style={{ opacity: ao }}>
        <Eq y={122} size={56} start={wf(scene, 0, 'k choose j')} tex="\binom{k}{j}\text{ is a polynomial in } k\text{ of degree } j" />
        <Eq y={238} size={56} start={wf(scene, 1, 'choose')} tex="\binom{k}{2} = \dfrac{k(k-1)}{2}" />
        <Chip x={1000} y={258} start={wf(scene, 1, 'divided')} color={C.violet} border={C.violet}>degree 2</Chip>
        <Eq y={412} size={52} start={wf(scene, 2, 'keep')} tex="1 + 2\binom{k}{1} + 4\binom{k}{2} + 8\binom{k}{3} + 16\binom{k}{4}" />
        <Chip x={1050} y={400} start={wf(scene, 2, "that's")} color={C.violet} border={C.violet}>degree 4</Chip>
        <Eq y={510} size={52} color={C.muted} start={wf(scene, 3, 'dropped')} tex="32\binom{k}{5} = 0 \text{ for } k = 0, 1, 2, 3, 4" />
        <Eq y={605} size={56} start={wf(scene, 4, 'matches')} tex="\text{the sum} = 3^k" />
        {[0, 1, 2, 3, 4].map((i) => <Check key={i} x={650 + i * 95} y={648} start={lerp(tk, wf(scene, 4, 'points'), i / 4)} size={64} />)}
        <Chip x={120} y={710} start={wf(scene, 5, 'only')} color={C.violet} border={C.violet}>5 points, one polynomial of degree {'≤'} 4</Chip>
        <Eq x={1200} y={715} size={56} color={C.green} start={wf(scene, 5, 'must')} tex="\text{so the sum is } P" />
      </div>
      <Eq x={960} center y={170} size={64} color={C.muted} start={wf(scene, 6, 'missing')} tex="\text{missing term: } 32\binom{5}{5} = 32" />
      <Eq x={960} center y={310} size={72} start={wf(scene, 6, 'two hundred forty three')} tex="P(5) = 243 - 32" />
      <Eq x={960} center y={440} size={80} color={C.green} start={wf(scene, 6, 'two hundred eleven')} tex="P(5) = 211" />
      <Eq x={960} center y={570} size={72} color={C.green} start={wf(scene, 7, 'same')} tex="\text{Same answer!}" />
      <Check x={1290} y={620} start={wf(scene, 7, 'same', 0, 8)} size={80} />
      <ChoiceChip i={1} x={1370} y={565} w={300} h={110} start={wf(scene, 7, 'same', 0, 8)} hl={wf(scene, 7, 'same', 0, 12)} />
      <Chip x={380} y={700} start={wf(scene, 7, 'base')} color={C.violet} border={C.violet}>
        <Tex tex="\text{base} = 1 + \text{something}" size={56} color={C.violet} />
      </Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; start: number; tag: string; note: string; tex: string }> = ({ x, y, start, tag, note, tex }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 270, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 28, top: 22, width: 84, height: 84, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{tag}</div>
      <div style={{ position: 'absolute', left: 135, top: 30, whiteSpace: 'nowrap' }}><Tex tex={note} size={48} color={C.red} /></div>
      <div style={{ position: 'absolute', left: 40, top: 135, whiteSpace: 'nowrap' }}><Tex tex={tex} size={72} /></div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={80} y={130} start={wf(scene, 0, 'two hundred forty three')} tag="D" note="\text{trusting the pattern}" tex="243 = 3^5" />
    <TrapCard x={980} y={130} start={wf(scene, 1, 'two hundred seventy five')} tag="E" note="\text{added } 32\text{, not subtracted}" tex="243 + 32 = 275" />
    <TrapCard x={80} y={420} start={wf(scene, 2, 'two hundred twenty seven')} tag="C" note="\text{subtracted } 2^4\text{, not } 2^5" tex="243 - 16 = 227" />
    <TrapCard x={980} y={420} start={wf(scene, 3, 'one hundred seventy nine')} tag="A" note="\text{subtracted } 2^6\text{, not } 2^5" tex="243 - 64 = 179" />
    <Chip x={608} y={735} start={wf(scene, 0, 'is', 0, 20)} color={C.green} border={C.green}>
      <Tex tex="\text{correct: } 243 - 32 = 211" size={52} color={C.green} />
    </Chip>
  </>
);

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={80} y={150} w={1100} size={60} rows={VROWS} starts={[wf(scene, 0, 'q'), wf(scene, 1, 'q'), wf(scene, 1, 'find')]} />
      <BoxRow y={500} h={130} x0={80} pitch={230} w={190} vals={['1', '5', '25']} opacity={ease(f, wf(scene, 1, 'zero'), 14)} />
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={80} y={150} w={1100} size={60} rows={VROWS} starts={[0, 0, 0]} />
      <BoxRow y={500} h={130} x0={80} pitch={230} w={190} vals={['1', '5', '25']} />
      <div style={{ position: 'absolute', left: 80, top: 730, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '8px 36px', fontSize: 56, fontWeight: 900, color: C.violet, ...fadeUp(f, 20) }}>
        <Tex tex="5 = \,?\, + \,?" size={56} color={C.violet} />
      </div>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eqOut = at(scene, 2, 0.0);
  const VOX = 330;
  const cells: TC[] = [];
  const t0 = wf(scene, 2, 'table');
  VROWS_T[0].forEach((v, i) => cells.push({ r: 0, i, v, s: t0 + i * 5 }));
  const t1 = [wf(scene, 2, 'four'), wf(scene, 2, 'twenty')];
  VROWS_T[1].forEach((v, i) => cells.push({ r: 1, i, v, s: t1[i] }));
  cells.push({ r: 2, i: 0, v: '16', s: wf(scene, 2, 'sixteen') });
  const vt = [wf(scene, 3, 'build'), wf(scene, 3, 'thirty six'), wf(scene, 3, 'sixty one')]; // 16, 36, 61
  const hl = wf(scene, 3, 'matches');
  VEXT.forEach((v, r) => cells.push({ r, i: 3 - r, v, s: vt[2 - r], conn: r === 2 ? vt[1] : r === 0 ? undefined : vt[2 - r + 1], color: r === 0 && f >= hl ? C.green : C.violet, box: r === 0 && f >= hl ? 'green' : 'dash' }));
  const rings: Ring[] = [
    { r: 1, i: 1, color: C.amber, start: wf(scene, 3, 'twenty'), end: vt[2] }, { r: 2, i: 1, color: C.amber, start: wf(scene, 3, 'twenty'), end: vt[2] },
    { r: 0, i: 2, color: C.amber, start: wf(scene, 3, 'twenty five'), end: hl }, { r: 1, i: 2, color: C.amber, start: wf(scene, 3, 'twenty five'), end: hl },
  ];
  return (
    <>
      <Eq x={960} center y={110} size={72} out={eqOut} start={wf(scene, 0, 'one plus four')} tex="5 = 1 + 4" />
      <EqSplit x={960} center y={240} size={64} out={eqOut} color={C.violet} parts={[['\\text{missing term: } 4^3', wf(scene, 0, 'four to the third')], ['= 64', wf(scene, 0, 'sixty four')]]} />
      <EqSplit x={960} center y={370} size={64} out={eqOut} lastColor={C.green} parts={[['Q(3) = 5^3 - 4^3', wf(scene, 1, 'five to the third')], ['= 125 - 64', wf(scene, 1, 'one hundred twenty five')], ['= 61', wf(scene, 1, 'sixty one')]]} />
      <Chime start={lineEnd(scene, 1)} />
      <div style={{ opacity: ease(f, eqOut, 10) }}>
        <KLabels n={4} ox={VOX} />
        <Tbl cells={cells} ox={VOX} rings={rings} />
        <Eq x={1450} y={TYp(1) - 30} size={48} start={vt[1]} tex="20{+}16{=}36" />
        <Eq x={1450} y={TYp(0) - 30} size={48} start={vt[2]} tex="25{+}36{=}61" />
        <Chip x={1330} y={560} start={hl} color={C.green} border={C.green}>it matches {'✓'}</Chip>
      </div>
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={110} w={1700} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, wf(scene, 0, 'when'))}>Copying a power? Split the base.</Text>
      <Eq x={960} center y={240} size={96} tex="3 = 1 + 2" start={wf(scene, 0, 'one plus something')} />
      <div style={{ position: 'absolute', left: 330, top: 215, width: 1260, height: 170, border: `6px solid ${C.violet}`, borderRadius: 28, opacity: ease(f, wf(scene, 0, 'something'), 12) }} />
      <Eq x={960} center y={470} size={84} color={C.green} start={wf(scene, 1, 'p')} tex="P(5) = 3^5 - 2^5" />
      <Chip x={620} y={640} start={wf(scene, 1, 'top')} color={C.violet} border={C.violet}>drop only the top term</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You've got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': Idea,
  'sol1-table': SolTable,
  'sol1-extend': Extend,
  'sol1-why': Why,
  'sol2-split': Split,
  'sol2-poly': Poly,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the boxes 1 3 9 27 81 and a dashed "?" with k labels and "P(5) = ?". No answer.
const TB: React.FC<{ x: number; y: number; v: string; k: number; q?: boolean }> = ({ x, y, v, k, q }) => (
  <g>
    <rect x={x} y={y} width={150} height={130} rx={24} fill={q ? 'rgba(123,97,255,0.12)' : '#fff'} stroke={q ? C.violet : C.line} strokeWidth={q ? 8 : 6} strokeDasharray={q ? '16 11' : undefined} />
    <text x={x + 75} y={y + 68} fill={q ? C.violet : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={v.length > 2 ? 62 : 74} textAnchor="middle" dominantBaseline="central">{v}</text>
    <text x={x + 75} y={y + 172} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={40} textAnchor="middle">{`k = ${k}`}</text>
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What Comes', <span style={{ color: C.red }}>Next?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {['1', '3', '9', '27'].map((v, i) => <TB key={i} x={10 + i * 165} y={40} v={v} k={i} />)}
      <TB x={10} y={290} v="81" k={4} />
      <TB x={175} y={290} v="?" k={5} q />
      <text x={360} y={375} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={70}>P(5) = ?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };

// Sequence-of-words helper: frames of a run of spoken words in order (other words in between are skipped).
function sq(s: Scene, i: number, words: string, after?: string): number[] {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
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
}
