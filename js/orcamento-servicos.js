const quoteDialog = document.querySelector('#orcamento');
const quoteTrigger = document.querySelector('[aria-controls="orcamento"]');
const quoteClose = quoteDialog.querySelector('.service-quote-close');

quoteTrigger.addEventListener('click', () => quoteDialog.showModal());
quoteClose.addEventListener('click', () => quoteDialog.close());

const quoteForm = document.querySelector('#service-quote');
quoteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(quoteForm);
  const labels = {
    tipo: 'Tipo de apoio',
    imovel: 'Tipo de imóvel',
    quartos: 'Quartos e casas de banho',
    frequencia: 'Frequência',
    produtos: 'Produtos e equipamentos',
    zona: 'Zona',
    data: 'Data e horário',
  };
  const extras = [...fields.entries()]
    .filter(([name, value]) => labels[name] && String(value).trim())
    .map(([name, value]) => labels[name] + ': ' + String(value).trim());
  const message = [
    'Olá, Vivelle! Gostaria de solicitar um orçamento.',
    'Nome: ' + fields.get('nome').trim(),
    'Serviço: ' + fields.get('servico'),
    ...extras,
    fields.get('mensagem').trim(),
  ].filter(Boolean).join('\n');
  window.location.href = 'https://wa.me/351937052221?text=' + encodeURIComponent(message);
});
