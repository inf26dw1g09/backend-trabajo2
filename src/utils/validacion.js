// Funciones pequeñas para comprobar los datos que llegan en el body (JSON).
// Si un dato no es válido, el controlador responde 400 en vez de dejar que MySQL
// falle con un error 500.

// Entero positivo: acepta 5 o "5", pero no "abc", 0, -1 ni 2.5
const esEnteroPositivo = (valor) => /^\d+$/.test(String(valor)) && Number(valor) > 0;

// Fecha con formato AAAA-MM-DD y que exista de verdad (rechaza 2026-02-30)
const esFecha = (valor) => {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor);
};

// Email con forma básica texto@dominio.ext
const esEmail = (valor) => typeof valor === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);

// En JSON un booleano es true o false (sin comillas). "false" entre comillas es un texto.
const esBooleano = (valor) => typeof valor === 'boolean';

// Texto no vacío
const esTexto = (valor) => typeof valor === 'string' && valor.trim() !== '';

module.exports = { esEnteroPositivo, esFecha, esEmail, esBooleano, esTexto };
