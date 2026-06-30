export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? "",
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "",
  checkoutUrl: import.meta.env.VITE_CHECKOUT_URL ?? "",
  supportWhatsapp: import.meta.env.VITE_SUPPORT_WHATSAPP ?? "",
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL ?? "",
  publicDomain: import.meta.env.VITE_PUBLIC_DOMAIN ?? "",
};

export function openCheckout() {
  if (!env.checkoutUrl) {
    alert("Link de checkout não configurado. Defina VITE_CHECKOUT_URL na Netlify.");
    return;
  }
  window.open(env.checkoutUrl, "_blank", "noopener,noreferrer");
}

export function supportHref() {
  return env.supportWhatsapp || (env.supportEmail ? `mailto:${env.supportEmail}` : "#");
}
