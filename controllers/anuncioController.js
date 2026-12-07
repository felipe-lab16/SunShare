// C-Anuncio: UC18 - Fazer Anúncio (Gerador)
const Plano = require('../models/planoModel');
const Anuncio = require('../models/anuncioModel');
const { redirecionar, falha } = require('./_util');

// Tela B-Anuncio com os planos e os anúncios do gerador
exports.telaFazerAnuncio = async (req, res) => {
  try {
    const geradorId = req.session.usuario.id;
    const planos = await Plano.listarPorGerador(geradorId);
    const anuncios = await Anuncio.consultarAnuncios(geradorId);
    res.render('gerador/fazerAnuncio', { planos, anuncios, erro: null, sucesso: null });
  } catch (e) { falha(res, e); }
};

// fazerAnuncio(): consulta o plano selecionado e registra o anúncio
exports.fazerAnuncio = async (req, res) => {
  const { plano_id, titulo, descricao, bairro, ponto_referencia } = req.body;
  const geradorId = req.session.usuario.id;
  try {
    const plano = plano_id ? await Plano.consultarPlano(plano_id, geradorId) : null;

    // Fluxo alternativo: dados inválidos -> não publicar anúncio
    if (!plano || !titulo || !titulo.trim() || !bairro || !bairro.trim()) {
      return redirecionar(req, res, '/gerador/anuncios',
        { erro: 'Dados inválidos: escolha um plano e informe o título e o bairro. O anúncio não foi publicado.' });
    }

    await Anuncio.registrarAnuncio({
      gerador_id: geradorId, plano_id: plano.id, titulo: titulo.trim(),
      descricao: descricao || '', bairro: bairro.trim(), ponto_referencia
    });
    redirecionar(req, res, '/gerador/anuncios', { sucesso: 'Anúncio publicado.' });
  } catch (e) { falha(res, e); }
};

// Cadastro de plano, necessário para existir um plano a selecionar no anúncio
exports.criarPlano = async (req, res) => {
  const { nome, capacidade_kwh, preco_plano } = req.body;
  try {
    if (!nome || !(Number(capacidade_kwh) > 0) || !(Number(preco_plano) > 0)) {
      return redirecionar(req, res, '/gerador/anuncios',
        { erro: 'Plano inválido: informe nome, capacidade e preço maiores que zero.' });
    }
    await Plano.criar({ gerador_id: req.session.usuario.id, nome, capacidade_kwh, preco_plano });
    redirecionar(req, res, '/gerador/anuncios', { sucesso: 'Plano cadastrado.' });
  } catch (e) { falha(res, e); }
};