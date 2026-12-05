// C-PainelVendedor: UC19 - Acessar Painel de Vendedor (Gerador)
const PainelVendedor = require('../models/painelVendedorModel');
const { falha } = require('./_util');

// acessarPainelVendedor(): consultarPainelVendedor() -> informações de excedente e preço
exports.acessarPainelVendedor = async (req, res) => {
  try {
    const painelVendedor = await PainelVendedor.consultarPainelVendedor(req.session.usuario.id);
    res.render('gerador/painelVendedor', { painelVendedor });
  } catch (e) { falha(res, e); }
};