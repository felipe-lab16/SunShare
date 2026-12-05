// C-EditarPerfil: UC16 - Editar Perfil (Gerador)
const Perfil = require('../models/perfilModel');
const Usuario = require('../models/usuarioModel');
const { redirecionar, falha } = require('./_util');

exports.telaEditarPerfil = async (req, res) => {
  try {
    const dados = await Usuario.buscarPorId(req.session.usuario.id);
    const perfil = await Perfil.consultarPerfil(req.session.usuario.id);
    res.render('gerador/editarPerfil', { dados, perfil });
  } catch (e) { falha(res, e); }
};

// editarPerfilGerador(): editarPerfil() -> perfil atualizado
exports.editarPerfilGerador = async (req, res) => {
  const { nome, cidade, telefone, endereco, descricao } = req.body;
  try {
    if (!nome || !nome.trim()) {
      return redirecionar(req, res, '/gerador/perfil/editar', { erro: 'O nome é obrigatório.' });
    }
    await Usuario.atualizar(req.session.usuario.id, { nome: nome.trim(), cidade });
    await Perfil.editarPerfil(req.session.usuario.id, { telefone, endereco, descricao });
    req.session.usuario.nome = nome.trim();
    redirecionar(req, res, '/gerador/perfil', { sucesso: 'Edição confirmada.' });
  } catch (e) { falha(res, e); }
};