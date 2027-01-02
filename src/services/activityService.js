import { Activity } from '../db/models/index.js';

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
export function validateActivityInput(input, { partial = false } = {}) {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new ActivityValidationError('Activity input must be an object.');
  }

  const allowedFields = ['sport', 'distanceKm', 'durationSeconds', 'startedAt', 'visibility'];
  for (const key of Object.keys(input)) {
    if (!allowedFields.includes(key)) {
      throw new ActivityValidationError(`Unknown activity field: ${key}.`);
    }
  }

  const hasField = (key) => Object.prototype.hasOwnProperty.call(input, key);
  const validated = {};

  if (hasField('sport')) {
    if (!['run', 'cycle', 'walk'].includes(input.sport)) {
      throw new ActivityValidationError('Sport must be one of run, cycle, walk.');
    }
    validated.sport = input.sport;
  } else if (!partial) {
    throw new ActivityValidationError('Sport is required.');
  }

  if (hasField('distanceKm')) {
    if (!Number.isFinite(input.distanceKm) || input.distanceKm <= 0) {
      throw new ActivityValidationError('Distance must be a positive number.');
    }
    validated.distanceKm = input.distanceKm;
  } else if (!partial) {
    throw new ActivityValidationError('Distance is required.');
  }

  if (hasField('durationSeconds')) {
    const duration = input.durationSeconds;
    if (!Number.isInteger(duration) || duration <= 0 || duration > 2147483647) {
      throw new ActivityValidationError('Duration must be a positive integer within the GraphQL Int range.');
    }
    validated.durationSeconds = duration;
  } else if (!partial) {
    throw new ActivityValidationError('Duration is required.');
  }

  if (hasField('startedAt')) {
    const date = input.startedAt;
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      throw new ActivityValidationError('Start date must be a valid Date.');
    }
    validated.startedAt = date;
  } else if (!partial) {
    throw new ActivityValidationError('Start date is required.');
  }

  if (hasField('visibility')) {
    if (!['public', 'private'].includes(input.visibility)) {
      throw new ActivityValidationError('Visibility must be public or private.');
    }
    validated.visibility = input.visibility;
  } else if (!partial) {
    validated.visibility = 'private';
  }

  if (partial) {
    if (Object.keys(validated).length === 0) {
      throw new ActivityValidationError('Provide at least one activity field.');
    }
    if (hasField('distanceKm') && hasField('durationSeconds')) {
      calculateAveragePaceSecondsPerKm(validated.durationSeconds, validated.distanceKm);
    }
    return validated;
  }

  calculateAveragePaceSecondsPerKm(validated.durationSeconds, validated.distanceKm);
  return validated;
}

export async function createActivity(userId, input) {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new ActivityValidationError('User ID must be a positive integer.');
  }

  const validated = validateActivityInput(input);

  return Activity.create({ ...validated, userId });
}
