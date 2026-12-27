// .db ships the café list. .wasm and the two headers are only for the browser preview of expo-sqlite.
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
for (const ext of ['db', 'wasm']) if (!config.resolver.assetExts.includes(ext)) config.resolver.assetExts.push(ext);
const before = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const next = before ? before(middleware, server) : middleware;
  return (req, res, done) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    return next(req, res, done);
  };
};
module.exports = config;
