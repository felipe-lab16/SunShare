// E-Contrato: dataInicio, dataFinal, validade (meses)
const db = require('../database/db');

const hoje = () => new Date().toISOString().slice(0, 10);

// Soma meses a uma data 'AAAA-MM-DD'
function somarMeses(data, meses) {
  const d = new Date(data + 'T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth() + Number(meses));
  return d.toISOString().slice(0, 10);
}

// criarContrato(): chamado quando o gerador aceita uma solicitação (UC23)
exports.criarContrato = async ({ solicitacao_id, consumidor_id, gerador_id, validade = 12 }) => {
  const data_inicio = hoje();
  const { error } = await db.from('contrato').insert({
    solicitacao_id, consumidor_id, gerador_id, data_inicio,
    data_final: somarMeses(data_inicio, validade), validade, status: 'ativo'
  });
  if (error) throw error;
};

// consultarContrato(): um contrato, só se pertencer ao usuário
exports.consultarContrato = async (id, usuario) => {
  const campo = usuario.tipo === 'gerador' ? 'gerador_id' : 'consumidor_id';
  const { data, error } = await db.from('contrato').select('*')
    .eq('id', id).eq(campo, usuario.id).maybeSingle();
  if (error) throw error;
  return data;
};

// consultarContratos(): todos os contratos do usuário (consumidor ou gerador)
exports.consultarContratos = async (usuario, somenteAtivos = false) => {
  const campo = usuario.tipo === 'gerador' ? 'gerador_id' : 'consumidor_id';
  let consulta = db.from('contrato')
    .select('id, solicitacao_id, consumidor_id, gerador_id, data_inicio, data_final, validade, status')
    .eq(campo, usuario.id).order('data_inicio', { ascending: false });
  if (somenteAtivos) consulta = consulta.eq('status', 'ativo');
  const { data, error } = await consulta;
  if (error) throw error;
  return data;
};

// UC09: cancelarContrato()
exports.cancelarContrato = async (id) => {
  const { error } = await db.from('contrato').update({ status: 'cancelado' }).eq('id', id);
  if (error) throw error;
};

// UC10: renovarContrato() - estende a data final pela validade do contrato
exports.renovarContrato = async (contrato) => {
  const base = contrato.data_final && contrato.data_final > hoje() ? contrato.data_final : hoje();
  const { error } = await db.from('contrato')
    .update({ data_final: somarMeses(base, contrato.validade || 12), status: 'ativo' })
    .eq('id', contrato.id);
  if (error) throw error;
};