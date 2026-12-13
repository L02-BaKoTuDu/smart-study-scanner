export type MonitoringMode = 'development' | 'automated' | 'fake' | 'monitoring-verification' | 'evaluation' | 'production';
export type MonitoringPolicy = { readonly enabled: boolean; readonly mode: MonitoringMode | 'unknown'; readonly environment: string; readonly dsn: string };
/** DSN alone never grants consent, collection readiness or a real runtime. */
export function monitoringPolicy(input: { mode: string; dsn?: string; consent: boolean; privacyReady: boolean; accountReady: boolean; automated: boolean }): MonitoringPolicy {
  const real=['monitoring-verification','evaluation','production'].includes(input.mode);
  const known=real || ['development','automated','fake'].includes(input.mode);
  const dsn=typeof input.dsn==='string' ? input.dsn.trim() : '';
  return Object.freeze({ mode:known ? input.mode as MonitoringMode : 'unknown', environment:input.mode,
    enabled:real && input.automated===false && !!dsn && input.consent===true && input.privacyReady===true && input.accountReady===true,dsn });
}
