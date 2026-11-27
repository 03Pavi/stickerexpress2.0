const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// The API routes (src/app/api, src/server) run on the server and use firebase-admin, which is Node-only.
// Metro would otherwise resolve it with the React Native / browser export conditions and fail.
// Only these server packages get Node's resolution. The app's Firebase client SDK is unchanged.
const NODE_ONLY = /^(firebase-admin|@google-cloud\/|google-gax|google-auth-library|gcp-metadata|gaxios|@grpc\/|protobufjs|jws|jwa|node-forge|teeny-request|retry-request)/;

const upstream = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (NODE_ONLY.test(moduleName)) {
    return context.resolveRequest(
      { ...context, unstable_conditionNames: ['node', 'require', 'default'] },
      moduleName,
      platform,
    );
  }
  return upstream
    ? upstream(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
