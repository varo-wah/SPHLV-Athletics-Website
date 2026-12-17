import * as React from 'react';
import { Home, CalendarDays, Newspaper, Users } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { AppTab } from '../types';
import { PRESS_SCALE, PRESS_TRANSITION, STANDARD_SPRING } from '../config/motion';

interface BottomNavProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

export default function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const reduced = useReducedMotion();
  const tabs: { id: AppTab; label: string; icon: React.ElementType }[] = [
    { id: 'Home', label: 'HOME', icon: Home },
    { id: 'Teams', label: 'TEAMS', icon: Users },
    { id: 'Schedule', label: 'SCHEDULE', icon: CalendarDays },
    { id: 'News', label: 'NEWS', icon: Newspaper },
  ];

  return (
    <nav aria-label="Mobile navigation" className="sph-bottom-nav pointer-events-none fixed inset-x-0 bottom-0 z-50">
      <div className="sph-bottom-nav-shell pointer-events-auto mx-auto flex">
        {tabs.map(({ id, label, icon: Icon }) => {
          const current = id === activeTab || (id === 'Teams' && activeTab === 'TeamPage');
          return (
            <motion.button
              key={id}
              type="button"
              aria-current={current ? 'page' : undefined}
              onClick={() => onTabChange(id)}
              whileTap={{ scale: PRESS_SCALE }}
              transition={PRESS_TRANSITION}
              className="sph-mobile-link"
            >
              {current && <motion.span layoutId="bottom-nav-active-pill" className="sph-nav-indicator"
                aria-hidden="true" transition={reduced ? { duration: 0 } : STANDARD_SPRING} />}
              <Icon size={21} strokeWidth={current ? 2.4 : 2} aria-hidden="true" />
              <span>{label}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
