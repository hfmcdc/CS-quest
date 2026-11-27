import { createClient } from "@/lib/supabase/server";
import { ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await createClient().rpc("admin_list_codes");
  if (error) return rpcError(error);
  return ok({ codes: data ?? [] });
}

export async function POST() {
  const { data, error } = await createClient().rpc("admin_generate_code");
  if (error) return rpcError(error);
  return ok(data as object, 201);
}
