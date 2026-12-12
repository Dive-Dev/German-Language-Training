// DeutschWeg Static GitHub Pages Configuration
// Scaled for 10,000+ concurrent learners via static CDN + client-side auth/CEFR storage.
window.DEUTSCHWEG_CONFIG = {
  // Optional: SMS OTP webhook URL if connecting an external SMS provider (e.g. Twilio/Cloudflare Worker).
  // When empty, OTP codes are shown in the built-in SMS verification preview box.
  smsOtpWebhookUrl: '',

  // Optional: Cloud progress sync endpoint (e.g. Cloudflare Worker + KV/D1 or Supabase Edge Function).
  remoteSyncUrl: '',
};
