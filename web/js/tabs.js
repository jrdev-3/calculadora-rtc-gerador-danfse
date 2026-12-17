// Abas de modo com ARIA (tablist/tab/tabpanel), clique e navegação por teclado.

export function inicializarAbas(tablist) {
  if (!tablist) return;

  const abas = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const paineis = abas.map((aba) => document.getElementById(aba.getAttribute("aria-controls")));

  function ativar(indice, focar = false) {
    abas.forEach((aba, i) => {
      const ativa = i === indice;
      aba.classList.toggle("is-active", ativa);
      aba.setAttribute("aria-selected", String(ativa));
      aba.tabIndex = ativa ? 0 : -1;
      if (paineis[i]) paineis[i].hidden = !ativa;
    });
    if (focar) abas[indice].focus();
  }

  abas.forEach((aba, indice) => {
    aba.addEventListener("click", () => ativar(indice));
    aba.addEventListener("keydown", (evento) => {
      let alvo = null;
      if (evento.key === "ArrowRight") alvo = (indice + 1) % abas.length;
      else if (evento.key === "ArrowLeft") alvo = (indice - 1 + abas.length) % abas.length;
      else if (evento.key === "Home") alvo = 0;
      else if (evento.key === "End") alvo = abas.length - 1;
      if (alvo === null) return;
      evento.preventDefault();
      ativar(alvo, true);
    });
  });

  const inicial = Math.max(
    0,
    abas.findIndex((aba) => aba.getAttribute("aria-selected") === "true"),
  );
  ativar(inicial);
}
