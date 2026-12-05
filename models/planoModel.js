// E-Plano: nome, capacidadeKwh, precoPlano
const db = require('../database/db');

exports.criar = async ({ gerador_id, nome, capacidade_kwh, preco_plano }) => {
  const { error } = await db.from('plano').insert({ gerador_id, nome, capacidade_kwh, preco_plano });
  if (error) throw error;
};

// consultarPlano(): devolve o plano selecionado, só se for do próprio gerador
exports.consultarPlano = async (id, geradorId) => {
  const { data, error } = await db.from('plano').select('*')
    .eq('id', id).eq('gerador_id', geradorId).maybeSingle();
  if (error) throw error;
  return data;
};

exports.listarPorGerador = async (geradorId) => {
  const { data, error } = await db.from('plano').select('*')
    .eq('gerador_id', geradorId).order('id');
  if (error) throw error;
  return data;
};