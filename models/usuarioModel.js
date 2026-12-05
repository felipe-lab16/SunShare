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

// Busca usuários de um tipo, filtrando por nome ou cidade se houver busca
async function buscarPorTipo(tipo, busca) {
  let consulta = db.from('usuario').select('id, nome, cidade').eq('tipo', tipo).order('nome');
  busca = (busca || '').replace(/[,()%*]/g, ' ').trim(); // tira caracteres que quebram o filtro
  if (busca) consulta = consulta.or(`nome.ilike.%${busca}%,cidade.ilike.%${busca}%`);
  const { data, error } = await consulta;
  if (error) throw error;
  return data;
}

// UC11: buscarPerfisGeradores()
exports.buscarPerfisGeradores = (busca) => buscarPorTipo('gerador', busca);

// UC21: buscarPerfisConsumidores()
exports.buscarPerfisConsumidores = (busca) => buscarPorTipo('consumidor', busca);

// UC05: alterarInformaçõesPessoais() - parte que fica na tabela usuario
exports.atualizar = async (id, { nome, cidade }) => {
  const { error } = await db.from('usuario').update({ nome, cidade }).eq('id', id);
  if (error) throw error;
};

// Devolve { id: nome } para mostrar nomes em listas de contratos, ofertas etc.
exports.buscarNomes = async (ids) => {
  const unicos = [...new Set(ids.filter(Boolean))];
  if (unicos.length === 0) return {};
  const { data, error } = await db.from('usuario').select('id, nome, cidade').in('id', unicos);
  if (error) throw error;
  return Object.fromEntries(data.map(u => [u.id, u]));
};