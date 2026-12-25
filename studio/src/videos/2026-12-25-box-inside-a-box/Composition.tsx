import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-25-box-inside-a-box';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // box - 1
const O = C.amber; // box + 2
const P = C.violet; // the box
const RED = C.red;
const BLUE = C.blue; // leftovers
const tx = String.raw;
const col = (hex: string, s: string) => tx`{\color{${hex}}${s}}`;
const g = (s: string) => col(G, s);
const o = (s: string) => col(O, s);
const bl = (s: string) => col(BLUE, s);
const Q = col(P, tx`\blacksquare`); // the closed box inside a line of maths
const NEVER = 1e9;

// ---------- generic helpers ----------
const fadeOut = (f: number, b: number | undefined) => (b === undefined ? 1 : 1 - ease(f, b, 10));

const Show: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ a, b, x, y, w, center, children }) => {
  const f = useCurrentFrame();
  const op = fadeOut(f, b);
  if (f < a - 1 || op <= 0) return null;
  const up = fadeUp(f, a, 12);
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...up, opacity: (up.opacity as number) * op }}>
      {children}
    </div>
  );
};

const Rw: React.FC<{ a: number; b?: number; x: number; y: number; tex: string; size?: number; color?: string }> = ({ a, b, x, y, tex, size = 60, color }) => (
  <Show a={a} b={b} x={x} y={y}>
    <Tex tex={tex} size={size} color={color} />
  </Show>
);

const Txt: React.FC<{ a: number; b?: number; x: number; y: number; w?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ a, b, x, y, w, size = 44, color = C.ink, center, children }) => (
  <Show a={a} b={b} x={x} y={y} w={w} center={center}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </Show>
);

/** A row of maths pieces that land one after another. */
const Seq: React.FC<{ x: number; y: number; b?: number; size?: number; gap?: number; items: { a: number; tex: string; color?: string }[] }> = ({ x, y, b, size = 60, gap = 6, items }) => {
  const f = useCurrentFrame();
  const op = fadeOut(f, b);
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: op }}>
      {items.map((it, i) => (f < it.a - 1 ? null : (
        <div key={i} style={fadeUp(f, it.a, 12)}>
          <Tex tex={it.tex} size={size} color={it.color} />
        </div>
      )))}
    </div>
  );
};

/** Framed result card; stays on screen. */
const Frame: React.FC<{ a: number; b?: number; x: number; y: number; color: string; tex: string; size?: number; w?: number }> = ({ a, b, x, y, color, tex, size = 60, w }) => {
  const f = useCurrentFrame();
  const op = fadeOut(f, b);
  if (f < a || op <= 0) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: op, transform: `scale(${s})`, transformOrigin: 'left center', background: `${color}22`, border: `5px solid ${color}`, borderRadius: 24, padding: '8px 28px', whiteSpace: 'nowrap', boxShadow: `0 6px 18px ${color}33`, textAlign: 'center' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** A token that glides from one spot to another and then disappears. */
const Fly: React.FC<{ a: number; from: [number, number]; to: [number, number]; tex: string; color: string; size?: number; dur?: number }> = ({ a, from, to, tex, color, size = 60, dur = 20 }) => {
  const f = useCurrentFrame();
  if (f < a || f > a + dur + 6) return null;
  const p = ease(f, a, dur);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 40, opacity: 1 - ease(f, a + dur, 6), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Hl: React.FC<{ a: number; color: string; children: React.ReactNode }> = ({ a, color, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, a, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}44, ${color}44)`, backgroundSize: `${q * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', whiteSpace: 'nowrap', fontWeight: q > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? G : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

const Card: React.FC<{ a?: number; x: number; y: number; w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a = 0, x, y, w, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 36px 26px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', ...fadeUp(f, a, 14), ...style }}>{children}</div>
  );
};

/** Answer chip with the choice letter; chime on pop. */
const Answer: React.FC<{ x: number; y: number; value: string; start: number; chime: string }> = ({ x, y, value, start, chime }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={chime} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 170, top: y - 65, width: 340, height: 130, borderRadius: 65, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};

// ---------- the gift box ----------
/** Gift box as an SVG group in a 200-wide box (body y 70..180). `inner` is drawn inside, behind the front panel. */
const GiftG: React.FC<{ color: string; tag?: string; tagOpacity?: number; open?: boolean; inner?: React.ReactNode }> = ({ color, tag, tagOpacity = 1, open, inner }) => (
  <g>
    <rect x={10} y={70} width={180} height={110} rx={10} fill={open ? '#5a43d6' : color} />
    {open && <rect x={14} y={70} width={172} height={14} rx={6} fill="#3b2a9e" />}
    {open && (
      <g transform="rotate(-28 10 62)">
        <rect x={0} y={42} width={200} height={26} rx={8} fill={color} />
        <rect x={88} y={42} width={24} height={26} fill="#cfc6ff" />
      </g>
    )}
    {inner}
    {open ? <rect x={10} y={112} width={180} height={68} rx={10} fill={color} /> : null}
    <rect x={88} y={open ? 112 : 70} width={24} height={open ? 68 : 110} fill="#cfc6ff" />
    {!open && (
      <>
        <rect x={0} y={46} width={200} height={28} rx={9} fill={color} />
        <rect x={88} y={46} width={24} height={28} fill="#cfc6ff" />
        <ellipse cx={78} cy={34} rx={26} ry={15} transform="rotate(-25 78 34)" fill="#cfc6ff" />
        <ellipse cx={122} cy={34} rx={26} ry={15} transform="rotate(25 122 34)" fill="#cfc6ff" />
        <circle cx={100} cy={42} r={10} fill="#e9e4ff" />
      </>
    )}
    {tag && (
      <g opacity={tagOpacity}>
        <rect x={42} y={122} width={116} height={50} rx={12} fill="#fff" />
        <text x={100} y={159} textAnchor="middle" fontSize={40} fontWeight={900} fill={color} fontFamily="Nunito, sans-serif">{tag}</text>
      </g>
    )}
  </g>
);

const Gift: React.FC<{ x: number; y: number; w: number; color?: string; tag?: string; tagOpacity?: number; open?: boolean; inner?: React.ReactNode; opacity?: number }> = ({ x, y, w, color = P, tag, tagOpacity, open, inner, opacity = 1 }) => (
  <svg width={w} height={w * 0.95} viewBox="0 10 200 190" style={{ position: 'absolute', left: x - w / 2, top: y - (w * 0.95) / 2, overflow: 'visible', opacity }}>
    <GiftG color={color} tag={tag} tagOpacity={tagOpacity} open={open} inner={inner} />
  </svg>
);

const Small: React.FC<{ tx?: number; ty?: number; tag?: string; tagOpacity?: number }> = ({ tx: dx = 0, ty = 0, tag, tagOpacity }) => (
  <g transform={`translate(${55 + dx} ${64 + ty}) scale(0.45)`}>
    <GiftG color={P} tag={tag} tagOpacity={tagOpacity} />
  </g>
);

/** A small box half inside a large one, with tags. */
const Nested: React.FC<{ x: number; y: number; w: number; tags?: boolean; lift?: number }> = ({ x, y, w, tags = true, lift = -40 }) => (
  <Gift x={x} y={y} w={w} open color="#7b61ff" tag={tags ? 'p( )' : undefined} inner={<Small ty={lift} tag={tags ? 'p(x)' : undefined} />} />
);

// ---------- prompt card ----------
const OPTS = ['2', '4', '10', '18', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: number; step: number; read?: boolean; hot?: number }> = ({ x, y, size = 48, start, step, read, hot }) => {
  const f = useCurrentFrame();
  const idx = read ? Math.min(4, Math.floor((f - start) / step)) : -1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {OPTS.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 26px', fontWeight: 800, border: `4px solid ${hot === i ? G : idx === i && f < start + step * 5 + 20 ? P : 'transparent'}`, boxShadow: hot === i ? `0 0 24px ${G}` : '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 0, 10) }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

type Cues = { p: number; pp: number; d1: number; d2: number; ask: number };
const PromptCard: React.FC<{ x: number; y: number; w: number; size: number; cues: Cues }> = ({ x, y, w, size, cues }) => {
  const T = (t: string) => <Tex tex={t} size={size} />;
  return (
    <Card x={x} y={y} w={w} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.4 }}>
      <div style={{ display: 'inline-block', background: P, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: size * 0.6, fontWeight: 800, marginBottom: 6 }}>AMC 10-style</div>
      <div><Hl a={cues.p} color={P}>{T('p(x)=x^2+bx+c')}</Hl></div>
      <div>
        <Hl a={cues.pp} color={P}>{T('p(p(x))')}</Hl> is divisible by both
      </div>
      <div>
        <Hl a={cues.d1} color={G}>{T('p(x)\\;-\\;1')}</Hl> and <Hl a={cues.d2} color={O}>{T('p(x)\\;+\\;2')}</Hl>
      </div>
      <div>
        What is <Hl a={cues.ask} color={P}>{T('p(3)')}</Hl>?
      </div>
    </Card>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const t0 = c(0, 0.15);
  const t1 = c(0, 0.9);
  const px = interpolate(f, [t0, t1], [-170, 0], clamp);
  const lift = Math.sin(ease(f, t0, t1 - t0) * Math.PI) * 50;
  const drop = ease(f, c(0, 0.6), 30);
  const ty = 30 - 70 * drop - lift;
  return (
    <>
      <Gift x={960} y={500} w={520} open inner={<Small tx={px} ty={ty} tag="p(x)" tagOpacity={ease(f, c(1, 0.05), 10)} />} tag="p( )" tagOpacity={ease(f, c(1, 0.05), 10)} />
      <Show a={c(1, 0.45)} x={960} y={720} w={1000} center>
        <Tex tex={tx`p(p(x))`} size={96} />
      </Show>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const L3 = scene.lines[3];
  return (
    <>
      <PromptCard x={60} y={130} w={1180} size={54} cues={{ p: c(0, 0.3), pp: c(1, 0.5), d1: c(2, 0.45), d2: c(2, 0.75), ask: c(3, 0.1) }} />
      <ChoiceRow x={60} y={650} size={52} start={c(3, 0.4)} step={Math.round(L3.frames * 0.11)} read />
      <Nested x={1560} y={400} w={340} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Rw a={c(0, 0.15)} x={100} y={130} tex={tx`p(p(x))\div(${g('p(x)\\;-\\;1')})\ \to\ `} size={60} />
      <Show a={c(0, 0.5)} x={920} y={135}>
        <span style={{ background: `${G}22`, border: `4px solid ${G}`, borderRadius: 20, padding: '4px 22px', fontSize: 46, fontWeight: 900 }}>left over: 0</span>
      </Show>
      <Rw a={c(0, 0.6)} x={100} y={240} tex={tx`p(p(x))\div(${o('p(x)\\;+\\;2')})\ \to\ `} size={60} />
      <Show a={c(0, 0.85)} x={920} y={245}>
        <span style={{ background: `${O}22`, border: `4px solid ${O}`, borderRadius: 20, padding: '4px 22px', fontSize: 46, fontWeight: 900 }}>left over: 0</span>
      </Show>
      {/* line 1: the -1 sits outside */}
      <Show a={c(1, 0.15)} x={100} y={400}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          <div style={{ border: `5px solid ${P}`, borderRadius: 18, padding: '2px 18px', background: `${P}14` }}><Tex tex="p(x)" size={64} /></div>
          <Tex tex={tx`-\ 1`} size={64} color={G} />
          <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>the −1 is outside</span>
        </div>
      </Show>
      <Show a={c(1, 0.5)} x={1130} y={395}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <Tex tex={tx`{\color{${RED}}\cancel{p(x-1)}}`} size={64} />
          <span style={{ fontSize: 40, fontWeight: 800, color: RED }}>not this</span>
        </div>
      </Show>
      {/* line 2 */}
      <Rw a={c(2, 0.1)} x={100} y={560} tex={tx`p(x)=x^2+\,?\,x+\,?`} size={62} />
      <Rw a={c(2, 0.55)} x={100} y={680} tex={tx`p(3)=9+3b+c`} size={62} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <PromptCard x={60} y={130} w={1180} size={48} cues={{ p: NEVER, pp: NEVER, d1: NEVER, d2: NEVER, ask: NEVER }} />
    <ChoiceRow x={60} y={640} size={48} start={0} step={1} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const SolBox: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gone = c(1, 0.2);
  return (
    <>
      <Rw a={c(0, 0.25)} b={gone} x={90} y={150} tex={tx`p(p(x))=x^4+2bx^3+(b^2+b+2c)x^2`} size={56} color={C.muted} />
      <Rw a={c(0, 0.45)} b={gone} x={330} y={250} tex={tx`+(b^2+2bc)x+(c^2+bc+c)`} size={56} color={C.muted} />
      <Gift x={330} y={330} w={300} tag="p(x)" opacity={ease(f, c(1, 0.4), 14)} />
      <Show a={c(2, 0.05)} x={620} y={195}><Tex tex={tx`p(x)=x^2+bx+c`} size={52} color={C.muted} /></Show>
      <Seq x={620} y={290} size={64} items={[
        { a: c(2, 0.12), tex: tx`p(${Q})=` },
        { a: c(2, 0.35), tex: tx`${Q}^2` },
        { a: c(2, 0.6), tex: tx`+\,b\cdot ${Q}` },
        { a: c(2, 0.82), tex: tx`+\,c` },
      ]} />
      <Frame a={c(3, 0.3)} x={620} y={470} color={G} tex={tx`p(x)\;-\;1\ \to\ ${Q}-1`} size={60} />
      <Frame a={c(3, 0.65)} x={620} y={610} color={O} tex={tx`p(x)\;+\;2\ \to\ ${Q}+2`} size={60} />
    </>
  );
};

const TopRow: React.FC<{ color: string; div: string }> = ({ color, div }) => (
  <Rw a={0} x={80} y={125} tex={tx`p(${Q})=${Q}^2+b\cdot ${Q}+c\ \ ${col(color, div)}`} size={60} />
);

const SolLeftover: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const glide = ease(f, c(4, 0.45), 30);
  return (
    <>
      <TopRow color={G} div={tx`\div\,(${Q}-1)`} />
      <Rw a={c(1, 0.3)} x={80} y={240} tex={tx`${Q}^2=${g(tx`(${Q}-1)`)}(${Q}+1)+${bl('1')}`} size={60} />
      <Rw a={c(1, 0.75)} x={80} y={545} tex={tx`(${Q}-1)(${Q}+1)=${Q}^2-1`} size={48} color={C.muted} />
      <Rw a={c(2, 0.3)} x={80} y={335} tex={tx`b\cdot ${Q}=b${g(tx`(${Q}-1)`)}+${bl('b')}`} size={60} />
      <Rw a={c(3, 0.15)} x={80} y={440} tex={tx`c=${bl('c')}`} size={60} />
      <Fly a={c(1, 0.8)} from={[800, 245]} to={[1230, 318]} tex={bl('1')} color={BLUE} />
      <Fly a={c(2, 0.7)} from={[800, 340]} to={[1300, 318]} tex={bl('b')} color={BLUE} />
      <Fly a={c(3, 0.3)} from={[230, 445]} to={[1430, 318]} tex={bl('c')} color={BLUE} />
      <Show a={c(1, 0.5)} x={1130} y={235}><span style={{ fontSize: 40, fontWeight: 900, color: BLUE }}>left over</span></Show>
      <div style={{ position: 'absolute', left: 1130, top: 290, width: 640, height: 110, border: `5px solid ${BLUE}`, borderRadius: 24, background: `${BLUE}12`, opacity: ease(f, c(1, 0.5), 10) }} />
      <Seq x={1180} y={310} size={64} items={[
        { a: c(1, 0.9), tex: bl('1') },
        { a: c(2, 0.85), tex: bl('+\\,b') },
        { a: c(3, 0.45), tex: bl('+\\,c') },
      ]} />
      <Show a={c(3, 0.55)} x={80} y={640}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: `${G}22`, border: `4px solid ${G}`, borderRadius: 20, padding: '4px 22px', fontSize: 44, fontWeight: 900, color: C.ink }}>
          <Mk ok size={40} /> the green groups go in evenly
        </span>
      </Show>
      <Rw a={c(4, 0.4)} x={1130} y={460} tex={tx`${bl('1^2+b\\cdot 1+c')}=p(1)`} size={58} />
      {glide > 0 && (
        <div style={{ position: 'absolute', left: 1180 - glide * 1020, top: 310 - glide * 188 }}>
          <Tex tex={glide > 0.85 ? tx`{\color{#fff}1}` : bl('1')} size={64} />
        </div>
      )}
    </>
  );
};

const SolZero: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Seq x={80} y={140} size={60} items={[
        { a: c(0, 0.1), tex: tx`${Q}-1=` },
        { a: c(0, 0.2), tex: tx`{\color{${G}}\underline{x^2}}` },
        { a: c(0, 0.3), tex: tx`+bx+c-1` },
      ]} />
      <Rw a={c(0, 0.6)} x={80} y={280} tex={tx`7\div(${Q}-1)`} size={60} />
      <Show a={c(0, 0.75)} x={640} y={280}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, fontSize: 44, fontWeight: 900, color: RED }}><Mk ok={false} size={46} /> not a polynomial</span>
      </Show>
      <Rw a={c(1, 0.15)} x={80} y={430} tex={tx`0\div(${Q}-1)=0`} size={60} />
      <Show a={c(1, 0.35)} x={670} y={440}><Mk ok size={50} /></Show>
      <Frame a={c(1, 0.55)} x={80} y={580} color={G} tex={tx`p(1)=0\ \Rightarrow\ 1+b+c=0`} size={64} />
    </>
  );
};

const SolSecond: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <TopRow color={O} div={tx`\div\,(${Q}+2)`} />
      <Rw a={c(0, 0.45)} x={80} y={235} tex={tx`${Q}+2=0\ \text{ when }\ ${Q}=-2`} size={60} />
      <Rw a={c(0, 0.8)} x={1150} y={250} tex={tx`${Q}-1=0\ \text{ when }\ ${Q}=1`} size={48} color={C.muted} />
      <Rw a={c(1, 0.05)} x={80} y={345} tex={tx`${Q}^2=${o(tx`(${Q}+2)`)}(${Q}-2)+${bl('4')}`} size={56} />
      <Rw a={c(1, 0.25)} x={80} y={435} tex={tx`b\cdot ${Q}=b${o(tx`(${Q}+2)`)}${bl('-2b')}`} size={56} />
      <Rw a={c(1, 0.45)} x={80} y={525} tex={tx`c=${bl('c')}`} size={56} />
      <div style={{ position: 'absolute', left: 1100, top: 380, width: 740, height: 100, border: `5px solid ${BLUE}`, borderRadius: 24, background: `${BLUE}12`, opacity: ease(f, c(1, 0.5), 10) }} />
      <Show a={c(1, 0.5)} x={1100} y={335}><span style={{ fontSize: 38, fontWeight: 900, color: BLUE }}>left over</span></Show>
      <Rw a={c(1, 0.6)} x={1130} y={390} tex={bl('4-2b+c')} size={60} />
      <Rw a={c(1, 0.8)} x={1100} y={505} tex={tx`${bl('(-2)^2+b(-2)+c')}=p(-2)`} size={50} />
      <Frame a={c(2, 0.3)} x={80} y={640} color={O} tex={tx`p(-2)=0\ \Rightarrow\ 4-2b+c=0`} size={64} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const out = c(3, 0.0);
  return (
    <>
      <Rw a={c(0, 0.15)} b={out} x={100} y={130} tex={tx`${g('1+b+')}{\color{${P}}\boxed{c}}${g('=0')}`} size={62} />
      <Rw a={c(0, 0.3)} b={out} x={100} y={225} tex={tx`${o('4-2b+')}{\color{${P}}\boxed{c}}${o('=0')}`} size={62} />
      <Rw a={c(0, 0.6)} b={out} x={100} y={330} tex={tx`(1+b+\cancel{c})-(4-2b+\cancel{c})=0`} size={62} />
      <Rw a={c(1, 0.1)} b={out} x={100} y={440} tex={tx`-3+3b=0\ \to\ 3b-3=0\ \to\ b=1`} size={62} />
      <Rw a={c(2, 0.1)} b={out} x={100} y={550} tex={tx`1+1+c=0\ \to\ c=-2`} size={62} />
      <Rw a={c(2, 0.55)} x={100} y={660} tex={tx`p(x)=x^2+x-2`} size={66} />
      <Rw a={c(3, 0.15)} x={100} y={240} tex={tx`p(3)=9+3-2`} size={72} />
      <Rw a={c(3, 0.75)} x={100} y={240} tex={tx`\phantom{p(3)=9+3-2}=10`} size={72} />
      {f > c(3, 1) - 2 && <Confetti x={1500} y={470} start={c(3, 1)} seed={7} />}
      <Answer x={1560} y={470} value="10 · C" start={c(3, 1)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fly = ease(f, c(1, 0.3), 26);
  const dot = (x: number, color: string, n: string, a: number) => (
    <Show a={a} x={x - 60} y={260} w={120} center>
      <div style={{ width: 120, height: 120, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
    </Show>
  );
  return (
    <>
      <Rw a={c(0, 0.3)} x={100} y={130} tex={tx`p(1)=0\qquad p(-2)=0`} size={64} />
      {dot(560, G, '1', c(0, 0.5))}
      {dot(1060, O, '−2', c(0, 0.7))}
      <Txt a={c(0, 0.85)} x={810} y={400} w={500} center size={44} color={C.muted}>zeros of p</Txt>
      <Show a={c(1, 0.1)} x={100} y={470}><Tex tex={tx`p(x)=`} size={72} /></Show>
      {fly > 0 && (
        <>
          <div style={{ position: 'absolute', left: 365 + (560 - 365 - 60) * (1 - fly), top: 470 + (260 - 470) * (1 - fly), opacity: fly }}>
            <Tex tex={tx`${g('(x-1)')}`} size={72} />
          </div>
          <div style={{ position: 'absolute', left: 665 + (1060 - 665 - 60) * (1 - fly), top: 470 + (260 - 470) * (1 - fly), opacity: fly }}>
            <Tex tex={tx`${o('(x+2)')}`} size={72} />
          </div>
        </>
      )}
      <Show a={c(1, 0.65)} x={1150} y={485}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, background: `${P}18`, border: `4px solid ${P}`, borderRadius: 20, padding: '4px 22px', fontSize: 42, fontWeight: 900 }}>
          <Mk ok size={38} /> starts with x²
        </span>
      </Show>
      <Rw a={c(2, 0.1)} x={100} y={620} tex={tx`p(3)=(3-1)(3+2)=2\times5`} size={72} />
      <Rw a={c(2, 0.54)} x={1250} y={620} tex={tx`=10`} size={72} />
      <Answer x={1640} y={650} value="10 · C" start={c(2, 1)} chime={CHIME} />
    </>
  );
};

const Chain: React.FC<{ a: number; swap: number }> = ({ a, swap }) => {
  const f = useCurrentFrame();
  const node = (x: number, label: string, fill: string, k: number) => (
    <Show a={a + k * 8} x={x} y={150}>
      <div style={{ width: 130, height: 130, borderRadius: k % 2 ? 24 : '50%', background: fill, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k === 4 && f >= swap ? '108' : label}</div>
    </Show>
  );
  return (
    <>
      {node(230, '3', C.muted, 0)}
      {node(560, 'p', P, 1)}
      {node(890, '10', C.muted, 2)}
      {node(1220, 'p', P, 3)}
      {node(1550, '?', C.muted, 4)}
      {[380, 710, 1040, 1370].map((x, i) => (
        <Show key={i} a={a + 4 + i * 8} x={x} y={158}><Tex tex={tx`\to`} size={72} /></Show>
      ))}
    </>
  );
};

const Sol2Check: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const tip = c(3, 0);
  return (
    <>
      <Show a={0} b={tip} x={0} y={0}>
        <Chain a={c(0, 0.2)} swap={c(1, 0.8)} />
      </Show>
      <Rw a={c(0, 0.7)} b={tip} x={100} y={330} tex={tx`p(p(3))=p(10)`} size={66} />
      <Rw a={c(1, 0.15)} b={tip} x={100} y={440} tex={tx`p(10)=(10-1)(10+2)=9\times12=108`} size={66} />
      <Rw a={c(2, 0.15)} b={tip} x={100} y={560} tex={tx`${g('p(3)-1=9')}\qquad ${o('p(3)+2=12')}`} size={62} />
      <Rw a={c(2, 0.55)} b={tip} x={100} y={660} tex={tx`${g('108\\div 9=12')}\ \checkmark\qquad ${o('108\\div 12=9')}\ \checkmark`} size={62} />
      <Txt a={c(2, 0.8)} b={tip} x={100} y={760} size={40} color={C.muted}>a test at x = 3, not a proof</Txt>
      <Card a={tip} x={160} y={190} w={1600} style={{ opacity: ease(useCurrentFrame(), tip, 12) }}>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.5 }}>
          <div>Both leftovers <Tex tex="0" size={60} /> <Tex tex={tx`\to`} size={60} color={G} /> use the zeros</div>
          <div>Leftovers not <Tex tex="0" size={60} /> <Tex tex={tx`\to`} size={60} color={O} /> use the equations</div>
        </div>
      </Card>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; a: number; a2: number; letter: string; val: string; note: string; tex: string }> = ({ x, y, a, a2, letter, val, note, tex }) => (
  <Show a={a} x={x} y={y}>
    <div style={{ width: 860, background: `${RED}12`, border: `4px solid ${RED}`, borderRadius: 24, padding: '10px 26px 14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 900 }}>
        <Mk ok={false} size={40} /> <span style={{ color: C.muted }}>{letter}</span> <Tex tex={val} size={52} /> <span style={{ fontSize: 36, color: RED }}>{note}</span>
      </div>
      <div style={{ marginTop: 8, opacity: 1 }}>
        <TexLater a={a2} tex={tex} />
      </div>
    </div>
  </Show>
);

const TexLater: React.FC<{ a: number; tex: string }> = ({ a, tex }) => {
  const f = useCurrentFrame();
  return <div style={{ ...fadeUp(f, a, 12), minHeight: 70 }}><Tex tex={tex} size={48} /></div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const safe = c(5, 0);
  return (
    <>
      <Show a={0} b={safe} x={0} y={0}>
        <ChoiceRow x={60} y={132} size={46} start={0} step={1} hot={2} />
      </Show>
      <TrapCard x={60} y={250} a={c(0, 0.3)} a2={c(1, 0.2)} letter="B" val="4" note="zeros −1, 2" tex={tx`(3+1)(3-2)=4\times1=4`} />
      <TrapCard x={980} y={250} a={c(2, 0.2)} a2={c(2, 0.65)} letter="A" val="2" note="zeros 1, 2" tex={tx`(3-1)(3-2)=2\times1=2`} />
      <TrapCard x={60} y={520} a={c(3, 0.2)} a2={c(3, 0.65)} letter="E" val="20" note="zeros −1, −2" tex={tx`(3+1)(3+2)=4\times5=20`} />
      <TrapCard x={980} y={520} a={c(4, 0.2)} a2={c(4, 0.5)} letter="D" val="18" note="wrong input p(4)" tex={tx`(4-1)(4+2)=3\times6=18`} />
      <Show a={c(4, 0.8)} b={safe} x={980} y={760}><span style={{ fontSize: 40, fontWeight: 900, color: G }}>We need p(3), not p(4)</span></Show>
      <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: ease(useCurrentFrame(), safe, 12), pointerEvents: 'none' }} />
      <Show a={safe + 6} x={960} y={190} w={1700} center><span style={{ fontSize: 54, fontWeight: 900 }}>Which number makes the divisor 0?</span></Show>
      <Frame a={c(5, 0.35)} x={430} y={340} color={G} tex={tx`${Q}-1=0\ \to\ 1`} size={66} />
      <Frame a={c(5, 0.6)} x={430} y={480} color={O} tex={tx`${Q}+2=0\ \to\ -2`} size={66} />
    </>
  );
};

const VariantCard: React.FC<{ x: number; y: number; w: number; size: number; l1: number; l2: number; l3: number }> = ({ x, y, w, size, l1, l2, l3 }) => {
  const f = useCurrentFrame();
  const row = (a: number, content: React.ReactNode) => <div style={{ opacity: ease(f, a, 10), transform: `translateY(${(1 - ease(f, a, 12)) * 16}px)`, marginTop: 8 }}>{content}</div>;
  return (
    <Card x={x} y={y} w={w} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
      <div style={{ display: 'inline-block', background: P, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: size * 0.6, fontWeight: 800, marginBottom: 6 }}>Your turn</div>
      {row(l1, <span>New <Tex tex={tx`p(x)=x^2+bx+c`} size={size} /></span>)}
      {row(l2, <Tex tex={tx`p(p(x))\div(${g('p(x)\\;-\\;2')})\ \to\ \text{left over }0`} size={size} />)}
      {row(l3, <Tex tex={tx`p(p(x))\div(${o('p(x)\\;-\\;4')})\ \to\ \text{left over }\,{\color{${RED}}6}`} size={size} />)}
      {row(l3 + 12, <Tex tex={tx`p(5)=\ ?`} size={size + 4} />)}
    </Card>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <VariantCard x={140} y={140} w={1640} size={58} l1={at(scene, 0, 0.3)} l2={at(scene, 1, 0.3)} l3={at(scene, 2, 0.2)} />
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard x={60} y={130} w={1260} size={48} l1={0} l2={0} l3={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={460} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Rw a={c(0, 0.5)} x={100} y={130} tex={tx`p(2)=0`} size={66} />
      <Rw a={c(1, 0.5)} x={800} y={130} tex={tx`p(4)=\,{\color{${RED}}6}`} size={66} />
      <Rw a={c(2, 0.45)} x={100} y={250} tex={tx`4+2b+c=0`} size={62} />
      <Rw a={c(2, 0.75)} x={100} y={345} tex={tx`16+4b+c=6`} size={62} />
      <Rw a={c(3, 0)} x={100} y={445} tex={tx`(16+4b+\cancel{c})-(4+2b+\cancel{c})=6-0`} size={56} />
      <Rw a={c(3, 0.25)} x={100} y={520} tex={tx`12+2b=6\ \to\ 2b=-6\ \to\ b=-3`} size={62} />
      <Rw a={c(3, 0.75)} x={100} y={610} tex={tx`4-6+c=0\ \to\ c=2`} size={62} />
      <Rw a={c(4, 0.2)} x={100} y={720} tex={tx`p(5)=25-15+2`} size={70} />
      <Rw a={c(4, 0.93)} x={810} y={720} tex={tx`=12`} size={70} />
      {f > c(4, 1) && <Confetti x={1560} y={450} start={c(4, 1)} seed={11} />}
      <Answer x={1560} y={450} value="12" start={c(4, 1)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Gift x={300} y={420} w={300} tag="p(x)" opacity={ease(f, c(0, 0.05), 12)} />
      <Show a={c(0, 0.3)} x={560} y={290}>
        <Card x={0} y={0} w={1250} style={{ position: 'relative', left: 0, top: 0 }}>
          <Tex tex={tx`p(${Q})\div(${Q}-a)\ \to\ \text{left over: }p(a)`} size={62} />
        </Card>
      </Show>
      <Frame a={c(1, 0.2)} x={560} y={500} color={G} tex={tx`\text{left over }0\ \Rightarrow\ p(a)=0`} size={66} />
      <SignOff start={c(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-box': SolBox,
  'sol1-leftover': SolLeftover,
  'sol1-zero': SolZero,
  'sol1-second': SolSecond,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  'sol2-check': Sol2Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): a box inside a box, no maths, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Box in', <span key="b">a <span style={{ color: RED }}>Box?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <span style={{ position: 'absolute', left: 10, top: 20, fontSize: 200, fontWeight: 900, color: P, lineHeight: 1 }}>?</span>
      <Nested x={340} y={400} w={520} lift={-36} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void Audio;
void Sequence;
