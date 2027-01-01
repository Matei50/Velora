import {
  GraphQLFloat,
  GraphQLInputObjectType,
  GraphQLInt,
  GraphQLNonNull,
} from 'graphql';
import SportType from '../types/sportType.js';
import VisibilityType from '../types/visibilityType.js';
import DateTimeType from '../types/dateTimeType.js';

const createActivityInput = new GraphQLInputObjectType({
  name: 'CreateActivityInput',
  fields: {
    sport: { type: new GraphQLNonNull(SportType) },
    distanceKm: { type: new GraphQLNonNull(GraphQLFloat) },
    durationSeconds: { type: new GraphQLNonNull(GraphQLInt) },
    startedAt: { type: new GraphQLNonNull(DateTimeType) },
    visibility: { type: VisibilityType },
  },
});

export default createActivityInput;
