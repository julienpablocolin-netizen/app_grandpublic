// SimLoire comme application : mode hors ligne et installation sur l'appareil.
(() => {
  const $ = (id) => document.getElementById(id);

  // Ne marche qu'en http(s), pas en ouvrant le fichier directement.
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));
  }

  const dejaInstallee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (dejaInstallee || !location.protocol.startsWith('http')) return;

  const bouton = $('iInst'), aide = $('iInstBox');

  // Chrome, Edge, Android : le navigateur propose lui-même l'installation.
  let invite = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    invite = e;
    bouton.hidden = false;
  });
  addEventListener('appinstalled', () => { invite = null; bouton.hidden = true; });

  // iPhone et iPad : pas d'invite automatique, on explique la marche à suivre.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) bouton.hidden = false;

  bouton.addEventListener('click', async () => {
    if (invite) {
      const e = invite;
      invite = null; // une invite ne sert qu'une fois ; le navigateur en renvoie une autre si besoin
      bouton.hidden = true;
      await e.prompt();
    } else {
      aide.hidden = !aide.hidden;
      if (!aide.hidden) aide.scrollIntoView({ block: 'nearest' });
    }
  });
  $('iInstBack').addEventListener('click', () => { aide.hidden = true; bouton.focus(); });
})();
