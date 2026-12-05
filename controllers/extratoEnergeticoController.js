// C-ExtratoEnergetico: UC02 - Consultar Extrato Energético (Consumidor e Gerador)
const Contrato = require('../models/contratoModel');
const Consumo = require('../models/consumoModel');
const { falha } = require('./_util');

// consultarExtrato(): consultarPorPeriodo() -> extrato exibido
exports.consultarExtrato = async (req, res) => {
  const inicio = req.query.inicio || '';
  const fim = req.query.fim || '';
  try {
    const contratos = await Contrato.consultarContratos(req.session.usuario);
    const registros = await Consumo.consultarPorPeriodo(contratos.map(c => c.id), inicio, fim);
    const totalKwh = registros.reduce((s, r) => s + Number(r.kwh), 0);
    const totalValor = registros.reduce((s, r) => s + Number(r.gasto_total || 0), 0);
    // Consumidor: energia consumida e gasto. Gerador: energia gerada (vendida) e receita.
    // Fluxo alternativo: sem dados no período -> registros vazio
    res.render('comum/extratoEnergetico', { registros, totalKwh, totalValor, inicio, fim });
  } catch (e) { falha(res, e); }
};