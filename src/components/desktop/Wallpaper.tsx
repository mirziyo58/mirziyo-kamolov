import { useSettings } from '../../contexts/SettingsContext';
import { useTheme } from '../../contexts/ThemeContext';

export function Wallpaper() {
  const { wallpaper, shouldAnimate } = useSettings();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const pausedClass = shouldAnimate ? '' : 'wallpaper-paused';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-300 ${pausedClass} ${
        isDark ? 'bg-[#080B14]' : 'bg-[#EEF2FA]'
      }`}
    >
      {wallpaper === 'aurora' && (
        <>
          <div
            className="wallpaper-orb-a absolute -top-1/4 -left-1/4 h-[85vh] w-[85vw] rounded-full blur-[110px]"
            style={{
              background: isDark
                ? 'radial-gradient(circle, rgba(118, 103, 255, 0.36) 0%, transparent 68%)'
                : 'radial-gradient(circle, rgba(118, 103, 255, 0.24) 0%, transparent 68%)',
            }}
          />
          <div
            className="wallpaper-orb-b absolute -right-1/4 -bottom-1/4 h-[82vh] w-[82vw] rounded-full blur-[115px]"
            style={{
              background: isDark
                ? 'radial-gradient(circle, rgba(32, 200, 229, 0.30) 0%, transparent 68%)'
                : 'radial-gradient(circle, rgba(32, 200, 229, 0.22) 0%, transparent 68%)',
            }}
          />
        </>
      )}

      {wallpaper === 'cyberGrid' && (
        <>
          <div
            className="wallpaper-orb-a absolute top-[8%] left-[18%] h-[55vh] w-[55vw] rounded-full blur-[120px]"
            style={{
              background: isDark
                ? 'radial-gradient(circle, rgba(32, 200, 229, 0.28) 0%, transparent 70%)'
                : 'radial-gradient(circle, rgba(8, 145, 178, 0.18) 0%, transparent 70%)',
            }}
          />
          <div
            className="wallpaper-orb-b absolute top-[18%] right-[12%] h-[50vh] w-[50vw] rounded-full blur-[120px]"
            style={{
              background: isDark
                ? 'radial-gradient(circle, rgba(118, 103, 255, 0.32) 0%, transparent 70%)'
                : 'radial-gradient(circle, rgba(90, 75, 232, 0.18) 0%, transparent 70%)',
            }}
          />
          <div
            className="wallpaper-grid-plane absolute right-[-30%] bottom-[-26%] left-[-30%] h-[78vh] origin-bottom opacity-60"
            style={{
              backgroundImage: isDark
                ? 'linear-gradient(to right, rgba(32, 200, 229, 0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(118, 103, 255, 0.2) 1px, transparent 1px)'
                : 'linear-gradient(to right, rgba(8, 145, 178, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(90, 75, 232, 0.14) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9) 15%, transparent 92%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9) 15%, transparent 92%)',
            }}
          />
        </>
      )}

      {wallpaper === 'sunsetPulse' && (
        <>
          <div
            className="wallpaper-orb-a absolute -top-[18%] right-[6%] h-[78vh] w-[78vw] rounded-full blur-[115px]"
            style={{
              background: isDark
                ? 'radial-gradient(circle, rgba(236, 72, 153, 0.26) 0%, rgba(118, 103, 255, 0.16) 45%, transparent 72%)'
                : 'radial-gradient(circle, rgba(236, 72, 153, 0.18) 0%, rgba(118, 103, 255, 0.12) 45%, transparent 72%)',
            }}
          />
          <div
            className="wallpaper-orb-b absolute -bottom-[20%] -left-[10%] h-[80vh] w-[80vw] rounded-full blur-[120px]"
            style={{
              background: isDark
                ? 'radial-gradient(circle, rgba(32, 200, 229, 0.26) 0%, rgba(118, 103, 255, 0.2) 45%, transparent 72%)'
                : 'radial-gradient(circle, rgba(8, 145, 178, 0.18) 0%, rgba(90, 75, 232, 0.14) 45%, transparent 72%)',
            }}
          />
        </>
      )}

      {/* Quiet subtle grid overlay texture */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(currentColor 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
    </div>
  );
}
