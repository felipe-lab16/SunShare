// C-AcessarPerfil: UC14 - Acessar Perfil (Gerador)
const Perfil = require('../models/perfilModel');
const Usuario = require('../models/usuarioModel');
const { falha } = require('./_util');

// acessarPerfil(): consultarPerfil() -> perfil exibido
exports.acessarPerfil = async (req, res) => {
  try {
    const dados = await Usuario.buscarPorId(req.session.usuario.id);
    const perfil = await Perfil.consultarPerfil(req.session.usuario.id);
    res.render('gerador/acessarPerfil', { dados, perfil });
  } catch (e) { falha(res, e); }
};