Pod::Spec.new do |s|
  s.name           = 'MomentumAlarm'
  s.version        = '1.0.0'
  s.summary        = 'AlarmKit wrapper for Momentum'
  s.description    = 'Schedules and cancels AlarmKit alarms for the Momentum app'
  s.author         = 'Glenda'
  s.homepage       = 'https://example.com'
  s.license        = 'MIT'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'SWIFT_COMPILATION_MODE' => 'wholemodule' }
  s.source_files = '**/*.{h,m,swift}'
  # The gentle wake sound is copied into the main app bundle so AlarmKit can find it by name.
  s.resources = ['sounds/*.caf']
end
