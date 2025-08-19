import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRole) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars.");
  process.exit(1);
}

const args = new Map();
for (let i = 2; i < process.argv.length; i += 2) {
  args.set(process.argv[i], process.argv[i + 1]);
}

const email = args.get("--email");
const id = args.get("--id");
const newPassword = args.get("--password");

if ((!email && !id) || !newPassword) {
  console.error("Uso: node scripts/set-password.mjs (--email user@dominio | --id UUID) --password NOVA_SENHA");
  process.exit(1);
}

const supabase = createClient(url, serviceRole, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function findUserByEmail(email) {
  let page = 1;
  const perPage = 1000;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const u = data.users.find(u => (u.email || "").toLowerCase() === email.toLowerCase());
    if (u) return u;
    if (data.users.length < perPage) return null;
    page++;
  }
}

(async () => {
  try {
    let userId = id;

    if (!userId && email) {
      const u = await findUserByEmail(email);
      if (!u) {
        console.error("Usuário não encontrado para o e-mail:", email);
        process.exit(2);
      }
      userId = u.id;
      console.log(`Encontrado: ${email} -> id ${userId}`);
    }

    const { error } = await supabase.auth.admin.updateUserById(userId, { password: newPassword });
    if (error) throw error;

    console.log("Senha atualizada com sucesso para:", email || userId);
  } catch (err) {
    console.error("Falhou:", err);
    process.exit(1);
  }
})();