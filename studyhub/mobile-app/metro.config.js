const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Fix: Axios and other libraries try to import Node.js built-ins.
// We stub them out so Metro bundler doesn't crash in React Native.
config.resolver.extraNodeModules = {
    crypto: require.resolve('./shims/empty.js'),
    stream: require.resolve('./shims/empty.js'),
    http: require.resolve('./shims/empty.js'),
    https: require.resolve('./shims/empty.js'),
    net: require.resolve('./shims/empty.js'),
    tls: require.resolve('./shims/empty.js'),
    zlib: require.resolve('./shims/empty.js'),
    path: require.resolve('./shims/empty.js'),
    fs: require.resolve('./shims/empty.js'),
    os: require.resolve('./shims/empty.js'),
};

module.exports = config;
