// Feedback visual reutilizável: título, mensagem e estado de erro/sucesso.

export function criarFeedback(elemento) {
  function mostrar(tipo, titulo, texto) {
    elemento.className = `feedback feedback--${tipo}`;
    elemento.replaceChildren();

    const conteudo = document.createElement("div");
    const tituloEl = document.createElement("span");
    tituloEl.className = "feedback__title";
    tituloEl.textContent = titulo;
    conteudo.appendChild(tituloEl);

    if (texto) {
      const textoEl = document.createElement("span");
      textoEl.className = "feedback__text";
      textoEl.textContent = texto;
      conteudo.appendChild(textoEl);
    }

    elemento.appendChild(conteudo);
    elemento.hidden = false;
  }

  function limpar() {
    elemento.hidden = true;
    elemento.replaceChildren();
  }

  return {
    mostrar,
    limpar,
    erro: (titulo, texto) => mostrar("error", titulo, texto),
    sucesso: (titulo, texto) => mostrar("success", titulo, texto),
    info: (titulo, texto) => mostrar("info", titulo, texto),
  };
}
