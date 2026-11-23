// Pluggable capability configuration (platform-architecture §6: ports & adapters).
// Each capability is optional per tenant; a tenant enables the ones it needs and picks a
// provider. Credentials are NOT stored here — they live in a vault referenced by the tenant
// record (security §7). This config only records whether a capability is on and which
// adapter backs it.

export const MESSAGING_PROVIDERS = ['whatsapp', 'sms', 'email'] as const;
export type MessagingProvider = (typeof MESSAGING_PROVIDERS)[number];

export const PAYMENT_PROVIDERS = ['razorpay', 'stripe'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const SOCIAL_PROVIDERS = ['instagram', 'youtube'] as const;
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const AI_PROVIDERS = ['openai', 'anthropic', 'gemini'] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

/** Config for a single capability: whether it is on and which adapter serves it. */
export interface IntegrationConfig<TProvider extends string> {
  enabled: boolean;
  provider: TProvider;
}

/** The capability configuration block of a tenant manifest. */
export interface IntegrationsConfig {
  messaging?: IntegrationConfig<MessagingProvider>;
  payments?: IntegrationConfig<PaymentProvider>;
  social?: IntegrationConfig<SocialProvider>;
  ai?: IntegrationConfig<AiProvider>;
}
