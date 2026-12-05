// E-PainelVendedor: excedenteDisponivel, precoKwh
const db = require('../database/db');

// UC19: consultarPainelVendedor()
exports.consultarPainelVendedor = async (geradorId) => {
  const { data, error } = await db.from('painel_vendedor').select('*').eq('gerador_id', geradorId).maybeSingle();
  if (error) throw error;
  return data || { gerador_id: Number(geradorId), excedente_disponivel: 0, preco_kwh: 0 };
};

// UC17: configurarInformaçõesExcedente()
exports.configurarInformacoesExcedente = async (geradorId, { excedente_disponivel, preco_kwh }) => {
  const { error } = await db.from('painel_vendedor')
    .upsert({ gerador_id: geradorId, excedente_disponivel, preco_kwh }, { onConflict: 'gerador_id' });
  if (error) throw error;
};