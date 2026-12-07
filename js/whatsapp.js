(function() {
  var p = document.querySelector('.wa-prompt');
  if(p)p.querySelector('button').addEventListener('click', function() {
    p.hidden = true;
  });
})();
