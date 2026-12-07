function choose(v) {
  document.getElementById('area').value = v
}
document.getElementById('quote').addEventListener('submit', function(e) {
  e.preventDefault();
  const t = 'Olá, Vivelle! Gostaria de solicitar um orçamento.\nNome: '+document.getElementById('nome').value+'\nServiço: '+document.getElementById('area').value+'\n'+document.getElementById('msg').value;
  location.href = 'https://wa.me/351937052221?text='+encodeURIComponent(t)
})
