// C-PaineisAlugados: UC15 - Consultar Painéis Alugados (Gerador)
const Contrato = require('../models/contratoModel');
const Painel = require('../models/painelModel');
const Consumo = require('../models/consumoModel');
const Usuario = require('../models/usuarioModel');
const { redirecionar, falha, positivo } = require('./_util');

// consultarPaineis(): contratos do gerador -> painéis alugados
exports.consultarPaineis = async (req, res) => {
  try {
    const geradorId = req.session.usuario.id;
    const contratos = await Contrato.consultarContratos(req.session.usuario, true);
    const nomes = await Usuario.buscarNomes(contratos.map(c => c.consumidor_id));
    const paineis = await Painel.consultarPaineis([geradorId]);
    res.render('gerador/paineisAlugados', {
      paineis,
      contratos: contratos.map(c => ({ ...c, consumidor: nomes[c.consumidor_id] || null }))
    });
  } catch (e) { falha(res, e); }
};

// Cadastro de painel (necessário para existir painel a alugar)
exports.cadastrarPainel = async (req, res) => {
  try {
    if (!positivo(req.body.capacidade)) {
      return redirecionar(req, res, '/gerador/paineis', { erro: 'Informe uma capacidade maior que zero.' });
    }
    await Painel.cadastrarPainel({ gerador_id: req.session.usuario.id, capacidade: req.body.capacidade });
    redirecionar(req, res, '/gerador/paineis', { sucesso: 'Painel cadastrado.' });
  } catch (e) { falha(res, e); }
};

// Marca um painel como alugado ou disponível
exports.alterarStatusPainel = async (req, res) => {
  const status = req.body.status === 'alugado' ? 'alugado' : 'disponivel';
  try {
    await Painel.alterarStatus(req.params.id, req.session.usuario.id, status);
    redirecionar(req, res, '/gerador/paineis', { sucesso: 'Status do painel atualizado.' });
  } catch (e) { falha(res, e); }
};

// Lançamento do consumo mensal de um contrato (alimenta UC02, UC03 e UC06)
exports.registrarConsumo = async (req, res) => {
  const { mes, kwh, gasto_total } = req.body;
  try {
    const contrato = await Contrato.consultarContrato(req.params.id, req.session.usuario);
    if (!contrato || !mes || !positivo(kwh)) {
      return redirecionar(req, res, '/gerador/paineis', { erro: 'Dados de consumo inválidos.' });
    }
    // input type="month" manda AAAA-MM; o banco guarda como o dia 1 do mês
    const data = mes.length === 7 ? `${mes}-01` : mes;
    await Consumo.registrarConsumo({ contrato_id: contrato.id, mes: data, kwh, gasto_total: gasto_total || 0 });
    redirecionar(req, res, '/gerador/paineis', { sucesso: 'Consumo registrado.' });
  } catch (e) { falha(res, e); }
};