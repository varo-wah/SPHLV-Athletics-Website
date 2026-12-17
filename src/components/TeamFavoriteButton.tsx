import { LoaderCircle, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useTeamFavorites } from '../contexts/TeamFavoritesContext';
import { DivisionTab, GenderTab, SportTab } from '../types';
import {
  FALLBACK_TEAM_VISUAL_THEME,
  teamAccentProperties,
} from '../config/teamVisualThemes';
import type { TeamVisualTheme } from '../config/teamVisualThemes';
import { PRESS_SCALE, STANDARD_SPRING } from '../config/motion';

interface TeamFavoriteButtonProps {
  sport: SportTab;
  division: DivisionTab;
  gender: GenderTab;
  theme?: TeamVisualTheme;
  className?: string;
}

export default function TeamFavoriteButton({
  sport,
  division,
  gender,
  theme = FALLBACK_TEAM_VISUAL_THEME,
  className = '',
}: TeamFavoriteButtonProps) {
  const { user } = useAuth();
  const {
    isFavoriteTeam,
    isUpdatingTeam,
    toggleTeamFavorite,
  } = useTeamFavorites();
  const favorite = isFavoriteTeam(sport, division, gender);
  const updating = isUpdatingTeam(sport, division, gender);

  return (
    <motion.button
      type="button"
      onClick={() => void toggleTeamFavorite(sport, division, gender)}
      disabled={updating}
      style={teamAccentProperties(theme)}
      aria-pressed={user ? favorite : false}
      aria-label={
        !user
          ? 'Sign in to favorite this team'
          : favorite
            ? 'Remove this team from favorites'
            : 'Add this team to favorites'
      }
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border p-0 shadow-[0_3px_10px_rgba(0,0,0,0.10)] transition-colors focus-visible:outline-none disabled:cursor-wait disabled:opacity-65 ${
        favorite
          ? 'border-[#F4C95D]/35 bg-[#F4C95D] text-[#251600]'
          : 'team-accent-favorite'
      } ${className}`}
      whileTap={{ scale: PRESS_SCALE }}
      animate={{ scale: favorite ? 1.04 : 1 }}
      transition={STANDARD_SPRING}
    >
      {updating ? <LoaderCircle size={19} className="motion-safe:animate-spin" /> :
        <Star size={20} fill={favorite ? 'currentColor' : 'none'} />}
    </motion.button>
  );
}
