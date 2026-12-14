const { withGradleProperties } = require('expo/config-plugins');

/** Still-image acquisition only: exclude the SDK's optional document-scanner runtime. */
module.exports = function withStillCamera(config) {
  return withGradleProperties(config, (mod) => {
    const key = 'expo.camera.document-scanner-enabled';
    mod.modResults = mod.modResults.filter((entry) => entry.key !== key);
    mod.modResults.push({ type: 'property', key, value: 'false' });
    return mod;
  });
};
