// C-AcessarSolicitacoes: UC23 - Acessar Solicitações (Gerador)
const Anuncio = require('../models/anuncioModel');
const Solicitacao = require('../models/solicitacaoModel');
const Contrato = require('../models/contratoModel');
const Usuario = require('../models/usuarioModel');
const { redirecionar, falha } = require('./_util');

// acessarSolicitações(): consultarSolicitacoes() -> solicitações recebidas
exports.acessarSolicitacoes = async (req, res) => {
  try {
    const ids = await Anuncio.idsDoGerador(req.session.usuario.id);
    const solicitacoes = await Solicitacao.consultarSolicitacoes(ids);
    const nomes = await Usuario.buscarNomes(solicitacoes.map(s => s.consumidor_id));
    const lista = solicitacoes.map(s => ({ ...s, consumidor: nomes[s.consumidor_id] || null }));
    res.render('gerador/solicitacoes', { solicitacoes: lista });
  } catch (e) { falha(res, e); }
};

// Confere se a solicitação é de um anúncio deste gerador e ainda está pendente
async function solicitacaoPendente(req) {
  const s = await Solicitacao.buscarPorId(req.params.id);
  const ok = s && s.anuncio && String(s.anuncio.gerador_id) === String(req.session.usuario.id) && s.status === 'pendente';
  return ok ? s : null;
}

// Aceitar: E-Solicitacao.criarContrato()
exports.aceitarSolicitacao = async (req, res) => {
  try {
    const s = await solicitacaoPendente(req);
    if (!s) return redirecionar(req, res, '/gerador/solicitacoes', { erro: 'Solicitação inválida ou já respondida.' });
    await Solicitacao.atualizarStatus(s.id, 'aceita');
    await Contrato.criarContrato({
      solicitacao_id: s.id, consumidor_id: s.consumidor_id, gerador_id: req.session.usuario.id,
      validade: Number(req.body.validade) > 0 ? Number(req.body.validade) : 12
    });
    redirecionar(req, res, '/gerador/solicitacoes', { sucesso: 'Solicitação aceita. Contrato criado.' });
  } catch (e) { falha(res, e); }
};

exports.recusarSolicitacao = async (req, res) => {
  try {
    const s = await solicitacaoPendente(req);
    if (!s) return redirecionar(req, res, '/gerador/solicitacoes', { erro: 'Solicitação inválida ou já respondida.' });
    await Solicitacao.atualizarStatus(s.id, 'recusada');
    redirecionar(req, res, '/gerador/solicitacoes', { sucesso: 'Solicitação recusada.' });
  } catch (e) { falha(res, e); }
};