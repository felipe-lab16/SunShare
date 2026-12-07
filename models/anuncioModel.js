// E-Anuncio: titulo, descricao, dataPublicação
const db = require('../database/db');

const CAMPOS = 'id, gerador_id, titulo, descricao, data_publicacao, plano(nome, capacidade_kwh, preco_plano)';

// registrarAnuncio(): grava o anúncio publicado.
// Bairro e ponto de referência NÃO têm coluna própria: são acrescentados
// ao final da descrição, então não é preciso mexer no banco de dados.
exports.registrarAnuncio = async ({ gerador_id, plano_id, titulo, descricao, bairro, ponto_referencia }) => {
  let textoFinal = descricao;

  if (bairro) {
    textoFinal += `\n\nBairro: ${bairro}`;
  }
  if (ponto_referencia && ponto_referencia.trim()) {
    textoFinal += `\nPonto de referência: ${ponto_referencia.trim()}`;
  }

  const { error } = await db.from('anuncio').insert({
    gerador_id,
    plano_id,
    titulo,
    descricao: textoFinal,
    ativo: true
  });
  if (error) throw error;
};

// consultarAnuncios(): anúncios associados a um gerador, com o plano de cada um
exports.consultarAnuncios = async (geradorId) => {
  const { data, error } = await db.from('anuncio').select(CAMPOS)
    .eq('gerador_id', geradorId)
    .order('data_publicacao', { ascending: false });
  if (error) throw error;
  return data;
};

// Um anúncio, com o plano (usado no UC13)
exports.buscarPorId = async (id) => {
  const { data, error } = await db.from('anuncio').select(CAMPOS)
    .eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
};

// Ids dos anúncios de um gerador (usado no UC23)
exports.idsDoGerador = async (geradorId) => {
  const { data, error } = await db.from('anuncio').select('id').eq('gerador_id', geradorId);
  if (error) throw error;
  return data.map(a => a.id);
};