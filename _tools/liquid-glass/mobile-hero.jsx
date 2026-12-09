import { useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GlassCard } from './vendor/glass-card';
import { GlassButton } from './vendor/glass-button';

export function mountMobileHero(section) {
  const fallback = section.querySelector('.mobile-profile-fallback');
  const heading = fallback.querySelector('h1').textContent;
  const role = fallback.querySelector('p').textContent;
  const links = Array.from(fallback.querySelectorAll('a'));
  const mount = document.createElement('div');
  section.append(mount);
  const root = createRoot(mount);

  function Profile() {
    useLayoutEffect(() => {
      fallback.hidden = true;
      return () => { fallback.hidden = false; };
    }, []);

    return <GlassCard className="mobile-profile-card" tint={0.69} blur={4}>
      <h1>{heading}</h1>
      <p>{role}</p>
      <div className="mobile-profile-actions">
        {links.map(link => <GlassButton key={link.href} asChild size="lg" pull={false}>
          <a href={link.getAttribute('href')}>{link.textContent}</a>
        </GlassButton>)}
      </div>
    </GlassCard>;
  }

  root.render(<Profile />);
  return () => { root.unmount(); mount.remove(); };
}
