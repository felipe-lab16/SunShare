// C-AlterarInformacoes: UC17 - Alterar Informações (Gerador)
const PainelVendedor = require('../models/painelVendedorModel');
const { redirecionar, falha } = require('./_util');

exports.telaAlterarInformacoes = async (req, res) => {
  try {
    const painelVendedor = await PainelVendedor.consultarPainelVendedor(req.session.usuario.id);
    res.render('gerador/alterarInformacoes', { painelVendedor });
  } catch (e) { falha(res, e); }
};

// configurarInformaçõesExcedente(): excedente disponível e preço do kWh
exports.alterarInformacoes = async (req, res) => {
  const { excedente_disponivel, preco_kwh } = req.body;
  try {
    if (!(Number(excedente_disponivel) >= 0) || !(Number(preco_kwh) >= 0) || excedente_disponivel === '' || preco_kwh === '') {
      return redirecionar(req, res, '/gerador/informacoes', { erro: 'Informe excedente e preço válidos.' });
    }
    await PainelVendedor.configurarInformacoesExcedente(req.session.usuario.id, { excedente_disponivel, preco_kwh });
    redirecionar(req, res, '/gerador/painel-vendedor', { sucesso: 'Informações atualizadas.' });
  } catch (e) { falha(res, e); }
};