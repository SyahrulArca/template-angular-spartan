// Define the type of the environment variables.
declare interface Env {
  readonly NODE_ENV: string;
  readonly NG_APP_ENV: string;
  readonly NG_APP_NAME: string;
  readonly NG_APP_API_URL: string;
  readonly NG_APP_ENABLE_DEBUG: string;
  readonly NG_APP_USE_SSO: string;
  readonly NG_APP_REDIRECT_SSO: string;
  readonly NG_APP_COOKIE_TENANT_KEY: string;
  readonly NG_APP_COOKIE_REFRESH_KEY: string;
  readonly NG_APP_AUTH_STORAGE: string;
  readonly NG_APP_AUTH_ACCESS_COOKIE_NAME: string;
  readonly NG_APP_AUTH_REFRESH_COOKIE_NAME: string;
  readonly NG_APP_AUTH_RESPONSE_ACCESS_KEY: string;
  readonly NG_APP_AUTH_RESPONSE_REFRESH_KEY: string;
}

declare interface ImportMeta {
  readonly env: Env;
}

declare const _NGX_ENV_: Env;

declare namespace NodeJS {
  export interface ProcessEnv extends Env {}
}
