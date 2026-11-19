import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-19-sum-of-divisors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per quantity, the whole video (figure AND KaTeX).
export const BLU = C.blue; // prime 2, its exponent, p / a
export const VIO = C.violet; // prime 3, q / b
export const TEAL = '#0ea5a4'; // prime 5
export const AMB = C.amber; // the "+ 1" / zero choice
export const GRN = C.primary; // divisor counts
export const RED = C.red; // wrong moves
export const OK = C.green; // correct answers
export const SLATE = '#64748b';

export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tB = (s: string) => cl(BLU, s);
export const tV = (s: string) => cl(VIO, s);
export const tT = (s: string) => cl(TEAL, s);
export const tA = (s: string) => cl(AMB, s);
export const tG = (s: string) => cl(GRN, s);
export const tR = (s: string) => cl(RED, s);
export const P1 = tA('+1');

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
export const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

/** A KaTeX row. center: x is the middle (width w); else x is the left edge. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; out?: number; center?: boolean; w?: number; color?: string; fade?: boolean }> = ({ x, y, tex, start, size = 64, out, center, w = 1600, color, fade = true }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, display: center ? 'flex' : undefined, justifyContent: center ? 'center' : undefined, whiteSpace: 'nowrap', ...(fade ? s : {}), opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

/** A pill centred at (cx, y). */
export const Pl: React.FC<{ cx: number; y: number; start: number; out?: number; color?: string; size?: number; pulseAt?: number; children: React.ReactNode }> = ({ cx, y, start, out, color = VIO, size = 44, pulseAt, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const sc = pulseAt === undefined ? 1 : 1 + 0.08 * Math.sin(Math.min(1, Math.max(0, (f - pulseAt) / 16)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center', transform: `${s.transform} scale(${sc})`, opacity: op }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** A number tile centred at (x, y): white rounded rect, slate outline, optional ring / badge / strike. */
export const Tile: React.FC<{ x: number; y: number; text: string; start: number; out?: number; w?: number; h?: number; size?: number; ring?: string; ringAt?: number; badge?: string; badgeAt?: number; color?: string; strike?: number; fill?: string; scale?: number; outline?: string }> = ({ x, y, text, start, out, w = 110, h = 90, size = 52, ring, ringAt = 0, badge, badgeAt, color = C.ink, strike = 0, fill = '#fff', scale = 1, outline }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const r = ring ? ease(f, ringAt, 8) : 0;
  const border = ring && r > 0 ? ring : outline ?? SLATE;
  const b = badgeAt === undefined ? 0 : pop(f, badgeAt);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${p * scale})` }}>
      <div style={{ width: w, height: h, boxSizing: 'border-box', background: fill, border: `${r > 0 ? 3 + 4 * r : 3}px solid ${border}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: 1 - 0.55 * strike }}>
        {text}
      </div>
      {strike > 0 && <div style={{ position: 'absolute', left: 8, top: h / 2 - 3, height: 7, width: (w - 16) * strike, background: RED, borderRadius: 4 }} />}
      {badge !== undefined && b > 0 && (
        <div style={{ position: 'absolute', right: -16, top: -22, width: 44, height: 44, borderRadius: 22, background: GRN, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${b})` }}>{badge}</div>
      )}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export type ChipState = { label: string; start: number; wrong?: number; right?: number; dim?: number };
export const Chips: React.FC<{ x: number; y: number; items: ChipState[]; out?: number; size?: number }> = ({ x, y, items, out, size = 46 }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const dim = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? OK : wrong > 0 ? RED : dim > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : dim > 0 ? '#9aa0ad' : C.ink;
        const pp = right > 0 ? 1 + 0.12 * Math.sin(Math.min(1, (f - c.right!) / 16) * Math.PI) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, c.start, 10), transform: `${fadeUp(f, c.start, 10).transform} scale(${pp})`, background: bg, color: fg, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};


/** A formula row built from tokens that appear one by one (left aligned at x). pop = bounce on appearance. */
export type Tok = { tex: string; show: number; pop?: boolean; color?: string };
export const TokRow: React.FC<{ x: number; y: number; toks: Tok[]; size?: number; out?: number }> = ({ x, y, toks, size = 96, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', opacity: fo }}>
      {toks.map((t, i) => {
        const sh = ease(f, t.show, 10);
        const sc = t.pop ? pop(f, t.show) : 1;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: sh, transform: `translateY(${(1 - sh) * 18}px) scale(${sc})` }}>
            <Tex tex={t.tex} size={size} color={t.color} />
          </span>
        );
      })}
    </div>
  );
};

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const NEVER = 1e9;

/** A white card with a coloured border (trap cards, question cards). */
export const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 780, start, out, color, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, color: color ?? C.ink, border: color ? `6px solid ${color}` : '6px solid transparent', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: o }}>
      {children}
    </div>
  );
};

/** The question card in the top band (x 100, w 1700). */
export const QCard: React.FC<{ y?: number; start: number; size?: number; w?: number; out?: number; children: React.ReactNode }> = ({ y = 120, start, size = 56, w = 1700, out, children }) => (
  <Card x={100} y={y} w={w} start={start} out={out} size={size}>
    {children}
  </Card>
);

// ------------------------------------------------------------------------------------------------
// Figure G: the divisor grid of 36 (proof, traps, summary, Thumb).
// Cells 180 x 120, grid top-left (330, 300). Row headers blue (1 2 4), column headers violet (1 3 9).
// ------------------------------------------------------------------------------------------------
export const GV = [[1, 3, 9], [2, 6, 18], [4, 12, 36]];
export const GX = 330;
export const GY = 300;
export const CW = 180;
export const CH = 120;
export const cellC = (i: number, j: number): [number, number] => [GX + CW * (j + 0.5), GY + CH * (i + 0.5)];
export const rowHdrC = (i: number): [number, number] => [240, GY + CH * (i + 0.5)];
export const colHdrC = (j: number): [number, number] => [GX + CW * (j + 0.5), 255];
export const ROWV = [1, 2, 4];
export const COLV = [1, 3, 9];

export const ALL9 = (v: number): number[][] => [[v, v, v], [v, v, v], [v, v, v]];

export type GridProps = {
  lines?: number; // 0..1 how far the grid lines draw
  rowHdr?: number; // 0..1
  colHdr?: number;
  arrows?: number; // x2 / x3 arrows
  vals?: number[][]; // start frame of each value
  rings?: number[][]; // green outline start frames
  ringsOut?: number; // frame where the rings fade out
  tint?: (i: number, j: number) => number; // 0..1 green tint
  vtint?: (i: number, j: number) => number; // 0..1 violet tint
  amber?: (i: number, j: number) => number; // 0..1 amber tint
  dim?: (i: number, j: number) => number; // 0..1 opacity of the cell value
  grey?: [number, number]; // a cell greyed out (start frame)
  noHdr?: boolean;
};

/** SVG part of Figure G, draw inside <Stage>. */
export const GridG: React.FC<GridProps> = ({ lines = 1, rowHdr = 1, colHdr = 1, arrows = 1, vals, rings, ringsOut, tint, vtint, amber, dim, noHdr }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1, 2].map((i) =>
        [0, 1, 2].map((j) => {
          const t = tint ? tint(i, j) : 0;
          const v = vtint ? vtint(i, j) : 0;
          const a = amber ? amber(i, j) : 0;
          const rg = rings ? ease(f, rings[i][j], 6) * (ringsOut === undefined ? 1 : 1 - ease(f, ringsOut, 10)) : 0;
          const x = GX + CW * j;
          const y = GY + CH * i;
          return (
            <g key={`${i}${j}`}>
              {t > 0 && <rect x={x} y={y} width={CW} height={CH} fill={GRN} opacity={t * 0.3} />}
              {v > 0 && <rect x={x} y={y} width={CW} height={CH} fill={VIO} opacity={v * 0.2} />}
              {a > 0 && <rect x={x} y={y} width={CW} height={CH} fill={AMB} opacity={a * 0.3} />}
              {rg > 0 && <rect x={x + 6} y={y + 6} width={CW - 12} height={CH - 12} rx={14} fill="none" stroke={GRN} strokeWidth={8} opacity={rg} />}
            </g>
          );
        }),
      )}
      {lines > 0 &&
        [0, 1, 2, 3].map((k) => (
          <g key={k} stroke={SLATE} strokeWidth={3} strokeLinecap="round">
            <line x1={GX} y1={GY + CH * k} x2={GX + CW * 3 * lines} y2={GY + CH * k} />
            <line x1={GX + CW * k} y1={GY} x2={GX + CW * k} y2={GY + CH * 3 * lines} />
          </g>
        ))}
      {!noHdr && rowHdr > 0 &&
        [0, 1, 2].map((i) => (
          <text key={`r${i}`} x={rowHdrC(i)[0] + 70} y={rowHdrC(i)[1]} textAnchor="end" dominantBaseline="central" fontSize={56} fontWeight={900} fill={BLU} opacity={rowHdr}>
            {ROWV[i]}
          </text>
        ))}
      {!noHdr && colHdr > 0 &&
        [0, 1, 2].map((j) => (
          <text key={`c${j}`} x={colHdrC(j)[0]} y={colHdrC(j)[1]} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={VIO} opacity={colHdr}>
            {COLV[j]}
          </text>
        ))}
      {!noHdr && arrows > 0 &&
        [0, 1].map((i) => (
          <text key={`ra${i}`} x={120} y={GY + CH * (i + 1)} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={BLU} opacity={arrows}>
            ×2
          </text>
        ))}
      {!noHdr && arrows > 0 &&
        [0, 1].map((j) => (
          <text key={`ca${j}`} x={GX + CW * (j + 1)} y={190} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={VIO} opacity={arrows}>
            ×3
          </text>
        ))}
      {vals &&
        [0, 1, 2].map((i) =>
          [0, 1, 2].map((j) => {
            const p = pop(f, vals[i][j]);
            if (vals[i][j] >= NEVER || p <= 0.01) return null;
            const [cx, cy] = cellC(i, j);
            const dm = dim ? dim(i, j) : 1;
            return (
              <text key={`v${i}${j}`} x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={C.ink} opacity={Math.min(1, p * 2) * dm} transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`}>
                {GV[i][j]}
              </text>
            );
          }),
        )}
    </g>
  );
};

/** A box (HTML) centred at (cx, cy) with Tex or text. */
export const Tag: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; center?: boolean }> = ({ x, y, tex, start, out, size = 52, center }) => (
  <Row x={x} y={y} tex={tex} start={start} out={out} size={size} center={center} w={600} />
);

/** Formula card: row 1 n = p^a q^b, row 2 sum = (...)(...) in the corner, one line. */
export const FormulaSmall: React.FC<{ x?: number; y?: number; size?: number; o?: number; glow?: number }> = ({ x = 670, y = 100, size = 48, o = 1, glow = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap', background: C.card, borderRadius: 24, padding: '4px 22px', boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(245,159,10,0.8)` : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${glow > 0 ? AMB : 'transparent'}` }}>
    <Tex tex={`n = ${tB('p')}^{${tB('a')}}${tV('q')}^{${tV('b')}} \\Rightarrow (${tA('1')}+${tB('p')}+\\cdots+${tB('p^a')})(${tA('1')}+${tV('q')}+\\cdots+${tV('q^b')})`} size={size} />
  </div>
);

/** The 28 divisor strip (top left): tiles 1 2 4 7 14 28, shrinking from the big row at k=0 to the strip at k=1. */
export const D28 = [1, 2, 4, 7, 14, 28];
export const bigPos = (i: number): [number, number] => [510 + i * 180, 420];
export const stripPos = (i: number): [number, number] => [140 + i * 84, 215];
export const Strip: React.FC<{ k: number; o?: number; flash?: number; total?: number }> = ({ k, o = 1, flash = 0, total = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: o }}>
      {D28.map((n, i) => {
        const [bx, by] = bigPos(i);
        const [sx, sy] = stripPos(i);
        return <Tile key={n} x={lerp(bx, sx, k)} y={lerp(by, sy, k)} text={String(n)} start={-100} scale={1 - 0.55 * k} outline={n === 1 ? AMB : undefined} size={52} />;
      })}
      {k > 0.95 && D28.slice(0, 5).map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: stripPos(i)[0] + 28, top: 190, fontSize: 36, fontWeight: 900, color: C.muted }}>+</div>
      ))}
      {k > 0.95 && total > 0 && (
        <div style={{ position: 'absolute', left: stripPos(5)[0] + 40, top: 180, fontSize: 48, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', transform: `scale(${1 + 0.15 * flash})`, transformOrigin: 'left center', opacity: total }}>
          = 56
        </div>
      )}
    </div>
  );
};

/** Figure G with HTML tags, scaled about (600, 480). */
export const FigWrap: React.FC<{ s?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ s = 1, dx = 0, dy = 0, children }) => (
  <div style={{ position: 'absolute', inset: 0, transformOrigin: '600px 480px', transform: `translate(${dx}px, ${dy}px) scale(${s})` }}>{children}</div>
);
