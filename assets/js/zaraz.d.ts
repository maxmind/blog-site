// The Zaraz web API that Cloudflare injects into each page. It is undefined
// when Zaraz does not load.
declare const zaraz:
  | {
      // The consent methods are undefined until Zaraz finishes loading.
      consent?: {
        APIReady: boolean;
        getAll: () => Record<string, boolean>;
        sendQueuedEvents: () => void;
      };
      showConsentModal?: () => void;
      track: (
        eventName: string,
        properties?: Record<string, string>
      ) => Promise<void>;
    }
  | undefined;
