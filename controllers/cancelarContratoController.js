// C-CancelarContrato: UC09 - Cancelar Contrato (Consumidor)
const Contrato = require('../models/contratoModel');
const { redirecionar, falha } = require('./_util');

// cancelarContrato(): consultarContrato() -> cancela se for possível
exports.cancelarContrato = async (req, res) => {
  try {
    const contrato = await Contrato.consultarContrato(req.params.id, req.session.usuario);
    // Fluxo alternativo: contrato não cancelável -> informar impossibilidade
    if (!contrato || contrato.status !== 'ativo') {
      return redirecionar(req, res, '/consumidor/contratos', { erro: 'Este contrato não pode ser cancelado.' });
    }
    await Contrato.cancelarContrato(contrato.id);
    redirecionar(req, res, '/consumidor/contratos', { sucesso: 'Cancelamento confirmado.' });
  } catch (e) { falha(res, e); }
};