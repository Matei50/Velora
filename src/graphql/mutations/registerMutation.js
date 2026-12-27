import { GraphQLNonNull } from 'graphql';
import registerInput from '../inputs/registerInput.js';
import UserType from '../types/userType.js';
import { register } from '../../services/authService.js';

const registerMutation = {
  type: new GraphQLNonNull(UserType),
  args: {
    input: { type: new GraphQLNonNull(registerInput) },
  },
  resolve: (_, args) => register(args.input),
};

export default registerMutation;