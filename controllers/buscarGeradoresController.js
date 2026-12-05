// C-BuscarGeradores: UC11 - Buscar Perfis de Geradores (Consumidor)
const Usuario = require('../models/usuarioModel');

// buscarPerfilGerador(): busca os perfis e exibe os resultados
exports.buscarPerfilGerador = async (req, res) => {
  const busca = (req.query.busca || '').trim();
  try {
    const geradores = await Usuario.buscarPerfisGeradores(busca);
    res.render('consumidor/buscarGeradores', { geradores, busca });
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro ao buscar geradores');
  }
};