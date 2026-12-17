import ResourcesScreen from './screens/ResourcesScreen';
import { useLayoutEffect, useState } from 'react';
import { useHashRoute, navigateHash } from './hooks/useHashRoute';
import { parseRoute } from './services/navigation';
import { findTeam } from './config/teamCatalog';
import { IS_PROTOTYPE } from './config/launchSports';
import DataStatus from './components/DataStatus';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { AppTab, SportTab, GenderTab, DivisionTab } from './types';
import BottomNav from './components/BottomNav';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import SportScheduleScreen from './screens/SportScheduleScreen';
import NewsScreen from './screens/NewsScreen';
import HomeScreen from './screens/HomeScreen';
import TeamPageScreen from './screens/TeamPageScreen';
import CrossCountryScreen from './screens/CrossCountryScreen';
import SwimmingScreen from './screens/SwimmingScreen';
import TeamsScreen from './screens/TeamsScreen';
import StandingsScreen from './screens/StandingsScreen';
import LoginScreen from './screens/LoginScreen';
import { useAthleticsData } from './hooks/useAthleticsData';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { SportFollowsProvider } from './contexts/SportFollowsContext';
import { TeamFavoritesProvider } from './contexts/TeamFavoritesContext';
import { isLaunchTeamSelection } from './config/launchSports';
import { PAGE_TRANSITION } from './config/motion';
import { readLayoutPreference, saveLayoutPreference } from './services/layoutPreference';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ThemeProvider>
          <SportFollowsProvider>
            <TeamFavoritesProvider>
              <AthleticsApp />
            </TeamFavoritesProvider>
          </SportFollowsProvider>
        </ThemeProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

function AthleticsApp() {
  const { openLoginModal } = useAuth();
  const hash = useHashRoute();
  const route = parseRoute(hash, IS_PROTOTYPE);
  const activeTab = route.tab;
  const activeSport = route.team?.sport ?? 'Soccer';
  const activeGender = route.team?.gender ?? 'Boys';
  const activeDivision = route.team?.division ?? 'SMA';
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [newsArticleId, setNewsArticleId] = useState<string | null>(null);
  const [layout, setLayout] = useState(readLayoutPreference);
  const reduceMotion = useReducedMotion();

  const athleticsDataState = useAthleticsData();
  const screenKey = route.enduranceSport ?? route.team?.id ?? activeTab;

  // Swap screens at the top before paint. Query changes (filters, calendar) stay in place.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [screenKey]);

  const handleTabChange = (tab: AppTab) => {
    if (tab === 'News') {
      setNewsArticleId(null);
    }
    if (screenKey === tab) {
      // The news list restores its own scroll position on return from an article.
      if (tab === 'News' && newsArticleId) return;
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
      return;
    }
    navigateHash(`#/${tab.toLowerCase()}`);
  };

  const navigateToNews = (articleId?: string) => {
    setNewsArticleId(articleId || null);
    navigateHash('#/news');
  };

  const navigateToTeam = (sport: SportTab, division: DivisionTab, gender: GenderTab) => {
    const team = findTeam(sport, division, gender);
    navigateHash(team && isLaunchTeamSelection(sport, division, gender) ? `#/teams/${team.id}` : '#/teams');
  };

  const activeScreen = (() => {
    if (route.enduranceSport === 'cross-country') return <CrossCountryScreen state={athleticsDataState} />;
    if (route.enduranceSport === 'swimming') return <SwimmingScreen state={athleticsDataState} />;
    if (activeTab === 'Resources') return <ResourcesScreen />;
    if (activeTab === 'Home') {
      return (
        <HomeScreen
          athleticsDataState={athleticsDataState}
          onNavigateToNews={navigateToNews}
        />
      );
    }

    if (activeTab === 'Schedule') {
      return (
        <SportScheduleScreen
          sport={activeSport}
          gender={activeGender}
          division={activeDivision}
          athleticsDataState={athleticsDataState}
        />
      );
    }

    if (activeTab === 'TeamPage') {
      return (
        <TeamPageScreen
          sport={activeSport}
          division={activeDivision}
          gender={activeGender}
          athleticsDataState={athleticsDataState}
        />
      );
    }

    if (activeTab === 'Teams') {
      return (
        <TeamsScreen
          onSelectTeam={navigateToTeam}
          athleticsDataState={athleticsDataState}
        />
      );
    }
    if (activeTab === 'Standings') return <StandingsScreen athleticsDataState={athleticsDataState} />;
    if (activeTab === 'News') return <NewsScreen selectedArticleId={newsArticleId} onArticleChange={setNewsArticleId} />;
    return <LoginScreen />;
  })();

  return (
    <div className="sph-layout min-h-screen font-sans" data-layout={layout}>
      <main className="sph-app-shell relative mx-auto min-h-screen w-full border-x border-border/[0.02] bg-ucl-gradient pb-24">
        <TopBar
          isHome={activeTab === 'Home'}
          onOpenMenu={() => setIsSidebarOpen(true)}
          onOpenLogin={openLoginModal}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          phoneView={layout === 'phone'}
          onToggleLayout={() => {
            const next = layout === 'phone' ? 'wide' : 'phone';
            saveLayoutPreference(next);
            setLayout(next);
          }}
        />
        <motion.div
          key={screenKey}
          initial={reduceMotion ? false : { opacity: 0.88, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={PAGE_TRANSITION}
        >
          {activeScreen}
        </motion.div>

        {['Home', 'TeamPage', 'Standings'].includes(activeTab) && (
          <DataStatus state={athleticsDataState} tab={activeTab} teamId={route.team?.id} />
        )}
      </main>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNavigateHome={() => handleTabChange('Home')}
        onSelectTeam={navigateToTeam}
      />
      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
}
