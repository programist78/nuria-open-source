const { withPodfile } = require("@expo/config-plugins");

const modularPods = [
  ["TikTokBusinessSDK", ", '1.6.0'"],
  ["GoogleUtilities", ""],
  ["RecaptchaInterop", ""],
];

const postInstallMarker = "# Match the Expo app's minimum iOS deployment target.";
const postInstallSettings = String.raw`
    ${postInstallMarker}
    minimum_ios = Gem::Version.new(podfile_properties['ios.deploymentTarget'] || '15.1')
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |build_config|
        value = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if value && Gem::Version.correct?(value) && Gem::Version.new(value) < minimum_ios
          build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = minimum_ios.to_s
        end
      end
    end

    # Backport the initializer layout in RevenueCat 5.102.3 for Swift 6.4.
    paywall_color = installer.sandbox.root.join('RevenueCat', 'Sources', 'Paywalls', 'PaywallColor.swift')
    if paywall_color.file?
      before, private_constructors, after = paywall_color.read.partition("\n// MARK: - Private constructors\n")
      initializer = after[/\n    \/\/\/ "Designated" initializer\n    private init\(stringRepresentation: String, underlyingColor: \(any Sendable\)\?\) \{\n.*?\n    \}\n/m]
      struct_close = "\n}\n\n// MARK: - Public constructors"
      if initializer && before.include?(struct_close)
        updated = before.sub(struct_close, "#{initializer}#{struct_close}") + private_constructors + after.sub(initializer, "\n")
        mode = paywall_color.stat.mode & 0o777
        begin
          paywall_color.chmod(mode | 0o200)
          paywall_color.write(updated)
        ensure
          paywall_color.chmod(mode)
        end
      end
    end
`;

module.exports = function withIosBuildSettings(config) {
  return withPodfile(config, (config) => {
    let source = config.modResults.contents;
    const podLines = modularPods
      .filter(([name]) => !source.includes(`pod '${name}'`))
      .map(([name, version]) => `  pod '${name}'${version}, :modular_headers => true`);
    if (podLines.length > 0) {
      source = source.replace(/(use_expo_modules!\n)/, `$1${podLines.join("\n")}\n`);
    }

    if (!source.includes(postInstallMarker)) {
      const reactNativePostInstall = /(post_install do \|installer\|[\s\S]*?react_native_post_install\([\s\S]*?\n    \)\n)/;
      if (!reactNativePostInstall.test(source)) {
        throw new Error("Unable to find the React Native post-install hook.");
      }
      source = source.replace(reactNativePostInstall, `$1${postInstallSettings}`);
    }

    config.modResults.contents = source;
    return config;
  });
};
