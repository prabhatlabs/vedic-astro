export type ApiBindings = {
  FREEAI_API_KEY?: string;
  LLM_MODEL?: string;
  LLM_FALLBACK_MODEL?: string;
};

export type ApiEnv = {
  Bindings: ApiBindings;
};

export type FetchImpl = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export type ApiOptions = {
  fetchImpl?: FetchImpl;
  cacheSize?: number;
};
