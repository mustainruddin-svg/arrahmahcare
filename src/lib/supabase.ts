import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://hgbeblrqolaeezvmxmgk.supabase.co";

const supabaseAnonKey =
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnYmVibHJxb2xhZWV6dm14bWdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMjU5ODIsImV4cCI6MjExMTYwMTk4Mn0.tcn5gTm0eyV_7F36K9lvWgLSnBmULLFtxOiHzcEG0Oo";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const BUCKET_NAME = "arrahmah-media";

/**
 * Upload a file to Supabase Storage and return its public CDN URL
 */
export async function uploadMedia(
  file: File | Blob,
  path: string
): Promise<{ url: string | null; error: string | null }> {
  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) {
      return { url: null, error: error.message };
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    return { url: publicUrlData.publicUrl, error: null };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return { url: null, error: message };
  }
}
