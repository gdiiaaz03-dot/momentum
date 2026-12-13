import { requireOptionalNativeModule } from 'expo-modules-core';

type NativeAlarm = {
  isSupported(): boolean;
  requestAuthorization(): Promise<'authorized' | 'denied' | 'notDetermined' | 'unsupported'>;
  scheduleAt(epochMs: number, title: string, gentle: boolean): Promise<string>;
  cancel(id: string): void;
  cancelAll(): void;
  scheduledCount(): number;
};

// Optional so the JS still loads in Expo Go or on web (alarm features become no-ops).
const native = requireOptionalNativeModule<NativeAlarm>('MomentumAlarm');

export const AlarmNative = {
  available: () => !!native && native.isSupported(),
  requestAuthorization: async () => (native ? native.requestAuthorization() : 'unsupported'),
  scheduleAt: async (d: Date, title: string, gentle: boolean) => (native ? native.scheduleAt(d.getTime(), title, gentle) : null),
  cancel: (id: string) => native?.cancel(id),
  cancelAll: () => native?.cancelAll(),
  scheduledCount: () => native?.scheduledCount() ?? 0,
};
