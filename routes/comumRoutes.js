// Rotas comuns aos dois tipos de usuário (UC02 e UC03). Exigem login.
const router = require('express').Router();
const auth = require('../middleware/auth');
const extrato = require('../controllers/extratoEnergeticoController');
const historico = require('../controllers/historicoTrocasConsumoController');

// UC02 - Consultar Extrato Energético
router.get('/extrato', auth.logado, extrato.consultarExtrato);

// UC03 - Acessar Histórico de Trocas/Consumo
router.get('/historico', auth.logado, historico.acessarHistoricoTrocas);

module.exports = router;