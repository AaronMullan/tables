/** @jsxImportSource theme-ui */
import { useId } from 'react';
import { Box, Flex } from 'theme-ui';
import { getProgress, MAX_STARS } from './progress';
import { colors } from './styles';
import type { ProgressBarColor } from './types';

type ProgressBarProps = {
  progressBarNumerator?: number | null;
  progressBarDenominator?: number | null;
  progressBarColor?: string | null;
  progressBarAsStars?: boolean | null;
};

const trackColors: Record<ProgressBarColor, string> = {
  Gray: 'rgba(241, 241, 241, 1)',
  Teal: 'rgba(0, 186, 233, 0.2)',
};
const fillColors: Record<ProgressBarColor, string> = {
  Gray: 'rgba(160, 160, 168, 1)',
  Teal: 'rgba(0, 186, 233, 1)',
};

const toColor = (value: string | null | undefined): ProgressBarColor =>
  value === 'Teal' ? 'Teal' : 'Gray';

const STAR_PATH =
  'M14.2285 5.6414C14.1769 5.48251 14.0396 5.36671 13.8743 5.34272L9.56894 4.7171L7.64353 0.815779C7.5696 0.665987 7.41705 0.571167 7.25 0.571167C7.08295 0.571167 6.9304 0.665987 6.85647 0.815779L4.93106 4.7171L0.625734 5.34272C0.460436 5.36671 0.323136 5.48251 0.271499 5.6414C0.219862 5.80026 0.262927 5.97466 0.382556 6.09124L3.49788 9.12796L2.76244 13.4159C2.73421 13.5805 2.8019 13.7469 2.93704 13.8451C3.07214 13.9433 3.25128 13.9563 3.3992 13.8785L7.25 11.854L11.1008 13.8785C11.165 13.9123 11.2351 13.9289 11.305 13.9289C11.396 13.9289 11.4865 13.9007 11.563 13.8451C11.6981 13.7469 11.7658 13.5805 11.7376 13.4159L11.0021 9.12796L14.1174 6.09124C14.2371 5.97466 14.2801 5.80026 14.2285 5.6414Z';

type StarFill = 'full' | 'half' | 'empty';

/** Decorative: the rating is exposed as text on the parent. */
const Star = ({
  fill,
  color,
  emptyColor,
  gradientId,
}: {
  fill: StarFill;
  color: string;
  emptyColor: string;
  gradientId: string;
}) => (
  <svg
    width="15"
    height="14"
    viewBox="0 0 15 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
    data-star={fill}
  >
    {fill === 'half' && (
      <defs>
        <linearGradient id={gradientId}>
          <stop offset="50%" stopColor={color} />
          <stop offset="50%" stopColor={emptyColor} />
        </linearGradient>
      </defs>
    )}
    <path
      d={STAR_PATH}
      fill={
        fill === 'full' ? color : fill === 'half' ? `url(#${gradientId})` : emptyColor
      }
    />
  </svg>
);

const ProgressBar = ({
  progressBarColor,
  progressBarNumerator,
  progressBarDenominator,
  progressBarAsStars,
}: ProgressBarProps) => {
  const gradientId = `half-star-${useId().replace(/:/g, '')}`;
  const color = toColor(progressBarColor);
  const progress = getProgress(progressBarNumerator, progressBarDenominator);
  const numerator = progressBarNumerator ?? 0;
  const denominator = progressBarDenominator ?? 0;

  const label = progressBarAsStars
    ? `${progress.rating} / ${MAX_STARS}`
    : `${numerator} / ${denominator}`;

  const stars: StarFill[] = [
    ...Array<StarFill>(progress.fullStars).fill('full'),
    ...(progress.hasHalfStar ? (['half'] as StarFill[]) : []),
    ...Array<StarFill>(progress.emptyStars).fill('empty'),
  ];

  return (
    <Flex sx={{ alignContent: 'center', flexDirection: 'column' }}>
      {progressBarAsStars ? (
        <Flex
          role="img"
          aria-label={`${progress.rating} out of ${MAX_STARS} stars`}
          sx={{ justifyContent: 'center', alignItems: 'center', gap: '2px' }}
        >
          {stars.map((fill, index) => (
            <Star
              key={index}
              fill={fill}
              color={fillColors[color]}
              emptyColor={trackColors[color]}
              gradientId={gradientId}
            />
          ))}
        </Flex>
      ) : (
        <Flex sx={{ justifyContent: 'center', alignItems: 'center' }}>
          <Box
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={denominator}
            aria-valuenow={Math.min(Math.max(numerator, 0), denominator)}
            aria-valuetext={`${numerator} of ${denominator}`}
            sx={{
              height: '12px',
              width: '100px',
              position: 'relative',
              background: trackColors[color],
              borderRadius: '1000px',
            }}
          >
            <Box
              data-testid="progress-fill"
              sx={{
                background: fillColors[color],
                width: `${progress.percentage}%`,
                height: '100%',
                display: 'block',
                borderRadius: '1000px',
              }}
            />
          </Box>
        </Flex>
      )}
      <span
        aria-hidden="true"
        sx={{
          fontSize: '14px',
          lineHeight: 1,
          mt: '4px',
          color: colors.mutedText,
          textAlign: 'center',
        }}
      >
        {label}
      </span>
    </Flex>
  );
};

export default ProgressBar;
