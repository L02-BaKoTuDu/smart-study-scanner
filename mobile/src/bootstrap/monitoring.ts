import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';
import { monitoringPolicy } from '../core/infrastructure/monitoring/monitoringPolicy';
import { createEntryMonitoring } from './createEntryMonitoring';

const policy=monitoringPolicy({
  mode:process.env.EXPO_PUBLIC_APP_ENV || (__DEV__ ? 'development' : 'production'),
  dsn:process.env.EXPO_PUBLIC_SENTRY_DSN,
  consent:process.env.EXPO_PUBLIC_MONITORING_CONSENT==='true',
  // These are unresolved technical gates, not public environment overrides.
  privacyReady:false, accountReady:false,
  automated:process.env.NODE_ENV==='test' || Constants.expoConfig?.extra?.automatedBuild===true ||
    Constants.expoConfig?.extra?.verificationMode==='debug-only' || Constants.expoConfig?.android?.package==='com.smartstudyscanner.mobile.test',
});
// One immutable entry scope, consumed only at the root and explicitly injected.
// PR18 must verify final wire fields/account policy before this gate can change.
export const appMonitoring=createEntryMonitoring(policy,false,Sentry);
