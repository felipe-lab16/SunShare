// E-Oferta: valor, mensagem, dataPublicação
const db = require('../database/db');

// UC22: registrarOferta()
exports.registrarOferta = async ({ gerador_id, consumidor_id, valor, mensagem }) => {
  const { error } = await db.from('oferta').insert({ gerador_id, consumidor_id, valor, mensagem });
  if (error) throw error;
};

// Ofertas enviadas pelo gerador ou recebidas pelo consumidor
exports.consultarOfertas = async (usuario) => {
  const campo = usuario.tipo === 'gerador' ? 'gerador_id' : 'consumidor_id';
  const { data, error } = await db.from('oferta').select('*')
    .eq(campo, usuario.id).order('id', { ascending: false });
  if (error) throw error;
  return data;
};

// excluirOferta(): só o gerador que enviou pode excluir
exports.excluirOferta = async (id, geradorId) => {
  const { error } = await db.from('oferta').delete().eq('id', id).eq('gerador_id', geradorId);
  if (error) throw error;
};