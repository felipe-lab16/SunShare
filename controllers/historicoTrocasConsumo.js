// C-HistoricoTrocasConsumo: UC03 - Acessar Histórico (Consumidor e Gerador)
const Contrato = require('../models/contratoModel');
const Consumo = require('../models/consumoModel');
const Usuario = require('../models/usuarioModel');
const { falha } = require('./_util');

// acessarHistóricoTrocas(): consultarHistorico() de consumo e de trocas
exports.acessarHistoricoTrocas = async (req, res) => {
  try {
    const usuario = req.session.usuario;
    const contratos = await Contrato.consultarContratos(usuario);
    const campo = usuario.tipo === 'gerador' ? 'consumidor_id' : 'gerador_id';
    const nomes = await Usuario.buscarNomes(contratos.map(c => c[campo]));
    const trocas = contratos.map(c => ({ ...c, outro: nomes[c[campo]] || null }));
    const consumo = await Consumo.consultarHistorico(contratos.map(c => c.id));
    // Fluxo alternativo: sem registros -> listas vazias, a view exibe histórico vazio
    res.render('comum/historico', { trocas, consumo });
  } catch (e) { falha(res, e); }
};