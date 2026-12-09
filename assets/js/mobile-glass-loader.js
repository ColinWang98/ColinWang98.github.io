const profile = document.querySelector('.mobile-profile');
const compact = matchMedia('(max-width: 768px)');
let unmount;
let pending;

async function syncProfile() {
  if (!compact.matches) {
    unmount?.();
    unmount = undefined;
  } else if (profile && !unmount && !pending) {
    pending = true;
    try {
      const bundle = new URL('./mobile-glass-ui.js', import.meta.url);
      bundle.search = new URL(import.meta.url).search;
      const { mountMobileHero } = await import(bundle.href);
      if (compact.matches) unmount = mountMobileHero(profile);
    } catch (error) {
      console.warn('Liquid Glass could not load; the mobile profile is still available.', error);
    } finally {
      pending = false;
    }
  }
}

if (profile) {
  compact.addEventListener('change', syncProfile);
  syncProfile();
}
