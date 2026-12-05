// E-Painel: capacidade, status
const db = require('../database/db');

exports.cadastrarPainel = async ({ gerador_id, capacidade }) => {
  const { error } = await db.from('painel').insert({ gerador_id, capacidade, status: 'disponivel' });
  if (error) throw error;
};

// consultarPaineis(): painéis de um ou mais geradores, opcionalmente só de um status
exports.consultarPaineis = async (geradorIds, status) => {
  if (geradorIds.length === 0) return [];
  let consulta = db.from('painel').select('*').in('gerador_id', geradorIds).order('id');
  if (status) consulta = consulta.eq('status', status);
  const { data, error } = await consulta;
  if (error) throw error;
  return data;
};

exports.alterarStatus = async (id, geradorId, status) => {
  const { error } = await db.from('painel').update({ status }).eq('id', id).eq('gerador_id', geradorId);
  if (error) throw error;
};