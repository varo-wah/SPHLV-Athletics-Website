import '../styles/teams.css';
import { ChevronRight, Volleyball } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import FavoriteTeamsSection from '../components/FavoriteTeamsSection';
import { BadmintonIcon, BasketballIcon, SoccerIcon, SwimmingIcon, TrackIcon } from '../components/SportIcons';
import type { AthleticsDataState } from '../hooks/useAthleticsData';
import type { DivisionTab, GenderTab, SportTab } from '../types';
import { TEAM_DIRECTORY, IS_PROTOTYPE } from '../config/launchSports';
import { SEASON_TWO_STANDINGS } from '../data/seasonTwoLeague';

interface TeamsScreenProps {
  onSelectTeam: (sport: SportTab, division: DivisionTab, gender: GenderTab) => void;
  athleticsDataState: AthleticsDataState;
}

const icons = {
  Basketball: BasketballIcon, Volleyball, Soccer: SoccerIcon, Badminton: BadmintonIcon, TrackAndField: TrackIcon,
};
const seasonTwo = TEAM_DIRECTORY.filter(group => ['Basketball-SMA', 'Volleyball-SMP'].includes(group.key));
const seasonOne = TEAM_DIRECTORY.filter(group => ['Volleyball-SMA', 'Basketball-SMP', 'Soccer'].includes(group.key))
  .map(group => ({ ...group, teams: group.teams.filter(team => team.production) }));
const leagueRecords = new Map(SEASON_TWO_STANDINGS.filter(row => row.team === 'SPH-LV').map(row => [row.pageId, row]));

export default function TeamsScreen({ onSelectTeam, athleticsDataState }: TeamsScreenProps) {
  const reduceMotion = useReducedMotion();
  const browseTeams = () => document.getElementById('all-teams')?.scrollIntoView({
    behavior: reduceMotion ? 'instant' : 'smooth', block: 'start',
  });

  const renderSport = (group: typeof TEAM_DIRECTORY[number]) => {
    const Icon = icons[group.id];
    return (
      <article key={group.key} className="directory-sport">
        <h3><Icon size={22} aria-hidden="true" />{group.label}</h3>
        {group.teams.map(team => {
          const record = leagueRecords.get(team.id);
          return (
            <button key={team.id} type="button" data-gender={team.gender} className="directory-link"
              aria-label={`${team.menuCode} ${team.displayName}${record ? `, wins ${record.wins}, losses ${record.losses}, points ${record.points}` : ''}`}
              onClick={() => onSelectTeam(group.id, team.division, team.gender)}>
              <span className="directory-code">{team.menuCode}</span>
              <span>{team.shortName}</span>
              {record && (
                <span className="directory-record">
                  <b>{record.wins}W · {record.losses}L</b>
                  <span>{record.points} pts</span>
                </span>
              )}
              <ChevronRight className="directory-arrow" size={18} aria-hidden="true" />
            </button>
          );
        })}
      </article>
    );
  };

  return (
    <div className="teams-screen">
      <header className="directory-heading">
        <p>SPH Lippo Village</p>
        <h1>Eagles teams</h1>
      </header>
      <FavoriteTeamsSection athleticsDataState={athleticsDataState} onNavigateToTeam={onSelectTeam} onBrowseTeams={browseTeams} />

      <div id="all-teams">
        <section aria-labelledby="season-two-teams">
          <div className="directory-section-title">
            <h2 id="season-two-teams">Season 2</h2>
            <span>JAAC records</span>
          </div>
          <div className="directory-grid">{seasonTwo.map(renderSport)}</div>
          <div className="directory-next">
            <h3>Coming soon</h3>
            <ul>
              <li>Grades 7–12 swimming</li>
              <li>Grades 5–6 boys’ and girls’ volleyball</li>
              <li>Grades 3–4 Active Living</li>
            </ul>
          </div>
        </section>
        <section aria-labelledby="season-one-teams">
          <div className="directory-section-title">
            <h2 id="season-one-teams">Season 1 teams &amp; results</h2>
          </div>
          <div className="directory-grid directory-archive">{seasonOne.map(renderSport)}</div>
          <div className="directory-grid directory-endurance">
            <a href="#/teams/swimming">
              <SwimmingIcon aria-hidden="true" />
              <span><b>Swimming</b>ACSC results, athletes and meets</span>
              <ChevronRight className="directory-arrow" size={18} aria-hidden="true" />
            </a>
            <a href="#/teams/cross-country">
              <TrackIcon aria-hidden="true" />
              <span><b>Cross country</b>5 km personal bests, meets and training</span>
              <ChevronRight className="directory-arrow" size={18} aria-hidden="true" />
            </a>
          </div>
        </section>
        {IS_PROTOTYPE && (
          <section aria-label="Additional prototype teams" className="directory-grid directory-archive">
            {TEAM_DIRECTORY.map(group => ({ ...group, teams: group.teams.filter(team => !team.production) }))
              .filter(group => group.teams.length).map(renderSport)}
          </section>
        )}
      </div>
    </div>
  );
}
