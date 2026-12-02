import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Pill } from '../../lib/ui';

export const SLUG = '2026-12-01-square-roots-of-roots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GREY = '#b4bac6';

// real side lengths (roots r, s, t of x^3 - 18x^2 + 69x - 1): sqrt(12.476), sqrt(5.510), sqrt(0.0145)
const S = [3.532, 2.347, 0.1204];
const PAIR = ['#7b61ff', '#4f7cff', '#b04fe0']; // matching pairs: rs, st, rt

const T: React.FC<{ t: string; s?: number; c?: string }> = ({ t, s = 52, c }) => <Tex tex={t} size={s} color={c} />;

const Lab: React.FC<{ x: number; y: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontWeight: 800, ...style }}>{children}</div>
);

/** A row of maths that fades up from frame `start`. */
const Rw: React.FC<{ x: number; y: number; start: number; box?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, box, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start),
        ...(box ? { border: `5px solid ${box}`, borderRadius: 22, padding: '6px 26px', background: box === VIO ? C.violetSoft : C.primarySoft } : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 42, color = C.muted, w, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, color, whiteSpace: w ? 'normal' : 'nowrap', width: w, ...fadeUp(f, start) }}>{children}</div>;
};

// ---------------------------------------------------------------- figure A: the tile row
type TR = {
  ox: number; base: number; k: number;
  pops?: [number, number, number]; area?: number; sides?: number; bracket?: number;
  bLabel?: React.ReactNode; hiT?: number; ptr?: boolean; ls?: number; sideTxt?: React.ReactNode[]; word?: boolean; tGrey?: number;
  tLead?: boolean; // tiny tile: side label up-right on a leader line, no ticks over the s tile's edge
};
const TileRow: React.FC<TR> = ({ ox, base, k, pops = [1, 1, 1], area = 1, sides = 0, bracket = 0, bLabel, hiT = 0, ptr = true, ls = 56, sideTxt, word = true, tLead = false }) => {
  const f = useCurrentFrame();
  const xs = [ox, ox + S[0] * k, ox + (S[0] + S[1]) * k];
  const end = ox + (S[0] + S[1] + S[2]) * k;
  const names = ['r', 's', 't'];
  const sTex = sideTxt ?? [<T key="a" t={String.raw`\sqrt r`} s={ls} c={GREEN} />, <T key="b" t={String.raw`\sqrt s`} s={ls} c={GREEN} />, <T key="c" t={String.raw`\sqrt t`} s={ls} c={GREEN} />];
  const tcx = xs[2] + (S[2] * k) / 2;
  const tcy = base - (S[2] * k) / 2;
  const pulse = 40 + 6 * Math.sin(f / 4);
  return (
    <>
      <Stage>
        {S.map((s, i) => {
          const p = Math.max(0, pops[i]);
          if (p <= 0) return null;
          return (
            <g key={i} transform={`translate(${xs[i]} ${base}) scale(1 ${p})`}>
              <rect x={0} y={-s * k} width={s * k} height={s * k} fill={GREEN} fillOpacity={0.18} stroke={GREEN} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })}
        {sides > 0 &&
          S.map((s, i) => (tLead && i === 2 ? (
            <path key={i} d={`M ${tcx + 4} ${base - s * k - 8} L ${tcx + 80} ${base - 120}`} stroke={GREEN} strokeWidth={5} strokeLinecap="round" opacity={sides} />
          ) : (
            <g key={i} opacity={sides}>
              <path d={`M ${xs[i]} ${base - s * k - 16} H ${xs[i] + s * k}`} stroke={GREEN} strokeWidth={5} strokeLinecap="round" />
              <path d={`M ${xs[i]} ${base - s * k - 28} V ${base - s * k - 4} M ${xs[i] + s * k} ${base - s * k - 28} V ${base - s * k - 4}`} stroke={GREEN} strokeWidth={5} strokeLinecap="round" />
            </g>
          )))}
        {ptr && area > 0 && pops[2] > 0.5 && (
          <g opacity={area}>
            <path d={`M ${end + 100} ${base - 22} H ${end + 22}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
            <path d={`M ${end + 40} ${base - 38} L ${end + 20} ${base - 22} L ${end + 40} ${base - 6}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {hiT > 0 && <circle cx={tcx} cy={tcy} r={pulse} fill="none" stroke={RED} strokeWidth={6} opacity={hiT} />}
        {bracket > 0 && (
          <path
            d={`M ${ox} ${base + 18} V ${base + 40} H ${end} V ${base + 18}`}
            fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
            pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bracket}
          />
        )}
      </Stage>
      {area > 0 &&
        [0, 1].map((i) =>
          pops[i] > 0.6 ? (
            <Lab key={i} x={xs[i] + (S[i] * k) / 2} y={base - (S[i] * k) / 2} style={{ opacity: area, textAlign: 'center' }}>
              {word && <div style={{ fontSize: 36, color: C.muted, marginBottom: -6 }}>area</div>}
              <T t={names[i]} s={ls + 12} c={C.ink} />
            </Lab>
          ) : null,
        )}
      {ptr && area > 0 && pops[2] > 0.5 && (
        <Lab x={end + 150} y={base - 22} style={{ opacity: area }}>
          <T t="t" s={ls + 12} c={C.ink} />
        </Lab>
      )}
      {sides > 0 &&
        S.map((s, i) => (
          <Lab key={i} x={tLead && i === 2 ? tcx + 130 : xs[i] + (S[i] * k) / 2} y={tLead && i === 2 ? base - 160 : base - S[i] * k - 66} style={{ opacity: sides }}>
            {sTex[i]}
          </Lab>
        ))}
      {bracket > 0 && bLabel !== null && (
        <Lab x={(ox + end) / 2} y={base + 88} style={{ opacity: ease(bracket, 0.6, 0.4) }}>
          {bLabel ?? (
            <span style={{ fontSize: 56 }}>
              length = <span style={{ color: RED }}>?</span>
            </span>
          )}
        </Lab>
      )}
    </>
  );
};

// ---------------------------------------------------------------- figure B: the area grid (schematic, NOT to scale)
const W3 = [270, 180, 90];
const OFF: [number, number, number][] = [ // [col, row, pair]
  [0, 1, 0], [1, 0, 0], [1, 2, 1], [2, 1, 1], [0, 2, 2], [2, 0, 2],
];
type GF = {
  ox: number; oy: number; k?: number; kind?: 'u' | 'v'; outer?: number; lines?: number; edges?: number; diag?: number; off?: number;
  pulse?: number; simp?: boolean; labels?: boolean; brace?: number; offLab?: boolean; note?: boolean; es?: number;
};
const GridFig: React.FC<GF> = ({ ox, oy, k = 1, kind = 'u', outer = 1, lines = 1, edges = 1, diag = 0, off = 0, pulse = -1, simp = false, labels = true, brace = 1, offLab = true, note = true, es = 52 }) => {
  const f = useCurrentFrame();
  const cx = [ox, ox + W3[0] * k, ox + (W3[0] + W3[1]) * k];
  const cy = [oy, oy + W3[0] * k, oy + (W3[0] + W3[1]) * k];
  const size = 540 * k;
  const flash = pulse >= 0 ? 0.5 + 0.5 * Math.sin(f / 3) : 0;
  const diagTex = kind === 'u' ? ['r', 's', 't'] : ['rs', 'st', 'tr'];
  const edgeTex = kind === 'u' ? [String.raw`\sqrt r`, String.raw`\sqrt s`, String.raw`\sqrt t`] : [String.raw`\sqrt{rs}`, String.raw`\sqrt{st}`, String.raw`\sqrt{tr}`];
  const upper: [number, number, string][] =
    kind === 'u'
      ? [[0, 1, String.raw`\sqrt r\sqrt s`], [1, 2, String.raw`\sqrt s\sqrt t`], [0, 2, String.raw`\sqrt r\sqrt t`]]
      : [[0, 1, String.raw`\sqrt s`], [1, 2, String.raw`\sqrt t`], [0, 2, String.raw`\sqrt r`]];
  const pairOf = (c: number, r: number) => OFF.find((o) => o[0] === c && o[1] === r)![2];
  return (
    <>
      <Stage>
        {off > 0 &&
          OFF.map(([c, r, p], i) => (
            <rect key={i} x={cx[c]} y={cy[r]} width={W3[c] * k} height={W3[r] * k} fill={PAIR[p]} fillOpacity={(0.3 + (pulse === p ? 0.35 * flash : 0)) * off} stroke={pulse === p ? PAIR[p] : 'none'} strokeWidth={pulse === p ? 8 : 0} />
          ))}
        {diag > 0 &&
          [0, 1, 2].map((i) => <rect key={i} x={cx[i]} y={cy[i]} width={W3[i] * k} height={W3[i] * k} fill={GREEN} fillOpacity={0.3 * diag} />)}
        {lines > 0 && (
          <g stroke={C.ink} strokeWidth={4} opacity={0.55 * lines}>
            {[1, 2].map((i) => (
              <g key={i}>
                <path d={`M ${cx[i]} ${oy} V ${oy + size * lines}`} />
                <path d={`M ${ox} ${cy[i]} H ${ox + size * lines}`} />
              </g>
            ))}
          </g>
        )}
        {outer > 0 && (
          <path d={`M ${ox} ${oy} H ${ox + size} V ${oy + size} H ${ox} Z`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outer} />
        )}
        {brace > 0 && labels && (
          <path d={`M ${ox} ${oy - 84} V ${oy - 108} H ${ox + size} V ${oy - 84}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={brace} />
        )}
      </Stage>
      {labels && edges > 0 &&
        [0, 1, 2].map((i) => (
          <div key={i}>
            <Lab x={cx[i] + (W3[i] * k) / 2} y={oy - 40} style={{ opacity: edges }}><T t={edgeTex[i]} s={es} c={GREEN} /></Lab>
            <Lab x={ox - 66} y={cy[i] + (W3[i] * k) / 2} style={{ opacity: edges }}><T t={edgeTex[i]} s={es} c={GREEN} /></Lab>
          </div>
        ))}
      {labels && brace > 0 && (
        <Lab x={ox + size / 2} y={oy - 140} style={{ opacity: brace }}><T t={kind === 'u' ? 'u' : 'v'} s={64} c={VIO} /></Lab>
      )}
      {labels && diag > 0 &&
        [0, 1, 2].map((i) => (
          <Lab key={i} x={cx[i] + (W3[i] * k) / 2} y={cy[i] + (W3[i] * k) / 2} style={{ opacity: diag }}><T t={diagTex[i]} s={es + (i === 0 ? 12 : 0)} c={C.ink} /></Lab>
        ))}
      {labels && offLab && off > 0 && (kind === 'u' || simp) &&
        upper.map(([c, r, tex], i) => (
          <Lab key={i} x={cx[c] + (W3[c] * k) / 2} y={cy[r] + (W3[r] * k) / 2} style={{ opacity: off }}><T t={tex} s={es} c={C.ink} /></Lab>
        ))}
      {note && (
        <div style={{ position: 'absolute', left: ox + size + 20, top: oy + size - 40, fontSize: 32, fontWeight: 700, color: C.muted, fontStyle: 'italic' }}>not to scale</div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- scenes
// ---- the question card (shared by question + try1)
const QCard: React.FC<{ s0: number; s1: number; s2: number; sc: number; showChoices: boolean; c0: number; c1: number; fig?: boolean }> = ({ s0, s1, s2, sc, showChoices, c0, c1, fig = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1200, background: C.card, borderRadius: 32, padding: '34px 50px 40px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, s0) }}>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>A cubic equation has three positive roots <T t="r,\ s,\ t" s={54} c={VIO} />.</div>
        <div style={{ marginTop: 24, ...fadeUp(f, s1) }}><T t="x^3-18x^2+69x-1=0" s={72} /></div>
        <div style={{ marginTop: 26, fontSize: 52, fontWeight: 900, ...fadeUp(f, s2) }}>
          What is <T t={String.raw`\sqrt r+\sqrt s+\sqrt t`} s={62} c={VIO} /> ?
        </div>
      </div>
      {showChoices && (
        <Choices x={120} y={640} start={(i) => (i < 3 ? c0 + i * 8 : c1 + (i - 3) * 8)} items={[3, 4, 5, 6, 9].map((n) => <span key={n}>{n}</span>)} />
      )}
      {fig && <TileRow ox={1390} base={420} k={52} word={false} ls={44} />}
      {sc > 0 && null}
    </>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const pops: [number, number, number] = [pop(f, l(0, 0.08)), pop(f, l(0, 0.2)), pop(f, l(0, 0.32))];
  return (
    <>
      <TileRow ox={200} base={705} k={150} pops={pops} area={ease(f, l(0, 0.3), 12)} bracket={ease(f, l(1, 0.15), 24)} />
      <Rw x={1130} y={230} start={l(0, 0.5)}><T t="x^3-18x^2+69x-1=0" s={52} /></Rw>
      <Rw x={1130} y={340} start={l(1, 0.1)}><T t={String.raw`\sqrt r+\sqrt s+\sqrt t=\,?`} s={60} c={VIO} /></Rw>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return <QCard s0={l(1, 0.1)} s1={l(2, 0.05)} s2={l(3, 0.05)} sc={0} showChoices c0={l(4, 0.1)} c1={l(5, 0.05)} />;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TileRow ox={160} base={705} k={150} tLead sides={ease(f, l(0, 0.45), 24)} bracket={ease(f, l(1, 0.1), 22)} bLabel={<span style={{ fontSize: 56 }}>length = <span style={{ color: RED }}>?</span></span>} />
      <Rw x={1050} y={150} start={l(1, 0.05)} style={{ background: C.card, borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 4 }}>Goal</div>
        <T t={String.raw`\sqrt r+\sqrt s+\sqrt t=\text{row length}`} s={52} c={VIO} />
      </Rw>
      <Note x={1090} y={330} start={l(1, 0.5)} size={42} color={C.muted}>equation: areas only</Note>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard s0={0} s1={0} s2={0} sc={0} showChoices c0={0} c1={0} fig={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- sol1-facts
const Eq: React.FC<{ hi: number[]; at0: number }> = ({ hi, at0 }) => {
  const f = useCurrentFrame();
  const parts = [String.raw`x^3`, String.raw`-18x^2`, String.raw`+69x`, String.raw`-1`, String.raw`=0`];
  const hl = [-1, 0, 1, 2]; // index into parts that carry a coefficient
  return (
    <div style={{ position: 'absolute', left: 200, top: 150, display: 'flex', alignItems: 'center', gap: 10, ...fadeUp(f, at0) }}>
      {parts.map((p, i) => {
        const j = hl[i - 0] === undefined ? -1 : i - 1; // coefficient index: part 1,2,3 -> 0,1,2
        const on = i >= 1 && i <= 3 && hi.includes(j);
        return (
          <div key={i} style={{ padding: '2px 14px', borderRadius: 18, border: `5px solid ${on ? VIO : 'transparent'}`, background: on ? C.violetSoft : 'transparent' }}>
            <T t={p} s={72} />
          </div>
        );
      })}
    </div>
  );
};
const Facts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hi = [f >= l(0, 0.3) && f < l(1) ? 0 : -9, f >= l(1, 0.2) && f < l(2) ? 1 : -9, f >= l(2, 0.3) && f < l(3) ? 2 : -9].filter((x) => x >= 0);
  const u = ease(f, l(3, 0.4), 22);
  return (
    <>
      <Eq hi={hi} at0={0} />
      <Rw x={240} y={330} start={l(0, 0.35)}><T t="r+s+t=18" s={70} /></Rw>
      <Note x={800} y={350} start={l(0, 0.6)} size={44}>(sign flipped: −18 → 18)</Note>
      <Rw x={240} y={450} start={l(1, 0.3)}><T t="rs+st+tr=69" s={70} /></Rw>
      <Rw x={240} y={570} start={l(2, 0.35)}><T t="rst=1" s={70} /></Rw>
      <Note x={800} y={590} start={l(2, 0.6)} size={44}>(sign flipped: −1 → 1)</Note>
      <Rw x={240} y={700} start={l(3, 0.4)} box={VIO}><T t={String.raw`u=\sqrt r+\sqrt s+\sqrt t`} s={66} c={VIO} /></Rw>
      {u > 0 && <TileRow ox={1390} base={480} k={80} word={false} area={0.9} ptr={false} bracket={u} ls={48} bLabel={<T t="u" s={64} c={VIO} />} />}
    </>
  );
};

// ---- sol1-square
const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <GridFig
        ox={330} oy={285} kind="u"
        outer={ease(f, l(0, 0.05), 26)} lines={ease(f, l(0, 0.35), 24)} edges={ease(f, l(0, 0.6), 16)} brace={ease(f, l(0, 0.75), 16)}
        diag={ease(f, l(1, 0.15), 18)} off={ease(f, l(2, 0.1), 18)}
        pulse={f >= l(2, 0.45) && f < l(3) ? 0 : -1}
      />
      <Rw x={1000} y={170} start={l(0, 0.8)} box={VIO}><T t={String.raw`u=\sqrt r+\sqrt s+\sqrt t`} s={56} c={VIO} /></Rw>
      <Rw x={1000} y={300} start={l(1, 0.5)}><T t="r+s+t=18" s={64} /></Rw>
      <Note x={1000} y={400} start={l(2, 0.3)} size={44} color={VIO}>6 pieces, in 3 matching pairs</Note>
      <Rw x={1000} y={490} start={l(3, 0.05)}><T t={String.raw`v=\sqrt{rs}+\sqrt{st}+\sqrt{tr}`} s={56} /></Rw>
      <Rw x={1000} y={620} start={l(3, 0.45)} box={VIO}><T t={String.raw`u^2=18+2v`} s={72} /></Rw>
    </>
  );
};

// ---- sol1-again
const Again: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hiPiece = ease(f, l(2, 0.1), 12) * (1 - ease(f, l(3, 0.9), 10));
  return (
    <>
      <GridFig
        ox={330} oy={285} kind="v" es={48} note={false}
        outer={ease(f, l(0, 0.5), 22)} lines={ease(f, l(0, 0.7), 20)} edges={ease(f, l(0, 0.85), 14)} brace={ease(f, l(0, 0.9), 14)}
        diag={ease(f, l(1, 0.3), 18)} off={ease(f, l(2, 0.0), 16)} simp={f >= l(4, 0.1)} pulse={f >= l(5, 0.3) ? Math.floor((f - l(5, 0.3)) / 25) % 3 : -1}
      />
      {hiPiece > 0.01 && (
        <Stage>
          <rect x={330 + 270 + 0} y={285} width={0} height={0} />
          <rect x={330} y={285 + 270} width={270} height={180} fill="none" stroke={RED} strokeWidth={9} opacity={hiPiece} />
        </Stage>
      )}
      <Rw x={980} y={150} start={l(1, 0.4)}><T t="rs+st+tr=69" s={62} /></Rw>
      <Rw x={980} y={235} start={l(2, 0.3)}><T t={String.raw`\sqrt{rs}\cdot\sqrt{st}`} s={58} c={RED} /></Rw>
      <Rw x={980} y={320} start={l(3, 0.1)}><T t={String.raw`=\sqrt{rst}\cdot\sqrt s`} s={58} /></Rw>
      <Rw x={980} y={405} start={l(3, 0.55)}><T t={String.raw`=\sqrt{1}\cdot\sqrt s=1\cdot\sqrt s=\sqrt s`} s={58} /></Rw>
      <Rw x={980} y={495} start={l(4, 0.35)}><T t={String.raw`\sqrt s+\sqrt r+\sqrt t=u`} s={60} c={VIO} /></Rw>
      <Rw x={980} y={590} start={l(5, 0.4)} box={VIO}><T t={String.raw`v^2=69+2u`} s={68} /></Rw>
      <Rw x={980} y={715} start={l(5, 0.7)} box={VIO}><T t={String.raw`u^2=18+2v`} s={68} /></Rw>
    </>
  );
};

// ---- sol1-test
type TRow = { u: number; v: string; v2: string; rhs: string; ok: boolean; kill?: string };
const ROWS: TRow[] = [
  { u: 3, v: '', v2: '', rhs: '', ok: false, kill: String.raw`9<18` },
  { u: 4, v: '', v2: '', rhs: '', ok: false, kill: String.raw`16<18` },
  { u: 5, v: String.raw`7/2`, v2: String.raw`49/4\approx 12`, rhs: String.raw`69+10=79`, ok: false },
  { u: 9, v: String.raw`63/2`, v2: String.raw`3969/4\approx 992`, rhs: String.raw`69+18=87`, ok: false },
  { u: 6, v: '9', v2: '81', rhs: String.raw`69+12=81`, ok: true },
];
const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const rs = [l(1, 0.05), l(1, 0.35), l(2, 0.1), l(4, 0.05), l(5, 0.1)]; // row appears
  const vs = [0, 0, l(2, 0.4), l(4, 0.3), l(5, 0.4)]; // v shown
  const w2 = [0, 0, l(3, 0.15), l(4, 0.55), l(6, 0.1)]; // v^2
  const w3 = [0, 0, l(3, 0.55), l(4, 0.8), l(6, 0.45)]; // rhs
  const rb = [0, 0, l(3, 0.85), l(4, 0.9), l(6, 0.75)]; // verdict
  const kill = [l(1, 0.55), l(1, 0.8)];
  const X = { u: 250, v: 380, v2: 880, rhs: 1330 };
  const y0 = 375, pitch = 92;
  const hiRow = ease(f, l(7, 0.25), 12);
  return (
    <>
      <Rw x={250} y={135} start={l(0, 0.3)} box={VIO}><T t={String.raw`v>0\ \Rightarrow\ u^2>18`} s={56} /></Rw>
      <div style={{ position: 'absolute', left: 0, top: 250, width: 1920, ...fadeUp(f, l(0, 0.6)) }}>
        <div style={{ position: 'absolute', left: X.u, top: 0 }}><T t="u" s={54} c={VIO} /></div>
        <div style={{ position: 'absolute', left: X.v, top: 0 }}><T t={String.raw`v=(u^2-18)/2`} s={48} /></div>
        <div style={{ position: 'absolute', left: X.v2, top: 0 }}><T t="v^2" s={54} /></div>
        <div style={{ position: 'absolute', left: X.rhs, top: 0 }}><T t="69+2u" s={54} /></div>
        <div style={{ position: 'absolute', left: 230, top: 84, width: 1400, height: 4, background: C.line }} />
      </div>
      {hiRow > 0 && <div style={{ position: 'absolute', left: 215, top: y0 + 4 * pitch - 14, width: 1480, height: 84, border: `6px solid ${C.green}`, borderRadius: 24, opacity: hiRow }} />}
      {ROWS.map((r, i) => {
        const y = y0 + i * pitch;
        const mark = ease(f, rb[i], 10);
        const kl = i < 2 ? ease(f, kill[i], 12) : 0;
        const strong = r.ok;
        const col = strong ? C.green : undefined;
        return (
          <div key={i}>
            <Rw x={X.u} y={y} start={rs[i]} style={{ fontSize: 56, fontWeight: 900, color: strong ? C.green : C.ink }}>{r.u}</Rw>
            {r.v && <Rw x={X.v} y={y} start={vs[i]}><T t={r.v} s={52} c={col} /></Rw>}
            {r.kill && <Rw x={X.v} y={y} start={kill[i]}><T t={r.kill} s={52} c={RED} /></Rw>}
            {r.v2 && <Rw x={X.v2} y={y} start={w2[i]}><T t={r.v2} s={52} c={col} /></Rw>}
            {r.rhs && <Rw x={X.rhs} y={y} start={w3[i]}><T t={r.rhs} s={52} c={col} /></Rw>}
            {i >= 2 && (
              <div style={{ position: 'absolute', left: 1720, top: y - 6, fontSize: 60, fontWeight: 900, color: strong ? C.green : RED, opacity: mark }}>{strong ? '✓' : '✗'}</div>
            )}
            {i < 2 && kl > 0 && (
              <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
                <path d={`M ${X.u - 20} ${y + 36} H ${X.u - 20 + (800 - X.u) * kl}`} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
              </svg>
            )}
          </div>
        );
      })}
      <Answer x={1770} y={340} value="D" start={l(7, 0.93)} chime={CHIME} />
      {f >= l(7, 0.3) && (
        <Rw x={1680} y={475} start={l(7, 0.3)} style={{ fontSize: 54, fontWeight: 900, color: VIO }}>u = 6</Rw>
      )}
    </>
  );
};

// ---- sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = 110, ox = 130, base = 620;
  const xs2 = ox + (S[0] + S[1]) * k + (S[2] * k) / 2;
  const grey = ease(f, l(1, 0.25), 14);
  const lens = ease(f, l(0, 0.55), 16);
  const sidesOn = ease(f, l(7, 0.1), 20);
  const sumOn = ease(f, l(8, 0.2), 18);
  const brk = ease(f, l(8, 0.3), 22);
  const noteOp = 1 - ease(f, l(2, 0), 10);
  const gcol = grey > 0.5 ? GREY : C.ink;
  return (
    <>
      <TileRow
        ox={ox} base={base} k={k} ls={52} word={false}
        sides={sidesOn}
        sideTxt={[<T key="a" t={String.raw`\approx 3.53`} s={50} c={GREEN} />, <T key="b" t={String.raw`\approx 2.35`} s={50} c={GREEN} />, <T key="c" t="" s={20} />]}
        hiT={ease(f, l(0, 0.4), 10) * (1 - ease(f, l(2, 0), 10))}
        bracket={brk} bLabel={<span style={{ fontSize: 56, fontWeight: 900, color: VIO }}>≈ 6</span>}
      />
      {lens > 0 && (
        <>
          <Stage>
            <path d={`M ${xs2 + 6} ${base - 14} L 862 ${430}`} stroke={AMB} strokeWidth={4} strokeDasharray="10 10" opacity={lens} />
            <circle cx={900} cy={380} r={84} fill={C.card} stroke={AMB} strokeWidth={7} opacity={lens} />
            <rect x={852} y={332} width={96} height={96} fill={GREEN} fillOpacity={0.25} stroke={GREEN} strokeWidth={5} opacity={lens} />
          </Stage>
          <Lab x={900} y={380} style={{ opacity: lens }}><T t="t" s={56} /></Lab>
        </>
      )}
      <div style={{ opacity: noteOp }}>
        <Note x={130} y={136} start={l(0, 0.1)} size={36} color={C.ink}>product <T t="rst=1" s={50} /></Note>
        <Note x={505} y={136} start={l(0, 0.3)} size={36} color={C.ink}>sum <T t="r+s+t=18" s={50} /></Note>
      </div>
      {/* right panel */}
      <Rw x={1000} y={140} start={0}><T t={String.raw`\textcolor{${gcol}}{x^3-18x^2}+69x-1=0`} s={54} /></Rw>
      <Rw x={1000} y={220} start={l(1, 0.35)}><T t={String.raw`69x\approx 1`} s={54} /></Rw>
      <Rw x={1000} y={300} start={l(2, 0.3)}><T t={String.raw`t\approx 1/69,\ \sqrt t\approx 0.12`} s={52} c={VIO} /></Rw>
      <Rw x={1000} y={385} start={l(3, 0.25)}><T t={String.raw`x^3-18x^2+69x-\cancel{1}\approx 0`} s={52} /></Rw>
      <Note x={1530} y={470} start={l(3, 0.75)} size={48} color={VIO}>(÷ x)</Note>
      <Rw x={1000} y={470} start={l(4, 0.2)}><T t={String.raw`x^2-18x+69\approx 0`} s={52} /></Rw>
      <Rw x={1000} y={555} start={l(5, 0.45)}><T t={String.raw`x=9\pm\sqrt{12}`} s={56} c={VIO} /></Rw>
      <Rw x={1000} y={640} start={l(6, 0.25)}><T t={String.raw`x\approx 12.46,\ 5.54`} s={52} /></Rw>
      {sumOn > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 735, opacity: sumOn }}>
          <T t={String.raw`3.53+2.35+0.12\approx 6.00`} s={52} c={GREEN} />
        </div>
      )}
      {f >= l(9, 0.1) && (
        <>
          <Pill x={130} y={770} color={VIO} style={{ opacity: ease(f, l(9, 0.1), 10), fontSize: 38 }}>choices far apart</Pill>
          <Pill x={520} y={770} color={GREEN} style={{ opacity: ease(f, l(9, 0.45), 10), fontSize: 38 }}>check your algebra</Pill>
        </>
      )}
    </>
  );
};

// ---- traps
const Card: React.FC<{ x: number; y: number; w?: number; h: number; start: number; grey?: number; color?: string; children: React.ReactNode }> = ({ x, y, w = 1240, h, start, grey = 0, color = RED, children }) => {
  const f = useCurrentFrame();
  const g = ease(f, grey, 14);
  const col = g > 0.5 ? GREY : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, borderLeft: `14px solid ${col}`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)', padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 34, opacity: (0.45 + 0.55 * (1 - g)), ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const end = l(4, 0.7);
  const grid = ease(f, l(0, 0.4), 16);
  return (
    <>
      <GridFig ox={150} oy={170} k={0.55} labels={false} note={false} diag={grid} off={f >= l(1, 0.05) ? 1 : 0} pulse={f >= l(1, 0.3) && f < l(2) ? Math.floor((f - l(1, 0.3)) / 20) % 3 : -1} outer={grid} lines={grid} />
      {f >= l(1, 0.05) && f < l(2, 0.8) && (
        <Lab x={300} y={520} style={{ fontSize: 46, color: RED, opacity: ease(f, l(1, 0.1), 10) }}>6 pieces missing!</Lab>
      )}
      <TileRow ox={150} base={770} k={52} word={false} ls={44} area={0.9} hiT={f >= l(3, 0.3) && f < l(4, 0.4) ? 1 : 0} />
      <Card x={600} y={120} h={120} start={l(0, 0.1)} grey={l(2, 0)}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>B</span>
        <T t={String.raw`\sqrt{18}\approx 4.24\ \to\ 4`} s={54} />
        {f >= l(1, 0.1) && <T t={String.raw`u^2=18+2v>18`} s={48} c={RED} />}
      </Card>
      <Card x={600} y={255} h={110} start={l(2, 0.05)} grey={l(3, 0)}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>A</span>
        <T t={String.raw`\sqrt v=\sqrt 9=3`} s={54} />
      </Card>
      <Card x={600} y={380} h={110} start={l(2, 0.5)} grey={l(3, 0)}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>E</span>
        <T t="v=9" s={54} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>the products, not the sides</span>
      </Card>
      <Card x={600} y={505} h={215} start={l(3, 0.05)} grey={end}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>C</span>
        <div>
          <T t={String.raw`3.53+2.35=5.88\ \to\ 5`} s={54} />
          <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginTop: 4 }}>the tiny side dropped</div>
          {f >= l(4, 0.1) && <div style={{ opacity: ease(f, l(4, 0.1), 10) }}><T t={String.raw`49/4\neq 79`} s={50} c={RED} /></div>}
        </div>
      </Card>
      {f >= l(4, 0.6) && (
        <Card x={600} y={738} h={92} start={l(4, 0.6)} color={C.green}>
          <span style={{ fontSize: 56, fontWeight: 900, color: C.green }}>D</span>
          <T t="6" s={60} c={C.green} />
          <span style={{ fontSize: 40, fontWeight: 800, color: C.green }}>stays: it passed the test</span>
        </Card>
      )}
    </>
  );
};

// ---- variant
const VCard: React.FC<{ s0: number; s1: number }> = ({ s0, s1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: 190, width: 1150, background: C.card, borderRadius: 32, padding: '36px 50px 44px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, s0) }}>
      <div style={{ fontSize: 46, fontWeight: 800, color: VIO, marginBottom: 14 }}>Your turn</div>
      <T t="x^3-13x^2+26x-1=0" s={72} />
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 24, lineHeight: 1.3, ...fadeUp(f, s1) }}>Three positive roots <T t="r,\ s,\ t" s={52} c={VIO} />.<br />Find <T t={String.raw`\sqrt r+\sqrt s+\sqrt t`} s={58} c={VIO} /></div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => <VCard s0={at(scene, 0, 0.3)} s1={at(scene, 1, 0.1)} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s0={0} s1={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Rw x={200} y={170} start={l(0, 0.25)} box={VIO}><T t={String.raw`u^2=13+2v`} s={68} /></Rw>
      <Rw x={760} y={170} start={l(0, 0.6)} box={VIO}><T t={String.raw`v^2=26+2u`} s={68} /></Rw>
      <Note x={200} y={305} start={l(1, 0.1)} size={44} color={AMB}>no choices: try whole numbers</Note>
      <Rw x={200} y={370} start={l(1, 0.55)}><T t={String.raw`u^2>13\ \Rightarrow\ \text{start at }4\quad(3^2=9<13)`} s={54} /></Rw>
      <Rw x={200} y={470} start={l(2, 0.1)}><T t={String.raw`u=4:\ v=3/2,\ v^2=9/4\neq 26+8=34`} s={54} c={RED} /></Rw>
      <Rw x={200} y={570} start={l(3, 0.2)}><T t={String.raw`u=5:\ v=6,\ v^2=36=26+10`} s={54} c={C.green} /></Rw>
      {f >= l(3, 0.75) && <div style={{ position: 'absolute', left: 1500, top: 566, fontSize: 70, fontWeight: 900, color: C.green, opacity: ease(f, l(3, 0.75), 10) }}>✓</div>}
      <Answer x={1600} y={300} value="5" start={l(4, 0.9)} chime={CHIME} />
    </>
  );
};

// ---- recap
const Rule: React.FC<{ n: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ n, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 230, top: y, width: 1500, background: C.card, borderRadius: 28, padding: '22px 44px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, lineHeight: 1.3, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, start) }}>
      <span style={{ color, fontSize: 70, fontWeight: 900 }}>{n}</span>
      <div>{children}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Rule n={1} y={160} start={l(0, 0.3)} color={GREEN}>Square the sum, and a new sum <T t="v" s={54} c={VIO} /> appears</Rule>
      <Rule n={2} y={360} start={l(1, 0.2)} color={VIO}>Square that too: <T t={String.raw`\sqrt{rst}`} s={54} /> links back to <T t="u" s={54} c={VIO} /></Rule>
      <Rule n={3} y={560} start={l(2, 0.2)} color={AMB}>Test choices or whole numbers, keep positive sums</Rule>
      <SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-facts': Facts,
  'sol1-square': Square,
  'sol1-again': Again,
  'sol1-test': Test,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three square tiles in a row, bracket with "?". No answer, no ruler.
export const Thumb: React.FC = () => {
  const k = 96, ox = 20, base = 470;
  const x1 = ox + S[0] * k, x2 = x1 + S[1] * k, end = x2 + S[2] * k;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "it's", <T key="x" t={String.raw`\sqrt{18}\,?`} s={110} c={RED} />]}>
      <svg viewBox="0 0 700 600" style={{ width: '100%', height: '100%' }}>
        <rect x={ox} y={base - S[0] * k} width={S[0] * k} height={S[0] * k} fill={GREEN} fillOpacity={0.2} stroke={GREEN} strokeWidth={7} />
        <rect x={x1} y={base - S[1] * k} width={S[1] * k} height={S[1] * k} fill={GREEN} fillOpacity={0.2} stroke={GREEN} strokeWidth={7} />
        <rect x={x2} y={base - S[2] * k} width={S[2] * k} height={S[2] * k} fill={GREEN} fillOpacity={0.5} stroke={GREEN} strokeWidth={7} />
        <text x={ox + (S[0] * k) / 2} y={base - (S[0] * k) / 2 + 30} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.ink} fontStyle="italic">r</text>
        <text x={x1 + (S[1] * k) / 2} y={base - (S[1] * k) / 2 + 30} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.ink} fontStyle="italic">s</text>
        <path d={`M ${end + 60} ${base - 90} L ${end + 8} ${base - 14}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        <path d={`M ${end + 8} ${base - 40} L ${end + 8} ${base - 14} L ${end + 34} ${base - 22}`} stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={end + 66} y={base - 100} textAnchor="middle" fontSize={92} fontWeight={900} fill={RED} fontStyle="italic">t</text>
        <path d={`M ${ox} ${base + 28} V ${base + 52} H ${end} V ${base + 28}`} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <text x={(ox + end) / 2} y={base + 140} textAnchor="middle" fontSize={110} fontWeight={900} fill={VIO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
