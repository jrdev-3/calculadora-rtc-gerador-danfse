// Validação dos campos do montador usando os atributos do próprio HTML
// (required, pattern, title/data-msg-required/data-msg-pattern).

export function validarCampo(campo) {
  const valor = (campo.value ?? "").trim();

  if (!valor) {
    if (!campo.required) return "";
    if (campo.dataset.msgRequired) return campo.dataset.msgRequired;
    return campo.tagName === "SELECT" ? "Selecione uma opção." : "Preencha este campo obrigatório.";
  }

  const pattern = campo.getAttribute("pattern");
  if (!pattern) return "";

  try {
    const regex = new RegExp(`^(?:${pattern})$`);
    if (!regex.test(valor)) {
      return campo.dataset.msgPattern || campo.title || "Valor em formato inválido.";
    }
  } catch {
    return campo.dataset.msgPattern || campo.title || "Valor em formato inválido.";
  }

  return "";
}

export function marcarErro(campo, mensagem) {
  const container = campo.closest(".field");
  if (!container) return;

  const idErro = `erro-${campo.id || "campo"}`;
  let erro = document.getElementById(idErro);
  if (!erro) {
    erro = document.createElement("p");
    erro.className = "field__error";
    erro.id = idErro;
    container.appendChild(erro);
  }
  erro.textContent = mensagem;

  const descritos = (campo.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
  if (!descritos.includes(idErro)) {
    descritos.push(idErro);
    campo.setAttribute("aria-describedby", descritos.join(" "));
  }
  campo.setAttribute("aria-invalid", "true");
  container.classList.add("field--invalid");
}

export function limparErroCampo(campo) {
  if (!campo) return;
  const idErro = `erro-${campo.id || "campo"}`;
  const container = campo.closest(".field");

  campo.removeAttribute("aria-invalid");
  const descritos = (campo.getAttribute("aria-describedby") || "")
    .split(/\s+/)
    .filter((id) => id && id !== idErro);
  if (descritos.length) campo.setAttribute("aria-describedby", descritos.join(" "));
  else campo.removeAttribute("aria-describedby");

  if (container) {
    container.classList.remove("field--invalid");
    container.querySelectorAll(".field__error").forEach((el) => el.remove());
  }
}

export function limparTodosErros(form) {
  form.querySelectorAll(".field--invalid").forEach((field) => {
    const campo = field.querySelector("[aria-invalid='true']");
    if (campo) limparErroCampo(campo);
    else field.classList.remove("field--invalid");
  });
  form.querySelectorAll(".field__error").forEach((el) => el.remove());
}

export function validarFormulario(form) {
  limparTodosErros(form);
  const erros = [];

  for (const campo of form.querySelectorAll("[name]")) {
    if (campo.disabled) continue;
    if (["checkbox", "radio", "file", "submit", "button", "reset", "hidden"].includes(campo.type)) continue;

    const mensagem = validarCampo(campo);
    if (!mensagem) continue;

    marcarErro(campo, mensagem);
    erros.push({ campo, mensagem });
  }

  return { valido: erros.length === 0, erros };
}

export function focarPrimeiroErro(erros) {
  if (!erros.length) return;
  const campo = erros[0].campo;

  const detalhes = campo.closest("details");
  if (detalhes) detalhes.open = true;

  campo.focus({ preventScroll: true });
  if (typeof campo.scrollIntoView === "function") {
    const reduzirMovimento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    campo.scrollIntoView({ block: "center", behavior: reduzirMovimento ? "auto" : "smooth" });
  }
}
