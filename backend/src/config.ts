import dotenv from "dotenv";
dotenv.config();

export interface AppConfig {
  port: number;
  supabaseUrl: string;
  supabaseKey: string;
}

export function loadConfig(): AppConfig {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("Erro: SUPABASE_URL ou chave do Supabase não definida.");
    process.exit(1);
  }

  return {
    port: parseInt(process.env.PORT ?? "3000", 10),
    supabaseUrl,
    supabaseKey,
  };
}
