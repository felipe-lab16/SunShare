// C-Conta: cadastro, login e logout
const bcrypt = require('bcryptjs');
const Usuario = require('../models/usuarioModel');

exports.telaCadastro = (req, res) => res.render('comum/cadastro', { erro: null });
exports.telaLogin = (req, res) => res.render('comum/login', { erro: null });

exports.cadastrar = async (req, res) => {
  const { nome, email, senha, tipo, cidade } = req.body;
  const email = (req.body.email || '').trim().toLowerCase();
  try {
    if (!nome || !email || !senha || !tipo) {
      return res.render('comum/cadastro', { erro: 'Preencha todos os campos obrigatórios' });
    }
    if (tipo !== 'consumidor' && tipo !== 'gerador') {
      return res.render('comum/cadastro', { erro: 'Tipo de conta inválido' });
    }
    if (await Usuario.buscarPorEmail(email)) {
      return res.render('comum/cadastro', { erro: 'E-mail já cadastrado' });
    }
    await Usuario.criar({ nome, email, senha: bcrypt.hashSync(senha, 10), tipo, cidade });
    res.redirect('/login');
  } catch (e) {
    console.error(e);
    res.render('comum/cadastro', { erro: 'Erro ao cadastrar. Tente novamente.' });
  }
};

exports.entrar = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const u = await Usuario.buscarPorEmail(email);
    if (!u || !bcrypt.compareSync(req.body.senha || '', u.senha)) {
      return res.render('comum/login', { erro: 'E-mail ou senha inválidos' });
    }
    req.session.usuario = { id: u.id, nome: u.nome, tipo: u.tipo };
    res.redirect(u.tipo === 'gerador' ? '/gerador' : '/consumidor');
  } catch (e) {
    console.error(e);
    res.render('comum/login', { erro: 'Erro ao entrar. Tente novamente.' });
  }
};

exports.sair = (req, res) => req.session.destroy(() => res.redirect('/login'));