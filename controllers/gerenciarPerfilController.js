// C-GerenciarPerfil: UC04 - Gerenciar Perfil (Consumidor)
const Perfil = require('../models/perfilModel');
const Usuario = require('../models/usuarioModel');
const { falha } = require('./_util');

// gerenciarPerfil(): consultarPerfil() e exibe as opções de gerenciamento
exports.gerenciarPerfil = async (req, res) => {
  try {
    const dados = await Usuario.buscarPorId(req.session.usuario.id);
    const perfil = await Perfil.consultarPerfil(req.session.usuario.id);
    res.render('consumidor/gerenciarPerfil', { dados, perfil });
  } catch (e) { falha(res, e); }
};