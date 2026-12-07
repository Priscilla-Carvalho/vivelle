document.getElementById('candidatura').addEventListener('submit', function(e) {
  e.preventDefault();
  const fields = [['Nome', 'candNome'], ['Telefone', 'candTel'], ['Área', 'candArea'], ['Zona', 'candZona'], ['Disponibilidade', 'candDisp'], ['Experiência e formação', 'candExp'], ['E-mail', 'candEmail']];
  const t = 'Olá, Vivelle! Gostaria de apresentar a minha candidatura.\n'+fields.map(([label, id]) => label+': '+document.getElementById(id).value).join('\n');
  location.href = 'https://wa.me/351937052221?text='+encodeURIComponent(t);
});
