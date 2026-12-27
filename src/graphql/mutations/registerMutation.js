import { GraphQLNonNull, GraphQLError } from 'graphql';
import { UniqueConstraintError, ValidationError } from 'sequelize';
import registerInput from '../inputs/registerInput.js';
import UserType from '../types/userType.js';
import { register, InvalidRegistrationError } from '../../services/authService.js';

const registerMutation = {
  type: new GraphQLNonNull(UserType),
  args: {
    input: { type: new GraphQLNonNull(registerInput) },
  },
  resolve: async (_, args) => {
    try {
      return await register(args.input);
    } 
    catch (error) {
      if (error instanceof UniqueConstraintError &&
          error.errors.some(item => item.path === 'email')) {
        throw new GraphQLError('This email address is already in use.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      if (error instanceof InvalidRegistrationError) {
        throw new GraphQLError(error.message, {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      if (error instanceof ValidationError) {
        throw new GraphQLError('Please check your registration details.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      console.error('Registration failed:', error.name);
      
      throw new GraphQLError('Unable to register.', {
        extensions: { code: 'INTERNAL_SERVER_ERROR' },
      });
    }
  },
};

export default registerMutation;