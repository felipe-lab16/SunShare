// Rotas do Gerador (UC14 a UC23). Todas exigem login de gerador.
const router = require('express').Router();
const auth = require('../middleware/auth');

router.use(auth.logado, auth.tipo('gerador'));

router.get('/', (req, res) => res.render('gerador/inicio'));

module.exports = router;