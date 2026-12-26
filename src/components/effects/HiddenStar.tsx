import { Star } from 'lucide-react';
import { useSecrets, type StarId } from '../../contexts/SecretsContext';

interface HiddenStarProps {
  id: StarId;
  className?: string;
}

export function HiddenStar({ id, className = '' }: HiddenStarProps) {
  const { foundStars, collectStar } = useSecrets();
  const found = foundStars.includes(id);

  if (found) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        collectStar(id);
      }}
      aria-label="Collect hidden star"
      className={`cursor-pointer rounded-full p-1.5 text-[#20C8E5]/55 transition-all duration-200 hover:scale-125 hover:text-[#20C8E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#20C8E5] ${className}`}
    >
      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
    </button>
  );
}
