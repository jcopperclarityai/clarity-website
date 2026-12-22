// Solutions submenu: desktop dropdown and mobile accordion.
(function () {
  const item = document.querySelector('.has-submenu');
  const toggle = item.querySelector('.submenu-toggle');
  const drawer = document.getElementById('mobile-nav');
  const drawerToggle = drawer.querySelector('.submenu-toggle');
  const drawerMenu = drawer.querySelector('.mobile-submenu');

  function setOpen(open) {
    item.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  }
  // Hides the menu even while the pointer is still over it.
  function dismiss() {
    setOpen(false);
    item.classList.add('dismissed');
  }

  toggle.addEventListener('click', () => {
    item.classList.remove('dismissed');
    setOpen(!item.classList.contains('open'));
  });
  // Mouse only: a tap also fires leave events, which would close the menu at once.
  item.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    item.classList.remove('dismissed');
    setOpen(false);
  });
  item.addEventListener('focusout', (e) => {
    if (!item.contains(e.relatedTarget)) setOpen(false);
  });
  item.querySelector('.submenu').addEventListener('click', (e) => {
    if (e.target.closest('a')) dismiss();
  });
  document.addEventListener('click', (e) => {
    if (!item.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (item.querySelector('.submenu').contains(document.activeElement)) toggle.focus();
    dismiss();
  });

  drawerToggle.addEventListener('click', () => {
    drawerToggle.setAttribute('aria-expanded', drawerMenu.classList.toggle('open'));
  });
  // Same-page links do not reload, so close the drawer to reveal the section.
  drawerMenu.addEventListener('click', (e) => {
    if (!e.target.closest('a')) return;
    drawer.classList.remove('open');
    document.querySelector('.hamburger').setAttribute('aria-expanded', false);
  });
})();
