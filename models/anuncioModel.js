// E-Anuncio: titulo, descricao, dataPublicação
const db = require('../database/db');

// registrarAnuncio(): grava o anúncio publicado
exports.registrarAnuncio = async ({ gerador_id, plano_id, titulo, descricao }) => {
  const { error } = await db.from('anuncio').insert({ gerador_id, plano_id, titulo, descricao });
  if (error) throw error;
};

// consultarAnuncios(): anúncios associados a um gerador, com o plano de cada um
exports.consultarAnuncios = async (geradorId) => {
  const { data, error } = await db.from('anuncio')
    .select('id, titulo, descricao, data_publicacao, plano(nome, capacidade_kwh, preco_plano)')
    .eq('gerador_id', geradorId).eq('ativo', true)
    .order('data_publicacao', { ascending: false });
  if (error) throw error;
  return data;
};