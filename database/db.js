// Conexão com o Supabase. Só os models usam este arquivo.
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  console.error('Faltam SUPABASE_URL e SUPABASE_KEY no arquivo .env');
  process.exit(1);
}

module.exports = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);