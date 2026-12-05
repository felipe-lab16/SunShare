// C-ConsumoGastoMensal: UC06 - Visualizar Consumo e Gasto Mensal (Consumidor)
const Contrato = require('../models/contratoModel');
const Consumo = require('../models/consumoModel');
const { falha } = require('./_util');

// visualizarConsumoGastoMensal(): consultarConsumoMensal() -> resumo mensal
exports.visualizarConsumoGastoMensal = async (req, res) => {
  try {
    const contratos = await Contrato.consultarContratos(req.session.usuario);
    const resumo = await Consumo.consultarConsumoMensal(contratos.map(c => c.id));
    // Fluxo alternativo: sem dados mensais -> a view informa ausência de registros (resumo vazio)
    res.render('consumidor/consumoGastoMensal', { resumo });
  } catch (e) { falha(res, e); }
};