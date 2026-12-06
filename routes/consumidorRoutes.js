// Rotas do Consumidor (UC04 a UC13). Todas exigem login de consumidor.
const router = require('express').Router();
const auth = require('../middleware/auth');

const gerenciarPerfil = require('../controllers/gerenciarPerfilController');
const informacoes = require('../controllers/informacoesPessoaisController');
const consumoMensal = require('../controllers/consumoGastoMensalController');
const geradoresContratados = require('../controllers/geradoresContratadosController');
const paineisConsumidos = require('../controllers/paineisConsumidosControllers');
const cancelar = require('../controllers/cancelarContratoController');
const renovar = require('../controllers/renovarContratoController');
const buscarGeradores = require('../controllers/buscarGeradoresController');
const perfilGerador = require('../controllers/perfilGeradorController');
const solicitar = require('../controllers/solicitarServicoController');
const ofertas = require('../controllers/enviarOfertaController');

router.use(auth.logado, auth.tipo('consumidor'));

router.get('/', (req, res) => res.render('consumidor/inicio'));

// UC04 - Gerenciar Perfil
router.get('/perfil', gerenciarPerfil.gerenciarPerfil);

// UC05 - Alterar Informações
router.get('/perfil/alterar', informacoes.telaAlterarInformacoes);
router.post('/perfil/alterar', informacoes.alterarInformacoesPessoais);

// UC06 - Visualizar Consumo e Gasto Mensal
router.get('/consumo', consumoMensal.visualizarConsumoGastoMensal);

// UC07 - Visualizar Geradores Contratados (lista de contratos)
router.get('/contratos', geradoresContratados.visualizarGeradoresContratados);

// UC08 - Consultar Painéis Consumidos
router.get('/paineis', paineisConsumidos.visualizarPaineisConsumidos);

// UC09 - Cancelar Contrato
router.post('/contratos/:id/cancelar', cancelar.cancelarContrato);

// UC10 - Renovar Contrato
router.post('/contratos/:id/renovar', renovar.renovarContrato);

// UC11 - Buscar Perfis de Geradores
router.get('/geradores', buscarGeradores.buscarPerfilGerador);

// UC12 - Acessar Perfil do Gerador
router.get('/geradores/:id', perfilGerador.acessarPerfilGerador);

// UC13 - Solicitar Serviço
router.get('/solicitar/:anuncioId', solicitar.telaSolicitarServico);
router.post('/solicitacoes', solicitar.solicitarServico);
router.get('/solicitacoes', solicitar.minhasSolicitacoes);

// Ofertas recebidas (enviadas pelo gerador no UC22)
router.get('/ofertas', ofertas.listarOfertas);

module.exports = router;