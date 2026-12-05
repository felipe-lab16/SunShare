// Rotas do Consumidor (UC04 a UC13). Todas exigem login de consumidor.
const router = require('express').Router();
const auth = require('../middleware/auth');

router.use(auth.logado, auth.tipo('consumidor'));

router.get('/', (req, res) => res.render('consumidor/inicio'));

module.exports = router;