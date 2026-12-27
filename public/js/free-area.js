/* Pack grátis: depois do pedido, abre a área de membros já com o e-mail da pessoa (usado na página do pack e no rodapé).
 * O e-mail fica só neste aparelho, nunca no endereço da página. Quem já entrou como comprador continua na própria conta. */
window.openFreeArea = function (email, news) {
  try {
    var old = JSON.parse(localStorage.getItem('vespro_members') || 'null');
    if (!old || old.free || !(old.email || old.order)) localStorage.setItem('vespro_members', JSON.stringify({ email: email, free: true, news: !!news }));
  } catch (e) {}
  setTimeout(function () { location.href = '/members?free=1&new=1'; }, 600);   // tempo para o pixel registrar o cadastro
};
