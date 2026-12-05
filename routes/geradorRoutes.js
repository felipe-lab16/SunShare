// Rotas do Gerador (UC14 a UC23). Todas exigem login de gerador.
const router = require('express').Router();
const auth = require('../middleware/auth');
const anuncio = require('../controllers/anuncioController');

router.use(auth.logado, auth.tipo('gerador'));

router.get('/', (req, res) => res.render('gerador/inicio'));

// UC18 - Fazer Anúncio
router.get('/anuncios', anuncio.telaFazerAnuncio);
router.post('/anuncios', anuncio.fazerAnuncio);
router.post('/planos', anuncio.criarPlano);

module.exports = router;