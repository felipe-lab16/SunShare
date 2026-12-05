// C-PerfilGerador: UC12 - Acessar Perfil do Gerador (Consumidor)
const Usuario = require('../models/usuarioModel');
const Anuncio = require('../models/anuncioModel');

// acessarPerfilGerador(): consultarPerfil() + consultarAnuncios()
exports.acessarPerfilGerador = async (req, res) => {
  try {
    const gerador = await Usuario.buscarPorId(req.params.id);
    if (!gerador || gerador.tipo !== 'gerador') {
      return res.status(404).send('Gerador não encontrado');
    }
    const anuncios = await Anuncio.consultarAnuncios(gerador.id);
    res.render('consumidor/perfilGerador', { gerador, anuncios });
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro ao carregar o perfil');
  }
};