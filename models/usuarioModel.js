// E-Usuario: só este arquivo lê e grava a tabela usuario
const db = require('../database/db');

exports.criar = async ({ nome, email, senha, tipo, cidade }) => {
  const { error } = await db.from('usuario').insert({ nome, email, senha, tipo, cidade });
  if (error) throw error;
};

exports.buscarPorEmail = async (email) => {
  const { data, error } = await db.from('usuario').select('*').eq('email', email).maybeSingle();
  if (error) throw error;
  return data;
};

// buscarPerfisGeradores(): geradores, filtrando por nome ou cidade se houver busca
exports.buscarPerfisGeradores = async (busca) => {
  let consulta = db.from('usuario').select('id, nome, cidade').eq('tipo', 'gerador').order('nome');
  busca = (busca || '').replace(/[,()%*]/g, ' ').trim(); // tira caracteres que quebram o filtro
  if (busca) consulta = consulta.or(`nome.ilike.%${busca}%,cidade.ilike.%${busca}%`);
  const { data, error } = await consulta;
  if (error) throw error;
  return data;
};

exports.buscarPorId = async (id) => {
  const { data, error } = await db.from('usuario').select('id, nome, email, tipo, cidade').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
};