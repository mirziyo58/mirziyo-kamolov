import { useEffect, useState } from 'react';
import { Code2 } from 'lucide-react';
import { PHOTO_URL } from '../config/profile';
import { sanitizeUrl } from '../utils/url';

interface CartoonAvatarProps {
  alt: string;
  /** Optional real profile photo URL; falls back cleanly to the cartoon avatar when empty or broken */
  photoUrl?: string;
  sizeClass?: string;
}

const CARTOON_AVATAR_SRC = '/assets/aistudio/_____-______________________4de0ea5d.png';

export function CartoonAvatar({
  alt,
  photoUrl,
  sizeClass = 'w-28 sm:w-32 md:w-36',
}: CartoonAvatarProps) {
  const candidatePhoto = sanitizeUrl(photoUrl ?? PHOTO_URL);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [cartoonFailed, setCartoonFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [candidatePhoto]);

  const showRealPhoto = Boolean(candidatePhoto) && !photoFailed;

  return (
    <div className={`avatar-glow-ring mx-auto rounded-full p-[3px] ${sizeClass}`}>
      <div className="relative aspect-square w-full overflow-hidden rounded-full bg-[#080B14]">
        {showRealPhoto ? (
          <img
            src={candidatePhoto}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setPhotoFailed(true)}
            className="h-full w-full object-cover object-[center_18%]"
          />
        ) : !cartoonFailed ? (
          <img
            src={CARTOON_AVATAR_SRC}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setCartoonFailed(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#171E36] to-[#0B1222] text-[#20C8E5]"
          >
            <svg
              viewBox="0 0 80 80"
              className="h-20 w-20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="40" cy="30" r="14" stroke="#7667FF" strokeWidth="2.5" />
              <path
                d="M16 68C16 55.85 26.745 46 40 46C53.255 46 64 55.85 64 68"
                stroke="#20C8E5"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <rect x="29" y="25" width="9" height="7" rx="3" stroke="#20C8E5" strokeWidth="2" />
              <rect x="42" y="25" width="9" height="7" rx="3" stroke="#20C8E5" strokeWidth="2" />
              <line x1="38" y1="28.5" x2="42" y2="28.5" stroke="#20C8E5" strokeWidth="2" />
            </svg>
            <Code2 className="sr-only" />
          </div>
        )}
      </div>
    </div>
  );
}
