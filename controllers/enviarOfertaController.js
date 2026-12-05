// C-EnviarOferta: UC22 - Enviar Oferta (Gerador)
const Usuario = require('../models/usuarioModel');
const Oferta = require('../models/ofertaModel');
const { redirecionar, falha, positivo } = require('./_util');

// Tela do formulário: consultarPerfil() -> consumidor selecionado
exports.telaEnviarOferta = async (req, res) => {
  try {
    const consumidor = await Usuario.buscarPorId(req.params.consumidorId);
    if (!consumidor || consumidor.tipo !== 'consumidor') {
      return res.status(404).send('Consumidor não encontrado');
    }
    res.render('gerador/enviarOferta', { consumidor });
  } catch (e) { falha(res, e); }
};

// enviarOferta(): registrarOferta() -> envio confirmado
exports.enviarOferta = async (req, res) => {
  const { consumidor_id, valor, mensagem } = req.body;
  try {
    const consumidor = consumidor_id ? await Usuario.buscarPorId(consumidor_id) : null;
    if (!consumidor || consumidor.tipo !== 'consumidor' || !positivo(valor)) {
      return redirecionar(req, res, consumidor ? `/gerador/ofertas/nova/${consumidor.id}` : '/gerador/consumidores',
        { erro: 'Dados inválidos: informe um valor maior que zero.' });
    }
    await Oferta.registrarOferta({ gerador_id: req.session.usuario.id, consumidor_id: consumidor.id, valor, mensagem });
    redirecionar(req, res, '/gerador/ofertas', { sucesso: 'Envio confirmado.' });
  } catch (e) { falha(res, e); }
};

// Lista de ofertas enviadas (gerador) ou recebidas (consumidor)
exports.listarOfertas = async (req, res) => {
  try {
    const ofertas = await Oferta.consultarOfertas(req.session.usuario);
    const campo = req.session.usuario.tipo === 'gerador' ? 'consumidor_id' : 'gerador_id';
    const nomes = await Usuario.buscarNomes(ofertas.map(o => o[campo]));
    const lista = ofertas.map(o => ({ ...o, outro: nomes[o[campo]] || null }));
    res.render(`${req.session.usuario.tipo}/ofertas`, { ofertas: lista });
  } catch (e) { falha(res, e); }
};

// excluirOferta()
exports.excluirOferta = async (req, res) => {
  try {
    await Oferta.excluirOferta(req.params.id, req.session.usuario.id);
    redirecionar(req, res, '/gerador/ofertas', { sucesso: 'Oferta excluída.' });
  } catch (e) { falha(res, e); }
};