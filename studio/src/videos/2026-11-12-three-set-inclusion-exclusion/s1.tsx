import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, GRN, PINK, SLATE, TokRow, VIO, view, cl, tA, tB, tC, tG, type Tok } from './parts';
import { bump, Chip, Ctr, F, mkT, Row, WipeRow } from './ui2';
import { CIRC, DOTS, LBL, MID, PAIR_IDX, RCOL, SINGLE_IDX, V3, Venn3, T3, idx, ringsOf, type DotSt, type Ring } from './venn3';

const VP = cl('#7b61ff', '');
void VP;
const vio = (s: string) => cl('#7b61ff', s);

const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 52, children }) => (
  <Chip x={x} y={y} start={start} out={out} color={color} size={size} popIn>
    {children}
  </Chip>
);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const base: Record<string, number> = { A: T(0, 0.02), B: T(0, 0.1), C: T(0, 0.17) };
  const lensT: Record<string, number> = { AB: T(0, 0.27), AC: T(0, 0.34), BC: T(0, 0.41) };
  const ghost = F(f, T(0, 0.86), 10);
  const dots = (i: number): DotSt => {
    const set = DOTS[i].set;
    const rings = ringsOf(
      i,
      (_j, club) => ease(f, base[club] + i * 2, 4),
      (j, club) => {
        if (set.length === 2 && j === 1) return F(f, lensT[set], 18);
        if (set === 'ABC') return F(f, lensT[club === 'C' ? 'AB' : club === 'B' ? 'AC' : 'BC'], 18);
        return 0;
      },
    );
    const pulse = i === MID && f >= T(1, 0.1) ? 1 + 0.35 * Math.abs(Math.sin(((f - T(1, 0.1)) / 16) * Math.PI)) : 1;
    return { rings, ghost: i === MID ? ghost : 0, s: i === MID ? pulse : 1 };
  };
  const pul = (t: number): number => bump(f, t, t + 10);
  return (
    <>
      <Stage>
        <Venn3
          m={V3}
          k={75}
          uid="i"
          names={1}
          pul={[pul(base.A), pul(base.B), pul(base.C)]}
          reg={{ lensAB: { color: VIO, o: bump(f, lensT.AB, lensT.AB + 14) }, lensAC: { color: VIO, o: bump(f, lensT.AC, lensT.AC + 14) }, lensBC: { color: VIO, o: bump(f, lensT.BC, lensT.BC + 14) } }}
          dots={dots}
        />
      </Stage>
      <div style={{ position: 'absolute', left: 990, top: 250, width: 900, fontSize: 92, fontWeight: 900, lineHeight: 1.08, color: C.ink }}>
        3-Set
        <br />
        Inclusion<span style={{ color: VIO }}>–</span>Exclusion
      </div>
      <Chip x={V3([0, -0.6])[0]} y={V3([0, -0.6])[1] + 20} start={T(0, 0.88)} color={C.red} size={52} popIn>?!</Chip>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const out = F(f, T(0, 0.0), 16);
  const regT = ['A', 'B', 'C', 'AB', 'AC', 'BC'].map((k, i) => T(2, 0.05 + i * 0.055));
  const midT = T(2, 0.42);
  const regs = ['A', 'B', 'C', 'AB', 'AC', 'BC'];
  const regCol: Record<string, string> = { A: BLU, B: AMB, C: PINK, AB: VIO, AC: VIO, BC: VIO };
  const reg: Record<string, { color: string; o: number }> = {};
  regs.forEach((k, i) => (reg[k] = { color: regCol[k], o: bump(f, regT[i], regT[i] + 12) }));
  reg.ABC = { color: GRN, o: Math.max(bump(f, midT, midT + 10), F(f, midT + 10, 10) * 0.9) };
  const pulT = [T(1, 0.2), T(1, 0.42), T(1, 0.6)];
  const dots = (i: number): DotSt => {
    const set = DOTS[i].set;
    const rings = ringsOf(i, () => (set === 'ABC' ? 0 : 1 - out)).filter((_r, j) => (set.length === 2 ? j === 0 : true));
    const ghost = i === MID ? 1 - F(f, T(0, 0.0), 16) : 0;
    return { rings, ghost };
  };
  const nameO = 1;
  return (
    <>
      <Stage>
        <Venn3 m={V3} k={75} uid="s" names={nameO} pul={[bump(f, pulT[0], pulT[0] + 12), bump(f, pulT[1], pulT[1] + 12), Math.max(bump(f, pulT[2], pulT[2] + 12), bump(f, T(0, 0.72), T(0, 0.95)))]} reg={reg} dots={dots} />
        <line x1={V3([0, -0.3])[0]} y1={V3([0, -0.3])[1]} x2={V3([0, -2.0])[0]} y2={V3([0, -2.0])[1]} stroke={GRN} strokeWidth={5} strokeLinecap="round" opacity={F(f, T(2, 0.5), 10)} />
        <T3 p={V3([0, -2.35])} t="all three" color={GRN} size={48} o={F(f, T(2, 0.5), 10)} />
      </Stage>
      <Row x={1390} y={150} start={T(0, 0.12)} tex="|A \cup B| = |A| + |B| - |A \cap B|" size={56} color={C.muted} />
      <Chip x={1390} y={260} start={T(0, 0.72)} color={PINK} size={56} popIn>+ one more circle</Chip>
      <Chip x={1390} y={380} start={T(1, 0.78)} color={C.ink} size={60}>1 dot = 1 kid</Chip>
      <Chip x={1390} y={500} start={T(2, 0.27)} color={VIO} size={64} popIn>7 regions</Chip>
    </>
  );
};

// =====================================================================================
const MF = view(370, 470, 54);
const KF = 54;
const FX = 745; // card left
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene);
  const g = (i: number, t: number) => F(f, T(i, t), 10);
  const S = 60;
  const wl = (x: number, t: number, text: string, w?: number): React.ReactNode => (
    <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, opacity: F(f, t, 8), whiteSpace: 'nowrap', width: w, textAlign: w ? 'right' : undefined }}>{text}</div>
  );
  void wl;
  // L2: pair lens glow, middle pulses
  const l2 = bump(f, T(1, 0.0), T(2, 0.0));
  const midPulse = f >= T(1, 0.6) && f < T(2, 0) ? 1 + 0.5 * Math.abs(Math.sin(((f - T(1, 0.6)) / 14) * Math.PI)) : 1;
  // L3: union + slot
  const uni = F(f, T(2, 0.15), 14);
  const slot = MF([-4.2, -4.0]);
  // L4: counts
  const cnt = [T(3, 0.22), T(3, 0.5), T(3, 0.68)];
  const nameTexts: [string, string, string] = [f >= cnt[0] ? 'Art 9' : 'Art', f >= cnt[1] ? 'Band 8' : 'Band', f >= cnt[2] ? 'Chess 8' : 'Chess'];
  const club = (i: number, ch: string) => DOTS[i].set.includes(ch);
  // L5: lenses
  const lT = [T(4, 0.08), T(4, 0.2), T(4, 0.32)];
  const lens = ['AB', 'AC', 'BC'];
  // L6: tick
  const tickT = T(5, 0.64);
  const nTick = f < tickT ? 0 : Math.min(17, Math.floor((f - tickT) / 2) + 1);
  const dots = (i: number): DotSt => {
    const gl: { color: string; o: number }[] = [];
    ['A', 'B', 'C'].forEach((ch, k) => {
      if (club(i, ch)) gl.push({ color: RCOL[ch], o: bump(f, cnt[k] - 4, cnt[k] + 14) });
    });
    const best = gl.sort((a, b) => b.o - a.o)[0];
    const tk = bump(f, tickT + i * 2, tickT + i * 2 + 8);
    return { s: i === MID ? midPulse : 1, glow: tk > best?.o ? { color: GRN, o: tk } : best };
  };
  return (
    <>
      <Stage>
        <Venn3
          m={MF}
          k={KF}
          uid="f"
          names={1}
          nameSize={48}
          nameTexts={nameTexts}
          union={uni * (1 - F(f, T(3, 0.0), 8))}
          reg={{ lensAB: { color: VIO, o: Math.max(l2, bump(f, lT[0], lT[0] + 16)) }, lensAC: { color: VIO, o: bump(f, lT[1], lT[1] + 16) }, lensBC: { color: VIO, o: bump(f, lT[2], lT[2] + 16) } }}
          dots={dots}
        />
        {/* no-club slot */}
        <g opacity={F(f, T(2, 0.55), 10)}>
          <rect x={slot[0] - 81} y={slot[1] - 33} width={162} height={66} rx={14} fill={SLATE} fillOpacity={0.1} stroke={SLATE} strokeWidth={4} strokeDasharray="12 9" />
          <text x={slot[0]} y={slot[1] + 2} fill={SLATE} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" dominantBaseline="central">no club</text>
        </g>
        {[['A∩B: 3', [0, 4.35]], ['A∩C: 3', [-3.6, -2.8]], ['B∩C: 3', [3.6, -2.8]]].map(([t, u], i) => (
          <T3 key={i} p={MF(u as [number, number])} t={t as string} color={VIO} size={46} o={F(f, lT[i] + 4, 8)} />
        ))}
      </Stage>
      {/* the formula card */}
      <div style={{ position: 'absolute', left: FX - 30, top: 118, width: 1165, height: 346, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, T(0, 0.02), 8) }} />
      <WipeRow x={FX} y={140} size={S} tex={`|A \\cup B \\cup C| = ${cl('#3c83f6', '|A|')} + ${cl('#f59f0a', '|B|')} + ${cl('#ec4899', '|C|')}`} stops={[[T(0, 0.06), 0], [T(0, 0.14), 0.45], [T(0, 0.3), 0.45], [T(0, 0.34), 0.58], [T(0, 0.36), 0.64], [T(0, 0.4), 0.76], [T(0, 0.42), 0.82], [T(0, 0.46), 1]]} after={wl(0, T(0, 0.46), 'singles')} />
      <WipeRow x={FX + 125} y={246} size={S} tex={vio('-|A \\cap B| - |A \\cap C| - |B \\cap C|')} stops={[[T(0, 0.5), 0], [T(0, 0.56), 0.33], [T(0, 0.6), 0.33], [T(0, 0.66), 0.66], [T(0, 0.7), 0.66], [T(0, 0.76), 1]]} before={<div style={{ position: 'absolute', right: '100%', marginRight: 24 }}>{wl(0, T(0, 0.6), 'pairs')}</div>} />
      <WipeRow x={FX + 125} y={352} size={S} tex={tG('+|A \\cap B \\cap C|')} stops={[[T(0, 0.82), 0], [T(0, 0.9), 1]]} after={wl(0, T(0, 0.9), 'all three')} />
      {/* line 2/3 pills */}
      <Chip x={1340} y={500} start={T(1, 0.05)} out={T(2, 0.0)} color={VIO} size={52}>pair = in both clubs</Chip>
      <Chip x={1340} y={500} start={T(2, 0.1)} out={T(3, 0.0)} color={C.ink} size={52}>counts: at least one</Chip>
      {/* sums */}
      <Row x={1340} y={490} start={T(3, 0.72)} tex={`${tA('9')} + ${tB('8')} + ${tC('8')} =`} res="25" resAt={T(3, 0.9)} size={72} />
      <Row x={1340} y={575} start={T(4, 0.5)} tex={`${vio('3 + 3 + 3')} =`} res={vio('9')} resAt={T(4, 0.68)} size={72} />
      <Row x={1340} y={660} start={T(4, 0.74)} tex="25 - 9 =" res="16" resAt={T(4, 0.93)} size={72} />
      <Row x={1340} y={745} start={T(5, 0.08)} tex={`16 + ${tG('1')} =`} res="17" resAt={T(5, 0.38)} size={72} />
      {nTick > 0 && (
        <Chip x={1740} y={752} start={tickT - 2} color={nTick >= 17 ? GRN : SLATE} size={50}>
          {nTick >= 17 ? '17 kids ✓' : nTick}
        </Chip>
      )}
    </>
  );
};

// =====================================================================================
const Cell: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; lhs?: string; res?: string; resAt?: number; color?: string; glow?: number; tex?: boolean }> = ({ x, y, w = 230, h = 90, start, lhs, res, resAt = 0, color = C.ink, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: glow > 0 ? `rgba(12,194,129,${0.14 + 0.2 * glow})` : '#fff', border: `3px solid ${glow > 0 ? GRN : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
      {lhs && <span style={{ opacity: o }}>{lhs}</span>}
      {res !== undefined && <span style={{ opacity: ease(f, resAt, 8), transform: `scale(${1 + 0.15 * (1 - ease(f, resAt, 8))})` }}>{res}</span>}
    </div>
  );
};

const Proof: React.FC<{ scene: Scene; base: number }> = ({ scene, base }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, base);
  // --- ring pop times ---
  const singlePop = (i: number) => T(1, 0.08) + SINGLE_IDX.indexOf(i) * 4;
  const pairOrder = (i: number) => PAIR_IDX.indexOf(i);
  const pairPop = (i: number, j: number) => T(2, 0.02) + pairOrder(i) * 6 + j * 3;
  const midPop = [T(2, 0.6), T(2, 0.74), T(2, 0.88)];
  // outer-ring lifts (L5) by lens; middle ring lifts (L6) by lens
  const lensTime: Record<string, number> = { AB: T(5, 0.1), AC: T(5, 0.24), BC: T(5, 0.38) };
  const lensT6: Record<string, number> = { AB: T(6, 0.3), AC: T(6, 0.52), BC: T(6, 0.78) };
  const ghost = F(f, T(7, 0.5), 8) * (1 - F(f, T(8, 0.08), 6));
  const greenPop = F(f, T(8, 0.08), 6);
  const zA = bump(f, T(2, 0.58), T(3, 0.0));
  const zB = F(f, T(6, 0.0), 14) * (1 - F(f, T(9, 0.0), 14));
  const dots = (i: number): DotSt => {
    const set = DOTS[i].set;
    let rings: Ring[];
    if (set.length === 1) rings = ringsOf(i, () => ease(f, singlePop(i), 4));
    else if (set.length === 2) rings = ringsOf(i, (j) => ease(f, pairPop(i, j), 4), (j) => (j === 1 ? F(f, lensTime[set], 20) : 0));
    else {
      rings = ringsOf(
        i,
        (j) => ease(f, midPop[j], 4),
        (j, club) => F(f, lensT6[club === 'C' ? 'AB' : club === 'B' ? 'AC' : 'BC'], 20),
      );
      rings.push({ u: 0.25, color: GRN, o: greenPop });
    }
    const s = i === MID ? 1 + 0.3 * zA + 0.4 * zB : 1;
    return { rings, s, ghost: i === MID ? ghost : 0, glow: i === MID && zB > 0.05 ? { color: VIO, o: 0.5 * zB } : undefined };
  };
  const lensReg = (l: string, t: number) => bump(f, t, t + 16);
  const reg: Record<string, { color: string; o: number }> = {
    lensAB: { color: VIO, o: Math.max(lensReg('AB', T(3, 0.3)), lensReg('AB', lensTime.AB), lensReg('AB', lensT6.AB)) },
    lensAC: { color: VIO, o: Math.max(lensReg('AC', T(3, 0.5)), lensReg('AC', lensTime.AC), lensReg('AC', lensT6.AC)) },
    lensBC: { color: VIO, o: Math.max(lensReg('BC', T(3, 0.7)), lensReg('BC', lensTime.BC), lensReg('BC', lensT6.BC)) },
  };
  // --- table ---
  const TX = 1130;
  const CWd = 240;
  const CX = [TX, TX + CWd, TX + 2 * CWd];
  const RY = [250, 356, 462];
  const lastGlow = F(f, T(8, 0.55), 12);
  const hdr = (c: number, sign: string, word: string, color: string) => (
    <div key={c} style={{ position: 'absolute', left: CX[c], top: 128, width: 230, textAlign: 'center', lineHeight: 1, color }}>
      <div style={{ fontSize: 60, fontWeight: 900 }}>{sign}</div>
      <div style={{ fontSize: 40, fontWeight: 800 }}>{word}</div>
    </div>
  );
  const rowLabel = (r: number, text: string) => (
    <div style={{ position: 'absolute', left: 860, top: RY[r] + 14, width: 250, textAlign: 'right', fontSize: 50, fontWeight: 800, color: C.ink }}>{text}</div>
  );
  const pillOut = T(9, 0.0);
  return (
    <>
      <Stage>
        <Venn3 m={V3} k={75} uid={`p${base}`} names={1} reg={reg} dots={dots} />
      </Stage>
      {hdr(0, '+', 'singles', BLU)}
      {hdr(1, '−', 'pairs', VIO)}
      {hdr(2, '+', 'all three', GRN)}
      {rowLabel(0, 'in 1 club')}
      {rowLabel(1, 'in 2 clubs')}
      {rowLabel(2, 'in 3 clubs')}
      {/* empty slots */}
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <div key={`${r}${c}`} style={{ position: 'absolute', left: CX[c], top: RY[r], width: 230, height: 90, borderRadius: 18, background: 'rgba(255,255,255,0.45)', border: `3px dashed ${C.line}` }} />))}
      <Cell x={CX[0]} y={RY[0]} start={T(1, 0.92)} res="1" resAt={T(1, 0.92)} />
      <Cell x={CX[1]} y={RY[0]} start={T(4, 0.7)} res="1" resAt={T(4, 0.7)} />
      <Cell x={CX[2]} y={RY[0]} start={T(8, 0.4)} res="1" resAt={T(8, 0.4)} glow={lastGlow} color={GRN} />
      <Cell x={CX[0]} y={RY[1]} start={T(2, 0.45)} res="2" resAt={T(2, 0.45)} />
      <Cell x={CX[1]} y={RY[1]} start={T(5, 0.5)} lhs="2 − 1 =" res="1" resAt={T(5, 0.72)} />
      <Cell x={CX[2]} y={RY[1]} start={T(8, 0.4)} res="1" resAt={T(8, 0.4)} glow={lastGlow} color={GRN} />
      <Cell x={CX[0]} y={RY[2]} start={T(2, 0.93)} res="3" resAt={T(2, 0.93)} />
      <Cell x={CX[1]} y={RY[2]} start={T(7, 0.2)} lhs="3 − 3 =" res="0" resAt={T(7, 0.3)} color={C.red} />
      <Cell x={CX[2]} y={RY[2]} start={T(8, 0.05)} lhs="0 + 1 =" res="1" resAt={T(8, 0.2)} color={GRN} glow={lastGlow} />
      <Chip x={1380} y={600} start={T(0, 0.5)} out={pillOut} color={SLATE} size={50}>1 sticker per club</Chip>
      <Chip x={1380} y={600} start={T(3, 0.1)} out={pillOut} color={VIO} size={50}>− 1 sticker per pair</Chip>
      <Chip x={1380} y={690} start={T(5, 0.9)} out={T(6, 0.0)} color={GRN} size={50} popIn>Fixed! ✓</Chip>
      <Chip x={V3([0, -1.3])[0]} y={V3([0, -1.3])[1]} start={T(7, 0.5)} out={T(8, 0.08)} color={C.red} size={46} popIn>0 stickers</Chip>
      <Chip x={1380} y={700} start={T(8, 0.62)} out={pillOut} color={GRN} size={54} popIn>every kid: 1 sticker</Chip>
      {f >= T(9, 0) && (
        <div style={{ position: 'absolute', inset: 0, background: `rgba(246,247,251,${0.92 * ease(f, T(9, 0.15), 12)})`, opacity: ease(f, T(9, 0.15), 12) }}>
          <div style={{ position: 'absolute', left: 280, top: 300, width: 1360, textAlign: 'center', background: C.card, border: `6px solid ${GRN}`, borderRadius: 40, padding: '40px 50px', fontSize: 76, fontWeight: 900, lineHeight: 1.25, transform: `scale(${0.9 + 0.1 * pop(f, T(9, 0.15))})`, boxShadow: '0 20px 60px rgba(12,194,129,0.25)' }}>
            Each step fixes the count
            <br />
            from the step <span style={{ color: GRN }}>before</span>.
          </div>
        </div>
      )}
      {base >= 9 && <Chime at={T(9, 0.9)} />}
      {base === 0 && null}
    </>
  );
};
export const ProofA: SceneComponent = ({ scene }) => <Proof scene={scene} base={0} />;
export const ProofB: SceneComponent = ({ scene }) => <Proof scene={scene} base={8} />;
export const ProofC: SceneComponent = ({ scene }) => <Proof scene={scene} base={9} />;
void [Ctr, Tag, idx, CIRC, fadeUp, Tex];
