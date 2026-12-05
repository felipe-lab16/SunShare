// C-PaineisConsumidos: UC08 - Consultar Painéis Consumidos (Consumidor)
const Contrato = require('../models/contratoModel');
const Painel = require('../models/painelModel');
const Usuario = require('../models/usuarioModel');
const { falha } = require('./_util');

// consultarContratos() -> consultarPainel() dos geradores contratados
exports.visualizarPaineisConsumidos = async (req, res) => {
  try {
    const contratos = await Contrato.consultarContratos(req.session.usuario, true);
    const geradorIds = contratos.map(c => c.gerador_id);
    const paineis = await Painel.consultarPaineis(geradorIds, 'alugado');
    const nomes = await Usuario.buscarNomes(geradorIds);
    const lista = paineis.map(p => ({ ...p, gerador: nomes[p.gerador_id] || null }));
    // Fluxo alternativo: sem painéis associados -> lista vazia
    res.render('consumidor/paineisConsumidos', { paineis: lista });
  } catch (e) { falha(res, e); }
};