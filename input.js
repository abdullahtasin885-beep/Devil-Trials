/* কিবোর্ড ও টাচ ইনপুট। গেম নিজে কী করবে তা hooks দিয়ে ঠিক করে। */
(() => {
  const keys = { l: false, r: false, j: false };
  const touch = { l: false, r: false, j: false };
  let hooks = {};

  const Input = {
    keys, touch,
    jumpQueued: false,
    left: () => keys.l || touch.l,
    right: () => keys.r || touch.r,
    jumpHeld: () => keys.j || touch.j,
    reset() {
      keys.l = keys.r = keys.j = false;
      touch.l = touch.r = touch.j = false;
      Input.jumpQueued = false;
    },
    bind(h) {
      hooks = h;
      window.addEventListener('keydown', onDown);
      window.addEventListener('keyup', onUp);
      window.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointerup', releaseTouch);
      window.addEventListener('pointercancel', releaseTouch);
      window.addEventListener('blur', () => hooks.onBlur && hooks.onBlur());
    }
  };

  function onDown(e) {
    const k = e.key.toLowerCase();
    const card = hooks.isCard ? hooks.isCard() : false;
    const inButton = !!document.activeElement && document.activeElement.tagName === 'BUTTON';
    const jumpKey = k === ' ' || k === 'arrowup' || k === 'w';

    if (!card && [' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (k === 'arrowleft' || k === 'a') keys.l = true;
    if (k === 'arrowright' || k === 'd') keys.r = true;
    if (jumpKey && !card) { keys.j = true; if (!e.repeat) Input.jumpQueued = true; }
    if (e.repeat) return;

    if ((k === ' ' || k === 'enter') && card && !inButton && hooks.onConfirm) hooks.onConfirm();
    if (k === 'p' || k === 'escape') hooks.onPause && hooks.onPause();
    if (k === 'r' && hooks.onRestart) hooks.onRestart();
  }

  function onUp(e) {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') keys.l = false;
    if (k === 'arrowright' || k === 'd') keys.r = false;
    if (k === ' ' || k === 'arrowup' || k === 'w') keys.j = false;
  }

  // মোবাইল: উপরের অংশে ট্যাপ = লাফ, নিচের বাম/ডান অর্ধেক = সরা
  function onPointerDown(e) {
    if (!hooks.isPlaying || !hooks.isPlaying()) return;
    if (e.target.closest && e.target.closest('.hud, button')) return;
    if (e.clientY < window.innerHeight * 0.42) {
      touch.j = true;
      Input.jumpQueued = true;
    } else if (e.clientX < window.innerWidth / 2) {
      touch.l = true;
    } else {
      touch.r = true;
    }
  }

  function releaseTouch() { touch.l = touch.r = touch.j = false; }

  DT.Input = Input;
})();
