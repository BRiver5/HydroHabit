module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // react-native-worklets/plugin must be listed last (powers Reanimated 4).
    plugins: ['react-native-worklets/plugin'],
    // React Native's geometry web APIs (e.g. DOMRectReadOnly.js, pulled in by
    // react-native-svg) use `#private` class fields that this Hermes compiler
    // rejects. Downlevel them — but ONLY for react-native's own `src/private`
    // sources, so no other dependency's class semantics are altered (a global
    // transform breaks libs like event-target-shim's read-only Event constants).
    overrides: [
      {
        test: /node_modules[\\/]react-native[\\/]src[\\/]private[\\/]/,
        plugins: [
          '@babel/plugin-transform-private-methods',
          '@babel/plugin-transform-private-property-in-object',
          '@babel/plugin-transform-class-properties',
        ],
      },
    ],
  };
};
