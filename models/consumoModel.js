// E-Consumo: mes, kwh, gastoTotal
const db = require('../database/db');

// Registros de consumo de uma lista de contratos, opcionalmente num período (AAAA-MM-DD)
async function buscar(contratoIds, inicio, fim) {
  if (contratoIds.length === 0) return [];
  let consulta = db.from('consumo').select('id, contrato_id, mes, kwh, gasto_total')
    .in('contrato_id', contratoIds).order('mes');
  if (inicio) consulta = consulta.gte('mes', inicio);
  if (fim) consulta = consulta.lte('mes', fim);
  const { data, error } = await consulta;
  if (error) throw error;
  return data;
}

// UC06: consultarConsumoMensal() - soma kwh e gasto por mês
exports.consultarConsumoMensal = async (contratoIds) => {
  const registros = await buscar(contratoIds);
  const porMes = {};
  for (const r of registros) {
    const mes = String(r.mes).slice(0, 7); // AAAA-MM
    porMes[mes] = porMes[mes] || { mes, kwh: 0, gasto_total: 0 };
    porMes[mes].kwh += Number(r.kwh);
    porMes[mes].gasto_total += Number(r.gasto_total || 0);
  }
  return Object.values(porMes);
};

// UC02: consultarPorPeriodo()
exports.consultarPorPeriodo = (contratoIds, inicio, fim) => buscar(contratoIds, inicio, fim);

// UC03: consultarHistorico() - histórico de consumo
exports.consultarHistorico = (contratoIds) => buscar(contratoIds);

// Registro de consumo de um contrato (lançado pelo gerador)
exports.registrarConsumo = async ({ contrato_id, mes, kwh, gasto_total }) => {
  const { error } = await db.from('consumo').insert({ contrato_id, mes, kwh, gasto_total });
  if (error) throw error;
};