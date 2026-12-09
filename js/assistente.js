(function () {
  "use strict";
  if (document.querySelector(".vivelle-assistant-launch")) return;

  const areas = {
    Senior: "Companhia, apoio na rotina, refeições e acompanhamento, mediante avaliação.",
    Kids: "Babysitting e acompanhamento de crianças, respeitando a rotina e as orientações da família.",
    Pets: "Passeios, visitas ao domicílio e companhia para animais de estimação.",
    Casa: "Limpeza doméstica regular ou pontual e organização de ambientes."
  };
  const pricing = "O orçamento é personalizado: depende do serviço, da zona, do horário e da duração.";
  const zone = "Atendemos no Grande Porto, mediante disponibilidade.";
  const homeLabel = "Voltar ao menu inicial";
  const seen = new Set();
  const topics = new Set();
  const launch = document.createElement("button");
  launch.className = "vivelle-assistant-launch";
  launch.type = "button";
  launch.setAttribute("aria-expanded", "false");
  launch.setAttribute("aria-controls", "vivelle-assistant-panel");
  launch.innerHTML = '<span aria-hidden="true">✦</span> Assistente Vivelle';

  const panel = document.createElement("section");
  panel.id = "vivelle-assistant-panel";
  panel.className = "vivelle-assistant";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Assistente virtual da Vivelle");
  panel.innerHTML = '<header class="va-head"><div class="va-mark" aria-hidden="true">V</div><div><strong>Assistente Vivelle</strong><small>Orientação rápida</small></div><button class="va-close" type="button" aria-label="Fechar assistente">×</button></header><div class="va-body" aria-live="polite"></div><form class="va-form" hidden style="display:none"><input class="va-input" aria-label="Escreva a sua pergunta" placeholder="Ex.: Em que zonas atendem?" maxlength="180" autocomplete="off" required><button class="va-send" type="submit">Perguntar</button></form>';
  document.body.append(launch, panel);
  const body = panel.querySelector(".va-body");
  const form = panel.querySelector(".va-form");
  const input = panel.querySelector(".va-input");
  const close = panel.querySelector(".va-close");

  function showInput(show) {
    form.hidden = !show;
    form.style.display = show ? "" : "none";
  }

  function message(text, user) {
    const line = document.createElement("div");
    line.className = "va-message" + (user ? " user" : "");
    line.textContent = text;
    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
  }

  function choices(entries, focus) {
    const group = document.createElement("div");
    group.className = "va-options";
    entries.forEach(([label, action]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "va-option";
      button.textContent = label;
      button.addEventListener("click", () => {
        if (!group.isConnected) return;
        group.remove();
        action();
      });
      group.appendChild(button);
    });
    body.appendChild(group);
    if (focus) group.firstElementChild.focus({ preventScroll: true });
    body.scrollTop = body.scrollHeight;
    return group;
  }

  function toggle(open, restoreFocus = true) {
    panel.hidden = !open;
    launch.setAttribute("aria-expanded", String(open));
    if (open && !body.childElementCount) home();
    else if (open) close.focus({ preventScroll: true });
    else if (restoreFocus) launch.focus({ preventScroll: true });
  }

  function jump(id) {
    const section = document.getElementById(id);
    if (!section) return home();
    toggle(false, false);
    body.replaceChildren();
    window.location.hash = id;
    section.scrollIntoView({ block: "start" });
    const heading = section.querySelector("h2");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  const quote = () => jump("contacto");
  const apply = () => jump("candidaturas");
  const contact = () => jump("contacto");
  const menu = () => [homeLabel, home];

  function home() {
    seen.clear();
    topics.clear();
    input.value = "";
    showInput(false);
    body.replaceChildren();
    message("Olá! Posso ajudar a escolher um serviço, esclarecer uma dúvida ou indicar onde pedir orçamento ou enviar uma candidatura.");
    choices([["Conhecer os serviços", services], ["Tirar uma dúvida", faq], ["Pedir orçamento", quote], ["Enviar candidatura", apply]], true);
  }

  function services() {
    message("Qual serviço quer conhecer?");
    choices(Object.keys(areas).map(name => [name, () => {
      message(name, true);
      message(areas[name]);
      choices([["Pedir orçamento", quote], ["Ver outro serviço", services], menu()], true);
    }]).concat([menu()]), true);
  }

  function faq() {
    message("Escolha uma dúvida frequente ou escreva a sua pergunta.");
    choices([["Zonas de atendimento", () => showAnswer(["zone", zone])], ["Como funciona o orçamento?", () => showAnswer(["price", pricing])], ["Escrever uma pergunta", ask], menu()], true);
  }

  function ask() {
    message("Escreva uma pergunta curta. Não inclua nomes, contactos nem dados de saúde.");
    input.value = "";
    showInput(true);
    const back = choices([menu()], false);
    back.classList.add("va-question-back");
    input.focus();
  }

  function classify(q) {
    if (/\b(112|emergencia|urgencia)\b/.test(q)) return ["emergency", "A Vivelle não é um serviço de emergência. Em caso de emergência, ligue 112."];
    if (/\b(candidat\w*|vagas?|emprego|recrut\w*|curriculo)\b|trabalhar (convosc|com)/.test(q)) return ["jobs", "Pode enviar uma candidatura espontânea pelo formulário Trabalhe connosco."];
    if (/\b(precos?|valores?|cust\w*|orcamento|pagamento)\b/.test(q)) return ["price", pricing];
    if (/\b(zona\w*|porto|maia|onde|localidade|concelho)\b/.test(q)) return ["zone", zone];
    if (/\b(horarios?|disponibilidade|pontual|regular|fins? de semana)\b/.test(q)) return ["schedule", "Pode pedir apoio pontual ou regular. A equipa confirma os horários e a disponibilidade antes do serviço."];
    if (/\b(senior|idos\w*)\b/.test(q)) return ["Senior", areas.Senior];
    if (/\b(kids|crianc\w*|bebes?|babysitting)\b/.test(q)) return ["Kids", areas.Kids];
    if (/\b(pets?|caes|cao|cachorr\w*|gat\w*|anima\w*|passeio\w*)\b/.test(q)) return ["Pets", areas.Pets];
    if (/\b(limpez\w*|domestic\w*|vivelle casa)\b/.test(q)) return ["Casa", areas.Casa];
    return null;
  }

  function stop(text) {
    message(text);
    choices([menu(), ["Ver contactos da Vivelle", contact]], true);
  }

  function showAnswer(result) {
    const [topic, answer] = result;
    if (topics.has(topic)) return stop("Já respondi a essa dúvida. Quer voltar ao menu inicial?");
    topics.add(topic);
    message(answer);
    const next = [menu()];
    if (topic !== "emergency") {
      next.unshift(topic === "jobs" ? ["Abrir formulário de candidatura", apply] : ["Pedir orçamento", quote]);
      if (topics.size < 3) next.splice(1, 0, ["Outra dúvida", faq]);
      else next.splice(1, 0, ["Ver contactos da Vivelle", contact]);
    }
    choices(next, true);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (form.hidden || panel.hidden) return;
    const value = input.value.trim();
    if (!value) return;
    showInput(false);
    input.value = "";
    body.querySelector(".va-question-back")?.remove();
    const question = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(question)) return stop("Esta pergunta já apareceu. Quer voltar ao menu inicial?");
    seen.add(question);
    const result = classify(question);
    if (!result) return stop("Não consegui identificar a sua dúvida. Quer voltar ao menu inicial ou ver os contactos da Vivelle?");
    if (topics.has(result[0])) return stop("Já respondi a essa dúvida. Quer voltar ao menu inicial?");
    message(value, true);
    showAnswer(result);
  });

  launch.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden) toggle(false);
  });
})();
