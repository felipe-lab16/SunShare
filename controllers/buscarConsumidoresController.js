// C-BuscarConsumidores: UC21 - Buscar Consumidores (Gerador)
const Usuario = require('../models/usuarioModel');
const { falha } = require('./_util');

// buscarConsumidores(): buscarPerfisConsumidores() -> resultados exibidos
exports.buscarConsumidores = async (req, res) => {
  const busca = (req.query.busca || '').trim();
  try {
    const consumidores = await Usuario.buscarPerfisConsumidores(busca);
    res.render('gerador/buscarConsumidores', { consumidores, busca });
  } catch (e) { falha(res, e); }
};