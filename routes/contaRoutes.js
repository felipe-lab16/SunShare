const router = require('express').Router();
const conta = require('../controllers/contaController');

router.get('/', (req, res) => res.redirect('/login'));
router.get('/cadastro', conta.telaCadastro);
router.post('/cadastro', conta.cadastrar);
router.get('/login', conta.telaLogin);
router.post('/login', conta.entrar);
router.get('/sair', conta.sair);

module.exports = router;