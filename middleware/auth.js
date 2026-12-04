// confere o token JWT e o tipo de usuario

// Só deixa passar quem está logado
exports.logado = (req, res, next) =>
  req.session.usuario ? next() : res.redirect('/login');

// Só deixa passar o tipo certo de usuário ('consumidor' ou 'gerador')
exports.tipo = (tipo) => (req, res, next) =>
  req.session.usuario && req.session.usuario.tipo === tipo
    ? next()
    : res.status(403).send('Acesso negado');