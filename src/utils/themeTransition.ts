/**
 * Triggers a circular expanding View Transition for theme switching,
 * originating from the click coordinates. Gracefully falls back when unsupported.
 */
export function runCircularThemeTransition(
  event: React.MouseEvent<HTMLElement> | null,
  toggleTheme: () => void,
  shouldAnimate: boolean
) {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { ready: Promise<void> };
  };

  if (!shouldAnimate || !doc.startViewTransition || !event) {
    toggleTheme();
    return;
  }

  const x = event.clientX || window.innerWidth / 2;
  const y = event.clientY || window.innerHeight / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = doc.startViewTransition(() => {
    toggleTheme();
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {
      // Safe fallback if view transition is interrupted
    });
}
