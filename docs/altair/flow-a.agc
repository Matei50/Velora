{
  "version": 1,
  "type": "collection",
  "title": "Velora – Flow A",
  "queries": [
    {
      "version": 1,
      "type": "window",
      "query": "mutation Register($input: RegisterInput!) {\n  register(input: $input) {\n    id\n    email\n    role\n  }\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{\n  \"input\": {\n    \"email\": \"alex.flow-a@example.test\",\n    \"password\": \"LocalFlowA123!\",\n    \"displayName\": \"Alex\"\n  }\n}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "01 - Register",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "3f2a7904-214e-476b-a106-19229b82ad28",
      "created_at": 1798571551577,
      "updated_at": 1798571551577
    },
    {
      "version": 1,
      "type": "window",
      "query": "mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    token\n  }\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{\n  \"input\": {\n    \"email\": \"alex.flow-a@example.test\",\n    \"password\": \"LocalFlowA123!\"\n  }\n}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "02 - Login - Alex",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "a66659de-a3d1-4506-8799-b19192cb273b",
      "created_at": 1798571551578,
      "updated_at": 1798571551578
    },
    {
      "version": 1,
      "type": "window",
      "query": "mutation UpdateMyProfile($input: ProfileInput!) {\n  updateMyProfile(input: $input) {\n    displayName\n    city\n    bio\n    imageUrl\n  }\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{\n  \"input\": {\n    \"city\": \"Pitești\"\n  }\n}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "03 - UpdateMyProfile - Alex",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "3b0b0963-f705-4a8d-8cb1-cf687a271808",
      "created_at": 1798571551579,
      "updated_at": 1798571551579,
      "authorizationType": "bearer",
      "authorizationData": {
        "token": ""
      }
    },
    {
      "version": 1,
      "type": "window",
      "query": "mutation Login($input: LoginInput!) {\n  login(input: $input) {\n    token\n  }\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{\n  \"input\": {\n    \"email\": \"runner1@velora.test\",\n    \"password\": \"RunnerDemoV07!\"\n  }\n}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "04 - Login - runner",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "370962b4-9dfe-4527-aeac-38cdf4d034dd",
      "created_at": 1798571551580,
      "updated_at": 1798571551580
    },
    {
      "version": 1,
      "type": "window",
      "query": "query Me {\n  me {\n    id\n    email\n    role\n    profile {\n      displayName\n      city\n    }\n  }\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "05 - Me - runner",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "45d0c2f7-df32-4e51-a2bb-6cfa1f6a2130",
      "created_at": 1798571551581,
      "updated_at": 1798571551581,
      "authorizationType": "bearer",
      "authorizationData": {
        "token": ""
      }
    },
    {
      "version": 1,
      "type": "window",
      "query": "mutation FollowUser($targetUserId: ID!) {\n  followUser(targetUserId: $targetUserId)\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{\n  \"targetUserId\": \"<runner-id>\"\n}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "06 - FollowUser - Alex",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "77f6617d-a14f-4c0b-bf19-585500e059e8",
      "created_at": 1798571551582,
      "updated_at": 1798571551582,
      "authorizationType": "bearer",
      "authorizationData": {
        "token": ""
      }
    },
    {
      "version": 1,
      "type": "window",
      "query": "query MyFollowing {\n  myFollowing {\n    id\n    profile {\n      displayName\n      city\n    }\n  }\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "07 - MyFollowing - Alex",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "fdc48f7f-53db-4a1a-8582-6e6dd5957f21",
      "created_at": 1798571551583,
      "updated_at": 1798571551583,
      "authorizationType": "bearer",
      "authorizationData": {
        "token": ""
      }
    },
    {
      "version": 1,
      "type": "window",
      "query": "query MyFollowers {\n  myFollowers {\n    id\n    profile {\n      displayName\n    }\n  }\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "08 - MyFollowers - runner",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "1c035b44-8394-430e-89dd-90ecf42d0b93",
      "created_at": 1798571551584,
      "updated_at": 1798571551584,
      "authorizationType": "bearer",
      "authorizationData": {
        "token": ""
      }
    },
    {
      "version": 1,
      "type": "window",
      "query": "mutation UnfollowUser($targetUserId: ID!) {\n  unfollowUser(targetUserId: $targetUserId)\n}",
      "apiUrl": "http://localhost:3000/graphql",
      "variables": "{\n  \"targetUserId\": \"<runner-id>\"\n}",
      "subscriptionUrl": "",
      "subscriptionConnectionParams": "{}",
      "headers": [
        {
          "key": "",
          "value": "",
          "enabled": true
        }
      ],
      "windowName": "09 - UnfollowUser - Alex (optional)",
      "preRequestScript": "",
      "preRequestScriptEnabled": false,
      "postRequestScript": "",
      "postRequestScriptEnabled": false,
      "requestHandlerId": "http",
      "requestHandlerAdditionalParams": "{}",
      "subscriptionRequestHandlerId": "websocket",
      "subscriptionUseDefaultRequestHandler": false,
      "id": "310c46f0-7843-43d7-9d44-2c6dccd15958",
      "created_at": 1798571551585,
      "updated_at": 1798571551585,
      "authorizationType": "bearer",
      "authorizationData": {
        "token": ""
      }
    }
  ],
  "preRequest": {
    "script": "",
    "enabled": false
  },
  "postRequest": {
    "script": "",
    "enabled": false
  },
  "storageType": "local",
  "workspaceId": "local",
  "id": "583c56f8-e913-4fe9-b77d-02e39fb3a980",
  "created_at": 1798571551576,
  "updated_at": 1798571551576,
  "parentPath": "",
  "collections": []
}