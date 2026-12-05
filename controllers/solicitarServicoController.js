// C-SolicitarServico: UC13 - Solicitar Serviço (Consumidor)
const Anuncio = require('../models/anuncioModel');
const Usuario = require('../models/usuarioModel');
const Perfil = require('../models/perfilModel');
const Solicitacao = require('../models/solicitacaoModel');
const { redirecionar, falha, positivo } = require('./_util');

// Tela do formulário, a partir de um anúncio do gerador
exports.telaSolicitarServico = async (req, res) => {
  try {
    const anuncio = await Anuncio.buscarPorId(req.params.anuncioId);
    if (!anuncio) return res.status(404).send('Anúncio não encontrado');
    // consultarPerfil() -> gerador selecionado
    const gerador = await Usuario.buscarPorId(anuncio.gerador_id);
    const perfil = await Perfil.consultarPerfil(anuncio.gerador_id);
    res.render('consumidor/solicitarServico', { anuncio, gerador, perfil });
  } catch (e) { falha(res, e); }
};

// solicitarServico(): registrarSolicitacao()
exports.solicitarServico = async (req, res) => {
  const { anuncio_id, qtd_kwh } = req.body;
  try {
    const anuncio = anuncio_id ? await Anuncio.buscarPorId(anuncio_id) : null;
    // Fluxo alternativo: dados inválidos -> não registrar solicitação
    if (!anuncio || !positivo(qtd_kwh)) {
      return redirecionar(req, res, anuncio ? `/consumidor/solicitar/${anuncio.id}` : '/consumidor/geradores',
        { erro: 'Dados inválidos: informe uma quantidade de kWh maior que zero. A solicitação não foi registrada.' });
    }
    await Solicitacao.registrarSolicitacao({ consumidor_id: req.session.usuario.id, anuncio_id: anuncio.id, qtd_kwh });
    redirecionar(req, res, '/consumidor/solicitacoes', { sucesso: 'Solicitação confirmada.' });
  } catch (e) { falha(res, e); }
};

// Lista as solicitações feitas pelo consumidor (para ele acompanhar o status)
exports.minhasSolicitacoes = async (req, res) => {
  try {
    const solicitacoes = await Solicitacao.consultarDoConsumidor(req.session.usuario.id);
    res.render('consumidor/minhasSolicitacoes', { solicitacoes });
  } catch (e) { falha(res, e); }
};