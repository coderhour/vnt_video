import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-eight-squares-black-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const BLACK = '#333333';
const GP = 6;
const W = 0, T = 1, B = 2; // column types: all white, black on top, black on the bottom

// ---------- board ----------

const cellXY = (ox: number, oy: number, cs: number, r: number, c: number): [number, number] => [ox + c * (cs + GP), oy + r * (cs + GP)];
const paint = (types: number[]) => (r: number, c: number) => (types[c] === 3 || (types[c] === T && r === 0) || (types[c] === B && r === 1) ? 1 : 0);
const cells = (list: [number, number][]) => (r: number, c: number) => (list.some(([a, b]) => a === r && b === c) ? 1 : 0);

const Board: React.FC<{ ox: number; oy: number; cs: number; cols?: number; black?: (r: number, c: number) => number; colOp?: (c: number) => number; dx?: (c: number) => number; glow?: (r: number, c: number) => number; op?: number }> = ({ ox, oy, cs, cols = 4, black = () => 0, colOp = () => 1, dx = () => 0, glow = () => 0, op = 1 }) => (
  <g opacity={op}>
    {range(cols).map((c) => range(2).map((r) => {
      const [x0, y] = cellXY(ox, oy, cs, r, c);
      const x = x0 + dx(c), o = colOp(c), b = black(r, c), g = glow(r, c);
      if (o <= 0) return null;
      return (
        <g key={`${r}-${c}`} opacity={o}>
          <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.07} fill="#fff" stroke={BLACK} strokeWidth={Math.max(2, cs / 38)} />
          {g > 0 && <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.07} fill={C.red} opacity={g * 0.5} />}
          {b > 0 && <rect x={x} y={y} width={cs} height={cs} rx={cs * 0.07} fill={BLACK} opacity={b} />}
        </g>
      );
    }))}
  </g>
);

/** red bar on the shared edge of horizontal neighbours (r,c) and (r,c+1), or vertical ones (0,c) and (1,c) */
const Bar: React.FC<{ ox: number; oy: number; cs: number; r: number; c: number; vert?: boolean; op?: number; badge?: boolean }> = ({ ox, oy, cs, r, c, vert, op = 1, badge }) => {
  if (op <= 0) return null;
  const [x, y] = cellXY(ox, oy, cs, r, c);
  const th = Math.max(8, cs * 0.1);
  const mx = vert ? x + cs / 2 : x + cs + GP / 2, my = vert ? y + cs + GP / 2 : y + cs / 2;
  return (
    <g opacity={op}>
      {vert ? <rect x={x + 2} y={my - th / 2} width={cs - 4} height={th} rx={th / 2} fill={C.red} /> : <rect x={mx - th / 2} y={y + 2} width={th} height={cs - 4} rx={th / 2} fill={C.red} />}
      {badge && <BigX x={mx} y={my} r={cs * 0.2} />}
    </g>
  );
};

const BigX: React.FC<{ x: number; y: number; r?: number; op?: number }> = ({ x, y, r = 30, op = 1 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={C.red} strokeWidth={6} />
      <g stroke={C.red} strokeWidth={8} strokeLinecap="round"><line x1={x - r * 0.4} y1={y - r * 0.4} x2={x + r * 0.4} y2={y + r * 0.4} /><line x1={x + r * 0.4} y1={y - r * 0.4} x2={x - r * 0.4} y2={y + r * 0.4} /></g>
    </g>
  );

const Tick: React.FC<{ x: number; y: number; op?: number; r?: number }> = ({ x, y, op = 1, r = 28 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={C.green} stroke="#fff" strokeWidth={4} />
      <path d={`M ${x - r * 0.45} ${y} L ${x - r * 0.1} ${y + r * 0.35} L ${x + r * 0.5} ${y - r * 0.35}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** small painting of some columns, optionally tinted behind and struck */
const Mini: React.FC<{ x: number; y: number; types: number[]; cs?: number; op?: number; tint?: [string, number]; cross?: number }> = ({ x, y, types, cs = 48, op = 1, tint, cross = 0 }) => {
  const w = types.length * cs + (types.length - 1) * GP, h = 2 * cs + GP;
  return (
    <g opacity={op}>
      {tint && <rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx={14} fill={tint[0]} opacity={tint[1]} />}
      <Board ox={x} oy={y} cs={cs} cols={types.length} black={paint(types)} />
      {cross > 0 && <BigX x={x + w / 2} y={y + h / 2} r={Math.max(20, cs * 0.45)} op={cross} />}
    </g>
  );
};

// ---------- html helpers ----------

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x, y, tex, start, size = 64, color = C.ink, out = NEVER }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; out?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, w = 840, align = 'left', out = NEVER, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={900} color={color} align={align} style={{ ...s, opacity: (s.opacity as number) * (1 - ease(f, out, 10)), whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; border?: string; start?: number; out?: number; children?: React.ReactNode }> = ({ x, y, w, h, border, start = 0, out = NEVER, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, s)})`, opacity: 1 - ease(f, out, 10) }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; okAt?: number }> = ({ x, y, start = () => 0, okAt = NEVER }) => {
  const f = useCurrentFrame();
  const vals = ['34', '40', '41', '49', '81'];
  const p = ease(f, okAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {vals.map((v, i) => {
        const ok = i === 2 && p > 0.5;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: ok ? C.green : C.card, color: ok ? '#fff' : C.ink, borderRadius: 18, padding: '10px 18px', fontSize: 56, fontWeight: 800, border: `5px solid ${i === 2 && p > 0 ? C.green : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 34, marginRight: 8, opacity: 0.7 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- table: columns | ends in white | ends with a black | all ----------

const TX = 110, TY = 410, PITCH = 66;
const COLX = [215, 440, 700, 900];
type TC = [string, number] | null; // text, start frame
const Table: React.FC<{ hdr: number; rows: [TC, TC, TC][]; out?: number }> = ({ hdr, rows, out = NEVER }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, hdr);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  const heads = ['columns', 'ends white', 'ends black', 'all'];
  const cols = [C.ink, C.green, C.violet, C.ink];
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY - 10, width: 880, height: (rows.length < 5 ? 5 : 6) * PITCH + 30, borderRadius: 26, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', opacity: o }} />
      {heads.map((h, i) => (
        <Text key={h} x={COLX[i]} y={TY} w={260} size={44} weight={900} color={i === 0 ? C.muted : cols[i]} align="center" style={{ opacity: o, whiteSpace: 'nowrap' }}>{h}</Text>
      ))}
      {rows.map((r, ri) => {
        const y = TY + PITCH * (ri + 1) + 6;
        const any = r.some((c) => c);
        const rs = fadeUp(f, hdr + 4);
        return (
          <div key={ri}>
            <Text x={COLX[0]} y={y} w={260} size={52} weight={900} color={C.muted} align="center" style={{ opacity: any ? o * (rs.opacity as number) : 0, whiteSpace: 'nowrap' }}>{ri + 1}</Text>
            {r.map((c, ci) => {
              if (!c) return null;
              const cs2 = fadeUp(f, c[1]);
              return <Text key={ci} x={COLX[ci + 1]} y={y} w={260} size={56} weight={900} color={cols[ci + 1]} align="center" style={{ ...cs2, opacity: (cs2.opacity as number) * (1 - ease(f, out, 10)), whiteSpace: 'nowrap' }}>{c[0]}</Text>;
            })}
          </div>
        );
      })}
    </>
  );
};
const rowY = (i: number) => TY + PITCH * (i + 1) + 6 + 36; // text centre of table row i (0-based)
const R1: (t: number) => [TC, TC, TC] = (t) => [['1', t], ['2', t + 2], ['3', t + 4]];
const KNOWN: [TC, TC, TC][] = [[['1', 0], ['2', 0], ['3', 0]], [['3', 0], ['4', 0], ['7', 0]], [['7', 0], ['10', 0], ['17', 0]]];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const bl = (r: number, c: number) => (r === 0 && c === 0) || (r === 1 && c === 1) ? ease(f, L(0.5) + c * 6, 8) : 0;
  return (
    <>
      <Stage>
        <Board ox={641} oy={250} cs={150} black={bl} colOp={(c) => ease(f, 3 + c * 4, 10)} />
      </Stage>
      <Lab x={960} y={600} w={1700} align="center" start={L(0.4)} size={64} color={C.ink}>no black neighbors</Lab>
      <Lab x={960} y={690} w={1700} align="center" start={L(0.8)} size={84} color={C.violet}>How many ways?</Lab>
    </>
  );
};

const QTEXT = (m?: { g: number; n: number; p: number; r: number; q: number }) => (
  <>
    A <Mark on={m?.g ?? NEVER}>2-by-4 grid</Mark> has <Mark on={m?.n ?? NEVER}>8 unit squares</Mark>. Each square is <Mark on={m?.p ?? NEVER}>painted black or white</Mark>, and <Mark on={m?.r ?? NEVER}>no two black squares may share a side</Mark>. <Mark on={m?.q ?? NEVER}>How many ways can the grid be painted?</Mark>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const glow = (r: number, c: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(1, 0.5) - (r * 4 + c) * 4) / 12))) * 0.25;
  return (
    <>
      <Stage>
        <Board ox={140} oy={500} cs={110} glow={glow} />
      </Stage>
      <Card x={140} y={150} w={1640} h={290} start={L(1, 0)}>
        <div style={{ width: 1560, fontSize: 48, fontWeight: 600, lineHeight: 1.32 }}>
          {QTEXT({ g: L(1, 0.4), n: L(1, 0.75), p: L(2, 0.25), r: L(2, 0.6), q: L(3, 0.0) })}
        </div>
      </Card>
      <ChoiceRow x={760} y={560} start={(i) => L(4, 0.2 + i * 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const OX = 140, OY = 330, CS = 150;
  const s1 = ease(f, L(0, 0.1), 8) * (1 - ease(f, L(0, 0.5), 8)); // side by side
  const s2 = ease(f, L(0, 0.55), 8) * (1 - ease(f, L(1, 0), 8)); // stacked
  const s3 = ease(f, L(1, 0.05), 8) * (1 - ease(f, L(1, 0.5), 8)); // corner to corner
  const s4 = ease(f, L(1, 0.55), 8); // all white
  const a = cells([[0, 0], [0, 1]]), b = cells([[0, 2], [1, 2]]), c3 = cells([[0, 0], [1, 1]]);
  const bl = (r: number, c: number) => Math.min(1, a(r, c) * s1 + b(r, c) * s2 + c3(r, c) * s3);
  return (
    <>
      <Stage>
        <Board ox={OX} oy={OY} cs={CS} black={bl} />
        <Bar ox={OX} oy={OY} cs={CS} r={0} c={0} op={s1} badge />
        <Bar ox={OX} oy={OY} cs={CS} r={0} c={2} vert op={s2} badge />
        <Tick x={OX + CS + GP / 2} y={OY + CS + GP / 2} op={s3} r={32} />
        <Tick x={OX + 2 * CS + GP} y={OY + CS + GP / 2} op={s4} r={32} />
      </Stage>
      <Lab x={900} y={420} w={940} start={L(0, 0.15)} size={60} color={C.red} out={L(1, 0)}>sharing a side: NOT allowed</Lab>
      <Lab x={900} y={420} w={940} start={L(1, 0.1)} size={60} color={C.green} out={L(1, 0.5)}>corner only: OK</Lab>
      <Lab x={900} y={420} w={940} start={L(1, 0.6)} size={60} color={C.green}>all white: OK too</Lab>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => (
  <>
    <Card x={110} y={150} w={1150} h={variant ? 270 : 330} start={0}>
      <div style={{ width: 1060, fontSize: 46, fontWeight: 600, lineHeight: 1.4 }}>
        {variant ? 'A 2-by-5 grid has 10 unit squares. Each is painted black or white, and no two black squares share a side. How many ways?' : QTEXT()}
      </div>
    </Card>
    {!variant && <ChoiceRow x={110} y={540} />}
    <Stage>
      {variant ? <Board ox={140} oy={500} cs={110} cols={5} /> : <Board ox={140} oy={690} cs={70} />}
    </Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

// ---- Solution 1 ----

const TOPG = { ox: 130, oy: 130, cs: 130 };

const SolColumn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: [number, number[]][] = [[0, [W]], [0, [T]], [0, [B]]];
  const names = ['white', 'top', 'bottom'];
  return (
    <>
      <Stage>
        <Board {...TOPG} colOp={(c) => (c === 0 ? 1 : 0)} />
        {cards.map(([, ty], i) => <Mini key={i} x={1060 + i * 220} y={170} types={ty} cs={90} op={ease(f, L(1, 0.12 + i * 0.16), 8)} />)}
        <Mini x={1060 + 3 * 220 - 20} y={170} types={[3]} cs={90} op={ease(f, L(1, 0.7), 8)} />
        <BigX x={1060 + 3 * 220 - 20 + 45} y={170 + 93} r={40} op={ease(f, L(1, 0.85), 6)} />
      </Stage>
      {names.map((n, i) => <Lab key={n} x={1060 + i * 220 + 45} y={400} w={210} align="center" size={48} start={L(1, 0.15 + i * 0.16)} color={C.ink}>{n}</Lab>)}
      <Lab x={1745} y={400} w={190} align="center" size={48} start={L(1, 0.72)} color={C.red}>both</Lab>
      <Lab x={1430} y={500} w={860} align="center" size={110} start={L(2, 0.35)} color={C.green}>3 ways</Lab>
      <Table hdr={L(2, 0.1)} rows={[R1(L(2, 0.5)).map((c, i) => (i === 2 ? [c![0], L(2, 0.35)] : c)) as [TC, TC, TC]]} />
    </>
  );
};

const SolNext: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowsDef: { src: number; tg: number[]; n: string }[] = [{ src: W, tg: [W, T, B], n: '3' }, { src: T, tg: [W, B], n: '2' }, { src: B, tg: [W, T], n: '2' }];
  return (
    <>
      <Stage>
        <Board {...TOPG} colOp={(c) => (c < 2 ? 1 : 0)} />
        {rowsDef.map((r, i) => {
          const y = 150 + i * 190, o = ease(f, L(i, 0.05), 8);
          return (
            <g key={i}>
              <Mini x={1010} y={y} types={[r.src]} cs={72} op={o} tint={[C.violet, 0.12]} />
              <g opacity={ease(f, L(i, 0.2), 8)} stroke={C.ink} strokeWidth={8} strokeLinecap="round" fill="none"><path d={`M 1110 ${y + 75} H 1190`} /><path d={`M 1170 ${y + 55} L 1192 ${y + 75} L 1170 ${y + 95}`} /></g>
              {[W, T, B].map((t, k) => {
                const ok = r.tg.includes(t);
                const slot = k;
                return <Mini key={k} x={1230 + slot * 130} y={y} types={[t]} cs={72} op={ease(f, L(i, 0.3 + k * 0.1), 8) * (ok ? 1 : 0.55)} cross={ok ? 0 : ease(f, L(i, 0.6), 8)} />;
              })}
            </g>
          );
        })}
      </Stage>
      {rowsDef.map((r, i) => <Lab key={i} x={1750} y={150 + i * 190 + 28} w={220} align="center" size={96} start={L(i, 0.62)} color={C.green}>{r.n}</Lab>)}
      <Table hdr={0} rows={[[['1', 0], ['2', 0], ['3', 0]]]} />
    </>
  );
};

const PAIRS: number[][] = [[W, W], [W, T], [W, B], [T, W], [T, B], [B, W], [B, T]];
const SolGrow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const colsShown = f < L(3, 0) ? 2 : 3;
  const teq = f >= L(0, 0.88) ? '1 \\times 3 + 2 \\times 2 = 7' : f >= L(0, 0.5) ? '1 \\times 3 + 2 \\times 2' : '1 \\times 3';
  const gone = L(3, 0);
  const arrow = ease(f, L(4, 0.22), 8) * (1 - ease(f, L(4, 0.62), 8));
  const ar = (rowY(1) + 4);
  return (
    <>
      <Stage>
        <Board {...TOPG} colOp={(c) => (c < colsShown ? 1 : 0)} />
        {PAIRS.map((p, i) => {
          const wend = p[1] === W;
          const o = ease(f, i < 3 ? L(0, 0.15 + i * 0.07) : L(0, 0.45 + (i - 3) * 0.08), 8) * (1 - ease(f, gone, 8));
          const tint: [string, number] | undefined = wend ? (ease(f, L(1, 0.5), 8) > 0 ? [C.green, 0.35 * ease(f, L(1, 0.5), 8)] : undefined) : (f >= L(2, 0.05) ? [C.violet, 0.3 * ease(f, L(2, 0.05), 8)] : undefined);
          return <Mini key={i} x={1010 + i * 122} y={270} types={p} cs={48} op={o} tint={tint} />;
        })}
      </Stage>
      <Eq x={1000} y={150} tex={teq} start={L(0, 0.15)} size={64} out={gone} />
      <Lab x={1000} y={400} w={860} start={L(1, 0.5)} size={52} color={C.green} out={gone}>3 end in white</Lab>
      <Lab x={1000} y={480} w={860} start={L(2, 0.05)} size={52} color={C.violet} out={gone}>4 end with a black</Lab>
      <Eq x={1000} y={150} tex="3 \times 3 = 9" start={L(3, 0.12)} size={64} />
      <Eq x={1000} y={260} tex="4 \times 2 = 8" start={L(3, 0.4)} size={64} />
      <Eq x={1000} y={370} tex="9 + 8 = 17" start={L(3, 0.72)} size={64} />
      <Table hdr={0} rows={[
        [['1', 0], ['2', 0], ['3', 0]],
        [['3', L(1, 0.5)], ['4', L(2, 0.05)], ['7', L(0, 0.9)]],
        [['7', L(4, 0.2)], ['10', L(4, 0.7)], ['17', L(3, 0.85)]],
      ]} />
      <Stage>
        <g opacity={arrow} stroke={C.green} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M 880 ${ar + 28} C 760 ${ar + 62} 620 ${ar + 64} 500 ${ar + 56}`} /><path d={`M 526 ${ar + 36} L 494 ${ar + 56} L 530 ${ar + 76}`} />
        </g>
      </Stage>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(1, 0.85);
  const pulse = 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(1, 0.1)) / 14)));
  return (
    <>
      <Stage>
        <Board {...TOPG} />
      </Stage>
      <Eq x={1000} y={150} tex="7 \times 3 = 21" start={L(0, 0.08)} size={64} />
      <Eq x={1000} y={260} tex="10 \times 2 = 20" start={L(0, 0.35)} size={64} />
      <Eq x={1000} y={370} tex="21 + 20 = ?" start={L(0, 0.65)} size={64} out={L(1, 0)} />
      <div style={{ transform: `scale(${pulse})`, transformOrigin: '1000px 480px' }}>
        <Eq x={1000} y={370} tex="21 + 20 = \textcolor{#21c45d}{41}" start={L(1, 0.1)} size={64} />
      </div>
      <ChoiceRow x={1000} y={560} start={() => 0} okAt={L(1, 0.15)} />
      <Table hdr={0} rows={[[['1', 0], ['2', 0], ['3', 0]], [['3', 0], ['4', 0], ['7', 0]], [['7', 0], ['10', 0], ['17', 0]], [null, null, ['41', L(1, 0.1)]]]} />
      <Chime start={end} />
    </>
  );
};

// ---- Solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sep = 26 * ease(f, L(0, 0.55), 14) * (1 - ease(f, L(2, 0), 12));
  const cutX = TOPG.ox + 2 * (TOPG.cs + GP) - GP / 2;
  const clash = ease(f, L(2, 0.15), 8);
  const both = ease(f, L(5, 0.2), 8) * (1 - ease(f, L(6, 0), 8));
  const bl = (r: number, c: number) => Math.min(1, (r === 0 && (c === 1 || c === 2) ? clash : 0) + (c === 1 || c === 2 ? both * (r === 1 ? 1 : 0) : 0));
  const flash = (r: number, c: number) => (r === 0 && (c === 1 || c === 2) ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(2, 0.35)) / 16)))) : 0);
  const lastT = L(6, 0.88);
  const leftOut = 1 - ease(f, L(5, 0), 8);
  return (
    <>
      <Stage>
        <Board {...TOPG} dx={(c) => (c < 2 ? -sep : sep)} black={bl} glow={flash} />
        <g opacity={ease(f, L(0, 0.3), 8)} stroke={C.violet} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round">
          <line x1={cutX} y1={104} x2={cutX} y2={TOPG.oy + 2 * TOPG.cs + GP + 26} />
        </g>
        <Bar ox={TOPG.ox} oy={TOPG.oy} cs={TOPG.cs} r={0} c={1} op={clash} />
        {both > 0 && <BigX x={cutX} y={TOPG.oy + TOPG.cs + GP / 2} r={44} op={both} />}
        {/* left block options */}
        <g opacity={leftOut}>
          <Mini x={130} y={470} types={[W, T]} cs={100} op={ease(f, L(3, 0.35), 8)} />
          <Mini x={400} y={470} types={[B, T]} cs={100} op={ease(f, L(3, 0.7), 8)} />
        </g>
        <g opacity={leftOut}>
          <Mini x={1000} y={470} types={[T, W]} cs={100} op={ease(f, L(4, 0.05), 8)} />
          <Mini x={1270} y={470} types={[T, B]} cs={100} op={ease(f, L(4, 0.22), 8)} />
        </g>
      </Stage>
      <Eq x={1000} y={150} tex="7 \times 7 = 49" start={L(1, 0.55)} size={64} />
      <Lab x={700} y={510} w={200} align="center" size={96} start={L(3, 0.8)} color={C.green} out={L(5, 0)}>2</Lab>
      <Lab x={1580} y={510} w={200} align="center" size={96} start={L(4, 0.3)} color={C.green} out={L(5, 0)}>2</Lab>
      <Eq x={1000} y={250} tex="2 \times 2 = 4" start={L(4, 0.45)} size={64} />
      <Eq x={1000} y={350} tex="4 + 4 = 8" start={L(4, 0.82)} size={64} />
      <Lab x={110} y={470} w={900} start={L(5, 0.2)} size={52} color={C.red}>a column never has two blacks</Lab>
      <div style={{ transform: `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - lastT) / 14)))})`, transformOrigin: '1000px 520px' }}>
        <Eq x={1000} y={450} tex={f >= L(6, 0.6) ? '49 - 8 = \\textcolor{#21c45d}{41}' : '49 - 8 = ?'} start={L(6, 0.05)} size={64} />
      </div>
      <Chime start={lastT} />
    </>
  );
};

// ---- traps ----

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: { ch: string; v: string; tex: string; note: string }[] = [
    { ch: 'E', v: '81', tex: '3 \\times 3 \\times 3 \\times 3 = 81', note: 'columns never compared' },
    { ch: 'D', v: '49', tex: '7 \\times 7 = 49', note: 'the cut not checked' },
    { ch: 'B', v: '40', tex: '41 - 1 = 40', note: 'all white left out' },
    { ch: 'A', v: '34', tex: '17 \\times 2 = 34', note: 'last column: 2 choices' },
  ];
  return (
    <>
      {rows.map((r, i) => {
        const y = 150 + i * 135, s = pop(f, L(i, 0.05));
        const x = ease(f, L(i, 0.45), 8);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 130, top: y, width: 250, height: 100, borderRadius: 22, background: C.card, border: `5px solid ${C.red}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 800, transform: `scale(${Math.min(1, s)})`, opacity: Math.min(1, s), boxSizing: 'border-box', whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: 36, marginRight: 10, opacity: 0.7 }}>{r.ch}</span>{r.v}
            </div>
            <svg width={60} height={60} viewBox="0 0 44 44" style={{ position: 'absolute', left: 345, top: y - 18, opacity: x }}><circle cx={22} cy={22} r={20} fill={C.red} /><g stroke="#fff" strokeWidth={6} strokeLinecap="round"><line x1={14} y1={14} x2={30} y2={30} /><line x1={30} y1={14} x2={14} y2={30} /></g></svg>
            <Eq x={440} y={y + 8} tex={r.tex} start={L(i, 0.25)} size={64} />
            <Lab x={1150} y={y + 22} w={700} size={48} start={L(i, 0.55)} color="#5b6270">{r.note}</Lab>
          </div>
        );
      })}
      <Lab x={440} y={150 + 4 * 135 + 6} w={1400} size={56} start={L(4, 0.1)} color={C.green}>after a white column: 3 choices</Lab>
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Board ox={200} oy={430} cs={110} cols={5} colOp={(c) => (c < 4 ? 1 : ease(f, L(0, 0.35), 10))} />
      </Stage>
      <Card x={110} y={150} w={1700} h={190} start={0}>
        <div style={{ width: 1620, fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>Add one more column: a <span style={{ color: C.violet }}>2-by-5 grid</span>. Same rule.</div>
      </Card>
      <Lab x={1000} y={520} w={860} start={L(1, 0.2)} size={80} color={C.violet}>How many ways?</Lab>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(4, 0.85);
  return (
    <>
      <Stage>
        <Board {...TOPG} cols={5} />
      </Stage>
      <Eq x={1000} y={150} tex="17 \times 3 = 51" start={L(2, 0.1)} size={64} />
      <Eq x={1000} y={260} tex="24 \times 2 = 48" start={L(2, 0.5)} size={64} />
      <Eq x={1000} y={370} tex="51 + 48 = ?" start={L(3, 0.2)} size={64} out={L(4, 0)} />
      <div style={{ transform: `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(4, 0.1)) / 14)))})`, transformOrigin: '1000px 480px' }}>
        <Eq x={1000} y={370} tex="51 + 48 = \textcolor{#21c45d}{99}" start={L(4, 0.1)} size={64} />
      </div>
      <Table hdr={0} rows={[...KNOWN, [['17', L(0, 0.5)], ['24', L(1, 0.2)], ['41', 0]], [null, null, ['99', L(4, 0.1)]]]} />
      <Chime start={end} />
    </>
  );
};

// ---- recap ----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, L(1, 0.5));
  const eg = [T, W, B, W];
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Board ox={640} oy={170} cs={150} colOp={(c) => ease(f, L(0, 0.1 + c * 0.17), 8)} black={(r, c) => paint(eg)(r, c)} />
        </Stage>
        <Lab x={960} y={560} w={1700} align="center" start={L(0, 0.6)} size={60} color={C.primary}>one column at a time</Lab>
        <Lab x={960} y={650} w={1700} align="center" start={L(1, 0.2)} size={60} color={C.violet}>the ending decides what comes next</Lab>
      </div>
      <SignOff start={L(1, 0.55)} text="Happy painting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-column': SolColumn,
  'sol1-next': SolNext,
  'sol1-grow': SolGrow,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 2x4 grid, two blacks corner to corner, "?" in the rest. No answer, no cut line.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One', 'Rule,', <span style={{ color: C.red }}>How Many?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Board ox={30} oy={170} cs={146} black={cells([[0, 0], [1, 1]])} />
      {[[0, 1], [0, 2], [0, 3], [1, 0], [1, 2], [1, 3]].map(([r, c]) => {
        const [x, y] = cellXY(30, 170, 146, r, c);
        return <text key={`${r}${c}`} x={x + 73} y={y + 100} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={96} fill={C.muted}>?</text>;
      })}
    </svg>
  </ThumbFrame>
);
