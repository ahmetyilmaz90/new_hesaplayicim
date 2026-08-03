import { useCallback, useEffect, useState } from 'react';

export function useThemeToggle(initial = 'dark') {
  const [theme, setTheme] = useState(initial);

  // İlk yüklemede class'ı senkronize et
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleTheme = useCallback((e) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;

    // Butonun ekrandaki konumunu geçişin merkezi yap
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    // Paletteki accent renklerini kullan: dark -> #ff5c35, light -> #d43d17
    const glow = next === 'light' ? '#d43d17' : '#ff5c35';

    const applyTheme = () => {
      root.classList.toggle('light', next === 'light');
      setTheme(next);
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    btn.classList.remove('spin');
    void btn.offsetWidth; // animasyonu yeniden tetikle
    if (!reduced) btn.classList.add('spin');

    if (!document.startViewTransition || reduced) {
      applyTheme();
      return;
    }

    const transition = document.startViewTransition(applyTheme);

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 900,
          easing: 'cubic-bezier(.65,0,.35,1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );

      document.documentElement.animate(
        {
          filter: [
            'drop-shadow(0 0 0px transparent)',
            `drop-shadow(0 0 55px ${glow})`,
            'drop-shadow(0 0 0px transparent)',
          ],
        },
        {
          duration: 900,
          easing: 'ease-out',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });
  }, [theme]);

  return { theme, toggleTheme };
}