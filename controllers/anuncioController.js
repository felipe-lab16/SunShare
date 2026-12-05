// C-Anuncio: UC18 - Fazer Anúncio (Gerador)
const Plano = require('../models/planoModel');
const Anuncio = require('../models/anuncioModel');

// Monta a tela B-Anuncio com os planos e os anúncios do gerador
async function mostrarTela(req, res, mensagens = {}) {
  const geradorId = req.session.usuario.id;
  const planos = await Plano.listarPorGerador(geradorId);
  const anuncios = await Anuncio.consultarAnuncios(geradorId);
  res.render('gerador/fazerAnuncio', { planos, anuncios, erro: null, sucesso: null, ...mensagens });
}

exports.telaFazerAnuncio = async (req, res) => {
  try {
    await mostrarTela(req, res);
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro ao carregar a página');
  }
};

// fazerAnuncio(): consulta o plano selecionado e registra o anúncio
exports.fazerAnuncio = async (req, res) => {
  const { plano_id, titulo, descricao } = req.body;
  const geradorId = req.session.usuario.id;
  try {
    const plano = plano_id ? await Plano.consultarPlano(plano_id, geradorId) : null;

    // Fluxo alternativo: dados inválidos -> não publicar anúncio
    if (!plano || !titulo || !titulo.trim()) {
      return mostrarTela(req, res, { erro: 'Dados inválidos: escolha um plano e informe o título. O anúncio não foi publicado.' });
    }

    await Anuncio.registrarAnuncio({ gerador_id: geradorId, plano_id: plano.id, titulo: titulo.trim(), descricao });
    await mostrarTela(req, res, { sucesso: 'Anúncio publicado.' });
  } catch (e) {
    console.error(e);
    mostrarTela(req, res, { erro: 'Erro ao publicar o anúncio. Tente novamente.' }).catch(() => res.status(500).send('Erro'));
  }
};

// Cadastro de plano, necessário para existir um plano a selecionar no anúncio
exports.criarPlano = async (req, res) => {
  const { nome, capacidade_kwh, preco_plano } = req.body;
  try {
    if (!nome || !(Number(capacidade_kwh) > 0) || !(Number(preco_plano) > 0)) {
      return mostrarTela(req, res, { erro: 'Plano inválido: informe nome, capacidade e preço maiores que zero.' });
    }
    await Plano.criar({ gerador_id: req.session.usuario.id, nome, capacidade_kwh, preco_plano });
    await mostrarTela(req, res, { sucesso: 'Plano cadastrado.' });
  } catch (e) {
    console.error(e);
    mostrarTela(req, res, { erro: 'Erro ao cadastrar o plano.' }).catch(() => res.status(500).send('Erro'));
  }
};