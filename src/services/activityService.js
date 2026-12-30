export class ActivityValidationError extends Error {}

export function calculateAveragePaceSecondsPerKm(durationSeconds, distanceKm) {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new ActivityValidationError('Duration must be a positive number.');
  }

  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    throw new ActivityValidationError('Distance must be a positive number.');
  }

  const pace = durationSeconds / distanceKm;

  if (!Number.isFinite(pace)) {
    throw new ActivityValidationError('Pace must be a finite number.');
  }

  const rounded = Math.round(pace * 10) / 10;

  if (!Number.isFinite(rounded)) {
    throw new ActivityValidationError('Pace must be a finite number.');
  }

  return rounded;
}
