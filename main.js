/* শুরু করার জায়গা: সব ফাইল লোড হওয়ার পর গেম চালু। */
(() => {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => DT.Game.init());
  } else {
    DT.Game.init();
  }
})();
