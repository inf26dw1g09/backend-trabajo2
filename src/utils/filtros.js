// Construye la cláusula WHERE a partir de los parámetros de la URL (?campo=valor).
// Cada filtro se define como { param, columna, tipo }:
//   tipo 'igual'    -> columna = ?
//   tipo 'contiene' -> columna LIKE %valor%
//   tipo 'booleano' -> acepta true/false/1/0
//   tipo 'entero'   -> número entero
// Los valores siempre van como parámetros (?), nunca dentro del texto SQL.

const construirFiltros = (query, definiciones) => {
  const condiciones = [];
  const valores = [];

  for (const { param, columna, tipo } of definiciones) {
    const valor = query[param];
    if (valor === undefined || valor === '') continue;

    if (tipo === 'contiene') {
      condiciones.push(`${columna} LIKE ?`);
      valores.push(`%${valor}%`);
    } else if (tipo === 'booleano') {
      if (!['true', 'false', '1', '0'].includes(String(valor).toLowerCase())) {
        return { error: `El parámetro "${param}" debe ser true o false` };
      }
      condiciones.push(`${columna} = ?`);
      valores.push(['true', '1'].includes(String(valor).toLowerCase()));
    } else if (tipo === 'entero') {
      if (!/^\d+$/.test(String(valor))) {
        return { error: `El parámetro "${param}" debe ser un número entero` };
      }
      condiciones.push(`${columna} = ?`);
      valores.push(Number(valor));
    } else {
      condiciones.push(`${columna} = ?`);
      valores.push(valor);
    }
  }

  const where = condiciones.length ? ` WHERE ${condiciones.join(' AND ')}` : '';
  return { where, valores };
};

module.exports = { construirFiltros };
