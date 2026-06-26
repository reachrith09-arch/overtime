const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("node:path");

const config = getDefaultConfig(__dirname);

// pnpm hoisted installs: ensure Metro resolves packages from project root
config.resolver.unstable_enableSymlinks = true;
config.watchFolders = [path.resolve(__dirname, "node_modules")];

module.exports = withNativeWind(config, { input: "./global.css" });
