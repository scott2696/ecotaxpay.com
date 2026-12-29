const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expo,
  { ignores: ["dist/*", "scripts/*"] },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "import/namespace": "off", // TypeScript checks this, and the rule misses names Expo re-exports
      "react-hooks/set-state-in-effect": "off", // used on purpose: lock on return, new login token, recalculating a quote
      "react-hooks/purity": "off", // "days left" reads today's date
    },
  },
]);
