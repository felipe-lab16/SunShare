// E-Anuncio: titulo, descricao, dataPublicação
const db = require('../database/db');

const CAMPOS = 'id, gerador_id, titulo, descricao, data_publicacao, plano(nome, capacidade_kwh, preco_plano)';

// registrarAnuncio(): grava o anúncio publicado
exports.registrarAnuncio = async ({ gerador_id, plano_id, titulo, descricao }) => {
  const { error } = await db.from('anuncio').insert({ gerador_id, plano_id, titulo, descricao });
  if (error) throw error;
};

// consultarAnuncios(): anúncios associados a um gerador, com o plano de cada um
exports.consultarAnuncios = async (geradorId) => {
  const { data, error } = await db.from('anuncio').select(CAMPOS)
    .eq('gerador_id', geradorId).eq('ativo', true)
    .order('data_publicacao', { ascending: false });
  if (error) throw error;
  return data;
};

// Um anúncio ativo, com o plano (usado no UC13)
exports.buscarPorId = async (id) => {
  const { data, error } = await db.from('anuncio').select(CAMPOS)
    .eq('id', id).eq('ativo', true).maybeSingle();
  if (error) throw error;
  return data;
};

// Ids dos anúncios de um gerador (usado no UC23)
exports.idsDoGerador = async (geradorId) => {
  const { data, error } = await db.from('anuncio').select('id').eq('gerador_id', geradorId);
  if (error) throw error;
  return data.map(a => a.id);
};