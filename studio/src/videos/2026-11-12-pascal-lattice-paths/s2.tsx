import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A_B, Arr, Dots, F, GREY, P, PathL, Rect, Ring, Streets, Tick, Word, eio, wordPts, type G, type Num } from './lat';
import { GH, GS, PASCAL, PATH_CARD, Card, HFig, hNums } from './figs';
import { AMB, BLU, GRN, Lbl, Mk, Say, TEAL, Tag, TokRow, VIO, cl, tD, tL, type Tok } from './parts';
import { Chime } from './parts';

const CARD_X = 970;
const WORDS = ['UURRR', 'URURR', 'URRUR', 'URRRU', 'RUURR', 'RURUR', 'RURRU', 'RRUUR', 'RRURU', 'RRRUU'];

const Box: React.FC<{ x: number; y: number; ch?: 'R' | 'U' | '…' | '?'; o?: number; hl?: boolean; show?: number }> = ({ x, y, ch, o = 1, hl, show = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 110, height: 110, borderRadius: 20, background: C.card, border: `5px solid ${hl ? GRN : C.line}`, boxShadow: hl ? `0 0 0 6px rgba(12,194,129,0.25)` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, color: ch === 'R' ? BLU : ch === 'U' ? AMB : GREY, opacity: o, transform: `scale(${0.85 + 0.15 * show})` }}>
      {ch && show > 0.3 ? ch : ''}
    </div>
  );

const Mini: React.FC<{ g: G; w: string; o: number }> = ({ g, w, o }) => {
  const c = P(g, g.a / 2, g.b / 2);
  return (
    <g opacity={o} transform={`translate(${c[0]} ${c[1]}) scale(${0.8 + 0.2 * o}) translate(${-c[0]} ${-c[1]})`}>
      <Streets g={g} w={3} />
      <Dots g={g} r={4} />
      <PathL g={g} pts={wordPts(w)} w={8} />
    </g>
  );
};

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GS;
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const clear = q(3, 0.0, 8);
  const word = 'RURRU';
  const fillT = [T(1, 0.66), T(1, 0.45), T(1, 0.69), T(1, 0.72), T(1, 0.58)]; // box i is filled at fillT[i]
  const fill = fillT.map((t) => ease(f, t, 8));
  const glow = ease(f, T(2, 0.78), 10) * (1 - ease(f, T(2, 0.78) + 40, 20));
  // the ten mini-grids
  const t0 = T(3, 0.1);
  const step = 13;
  const shown = Math.min(10, Math.max(0, Math.floor((f - t0) / step) + 1));
  return (
    <>
      <div style={{ opacity: 1 - clear }}>
        <Stage>
          <Streets g={g} />
          <Dots g={g} />
          <A_B g={g} />
          <PathL g={g} pts={wordPts(word)} prog={ease(f, T(1, 0.7), 30)} />
        </Stage>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 1000 + 130 * i, top: 262, width: 110, textAlign: 'center', fontSize: 40, fontWeight: 800, color: GREY, opacity: q(0, 0.4) }}>{i + 1}</div>
            <Box x={1000 + 130 * i} y={320} ch={fill[i] > 0.2 ? (i === 1 || i === 4 ? 'U' : 'R') : undefined} o={q(0, 0.4)} show={Math.max(fill[i], 0)} />
          </div>
        ))}
        <TokRow x={1000} y={490} toks={[{ tex: '\\binom{5}{2}', show: q(1, 0.74) }, { tex: '=', show: q(1, 0.88) }, { tex: '10', show: q(1, 0.92), color: GRN }]} size={84} />
        <TokRow x={1000} y={620} toks={[{ tex: `${cl(BLU, 'a')} + ${cl(AMB, 'b')}\\ \\text{spots}`, show: q(2, 0.3) }]} size={64} />
        <TokRow x={1000} y={710} toks={[{ tex: `\\text{choose the }${cl(AMB, 'b')}\\ \\text{U's:}\\ \\binom{${cl(BLU, 'a')}+${cl(AMB, 'b')}}{${cl(AMB, 'b')}}`, show: q(2, 0.55) }]} size={60} />
        <Card x={CARD_X} y={140} tex={PATH_CARD} size={84} start={T(2, 0.75)} glow={glow} />
      </div>
      <Stage>
        {WORDS.map((w, i) => {
          const c = i % 5;
          const r = Math.floor(i / 5);
          const mg: G = { a: 3, b: 2, s: 50, X0: 150 + 340 * c, Y0: r === 0 ? 270 : 540 };
          return <Mini key={w} g={mg} w={w} o={ease(f, t0 + i * step, 8)} />;
        })}
      </Stage>
      {WORDS.map((w, i) => {
        const c = i % 5;
        const r = Math.floor(i / 5);
        return <Word key={w} x={150 + 340 * c + 75} y={r === 0 ? 318 : 588} w={w} size={48} align="center" o={ease(f, t0 + i * step + 3, 8)} />;
      })}
      {Array.from({ length: 10 }, (_, i) => <Tick key={i} at={t0 + i * step} v={0.12} />)}
      {shown > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 690, display: 'flex', justifyContent: 'center', opacity: ease(f, t0, 8) }}>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 56px', fontSize: 110, fontWeight: 900, boxShadow: '0 12px 34px rgba(12,194,129,0.3)' }}>{shown}</div>
        </div>
      )}
    </>
  );
};

// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const g = GS;
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const B = P(g, 3, 2);
  const vioDim = 1 - 0.55 * q(2, 0.25);
  // line 5 (idx 4): the ten words slide into two groups
  const out4 = q(3, 0.0, 8);
  const endsR = ['UURRR', 'URURR', 'URRUR', 'RUURR', 'RURUR', 'RRUUR'];
  const endsU = ['URRRU', 'RURRU', 'RRURU', 'RRRUU'];
  const slot = (w: string): [number, number] => {
    const i = endsR.indexOf(w);
    if (i >= 0) return [990 + 280 * (i % 3), 205 + 70 * Math.floor(i / 3)];
    const j = endsU.indexOf(w);
    return [990 + 280 * (j % 2), 440 + 62 * Math.floor(j / 2)];
  };
  const slideT = T(3, 0.5);
  const groupsOut = q(4, 0.0, 8);
  // line 6 (idx 5/6): a general word
  const lastCh: 'U' | 'R' | '?' = f < T(5, 0.12) ? '?' : f < T(5, 0.56) ? 'U' : 'R';
  const gen = q(4, 0.3);
  return (
    <>
      <Stage>
        <Rect g={g} x0={0} y0={0} x1={3} y1={1} fill={TEAL} o={0.16 * q(2, 0.3)} />
        <Rect g={g} x0={0} y0={0} x1={2} y1={2} fill={VIO} o={0.16 * q(1, 0.3) * vioDim} />
        <Streets g={g} />
        <Dots g={g} />
        <A_B g={g} dB={[78, -50]} />
        <Ring p={B} o={q(0, 0.3)} r={38} />
        <Arr p={P(g, 2, 2)} q={B} color={VIO} o={q(0, 0.5)} gap={26} w={12} head={30} />
        <Arr p={P(g, 3, 1)} q={B} color={TEAL} o={q(0, 0.68)} gap={26} w={12} head={30} />
      </Stage>
      <Tag x={CARD_X} y={200} start={T(0, 0.85)} out={T(3, 0)} color="#475569" size={50}>never both</Tag>
      <div style={{ opacity: 1 - out4 }}>
        <TokRow x={CARD_X} y={330} toks={[{ tex: cl(VIO, '\\binom{4}{2}'), show: q(1, 0.62) }, { tex: '=', show: q(1, 0.78) }, { tex: cl(VIO, '6'), show: q(1, 0.9) }]} size={76} />
        <Tag x={CARD_X + 380} y={338} start={T(1, 0.3)} color={VIO} size={44}>2 R, 2 U</Tag>
        <TokRow x={CARD_X} y={500} toks={[{ tex: cl(TEAL, '\\binom{4}{1}'), show: q(2, 0.62) }, { tex: '=', show: q(2, 0.78) }, { tex: cl(TEAL, '4'), show: q(2, 0.9) }]} size={76} />
        <Tag x={CARD_X + 380} y={508} start={T(2, 0.3)} color={TEAL} size={44}>3 R, 1 U</Tag>
      </div>
      {/* line 5 (idx 4): groups */}
      <div style={{ opacity: 1 - groupsOut }}>
        <div style={{ position: 'absolute', left: 970, top: 130, width: 880, height: 215, borderRadius: 28, border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.07)', opacity: q(3, 0.35) }} />
        <div style={{ position: 'absolute', left: 990, top: 138, fontSize: 40, fontWeight: 900, color: VIO, opacity: q(3, 0.35) }}>ends in R</div>
        <div style={{ position: 'absolute', left: 970, top: 365, width: 880, height: 215, borderRadius: 28, border: `5px solid ${TEAL}`, background: 'rgba(14,165,164,0.07)', opacity: q(3, 0.35) }} />
        <div style={{ position: 'absolute', left: 990, top: 373, fontSize: 40, fontWeight: 900, color: TEAL, opacity: q(3, 0.35) }}>ends in U</div>
        {[...endsR, ...endsU].map((w, k) => {
          const [sx, sy] = slot(w);
          const p = eio(f, slideT + k * 5, 22);
          const x = 1300 + (sx - 1300) * p;
          const y = 760 + (sy - 760) * p;
          const isR = endsR.includes(w);
          return <Word key={w} x={x} y={y} w={w} size={48} gap={0.3} o={ease(f, slideT + k * 5, 6)} hl={q(3, 0.78) > 0.5 ? 4 : undefined} />;
        })}
        <TokRow x={CARD_X + 60} y={615} toks={[{ tex: cl(VIO, '6'), show: q(3, 0.3) }, { tex: '+', show: q(3, 0.34) }, { tex: cl(TEAL, '4'), show: q(3, 0.38) }, { tex: '=', show: q(3, 0.42) }, { tex: '10', show: q(3, 0.46), color: GRN }]} size={84} />
      </div>
      {/* line 6 (idx 5): a general word */}
      <Tag x={CARD_X} y={110} start={T(4, 0.3)} color="#475569" size={44}>n steps</Tag>
      {[0, 1, 2, 3].map((i) => (
        <Box key={i} x={CARD_X + 130 * i} y={180} ch={i < 3 ? '…' : lastCh} o={gen} hl={i === 3} show={gen} />
      ))}
      <Tag x={CARD_X} y={310} start={T(4, 0.5)} color={AMB} size={44}>k ups in all</Tag>
      <TokRow x={CARD_X} y={400} toks={[{ tex: cl(TEAL, '\\ldots U:\\ \\binom{n-1}{k-1}'), show: q(5, 0.2) }]} size={68} />
      <TokRow x={CARD_X} y={530} toks={[{ tex: cl(VIO, '\\ldots R:\\ \\binom{n-1}{k}'), show: q(5, 0.6) }]} size={68} />
      <Card x={CARD_X - 30} y={690} tex={PASCAL} size={84} start={T(6, 0.0)} glow={ease(f, T(6, 0.05), 10) * (1 - ease(f, T(6, 0.05) + 40, 20) * 0.4)} />
    </>
  );
};

// =====================================================================================
export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const q = (i: number, t: number, d = 10) => F(f, T(i, t), d);
  const tilt = eio(f, T(3, 0.12), 40);
  const g = { ...GH, tilt };
  // numbers
  const items: Num[] = [];
  const onesT = T(1, 0.64);
  for (let s = 0; s <= 5; s++) {
    items.push({ x: s, y: 0, v: 1, at: onesT + s * 3 });
    if (s > 0) items.push({ x: 0, y: s, v: 1, at: onesT + s * 3 });
  }
  items.push({ x: 1, y: 1, v: 2, at: T(2, 0.18) });
  items.push({ x: 1, y: 2, v: 3, at: T(2, 0.47) }, { x: 2, y: 1, v: 3, at: T(2, 0.5) });
  items.push({ x: 2, y: 2, v: 6, at: T(2, 0.84) });
  const rest = hNums(0, 0).filter((n) => !items.some((m) => m.x === n.x && m.y === n.y) && n.x + n.y >= 4);
  rest.forEach((n, i) => items.push({ ...n, at: T(2, 0.9) + (n.x + n.y - 4) * 7 + (i % 2) }));
  // arrows into (2, 2) and the others
  const arrows = (x: number, y: number, o: number) => (
    <>
      <Arr p={P(g, x - 1, y)} q={P(g, x, y)} color={VIO} o={o} gap={24} w={8} head={20} />
      <Arr p={P(g, x, y - 1)} q={P(g, x, y)} color={TEAL} o={o} gap={24} w={8} head={20} />
    </>
  );
  const win = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const a22 = Math.max(win(T(0, 0.15), T(1, 0.0)), win(T(2, 0.78), T(4, 0.1)));
  const w11 = win(T(2, 0.1), T(2, 0.4));
  const w12 = win(T(2, 0.4), T(2, 0.72));
  const sumsOut = 1 - q(3, 0.12, 8);
  const rowY = (r: number) => P(g, r, 0)[1];
  const rowX = (r: number) => P(g, 0, r)[0];
  const box4: [number, number, number, number] = [P(g, 4, 0)[0] - 50, P(g, 4, 0)[1] - 44, P(g, 0, 4)[0] + 50, P(g, 0, 4)[1] + 44];
  return (
    <>
      {[...Array(6)].map((_, s) => <Tick key={s} at={onesT + s * 3} v={0.1} />)}
      <Stage>
        <HFig g={g} nums={items} lo={1} />
        <PathL g={g} pts={[[0, 0], [5, 0]]} prog={ease(f, T(1, 0.08), 40)} o={(1 - tilt) * 0.9} />
        <PathL g={g} pts={[[0, 0], [0, 5]]} prog={ease(f, T(1, 0.3), 40)} o={(1 - tilt) * 0.9} />
        <Ring p={P(g, 2, 2)} o={a22} r={46} />
        {arrows(2, 2, a22)}
        {arrows(1, 1, w11)}
        <Arr p={P(g, 0, 2)} q={P(g, 1, 2)} color={VIO} o={w12} gap={24} w={8} head={20} />
        <Arr p={P(g, 1, 1)} q={P(g, 1, 2)} color={TEAL} o={w12} gap={24} w={8} head={20} />
        <rect x={box4[0]} y={box4[1]} width={box4[2] - box4[0]} height={box4[3] - box4[1]} rx={30} fill="none" stroke={GRN} strokeWidth={6} opacity={q(4, 0.5)} />
        {/* the rest of the numbers sit on top of the arrows */}
      </Stage>
      <TokRow x={1000} y={170} toks={[{ tex: `\\text{corner} = ${cl(VIO, '\\text{left}')} + ${cl(TEAL, '\\text{below}')}`, show: q(0, 0.55) }]} size={60} />
      <Tag x={1000} y={290} start={T(1, 0.5)} out={T(2, 0)} color="#475569" size={46}>only one way</Tag>
      <div style={{ opacity: sumsOut }}>
        <TokRow x={1000} y={300} toks={[{ tex: `${tL('1')} + ${tD('1')} = 2`, show: q(2, 0.2) }]} size={64} />
        <TokRow x={1000} y={390} toks={[{ tex: `${tL('1')} + ${tD('2')} = 3`, show: q(2, 0.5) }]} size={64} />
        <TokRow x={1000} y={480} toks={[{ tex: `${tL('3')} + ${tD('3')} = 6`, show: q(2, 0.86) }]} size={64} />
      </div>
      {[0, 1, 2, 3, 4, 5].map((r) => (
        <div key={r} style={{ position: 'absolute', left: rowX(r) + 70, top: rowY(r) - 26, fontSize: 40, fontWeight: 800, color: GREY, whiteSpace: 'nowrap', opacity: ease(f, T(4, 0.0) + r * 5, 8) * tilt }}>row {r}</div>
      ))}
      <TokRow x={1010} y={rowY(4) - 34} toks={[{ tex: '\\binom{4}{0}\\ \\binom{4}{1}\\ \\binom{4}{2}\\ \\binom{4}{3}\\ \\binom{4}{4}', show: q(4, 0.62) }]} size={52} />
      <div style={{ position: 'absolute', left: 980, top: 600, width: 880, background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: q(5, 0.55), transform: `translateY(${(1 - q(5, 0.55)) * 20}px)` }}>
        Every path&apos;s last step comes from the <span style={{ color: VIO }}>left</span> or from <span style={{ color: TEAL }}>below</span>.
      </div>
    </>
  );
};

void [Chime, Say, Mk, Lbl, BLU, GRN, AMB, pop, Tex, Tick, Tag];
void ({} as Tok);
