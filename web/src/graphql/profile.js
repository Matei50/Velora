import { requestGraphQL } from './client.js';

const UPDATE_MY_PROFILE_MUTATION = `
  mutation UpdateMyProfile($input: ProfileInput!) {
    updateMyProfile(input: $input) {
      displayName
      bio
      imageUrl
      city
    }
  }
`;

const PERSON_FIELDS = `
  id
  profile {
    displayName
    bio
    imageUrl
    city
  }
`;

const MY_FOLLOWERS_QUERY = `query MyFollowers { myFollowers { ${PERSON_FIELDS} } }`;

const MY_FOLLOWING_QUERY = `query MyFollowing { myFollowing { ${PERSON_FIELDS} } }`;

const FOLLOW_USER_MUTATION = `
  mutation FollowUser($targetUserId: ID!) {
    followUser(targetUserId: $targetUserId)
  }
`;

const UNFOLLOW_USER_MUTATION = `
  mutation UnfollowUser($targetUserId: ID!) {
    unfollowUser(targetUserId: $targetUserId)
  }
`;

export async function updateMyProfile(input, token) {
  const data = await requestGraphQL({
    query: UPDATE_MY_PROFILE_MUTATION,
    variables: { input },
    operationName: 'UpdateMyProfile',
    token,
  });

  return data.updateMyProfile;
}

export async function getMyFollowers(token) {
  const data = await requestGraphQL({
    query: MY_FOLLOWERS_QUERY,
    operationName: 'MyFollowers',
    token,
  });

  return data.myFollowers;
}

export async function getMyFollowing(token) {
  const data = await requestGraphQL({
    query: MY_FOLLOWING_QUERY,
    operationName: 'MyFollowing',
    token,
  });

  return data.myFollowing;
}

export async function followUser(targetUserId, token) {
  const data = await requestGraphQL({
    query: FOLLOW_USER_MUTATION,
    variables: { targetUserId },
    operationName: 'FollowUser',
    token,
  });

  return data.followUser;
}

export async function unfollowUser(targetUserId, token) {
  const data = await requestGraphQL({
    query: UNFOLLOW_USER_MUTATION,
    variables: { targetUserId },
    operationName: 'UnfollowUser',
    token,
  });

  return data.unfollowUser;
}
