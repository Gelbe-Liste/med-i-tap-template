export type TrackingValue = string | number | boolean | string[] | number[] | boolean[] | null | undefined;
export type TrackingProperties = Record<string, TrackingValue>;
export declare function initPosthogTracking(context?: TrackingProperties): void;
export declare function setPosthogTrackingContext(context?: TrackingProperties): void;
export declare function sendToPosthog(eventName: string, properties?: TrackingProperties): void;
export declare function setPosthogConsent(consented: boolean): void;

export interface PosthogTransportStatus {
  event: string;
  status: string;
  code: number | null;
  at: string | null;
  serverInfo: string;
}
export interface PosthogDiagnosticsState {
  enabled: boolean;
  tokenConfigured: boolean;
  consent: boolean;
  transport: string;
  tokenHint: string;
  environment: string;
  attemptedCount: number;
  acceptedCount: number;
  lastTransport: PosthogTransportStatus;
}
export declare function getPosthogDiagnostics(): PosthogDiagnosticsState;
