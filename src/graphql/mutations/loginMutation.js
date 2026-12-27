import loginInput from '../inputs/loginInput.js';
import LoginPayloadType from '../types/loginPayloadType.js';
import { GraphQLNonNull, GraphQLError } from 'graphql';
import { login, InvalidCredentialsError } from '../../services/authService.js';

const loginMutation = {
  type: new GraphQLNonNull(LoginPayloadType),
  args: {
    input: { type: new GraphQLNonNull(loginInput) },
  },
  resolve: async (_, args) => {
    try {
        return await login(args.input);
    } 
    catch (error) {
        if (error instanceof InvalidCredentialsError) {
            throw new GraphQLError(error.message, {
                extensions: { code: 'UNAUTHENTICATED' },
            });
        }

        console.error('Login failed:', error.name);

        throw new GraphQLError('Unable to log in.', { extensions: { code: 'INTERNAL_SERVER_ERROR' },});
        }
    },
};

export default loginMutation;