import { GraphQLEnumType } from 'graphql';

const VisibilityType = new GraphQLEnumType({
  name: 'VisibilityType',
  values: {
    PUBLIC: { value: 'public' },
    PRIVATE: { value: 'private' },
  },
});

export default VisibilityType;
