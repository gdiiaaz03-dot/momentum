// Keeps the app signable with a free Apple ID (Xcode "Personal Team").
// Momentum only uses local notifications, so push entitlements are removed.
// Set MOMENTUM_NO_HEALTHKIT=1 before prebuild to drop HealthKit if your
// signing account rejects it.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = function withMomentumSigning(config) {
  return withEntitlementsPlist(config, mod => {
    delete mod.modResults['aps-environment'];
    delete mod.modResults['com.apple.developer.healthkit.background-delivery'];
    if (process.env.MOMENTUM_NO_HEALTHKIT === '1') {
      delete mod.modResults['com.apple.developer.healthkit'];
      delete mod.modResults['com.apple.developer.healthkit.access'];
    }
    return mod;
  });
};
