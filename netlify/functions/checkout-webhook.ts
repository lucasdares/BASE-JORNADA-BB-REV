import { createClient, type SupabaseClient, type User as SupabaseAuthUser } from "@supabase/supabase-js";

type WebhookEvent = {
  httpMethod: string;
  headers: Record<string, string | undefined>;
  body: string | null;
  isBase64Encoded?: boolean;
};

type WebhookResponse = {
  statusCode: number;
  headers?: Record<string, string>;
  body: string;
};

type BuyerData = {
  name: string;
  email: string;
  phone: string;
  product: string;
  status: string;
  checkoutProvider: string;
  transactionId: string;
};

type PlayerRow = {
  id: string;
  slug: string;
  name: string;
  checkout_url: string | null;
  support_whatsapp: string | null;
  public_domain: string | null;
  active: boolean;
};

type StudentRow = {
  id: string;
  player_id: string;
  auth_user_id: string | null;
  name: string | null;
  email: string;
  phone: string | null;
  status: string;
  access_status: string;
};

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type StudentInsert = {
  id?: string;
  player_id: string;
  auth_user_id?: string | null;
  name?: string | null;
  email: string;
  phone?: string | null;
  status?: string;
  access_status?: string;
  created_at?: string;
  updated_at?: string;
};

type PurchaseRow = {
  id: string;
  player_id: string;
  student_id: string;
  buyer_name: string | null;
  buyer_email: string | null;
  buyer_phone: string | null;
  product_name: string | null;
  checkout_provider: string | null;
  transaction_id: string | null;
  status: string | null;
  raw_payload: Json | null;
  created_at: string;
};

type PurchaseInsert = Omit<PurchaseRow, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

type Database = {
  public: {
    Tables: {
      students: {
        Row: StudentRow;
        Insert: StudentInsert;
        Update: Partial<StudentInsert>;
        Relationships: [];
      };
      players: {
        Row: PlayerRow;
        Insert: Partial<PlayerRow>;
        Update: Partial<PlayerRow>;
        Relationships: [];
      };
      purchases: {
        Row: PurchaseRow;
        Insert: PurchaseInsert;
        Update: Partial<PurchaseInsert>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

type SupabaseServiceClient = SupabaseClient<Database>;

const jsonHeaders = {
  "Content-Type": "application/json",
};

const approvedStatuses = new Set([
  "approved",
  "paid",
  "completed",
  "complete",
  "succeeded",
  "success",
  "active",
]);

export async function handler(event: WebhookEvent): Promise<WebhookResponse> {
  if (event.httpMethod !== "POST") {
    return response(405, { success: false, error: "Method not allowed" });
  }

  if (!isAuthorized(event.headers)) {
    return response(401, { success: false, error: "Unauthorized webhook" });
  }

  const payload = parseBody(event);
  if (!payload) {
    return response(400, { success: false, error: "Invalid JSON payload" });
  }

  const buyer = extractBuyerData(payload);
  if (!buyer.email) {
    return response(400, { success: false, error: "Buyer email not found", buyer });
  }

  if (!approvedStatuses.has(buyer.status.toLowerCase())) {
    return response(200, {
      success: true,
      ignored: true,
      reason: "Purchase is not approved",
      buyer,
    });
  }

  const config = readServerConfig();
  if (!config.ok) {
    return response(config.statusCode, { success: false, error: config.error });
  }

  const supabase = createClient<Database>(config.supabaseUrl, config.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  try {
    const player = await findActivePlayerBySlug(supabase, config.playerSlug);
    if (!player) {
      return response(404, {
        success: false,
        error: "Player not found or inactive",
        playerSlug: config.playerSlug,
      });
    }

    if (buyer.transactionId) {
      const { data: existingPurchase, error: existingPurchaseError } = await supabase
        .from("purchases")
        .select("id, student_id, transaction_id, status")
        .eq("transaction_id", buyer.transactionId)
        .maybeSingle();

      if (existingPurchaseError) throw existingPurchaseError;
      if (existingPurchase) {
        return response(200, {
          success: true,
          duplicate: true,
          message: "Purchase already processed",
          purchase: existingPurchase,
        });
      }
    }

    const authUser = await findOrCreateAuthUser({
      supabase,
      email: buyer.email,
      password: config.defaultPassword,
      name: buyer.name,
      phone: buyer.phone,
      product: buyer.product,
    });

    const student = await upsertStudent({
      supabase,
      playerId: player.id,
      authUserId: authUser.id,
      buyer,
    });

    const purchase = await insertPurchase({
      supabase,
      playerId: player.id,
      studentId: student.id,
      buyer,
      payload,
    });

    const emailResult = await sendAccessEmail({
      to: buyer.email,
      name: buyer.name || student.name || "Aluno BB",
      product: buyer.product || player.name || "Jornada BB",
      password: config.defaultPassword,
      platformUrl: config.publicDomain || player.public_domain || "",
      supportWhatsapp: config.supportWhatsapp || player.support_whatsapp || "",
      resendApiKey: config.resendApiKey,
      emailFrom: config.emailFrom,
    });

    return response(200, {
      success: true,
      accessProvisioned: true,
      buyer,
      player,
      authUserId: authUser.id,
      studentId: student.id,
      purchaseId: purchase.id,
      emailSent: emailResult.sent,
      emailId: emailResult.id,
      emailNote: emailResult.note,
    });
  } catch (error) {
    return response(500, {
      success: false,
      error: "Failed to process checkout webhook",
      detail: error instanceof Error ? error.message : "Unknown error",
      buyer,
    });
  }
}

function readServerConfig() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const playerSlug = process.env.PLAYER_SLUG;
  const defaultPassword = process.env.DEFAULT_TEMP_PASSWORD;
  const resendApiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;
  const publicDomain = process.env.VITE_PUBLIC_DOMAIN || process.env.PUBLIC_DOMAIN || "";
  const supportWhatsapp = process.env.VITE_SUPPORT_WHATSAPP || process.env.SUPPORT_WHATSAPP || "";

  const missing = [
    ["SUPABASE_URL", supabaseUrl],
    ["SUPABASE_SERVICE_ROLE_KEY", serviceRoleKey],
    ["PLAYER_SLUG", playerSlug],
    ["DEFAULT_TEMP_PASSWORD", defaultPassword],
  ].filter(([, value]) => !value);

  if (missing.length) {
    return {
      ok: false as const,
      statusCode: 400,
      error: `Missing required environment variables: ${missing.map(([key]) => key).join(", ")}`,
    };
  }

  return {
    ok: true as const,
    statusCode: 200,
    supabaseUrl,
    serviceRoleKey,
    playerSlug,
    defaultPassword,
    resendApiKey: resendApiKey || "",
    emailFrom: emailFrom || "Jornada BB <onboarding@resend.dev>",
    publicDomain,
    supportWhatsapp,
  };
}

async function findActivePlayerBySlug(supabase: SupabaseServiceClient, slug: string) {
  const { data, error } = await supabase
    .from("players")
    .select("id, slug, name, checkout_url, support_whatsapp, public_domain")
    .eq("slug", slug)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function findOrCreateAuthUser(input: {
  supabase: SupabaseServiceClient;
  email: string;
  password: string;
  name: string;
  phone: string;
  product: string;
}): Promise<SupabaseAuthUser> {
  const existing = await findAuthUserByEmail(input.supabase, input.email);
  if (existing) return existing;

  const { data, error } = await input.supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    phone: input.phone || undefined,
    user_metadata: {
      name: input.name,
      product: input.product,
      source: "checkout-webhook",
    },
    app_metadata: {
      isPremium: true,
    },
  });

  if (error) throw error;
  if (!data.user) throw new Error("Supabase Auth did not return a user");
  return data.user;
}

async function findAuthUserByEmail(supabase: SupabaseServiceClient, email: string) {
  let page = 1;
  const perPage = 1000;

  while (page <= 10) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) throw error;

    const users = data.users as SupabaseAuthUser[];
    const found = users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (found) return found;
    if (users.length < perPage) return null;
    page += 1;
  }

  return null;
}

async function upsertStudent(input: {
  supabase: SupabaseServiceClient;
  playerId: string;
  authUserId: string;
  buyer: BuyerData;
}) {
  const { data, error } = await input.supabase
    .from("students")
    .upsert(
      {
        player_id: input.playerId,
        auth_user_id: input.authUserId,
        name: input.buyer.name || null,
        email: input.buyer.email,
        phone: input.buyer.phone || null,
        status: "active",
        access_status: "active",
      },
      { onConflict: "player_id,email" },
    )
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

async function insertPurchase(input: {
  supabase: SupabaseServiceClient;
  playerId: string;
  studentId: string;
  buyer: BuyerData;
  payload: Record<string, unknown>;
}) {
  const { data, error } = await input.supabase
    .from("purchases")
    .insert({
      player_id: input.playerId,
      student_id: input.studentId,
      buyer_name: input.buyer.name || null,
      buyer_email: input.buyer.email,
      buyer_phone: input.buyer.phone || null,
      product_name: input.buyer.product || null,
      checkout_provider: input.buyer.checkoutProvider || null,
      transaction_id: input.buyer.transactionId || null,
      status: input.buyer.status,
      raw_payload: input.payload as Json,
    })
    .select("id")
    .single();

  if (error) throw error;
  return data;
}

async function sendAccessEmail(input: {
  to: string;
  name: string;
  product: string;
  password: string;
  platformUrl: string;
  supportWhatsapp: string;
  resendApiKey: string;
  emailFrom: string;
}) {
  if (!input.resendApiKey) {
    return {
      sent: false,
      id: null,
      note: "RESEND_API_KEY not configured",
    };
  }

  const html = accessEmailHtml(input);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${input.resendApiKey}`,
    },
    body: JSON.stringify({
      from: input.emailFrom,
      to: input.to,
      subject: `Seu acesso ao ${input.product}`,
      html,
    }),
  });

  const body = await safeJson(res);
  if (!res.ok) {
    throw new Error(`Resend failed: ${res.status} ${JSON.stringify(body)}`);
  }

  return {
    sent: true,
    id: typeof body.id === "string" ? body.id : null,
    note: "Access email sent",
  };
}

function accessEmailHtml(input: {
  to: string;
  name: string;
  product: string;
  password: string;
  platformUrl: string;
  supportWhatsapp: string;
}) {
  const safeName = escapeHtml(input.name || "Aluno BB");
  const safeProduct = escapeHtml(input.product || "Jornada BB");
  const safePlatformUrl = escapeHtml(input.platformUrl || "#");
  const safeSupport = escapeHtml(input.supportWhatsapp || "");
  const safePassword = escapeHtml(input.password);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0f172a;">
      <div style="background:#003da5; padding:28px; border-radius:18px 18px 0 0; text-align:center;">
        <div style="display:inline-block; background:#fcf000; color:#003da5; font-weight:900; padding:12px 16px; border-radius:12px;">BB</div>
        <h1 style="color:#fff; margin:18px 0 0;">Seu acesso foi liberado</h1>
      </div>
      <div style="border:1px solid #e2e8f0; border-top:0; padding:28px; border-radius:0 0 18px 18px;">
        <p>Olá, ${safeName}.</p>
        <p>Sua compra do <strong>${safeProduct}</strong> foi aprovada e seu acesso à plataforma já está disponível.</p>
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:14px; padding:18px; margin:22px 0;">
          <p style="margin:0 0 8px;"><strong>Login:</strong> ${escapeHtml(input.to ?? "")}</p>
          <p style="margin:0;"><strong>Senha inicial:</strong> ${safePassword}</p>
        </div>
        <p style="text-align:center; margin:28px 0;">
          <a href="${safePlatformUrl}" style="background:#fcf000; color:#003da5; padding:14px 22px; border-radius:999px; text-decoration:none; font-weight:900;">Acessar plataforma</a>
        </p>
        ${safeSupport ? `<p>Suporte: <a href="${safeSupport}">${safeSupport}</a></p>` : ""}
      </div>
    </div>
  `;
}

function isAuthorized(headers: WebhookEvent["headers"]) {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) return true;

  const normalized = normalizeHeaders(headers);
  const directSecret = normalized["x-webhook-secret"];
  const authorization = normalized.authorization;

  return directSecret === secret || authorization === `Bearer ${secret}`;
}

function parseBody(event: WebhookEvent): Record<string, unknown> | null {
  if (!event.body) return null;
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf8")
      : event.body;
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function extractBuyerData(payload: Record<string, unknown>): BuyerData {
  const customer = readObject(payload, "customer") ?? readObject(payload, "buyer") ?? readObject(payload, "client") ?? {};
  const product = readObject(payload, "product") ?? readObject(payload, "offer") ?? readObject(payload, "item") ?? {};
  const purchase = readObject(payload, "purchase") ?? readObject(payload, "order") ?? readObject(payload, "transaction") ?? payload;

  return {
    name: firstString([
      readValue(customer, "name"),
      readValue(customer, "full_name"),
      readValue(payload, "name"),
      readValue(payload, "buyer_name"),
    ]),
    email: firstString([
      readValue(customer, "email"),
      readValue(payload, "email"),
      readValue(payload, "buyer_email"),
    ]).toLowerCase(),
    phone: firstString([
      readValue(customer, "phone"),
      readValue(customer, "telephone"),
      readValue(customer, "whatsapp"),
      readValue(payload, "phone"),
      readValue(payload, "buyer_phone"),
    ]),
    product: firstString([
      readValue(product, "name"),
      readValue(product, "title"),
      readValue(product, "product_name"),
      readValue(payload, "product"),
      readValue(payload, "product_name"),
    ]),
    status: firstString([
      readValue(purchase, "status"),
      readValue(purchase, "payment_status"),
      readValue(purchase, "order_status"),
      readValue(payload, "status"),
      readValue(payload, "payment_status"),
    ]),
    checkoutProvider: firstString([
      readValue(payload, "checkout_provider"),
      readValue(payload, "provider"),
      readValue(purchase, "checkout_provider"),
      readValue(purchase, "provider"),
    ]),
    transactionId: firstString([
      readValue(purchase, "transaction_id"),
      readValue(purchase, "transactionId"),
      readValue(purchase, "id"),
      readValue(payload, "transaction_id"),
      readValue(payload, "transactionId"),
      readValue(payload, "order_id"),
      readValue(payload, "id"),
    ]),
  };
}

function normalizeHeaders(headers: WebhookEvent["headers"]) {
  return Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value ?? ""]),
  );
}

function readObject(source: Record<string, unknown>, key: string) {
  const value = source[key];
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function readValue(source: Record<string, unknown>, key: string) {
  return source[key];
}

function firstString(values: unknown[]) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return "";
}

async function safeJson(res: Response) {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function response(statusCode: number, body: Record<string, unknown>): WebhookResponse {
  return {
    statusCode,
    headers: jsonHeaders,
    body: JSON.stringify(body),
  };
}
