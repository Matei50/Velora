export class GraphQLRequestError extends Error {
  constructor(message, { code, status } = {}) {
    super(message);
    this.name = 'GraphQLRequestError';
    this.code = code;
    this.status = status;
  }
}

const unauthenticatedListeners = new Set();

export function onUnauthenticated(listener) {
  unauthenticatedListeners.add(listener);
  return () => unauthenticatedListeners.delete(listener);
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export async function requestGraphQL({ query, variables = {}, operationName, token }) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  let text;

  try {
    response = await fetch('/graphql', {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables, operationName }),
    });
    text = await response.text();
  } catch {
    throw new GraphQLRequestError('Could not reach the server. Please try again.', {
      code: 'NETWORK_ERROR',
    });
  }

  const { status } = response;
  const result = parseJson(text);

  // GraphQL errors can also arrive with HTTP 200
  if (Array.isArray(result?.errors) && result.errors.length > 0) {
    const [error] = result.errors;
    const code = error?.extensions?.code ?? 'GRAPHQL_ERROR';

    if (token && code === 'UNAUTHENTICATED') {
      unauthenticatedListeners.forEach((listener) => listener(token));
    }

    throw new GraphQLRequestError(error?.message ?? 'The request failed.', { code, status });
  }

  if (!response.ok) {
    throw new GraphQLRequestError(`The server returned an error (HTTP ${status}).`, {
      code: 'HTTP_ERROR',
      status,
    });
  }

  if (!result?.data) {
    throw new GraphQLRequestError('The server returned an invalid response.', {
      code: 'INVALID_RESPONSE',
      status,
    });
  }

  return result.data;
}
