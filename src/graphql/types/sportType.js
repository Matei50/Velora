import { GraphQLEnumType } from 'graphql';

const SportType = new GraphQLEnumType({
  name: 'SportType',
  values: {
    RUN: { value: 'run' },
    CYCLE: { value: 'cycle' },
    WALK: { value: 'walk' },
  },
});

export default SportType;
