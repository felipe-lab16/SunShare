// E-Solicitacao: status
const db = require('../database/db');

// UC13: registrarSolicitacao()
exports.registrarSolicitacao = async ({ consumidor_id, anuncio_id, qtd_kwh }) => {
  const { error } = await db.from('solicitacao').insert({ consumidor_id, anuncio_id, qtd_kwh, status: 'pendente' });
  if (error) throw error;
};

// UC23: consultarSolicitacoes() - solicitações recebidas nos anúncios do gerador
exports.consultarSolicitacoes = async (anuncioIds) => {
  if (anuncioIds.length === 0) return [];
  const { data, error } = await db.from('solicitacao')
    .select('id, consumidor_id, anuncio_id, qtd_kwh, status, anuncio(titulo)')
    .in('anuncio_id', anuncioIds).order('id', { ascending: false });
  if (error) throw error;
  return data;
};

// Solicitações feitas por um consumidor
exports.consultarDoConsumidor = async (consumidorId) => {
  const { data, error } = await db.from('solicitacao')
    .select('id, anuncio_id, qtd_kwh, status, anuncio(titulo, gerador_id)')
    .eq('consumidor_id', consumidorId).order('id', { ascending: false });
  if (error) throw error;
  return data;
};

exports.buscarPorId = async (id) => {
  const { data, error } = await db.from('solicitacao')
    .select('id, consumidor_id, anuncio_id, qtd_kwh, status, anuncio(gerador_id)')
    .eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
};

exports.atualizarStatus = async (id, status) => {
  const { error } = await db.from('solicitacao').update({ status }).eq('id', id);
  if (error) throw error;
};