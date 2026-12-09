(function () {
  "use strict";

  var whatsapp = "351937052221";
  var state = {};
  var steps = [
    { key: "service", text: "Qual área procura?", options: ["Senior", "Kids", "Pets", "Casa"] },
    { key: "zone", text: "Em que zona do Grande Porto será o serviço?" },
    { key: "frequency", text: "É um apoio pontual ou regular?", options: ["Pontual", "Regular"] },
    { key: "schedule", text: "Que dias e horários seriam necessários?" },
    { key: "duration", text: "Por quanto tempo ou quantas horas?" },
    { key: "needs", text: "Conte brevemente que tipo de apoio procura. Não inclua diagnósticos, documentos ou outros dados sensíveis." },
    { key: "name", text: "Para terminar, qual é o seu primeiro nome?" }
  ];
  var step = 0;

  var launch = document.createElement("button");
  launch.className = "vivelle-assistant-launch";
  launch.type = "button";
  launch.setAttribute("aria-expanded", "false");
  launch.innerHTML = "<span aria-hidden=\"true\">✦</span> Assistente Vivelle";

  var panel = document.createElement("section");
  panel.className = "vivelle-assistant";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Assistente virtual da Vivelle");
  panel.innerHTML = '<header class="va-head"><div class="va-mark" aria-hidden="true">V</div><div><strong>Assistente Vivelle</strong><small>Orientação rápida e segura</small></div><button class="va-close" type="button" aria-label="Fechar assistente">×</button></header><div class="va-body" aria-live="polite"></div><form class="va-form" hidden><input class="va-input" aria-label="Escreva a sua resposta" autocomplete="off"><button class="va-send" type="submit">Enviar</button></form>';
  document.body.appendChild(launch);
  document.body.appendChild(panel);

  var body = panel.querySelector(".va-body");
  var form = panel.querySelector(".va-form");
  var input = panel.querySelector(".va-input");

  function message(text, user) {
    var p = document.createElement("div");
    p.className = "va-message" + (user ? " user" : "");
    p.textContent = text;
    body.appendChild(p);
    body.scrollTop = body.scrollHeight;
  }

  function choices(items, handler) {
    var wrap = document.createElement("div");
    wrap.className = "va-options";
    items.forEach(function (label) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "va-option";
      button.textContent = label;
      button.addEventListener("click", function () { wrap.remove(); handler(label); });
      wrap.appendChild(button);
    });
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
  }

  function home() {
    state = {};
    step = 0;
    body.replaceChildren();
    form.hidden = true;
    message("Olá! Posso ajudar a conhecer os serviços ou preparar um pedido de orçamento para a Vivelle.");
    choices(["Pedir orçamento", "Conhecer os serviços", "Fazer uma pergunta"], function (choice) {
      message(choice, true);
      if (choice === "Pedir orçamento") startQuote();
      else if (choice === "Conhecer os serviços") services();
      else ask();
    });
  }

  function startQuote() {
    message("Vamos reunir apenas as informações necessárias. O valor final e a disponibilidade serão confirmados pela equipa Vivelle.");
    showStep();
  }

  function showStep() {
    var current = steps[step];
    message(current.text);
    if (current.options) {
      form.hidden = true;
      choices(current.options, function (answer) { accept(answer); });
    } else {
      form.hidden = false;
      input.value = "";
      input.placeholder = current.key === "name" ? "O seu primeiro nome" : "Escreva aqui";
      input.focus();
    }
  }

  function accept(answer) {
    if (!answer.trim()) return;
    message(answer, true);
    state[steps[step].key] = answer.trim();
    step += 1;
    if (step < steps.length) showStep(); else finish();
  }

  function finish() {
    form.hidden = true;
    var summary = "Pedido de orçamento Vivelle\n\n" +
      "Nome: " + state.name + "\n" +
      "Serviço: Vivelle " + state.service + "\n" +
      "Zona: " + state.zone + "\n" +
      "Frequência: " + state.frequency + "\n" +
      "Dias/horários: " + state.schedule + "\n" +
      "Duração: " + state.duration + "\n" +
      "Apoio pretendido: " + state.needs;
    message("Perfeito. Confira o resumo antes de o enviar:");
    var box = document.createElement("div");
    box.className = "va-summary";
    box.textContent = summary;
    body.appendChild(box);
    var link = document.createElement("a");
    link.className = "va-whatsapp";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.href = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent("Olá, Vivelle!\n\n" + summary + "\n\nGostaria de confirmar a disponibilidade e receber o orçamento.");
    link.textContent = "Enviar pedido pelo WhatsApp";
    body.appendChild(link);
    var note = document.createElement("p");
    note.className = "va-note";
    note.textContent = "Nada é enviado automaticamente. Pode rever a mensagem no WhatsApp antes de enviar.";
    body.appendChild(note);
    backButton();
    body.scrollTop = body.scrollHeight;
  }

  function services() {
    message("Escolha uma área para conhecer o tipo de apoio:");
    choices(["Senior", "Kids", "Pets", "Casa"], function (name) {
      message(name, true);
      var descriptions = {
        Senior: "Companhia, apoio na rotina, refeições e acompanhamento, mediante avaliação.",
        Kids: "Acompanhamento de crianças com atenção à rotina e às orientações da família.",
        Pets: "Passeios, companhia e cuidados durante ausências da família.",
        Casa: "Apoio doméstico e limpeza adaptados às necessidades de cada casa."
      };
      message(descriptions[name]);
      choices(["Pedir orçamento para " + name, "Ver outra opção"], function (choice) {
        if (choice.indexOf("Pedir") === 0) { state = { service: name }; step = 1; startQuote(); }
        else services();
      });
    });
  }

  function ask() {
    message("Escreva a sua pergunta. Consigo orientar sobre serviços, zona de atendimento, orçamento e emergências.");
    form.hidden = false;
    input.value = "";
    input.placeholder = "Escreva a sua pergunta";
    input.focus();
    form.dataset.mode = "question";
  }

  function answerQuestion(question) {
    var q = question.toLowerCase();
    var answer;
    if (/pre[cç]o|valor|custa|or[cç]amento/.test(q)) answer = "Os valores dependem da área, duração, horário e frequência. Posso preparar o pedido para a Vivelle confirmar um orçamento personalizado.";
    else if (/zona|porto|maia|onde|local/.test(q)) answer = "A Vivelle atende no Grande Porto. A morada e a disponibilidade são confirmadas antes do serviço.";
    else if (/emerg|urg|112/.test(q)) answer = "A Vivelle não é um serviço de emergência. Em situação urgente, ligue 112.";
    else if (/senior|idos|velh/.test(q)) answer = "O Vivelle Senior oferece companhia e apoio na rotina, refeições e acompanhamento, mediante avaliação.";
    else if (/crian|kids|beb[eé]/.test(q)) answer = "O Vivelle Kids presta acompanhamento de crianças, respeitando a rotina e as orientações da família.";
    else if (/pet|c[aã]o|cachorro|gato|animal/.test(q)) answer = "O Vivelle Pets inclui passeios, companhia e cuidados durante a ausência da família.";
    else if (/casa|limp|dom[eé]st/.test(q)) answer = "O Vivelle Casa oferece apoio doméstico e limpeza de acordo com as necessidades da casa.";
    else answer = "Ainda não consigo responder com segurança a essa questão. Posso encaminhá-la à equipa Vivelle pelo WhatsApp.";
    message(answer);
    choices(["Pedir orçamento", "Falar no WhatsApp", "Fazer outra pergunta"], function (choice) {
      if (choice === "Pedir orçamento") startQuote();
      else if (choice === "Fazer outra pergunta") ask();
      else window.open("https://wa.me/" + whatsapp + "?text=" + encodeURIComponent("Olá, Vivelle! Gostaria de esclarecer: " + question), "_blank", "noopener");
    });
  }

  function backButton() {
    var button = document.createElement("button");
    button.className = "va-back";
    button.type = "button";
    button.textContent = "Voltar ao início";
    button.addEventListener("click", home);
    body.appendChild(button);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var value = input.value.trim();
    if (!value) return;
    form.hidden = true;
    message(value, true);
    if (form.dataset.mode === "question") {
      delete form.dataset.mode;
      answerQuestion(value);
    } else accept(value);
  });

  function toggle(open) {
    panel.hidden = !open;
    launch.setAttribute("aria-expanded", String(open));
    if (open && !body.childElementCount) home();
  }
  launch.addEventListener("click", function () { toggle(panel.hidden); });
  panel.querySelector(".va-close").addEventListener("click", function () { toggle(false); });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape") toggle(false); });
})();
