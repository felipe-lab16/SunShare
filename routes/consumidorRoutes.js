// Rotas do Consumidor (UC04 a UC13). Todas exigem login de consumidor.
const router = require('express').Router();
const auth = require('../middleware/auth');
const buscarGeradores = require('../controllers/buscarGeradoresController');
const perfilGerador = require('../controllers/perfilGeradorController');

router.use(auth.logado, auth.tipo('consumidor'));

router.get('/', (req, res) => res.render('consumidor/inicio'));

// UC11 - Buscar Perfis de Geradores
router.get('/geradores', buscarGeradores.buscarPerfilGerador);

// UC12 - Acessar Perfil do Gerador
router.get('/geradores/:id', perfilGerador.acessarPerfilGerador);

module.exports = router;