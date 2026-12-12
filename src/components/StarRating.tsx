import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { motion } from 'motion/react';

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRatingChange,
  interactive = false,
  size = 'md',
  label
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const currentRating = hoverRating !== null ? hoverRating : rating;

  return (
    <div
      className="inline-flex items-center gap-0.5 sm:gap-1"
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={label || `Rated ${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= Math.round(currentRating);
        return (
          <motion.button
            key={star}
            type="button"
            disabled={!interactive}
            whileHover={interactive ? { scale: 1.15 } : undefined}
            whileTap={interactive ? { scale: 0.9 } : undefined}
            transition={{ duration: 0.14 }}
            onClick={() => interactive && onRatingChange && onRatingChange(star)}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(null)}
            aria-label={`${star} out of 5 stars`}
            aria-checked={interactive ? star === rating : undefined}
            role={interactive ? 'radio' : undefined}
            className={`focus:outline-none rounded-md transition-colors ${
              interactive
                ? 'cursor-pointer p-1.5 sm:p-1 hover:bg-amber-50 dark:hover:bg-zinc-700/60 focus-visible:ring-2 focus-visible:ring-[#800000] dark:focus-visible:ring-amber-400'
                : 'cursor-default p-0.5'
            }`}
            title={`${star} out of 5 stars`}
          >
            <Star
              className={`${starSizes[size]} ${
                isFilled
                  ? 'text-amber-500 fill-amber-500 drop-shadow-xs'
                  : 'text-zinc-300 dark:text-zinc-600'
              } transition-colors duration-150`}
            />
          </motion.button>
        );
      })}
    </div>
  );
};
