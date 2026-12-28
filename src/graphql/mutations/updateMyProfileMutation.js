import { GraphQLNonNull, GraphQLError } from 'graphql';
import { requireAuth } from '../../auth/guards.js';
import { updateMyProfile } from '../../services/profileService.js';
import profileInput from '../inputs/profileInput.js';
import UserProfileType from '../types/userProfileType.js';

const updateMyProfileMutation = {
  type: new GraphQLNonNull(UserProfileType),
  args: {
    input: { type: new GraphQLNonNull(profileInput) },
  },
  resolve: async (_, { input }, context) => {
    const user = requireAuth(context);

    if (Object.keys(input).length === 0 || ('displayName' in input && !input.displayName?.trim())) {
      throw new GraphQLError('Provide at least one field and a valid display name if included.', {
        extensions: { code: 'BAD_USER_INPUT' },
      });
    }

    const profile = await updateMyProfile(user.id, input);

    if (!profile) {
      throw new GraphQLError('Profile not found.', {
        extensions: { code: 'NOT_FOUND' },
      });
    }

    return profile;
  },
};

export default updateMyProfileMutation;