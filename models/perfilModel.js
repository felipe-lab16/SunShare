// E-Perfil: telefone, endereço, descricao, energiaGerada, energiaConsumida
const db = require('../database/db');

const VAZIO = { telefone: '', endereco: '', descricao: '', energia_gerada: 0, energia_consumida: 0 };

// consultarPerfil(): devolve o perfil do usuário (ou um perfil vazio, se ainda não existir)
exports.consultarPerfil = async (usuarioId) => {
  const { data, error } = await db.from('perfil').select('*').eq('usuario_id', usuarioId).maybeSingle();
  if (error) throw error;
  return data || { usuario_id: Number(usuarioId), ...VAZIO };
};

// editarPerfil(): cria ou atualiza o perfil
exports.editarPerfil = async (usuarioId, { telefone, endereco, descricao }) => {
  const { error } = await db.from('perfil')
    .upsert({ usuario_id: usuarioId, telefone, endereco, descricao }, { onConflict: 'usuario_id' });
  if (error) throw error;
};