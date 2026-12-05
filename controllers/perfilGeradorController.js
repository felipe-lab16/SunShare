// C-PerfilGerador: UC12 - Acessar Perfil do Gerador (Consumidor)
const Usuario = require('../models/usuarioModel');
const Perfil = require('../models/perfilModel');
const Anuncio = require('../models/anuncioModel');
const { falha } = require('./_util');

// acessarPerfilGerador(): consultarPerfil() + consultarAnuncios()
exports.acessarPerfilGerador = async (req, res) => {
  try {
    const gerador = await Usuario.buscarPorId(req.params.id);
    if (!gerador || gerador.tipo !== 'gerador') {
      return res.status(404).send('Gerador não encontrado');
    }
    const perfil = await Perfil.consultarPerfil(gerador.id);
    const anuncios = await Anuncio.consultarAnuncios(gerador.id);
    res.render('consumidor/perfilGerador', { gerador, perfil, anuncios });
  } catch (e) { falha(res, e); }
};