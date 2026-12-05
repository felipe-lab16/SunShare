// C-GeradoresContratados: UC07 - Visualizar Geradores Contratados (Consumidor)
const Contrato = require('../models/contratoModel');
const Usuario = require('../models/usuarioModel');
const { falha } = require('./_util');

// visualizarGeradoresContratados(): consultarContratos() -> geradores contratados exibidos
exports.visualizarGeradoresContratados = async (req, res) => {
  try {
    const contratos = await Contrato.consultarContratos(req.session.usuario);
    const nomes = await Usuario.buscarNomes(contratos.map(c => c.gerador_id));
    const lista = contratos.map(c => ({ ...c, gerador: nomes[c.gerador_id] || null }));
    res.render('consumidor/geradoresContratados', { contratos: lista });
  } catch (e) { falha(res, e); }
};