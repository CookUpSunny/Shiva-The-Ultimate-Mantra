module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          root: ["./"],
          alias: {
            "@": "./client",
            "@shared": "./shared",
          },
          extensions: [".ios.js", ".android.js", ".js", ".ts", ".tsx", ".json"],
        },
      ],
      // Compiles 'use gpu' TypeScript into WGSL shaders (TypeGPU).
      "unplugin-typegpu/babel",
      "react-native-reanimated/plugin",
    ],
  };
};
