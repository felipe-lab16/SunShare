// Ajudantes usados pelos controllers
exports.redirecionar = (req, res, url, flash) => {
  req.session.flash = flash;
  res.redirect(url);
};

exports.falha = (res, e) => {
  console.error(e);
  res.status(500).send('Erro no servidor. Veja o terminal.');
};

// Número maior que zero?
exports.positivo = (v) => Number(v) > 0;