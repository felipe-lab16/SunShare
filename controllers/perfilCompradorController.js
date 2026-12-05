// C-PerfilComprador: UC20 - Acessar Perfil do Comprador (Gerador)
const Usuario = require('../models/usuarioModel');
const Perfil = require('../models/perfilModel');
const { falha } = require('./_util');

// acessarPerfilComprador(): consultarPerfil() -> perfil do comprador exibido
exports.acessarPerfilComprador = async (req, res) => {
  try {
    const consumidor = await Usuario.buscarPorId(req.params.id);
    if (!consumidor || consumidor.tipo !== 'consumidor') {
      return res.status(404).send('Consumidor não encontrado');
    }
    const perfil = await Perfil.consultarPerfil(consumidor.id);
    res.render('gerador/perfilComprador', { consumidor, perfil });
  } catch (e) { falha(res, e); }
};