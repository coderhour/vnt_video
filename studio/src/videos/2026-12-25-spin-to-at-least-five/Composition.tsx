import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, Spinner, P, G } from './parts';
import { Asked, Intro, Question, Sol1Finish, Sol1Near, Sol1Three, Sol1Why, Try1 } from './scenes1';
import { Recap, Sol2Add, Sol2Count, Sol2Crowd, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-near': Sol1Near,
  'sol1-three': Sol1Three,
  'sol1-why': Sol1Why,
  'sol1-finish': Sol1Finish,
  'sol2-crowd': Sol2Crowd,
  'sol2-count': Sol2Count,
  'sol2-add': Sol2Add,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a four-quarter spinner over a short track, token on 0, chest on 5. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How', 'Many', <span key="a" style={{ color: C.red }}>Turns?</span>]}>
    <svg width={640} height={600} viewBox="0 0 640 600">
      <Spinner cx={320} cy={235} r={190} />
      {[0, 1, 2, 3, 4, 5].map((t) => (
        <g key={t}>
          <rect x={t * 106 + 4} y={470} width={98} height={98} rx={14} fill={t === 5 ? 'rgba(12,194,129,0.2)' : '#fff'} stroke={t === 5 ? G : C.line} strokeWidth={5} />
          <text x={t * 106 + 53} y={536} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.ink}>{t}</text>
        </g>
      ))}
      <circle cx={53} cy={452} r={26} fill={P} stroke="#fff" strokeWidth={5} />
      <g transform={`translate(${5 * 106 + 53} 428)`}>
        <rect x={-34} y={0} width={68} height={40} rx={7} fill="#b8734c" stroke="#7a4a2c" strokeWidth={4} />
        <rect x={-34} y={0} width={68} height={14} rx={7} fill="#cf8d62" stroke="#7a4a2c" strokeWidth={4} />
        <rect x={-7} y={8} width={14} height={16} rx={3} fill="#f5c542" stroke="#7a4a2c" strokeWidth={3} />
      </g>
    </svg>
  </ThumbFrame>
);
