import { requestGraphQL } from './client.js';

const REGISTER_MUTATION = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      id
      email
      role
    }
  }
`;

const LOGIN_MUTATION = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      token
    }
  }
`;

const ME_QUERY = `
  query Me {
    me {
      id
      email
      role
      profile {
        displayName
        bio
        imageUrl
        city
      }
    }
  }
`;

export async function register(input) {
  const data = await requestGraphQL({
    query: REGISTER_MUTATION,
    variables: { input },
    operationName: 'Register',
  });

  return data.register;
}

export async function login(input) {
  const data = await requestGraphQL({
    query: LOGIN_MUTATION,
    variables: { input },
    operationName: 'Login',
  });

  return data.login.token;
}

export async function getMe(token) {
  const data = await requestGraphQL({
    query: ME_QUERY,
    operationName: 'Me',
    token,
  });

  return data.me;
}
