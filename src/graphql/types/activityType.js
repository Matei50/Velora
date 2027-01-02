import {
  GraphQLFloat,
  GraphQLID,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
} from 'graphql';
import SportType from './sportType.js';
import VisibilityType from './visibilityType.js';
import DateTimeType from './dateTimeType.js';
import PublicUserType from './publicUserType.js';
import { calculateAveragePaceSecondsPerKm } from '../../services/activityService.js';

const ActivityType = new GraphQLObjectType({
  name: 'Activity',
  fields: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    sport: { type: new GraphQLNonNull(SportType) },
    distanceKm: { type: new GraphQLNonNull(GraphQLFloat) },
    durationSeconds: { type: new GraphQLNonNull(GraphQLInt) },
    startedAt: { type: new GraphQLNonNull(DateTimeType) },
    visibility: { type: new GraphQLNonNull(VisibilityType) },
    averagePaceSecondsPerKm: {
      type: new GraphQLNonNull(GraphQLFloat),
      resolve: (activity) =>
        calculateAveragePaceSecondsPerKm(activity.durationSeconds, activity.distanceKm),
    },
    author: {
      type: PublicUserType,
      resolve: (activity, _, context) =>
        context.loaders.userByIdLoader.load(activity.userId),
    },
  },
});

export default ActivityType;
