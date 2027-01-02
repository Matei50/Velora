import {
  GraphQLFloat,
  GraphQLInputObjectType,
  GraphQLInt,
} from 'graphql';
import SportType from '../types/sportType.js';
import VisibilityType from '../types/visibilityType.js';
import DateTimeType from '../types/dateTimeType.js';

const updateActivityInput = new GraphQLInputObjectType({
  name: 'UpdateActivityInput',
  fields: {
    sport: { type: SportType },
    distanceKm: { type: GraphQLFloat },
    durationSeconds: { type: GraphQLInt },
    startedAt: { type: DateTimeType },
    visibility: { type: VisibilityType },
  },
});

export default updateActivityInput;
