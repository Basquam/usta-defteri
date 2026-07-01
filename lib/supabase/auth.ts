import type { User } from "@supabase/supabase-js";
import { getSupabaseClient } from "./client";

export type AuthResult =
  | { user: User | null; error: null; needsEmailConfirmation?: boolean }
  | { user: null; error: string; needsEmailConfirmation?: boolean };

export async function getCurrentUser() {
  const client = getSupabaseClient();
  if (!client) return null;

  const { data, error } = await client.auth.getUser();
  if (error) {
    console.warn("Kullanıcı bilgisi alınamadı.", error);
    return null;
  }
  return data.user;
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const client = getSupabaseClient();
  if (!client) return { user: null, error: "Supabase ayarları eksik." };

  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    console.warn("Supabase giriş hatası.", error);
    return { user: null, error: "Giriş yapılamadı. Bilgileri kontrol edin." };
  }

  return { user: data.user, error: null };
}

export async function signUpWithEmail(email: string, password: string): Promise<AuthResult> {
  const client = getSupabaseClient();
  if (!client) return { user: null, error: "Supabase ayarları eksik." };

  const { data, error } = await client.auth.signUp({ email, password });
  if (error) {
    console.warn("Supabase kayıt hatası.", error);
    return { user: null, error: "Kayıt oluşturulamadı." };
  }

  return {
    user: data.user,
    error: null,
    needsEmailConfirmation: Boolean(data.user && !data.session),
  };
}

export async function signOut() {
  const client = getSupabaseClient();
  if (!client) return;

  const { error } = await client.auth.signOut();
  if (error) console.warn("Çıkış yapılamadı.", error);
}

export function onAuthStateChange(callback: (user: User | null) => void) {
  const client = getSupabaseClient();
  if (!client) return () => undefined;

  const { data } = client.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
  return () => data.subscription.unsubscribe();
}
