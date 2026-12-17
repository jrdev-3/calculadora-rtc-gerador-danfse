// Dispara o download de um Blob no navegador, sem manter estado.

export function baixarBlob(blob, nomeArquivo) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function baixarTexto(texto, nomeArquivo, tipo = "application/xml") {
  baixarBlob(new Blob([texto], { type: `${tipo};charset=utf-8` }), nomeArquivo);
}
