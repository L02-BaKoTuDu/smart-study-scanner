import type { ReactNativeOptions } from '@sentry/react-native';
import type { ComponentType, PropsWithChildren } from 'react';
import type { Telemetry } from '../core/contracts/telemetry';
import type { MonitoringPolicy } from '../core/infrastructure/monitoring/monitoringPolicy';
import { noopTelemetry } from '../core/infrastructure/monitoring/NoopTelemetry';
import { SentryTelemetry, type ManualLogger } from '../core/infrastructure/monitoring/SentryTelemetry';
import { makePrivateLogTransport } from '../core/infrastructure/monitoring/privateLogTransport';
import { filterManualLog } from '../core/infrastructure/monitoring/filterManualLog';

type Root = ComponentType<PropsWithChildren>;
export type EntryMonitoring = { readonly telemetry: Telemetry; readonly wrapRoot: (component: Root) => Root };
export interface EntrySdk {
  init(options:ReactNativeOptions):void;
  getClient(): { getOptions():{ release?:string }; getSdkMetadata():{ sdk?:{ name?:string; version?:string } } | undefined } | undefined;
  logger:ManualLogger;
  /** Explicit platform request port; controlled wire audit uses a local capture before any upload. */
  readonly transportRequest?: typeof fetch;
  wrap(component:Root,options:{ touchEventBoundaryProps:{ maxComponentTreeSize:number; enableRageTapDetection:boolean; extractTextFromChildren:boolean } }):Root;
}
const noop: EntryMonitoring=Object.freeze({ telemetry:noopTelemetry,wrapRoot:(component: Root) => component });

export function createEntryMonitoring(policy: MonitoringPolicy, wireVerified: boolean, sdk: EntrySdk, identity?:{release:string;dist:string}): EntryMonitoring {
  if (!policy.enabled || !wireVerified) return noop;
  try {
    sdk.init({ dsn:policy.dsn,environment:policy.environment,...(identity?{release:identity.release,dist:identity.dist}:{}),sendDefaultPii:false,
      enableNative:false,enableNativeNagger:false,sendClientReports:false,
      enableAutoSessionTracking:false,enableAutoPerformanceTracing:false,enableUserInteractionTracing:false,
      enableCaptureFailedRequests:false,enableLogs:true,logsOrigin:'js',enableAutoConsoleLogs:false,
      attachScreenshot:false,attachViewHierarchy:false,tracePropagationTargets:[],maxBreadcrumbs:0,beforeBreadcrumb:() => null,
      integrations:(defaults) => defaults.filter((integration) => !['Breadcrumbs','HttpContext','ConsoleLogs','NativeLogs'].includes(integration.name)),
      beforeSend(event) { delete event.user; delete event.request; delete event.extra; delete event.breadcrumbs; return event; },
      transport: options => makePrivateLogTransport(options,() => {
        const client=sdk.getClient(),release=client?.getOptions().release,metadata=client?.getSdkMetadata()?.sdk;
        return release && metadata?.name && metadata.version ? {environment:policy.environment,release,sdkName:metadata.name,sdkVersion:metadata.version} : null;
      },sdk.transportRequest),
      beforeSendLog(log) {
        try {
          const client=sdk.getClient(), release=client?.getOptions().release, metadata=client?.getSdkMetadata()?.sdk;
          if (typeof release!=='string' || !metadata?.name || !metadata.version) return null;
          return filterManualLog(log,{ environment:policy.environment,release,sdkName:metadata.name,sdkVersion:metadata.version });
        } catch { return null; }
      },
    });
    if (!sdk.getClient()) return noop;
    return Object.freeze({ telemetry:new SentryTelemetry(sdk.logger),wrapRoot:(component: Root): Root => {
      try { return sdk.wrap(component,{ touchEventBoundaryProps:{ maxComponentTreeSize:0,enableRageTapDetection:false,extractTextFromChildren:false } }); }
      catch { return component; }
    } });
  } catch { return noop; }
}
