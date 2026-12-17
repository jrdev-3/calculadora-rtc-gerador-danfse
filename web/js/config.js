// Configuração única do front-end. Mantém números e URLs em um só lugar.
export const APP_CONFIG = Object.freeze({
  apiUrl: "/api/danfse",
  maxFileBytes: 5 * 1024 * 1024,
  extensaoPermitida: ".xml",
  pdfFileName: "danfse.pdf",
  xmlFileName: "nfse-teste.xml",
  situacaoPadrao: "0",
  canhotoPadrao: true,
});
