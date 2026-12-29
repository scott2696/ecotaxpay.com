// The app shares the website's translations and formatting code (../src), so there is one version of each.
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, "../src")];
// Shared files never use a package, but if one ever did it must come from the app, not from the website.
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];
config.resolver.disableHierarchicalLookup = false;
module.exports = config;
