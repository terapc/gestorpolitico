// scripts/admin-set-password.mjs
import { createClient } from "@supabase/supabase-js";

/**
 * Uso:
 *   node scripts/admin-set-password.mjs --email "daniel@..." --password "NovaSenha!2025"
 *   (ou)
 *   node scripts/admin-set-password.mjs --id "UUID-DO-USUARIO" --password "NovaSenha!2025"
 *
 * Requer variáveis de ambiente:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

function parseArgs() {
  const args = Object.fromEntries(
    process.argv.slice(2).reduce((acc, cur) => {
      const m = cur.match(/^--([^=]+)=(.*)$/);
      if (m) acc.push([m[1], m[2]]);
      else if (cur.startsWith("--")) acc.push([cur.slice(2), true]);
      return acc;
    }, [])
  );
  return args;
}

async function main() {
  const { email, id, password } = parseArgs();
  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente.");
    process.exit(1);
  }
  if (!password) {
    console.error("Use --password \"NovaSenha\"");
    process.exit(1);
  }
  if (!email && !id) {
    console.error("Informe --email ou --id");
    process.exit(1);
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

  let userId = id;
  if (!userId) {
    // Buscar ID no auth.users
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) throw error;
    const user = data.users.find(u => (u.email || "").toLowerCase() === email.toLowerCase());
    if (!user) {
      console.error(`Usuário com email ${email} não encontrado.`);
      process.exit(1);
    }
    userId = user.id;
  }

  const { data: updated, error: updErr } = await admin.auth.admin.updateUserById(userId, {
    password,
  });
  if (updErr) {
    console.error("Erro ao atualizar senha:", updErr.message);
    process.exit(1);
  }
  console.log(`Senha atualizada para o usuário ${updated.user.email} (id=${updated.user.id}).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
