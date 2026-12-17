// Formatação de datas locais nos formatos usados pelo XML nacional.

function doisDigitos(valor) {
  return String(valor).padStart(2, "0");
}

export function formatarDataLocal(data = new Date()) {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

// Retorna data/hora ISO 8601 com o offset local, ex.: 2026-12-16T10:15:30-03:00.
export function formatarDataHoraLocal(data = new Date()) {
  const minutosOffset = -data.getTimezoneOffset();
  const sinal = minutosOffset >= 0 ? "+" : "-";
  const absoluto = Math.abs(minutosOffset);
  const offset = `${sinal}${doisDigitos(Math.floor(absoluto / 60))}:${doisDigitos(absoluto % 60)}`;
  const dia = formatarDataLocal(data);
  const hora = `${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}:${doisDigitos(data.getSeconds())}`;
  return `${dia}T${hora}${offset}`;
}
