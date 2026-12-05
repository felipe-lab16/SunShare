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

exports.buscarPorId = async (id) => {
  const { data, error } = await db.from('usuario').select('id, nome, email, tipo, cidade').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
};