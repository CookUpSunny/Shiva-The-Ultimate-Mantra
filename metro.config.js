const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Exclude transient Replit directories that Metro watches and then crashes on
// when the platform deletes them mid-session.
config.watchFolders = (config.watchFolders ?? []).filter(
  (f) => !f.includes(".local")
);

// Tell Metro not to watch anything inside .local at all
config.resolver = config.resolver ?? {};
config.resolver.blockList = [
  /.*\/\.local\/.*/,
  ...(Array.isArray(config.resolver.blockList)
    ? config.resolver.blockList
    : config.resolver.blockList
    ? [config.resolver.blockList]
    : []),
];

module.exports = config;
