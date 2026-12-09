import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export interface AuthenticatedSeller {
  id: string;
  email: string;
}

export function getSupabaseEnv(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)가 설정되지 않았습니다.",
    );
  }

  return { url, key };
}

export function getSupabaseClient(): SupabaseClient {
  const { url, key } = getSupabaseEnv();

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function createServerSupabaseClient(): Promise<SupabaseClient> {
  const { url, key } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Component 렌더링 중에는 쿠키 쓰기가 무시되며, proxy.ts가 세션을 갱신합니다.
        }
      },
    },
  });
}

export async function getAuthenticatedSeller(): Promise<{
  seller: AuthenticatedSeller;
  supabase: SupabaseClient;
} | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) {
    return null;
  }

  const { data: isSeller, error: sellerError } = await supabase.rpc("is_seller");
  if (sellerError || !isSeller) {
    return null;
  }

  return {
    seller: {
      id: user.id,
      email: user.email,
    },
    supabase,
  };
}
