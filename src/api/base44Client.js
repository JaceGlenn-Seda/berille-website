// Compatibility layer: the pages were written for the Base44 SDK
// (base44.entities.Book.list(), base44.auth.me(), base44.functions.invoke() …).
// This file keeps that exact shape but runs everything on Supabase + our own
// server functions, so the rest of the code works unchanged.
import { supabase } from "@/api/supabaseClient";

const TABLES = {
  Book: "books",
  PrintRate: "print_rates",
  QuoteRequest: "quote_requests",
  IsbnRequest: "isbn_requests",
  Order: "orders",
  ReadingLicence: "reading_licences",
  Submission: "submissions",
};

const notConfigured = () => new Error("The site's database is not connected yet.");

// "-created_date" → newest first; "sort_order" → ascending
function applySort(query, sort) {
  if (!sort) return query;
  const desc = sort.startsWith("-");
  return query.order(desc ? sort.slice(1) : sort, { ascending: !desc, nullsFirst: false });
}

function entity(table) {
  const run = async (build) => {
    if (!supabase) return { items: [] };
    const { data, error } = await build(supabase.from(table));
    if (error) throw error;
    return data;
  };
  const filter = async (query = {}, { sort, limit } = {}) => {
    const items = await run((t) => {
      let q = t.select("*");
      for (const [key, value] of Object.entries(query)) q = value === null ? q.is(key, null) : q.eq(key, value);
      q = applySort(q, sort);
      if (limit) q = q.limit(limit);
      return q;
    });
    return { items: Array.isArray(items) ? items : [] };
  };
  return {
    list: (opts = {}) => filter({}, opts),
    filter,
    get: async (id) => run((t) => t.select("*").eq("id", id).maybeSingle()),
    create: async (record) => {
      if (!supabase) throw notConfigured();
      return run((t) => t.insert(record).select().maybeSingle());
    },
    update: async (id, changes) => {
      if (!supabase) throw notConfigured();
      return run((t) => t.update(changes).eq("id", id).select().maybeSingle());
    },
    delete: async (id) => {
      if (!supabase) throw notConfigured();
      return run((t) => t.delete().eq("id", id));
    },
  };
}

const entities = Object.fromEntries(Object.entries(TABLES).map(([name, table]) => [name, entity(table)]));

const origin = () => window.location.origin;
const here = () => window.location.pathname + window.location.search;
// Accept a full URL or a path; always return a same-site path.
const toPath = (target) => {
  try { const u = new URL(target || "/", origin()); return u.origin === origin() ? u.pathname + u.search : "/"; } catch { return "/"; }
};

const auth = {
  async isAuthenticated() {
    if (!supabase) return false;
    const { data } = await supabase.auth.getSession();
    return Boolean(data.session);
  },

  // The signed-in user, shaped like Base44's: { id, email, full_name, role }
  async me() {
    if (!supabase) throw notConfigured();
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) { const e = new Error("Not signed in"); e.status = 401; throw e; }
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    return {
      ...(profile || {}),
      id: user.id,
      email: user.email,
      full_name: profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || "",
      role: profile?.role || "user",
      account_type: profile?.account_type || user.user_metadata?.account_type || null,
      onboarded: !!profile?.onboarded_at,
    };
  },

  async loginViaEmailPassword(email, password) {
    if (!supabase) throw notConfigured();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  // Save the signed-in person's own profile (never their role: the database refuses that).
  async updateProfile(fields) {
    if (!supabase) throw notConfigured();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    const { error } = await supabase.from("profiles").update(fields).eq("id", user.id);
    if (error) throw error;
  },

  // Profile picture: cropped to a 400px square in the photo editor, then saved in the
  // public "avatars" folder under the person's own id. Pass null to remove it.
  async setAvatar(file) {
    if (!supabase) throw notConfigured();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not signed in");
    const { data: old } = await supabase.storage.from("avatars").list(user.id);
    if (old?.length) await supabase.storage.from("avatars").remove(old.map((o) => `${user.id}/${o.name}`));
    if (!file) { await this.updateProfile({ avatar_url: null }); return null; }
    const blob = file; // already cropped to a 400px square by the photo editor
    const path = `${user.id}/avatar-${Date.now()}.webp`;
    const { error } = await supabase.storage.from("avatars").upload(path, blob, { contentType: "image/webp", upsert: true });
    if (error) throw error;
    const url = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    await this.updateProfile({ avatar_url: url });
    return url;
  },

  async loginWithProvider(provider, returnTo = "/") {
    if (!supabase) throw notConfigured();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: origin() + toPath(returnTo) },
    });
    if (error) throw error;
  },

  // Sign-up sends a 6-digit code by email (see SUPABASE_SETUP.md → email template).
  async register({ email, password, account_type, full_name }) {
    if (!supabase) throw notConfigured();
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: origin() + "/welcome", data: { account_type, full_name } } });
    // Supabase hides whether an email is taken: it answers with a user that has no sign-in methods.
    const taken = (error && /already (registered|exists)/i.test(error.message)) || (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0);
    if (taken) { const e = new Error("You already have a Berille account with this email."); e.code = "account_exists"; throw e; }
    if (error) throw error;
    return data;
  },

  async verifyOtp({ email, otpCode }) {
    if (!supabase) throw notConfigured();
    const { data, error } = await supabase.auth.verifyOtp({ email, token: otpCode, type: "signup" });
    if (error) throw error;
    return { access_token: data.session?.access_token };
  },

  async resendOtp(email) {
    if (!supabase) throw notConfigured();
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) throw error;
  },

  async resetPasswordRequest(email) {
    if (!supabase) throw notConfigured();
    // ?token=1 lets the existing ResetPassword page show its form; Supabase adds its own code.
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: origin() + "/reset-password?token=1" });
    if (error) throw error;
  },

  async resetPassword({ newPassword }) {
    if (!supabase) throw notConfigured();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  },

  // Supabase keeps the session itself; nothing to store.
  setToken() {},

  async logout(redirectTo) {
    if (supabase) await supabase.auth.signOut();
    if (redirectTo) window.location.href = "/";
  },

  redirectToLogin(returnTo) {
    const path = toPath(returnTo || here());
    window.location.href = "/login" + (path !== "/" ? "?returnTo=" + encodeURIComponent(path) : "");
  },
};

// Server functions live in /functions/api/<name>.js (Cloudflare Pages Functions).
const functions = {
  async invoke(name, payload = {}) {
    const headers = { "Content-Type": "application/json" };
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
    }
    const res = await fetch(`/api/${name}`, { method: "POST", headers, body: JSON.stringify(payload) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
    return { data: body };
  },
};

const integrations = {
  Core: {
    // Private upload (manuscripts): stored under the user's own folder.
    async UploadPrivateFile({ file }) {
      if (!supabase) throw notConfigured();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please sign in to upload files.");
      const safeName = file.name.replace(/[^\w.-]+/g, "_");
      const path = `${user.id}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage.from("manuscripts").upload(path, file, { upsert: false });
      if (error) throw error;
      return { file_uri: `manuscripts/${path}` };
    },
    // A time-limited download link for a private file (the owner and admins may create one).
    async CreateFileSignedUrl({ file_uri, expires_in = 60 * 60 * 24 * 7 }) {
      if (!supabase || !file_uri) return { signed_url: null };
      const path = file_uri.replace(/^manuscripts\//, "");
      const { data, error } = await supabase.storage.from("manuscripts").createSignedUrl(path, expires_in);
      return { signed_url: error ? null : data.signedUrl };
    },
  },
};

const app = {
  // Base44 needed this to boot; on our own stack there's nothing to fetch.
  async getPublicSettings() { return { id: "berille", public_settings: {} }; },
};

export const base44 = { entities, auth, functions, integrations, app };
