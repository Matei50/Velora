import { GraphQLError } from 'graphql';

export function requireAuth(context) {
  if (!context.currentUser) {
    throw new GraphQLError('You must be logged in.', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }

  return context.currentUser;
}


export function requireRole(context, requiredRole) {
  const user = requireAuth(context);

  if (user.role !== requiredRole) {
    throw new GraphQLError('You do not have permission to perform this action.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }

  return user;
}


export function requireOwner(context, ownerId   ) {
  const user = requireAuth(context);

  if (user.id !== ownerId) {
    throw new GraphQLError('You do not own this resource.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }

  return user;
}