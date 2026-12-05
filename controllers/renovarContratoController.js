// C-RenovarContrato: UC10 - Renovar Contrato (Consumidor)
const Contrato = require('../models/contratoModel');
const { redirecionar, falha } = require('./_util');

// renovarContrato(): consultarContrato() -> renova se for elegível
exports.renovarContrato = async (req, res) => {
  try {
    const contrato = await Contrato.consultarContrato(req.params.id, req.session.usuario);
    // Fluxo alternativo: contrato não elegível (inexistente ou cancelado) -> informar impossibilidade
    if (!contrato || contrato.status === 'cancelado') {
      return redirecionar(req, res, '/consumidor/contratos', { erro: 'Este contrato não pode ser renovado.' });
    }
    await Contrato.renovarContrato(contrato);
    redirecionar(req, res, '/consumidor/contratos', { sucesso: 'Renovação confirmada.' });
  } catch (e) { falha(res, e); }
};