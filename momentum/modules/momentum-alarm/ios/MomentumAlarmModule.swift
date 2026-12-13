import ExpoModulesCore
import Foundation
import SwiftUI
#if canImport(AlarmKit)
import AlarmKit
import ActivityKit
#endif

#if canImport(AlarmKit)
@available(iOS 26.0, *)
struct MomentumAlarmMetadata: AlarmMetadata {}
#endif

internal class AlarmUnsupportedException: Exception {
  override var reason: String {
    "AlarmKit needs iOS 26 or later"
  }
}

public class MomentumAlarmModule: Module {
  public func definition() -> ModuleDefinition {
    Name("MomentumAlarm")

    Function("isSupported") { () -> Bool in
      if #available(iOS 26.0, *) {
        return true
      }
      return false
    }

    AsyncFunction("requestAuthorization") { () async throws -> String in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        let state = try await AlarmManager.shared.requestAuthorization()
        switch state {
        case .authorized: return "authorized"
        case .denied: return "denied"
        default: return "notDetermined"
        }
      }
      #endif
      return "unsupported"
    }

    AsyncFunction("scheduleAt") { (epochMs: Double, title: String, gentle: Bool) async throws -> String in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        let id = UUID()
        let date = Date(timeIntervalSince1970: epochMs / 1000)
        let stopButton = AlarmButton(
          text: LocalizedStringResource(stringLiteral: "Stop"),
          textColor: Color.white,
          systemImageName: "stop.circle"
        )
        let alert = AlarmPresentation.Alert(
          title: LocalizedStringResource(stringLiteral: title),
          stopButton: stopButton,
          secondaryButton: nil,
          secondaryButtonBehavior: nil
        )
        let attributes = AlarmAttributes<MomentumAlarmMetadata>(
          presentation: AlarmPresentation(alert: alert),
          metadata: MomentumAlarmMetadata(),
          tintColor: Color(red: 1.0, green: 0.48, blue: 0.24)
        )
        let sound: AlertConfiguration.AlertSound = gentle ? .named("momentum_wake.caf") : .default
        let config = AlarmManager.AlarmConfiguration<MomentumAlarmMetadata>(
          countdownDuration: nil,
          schedule: Alarm.Schedule.fixed(date),
          attributes: attributes,
          stopIntent: nil,
          secondaryIntent: nil,
          sound: sound
        )
        _ = try await AlarmManager.shared.schedule(id: id, configuration: config)
        return id.uuidString
      }
      #endif
      throw AlarmUnsupportedException()
    }

    Function("cancel") { (id: String) in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        if let uuid = UUID(uuidString: id) {
          try? AlarmManager.shared.cancel(id: uuid)
        }
      }
      #endif
    }

    Function("cancelAll") { () in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        let alarms = (try? AlarmManager.shared.alarms) ?? []
        for alarm in alarms {
          try? AlarmManager.shared.cancel(id: alarm.id)
        }
      }
      #endif
    }

    Function("scheduledCount") { () -> Int in
      #if canImport(AlarmKit)
      if #available(iOS 26.0, *) {
        return ((try? AlarmManager.shared.alarms) ?? []).count
      }
      #endif
      return 0
    }
  }
}
