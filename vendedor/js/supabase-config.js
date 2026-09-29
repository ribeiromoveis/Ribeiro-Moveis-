// ============================================
// CONFIGURAÇÃO DO SUPABASE (catálogo de armários)
// ============================================
// Mesma conexão do site. Quer trocar de projeto no futuro?
// Mude SÓ este arquivo. A "publishable key" pode ficar pública —
// a segurança vem das regras (RLS) do Supabase, não de esconder a chave.
// ============================================

const SUPABASE_URL = 'https://mkiyniykdlqllesnnxbn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_8PfVkAwpS4Hz3DCNvwGYhQ_gQfxKfNj';

// Cliente do Supabase disponível globalmente para o app.js
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
