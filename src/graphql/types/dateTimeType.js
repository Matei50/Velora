import { GraphQLScalarType, GraphQLError, Kind } from 'graphql';

const DATE_TIME_PATTERN =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?Z$/;

function parseDateTime(value) {
  if (typeof value !== 'string') {
    throw new GraphQLError('DateTime must be an ISO 8601 UTC string.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  const match = value.match(DATE_TIME_PATTERN);

  if (!match) {
    throw new GraphQLError('DateTime must use YYYY-MM-DDTHH:mm:ss(.sss)Z.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  const isLeapYear =
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth[month - 1] ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    throw new GraphQLError('DateTime is not a valid calendar date.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new GraphQLError('DateTime is not a valid date.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  return date;
}

const DateTimeType = new GraphQLScalarType({
  name: 'DateTime',
  parseValue: (value) => parseDateTime(value),
  parseLiteral: (ast) => {
    if (ast.kind !== Kind.STRING) {
      throw new GraphQLError('DateTime literal must be a string.', {
        extensions: { code: 'BAD_USER_INPUT' },
      });
    }

    return parseDateTime(ast.value);
  },
  serialize: (value) => {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
      throw new GraphQLError('DateTime must serialize a valid Date.', {
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      });
    }

    const year = value.getUTCFullYear();

    if (year < 1 || year > 9999) {
      throw new GraphQLError('DateTime year must be between 0001 and 9999.', {
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      });
    }

    return value.toISOString();
  },
});

export default DateTimeType;
