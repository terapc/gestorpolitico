import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente.");
  process.exit(1);
}

let email=null, id=null, password=null;
for (let i=2;i<process.argv.length;i++){
  const a = process.argv[i];
  if (a === "--email")    email    = process.argv[++i];
  else if (a === "--id")  id       = process.argv[++i];
  else if (a === "--password") password = process.argv[++i];
}

if ((!email && !id) || !password) {
  console.error("Uso: node scripts/admin-set-password.mjs (--email <email> | --id <uuid>) --password <senha>");
  process.exit(1);
}

const admin = createClient(url, serviceKey);

async function main(){
  let userId = id;
  if (!userId) {
    const { data, error } = await admin.auth.admin.listUsers({ page:1, perPage:1000 });
    if (error) throw error;
    const u = data.users.find(u => (u.email||"").toLowerCase() === email.toLowerCase());
    if (!u) throw new Error(Usuário não encontrado: );
    userId = u.id;
  }
  const { error: e2 } = await admin.auth.admin.updateUserById(userId, { password });
  if (e2) throw e2;
  console.log(Senha atualizada para .);
}

main().catch(err => { console.error("Falha:", err.message||err); process.exit(1); });