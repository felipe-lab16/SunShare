// Rotas do Gerador (UC14 a UC23). Todas exigem login de gerador.
const router = require('express').Router();
const auth = require('../middleware/auth');

const acessarPerfil = require('../controllers/acessarPerfilController');
const paineisAlugados = require('../controllers/paineisAlugadosController');
const editarPerfil = require('../controllers/editarPerfilController');
const alterarInformacoes = require('../controllers/alterarInformacoesController');
const anuncio = require('../controllers/anuncioController');
const painelVendedor = require('../controllers/painelVendedorController');
const perfilComprador = require('../controllers/perfilCompradorController');
const buscarConsumidores = require('../controllers/buscarConsumidoresController');
const ofertas = require('../controllers/enviarOfertaController');
const solicitacoes = require('../controllers/acessarSolicitacoesController');

router.use(auth.logado, auth.tipo('gerador'));

router.get('/', (req, res) => res.render('gerador/inicio'));

// UC14 - Acessar Perfil
router.get('/perfil', acessarPerfil.acessarPerfil);

// UC15 - Consultar Painéis Alugados (+ cadastro de painel e lançamento de consumo)
router.get('/paineis', paineisAlugados.consultarPaineis);
router.post('/paineis', paineisAlugados.cadastrarPainel);
router.post('/paineis/:id/status', paineisAlugados.alterarStatusPainel);
router.post('/contratos/:id/consumo', paineisAlugados.registrarConsumo);

// UC16 - Editar Perfil
router.get('/perfil/editar', editarPerfil.telaEditarPerfil);
router.post('/perfil/editar', editarPerfil.editarPerfilGerador);

// UC17 - Alterar Informações (excedente e preço)
router.get('/informacoes', alterarInformacoes.telaAlterarInformacoes);
router.post('/informacoes', alterarInformacoes.alterarInformacoes);

// UC18 - Fazer Anúncio
router.get('/anuncios', anuncio.telaFazerAnuncio);
router.post('/anuncios', anuncio.fazerAnuncio);
router.post('/planos', anuncio.criarPlano);

// UC19 - Acessar Painel de Vendedor
router.get('/painel-vendedor', painelVendedor.acessarPainelVendedor);

// UC20 - Acessar Perfil do Comprador
router.get('/consumidores/:id', perfilComprador.acessarPerfilComprador);

// UC21 - Buscar Consumidores
router.get('/consumidores', buscarConsumidores.buscarConsumidores);

// UC22 - Enviar Oferta
router.get('/ofertas/nova/:consumidorId', ofertas.telaEnviarOferta);
router.post('/ofertas', ofertas.enviarOferta);
router.get('/ofertas', ofertas.listarOfertas);
router.post('/ofertas/:id/excluir', ofertas.excluirOferta);

// UC23 - Acessar Solicitações (aceitar cria o contrato)
router.get('/solicitacoes', solicitacoes.acessarSolicitacoes);
router.post('/solicitacoes/:id/aceitar', solicitacoes.aceitarSolicitacao);
router.post('/solicitacoes/:id/recusar', solicitacoes.recusarSolicitacao);

module.exports = router;