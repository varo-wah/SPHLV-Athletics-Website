import award26 from '../assets/news/samantha-chai-pow-sep29.png';
import award25 from '../assets/news/sam-winardi-pow-sep29.png';
import award24 from '../assets/news/coby-michael-pow-sep29.png';
import award23 from '../assets/news/isabelle-chendra-pow-sep29.png';
import award22 from '../assets/news/solomon-schleper-pow-sep29.png';
import award21 from '../assets/news/evans-sutjatma-pow-sep29.png';
import poster0 from '../assets/news/lenka-thambrin-pow-sep9.png';
import poster1 from '../assets/news/jacob-chandra-pow-sep9.png';
import poster2 from '../assets/news/jaehun-oh-pow-sep9.png';
import poster3 from '../assets/news/jillian-wongso-pow-sep9.png';
import poster4 from '../assets/news/samantha-prijanto-pow-sep9.png';
import poster5 from '../assets/news/sehun-jeong-pow-sep9.png';
import sportsReportSeptember4 from '../assets/news/sports-report-sep-4.jpg';
import eagleAppHomeBanner from '../assets/eagleappheadbanner.png';
import dansonWijayaPlayerOfWeek from '../assets/news/danson-wijaya-player-of-week.jpg';
import jasonSuhendraPlayerOfWeek from '../assets/news/jason-suhendra-player-of-week.jpg';
import nicolyneAliannaPlayerOfWeek from '../assets/news/nicolyne-alianna-player-of-week.jpg';
import shernyLimPlayerOfWeek from '../assets/news/sherny-lim-player-of-week.jpg';
import troyMihardjaBiantoroPlayerOfWeek from '../assets/news/troy-mihardja-biantoro-player-of-week.jpg';
import samanthaChaiAcsc from '../assets/news/samantha-chai-acsc-all-tournament-2026.png';
import paulSchleperAcsc from '../assets/news/paul-schleper-acsc-all-tournament-2026.png';
import solomonSchleperAcsc from '../assets/news/solomon-schleper-acsc-all-tournament-2026.png';
import swimResultsPoster from '../assets/swimming/acsc-results-2026.png';
import { SWIM_MEDAL_HIGHLIGHT } from './swimmingResults';

export type NewsPublicationChannel = 'published' | 'prototype';

export interface NewsArticleHighlight {
  label: string;
  text: string;
}

export interface NewsArticleSection {
  heading: string;
  paragraphs?: readonly string[];
  highlights?: readonly NewsArticleHighlight[];
}

export interface NewsArticleImage {
  src: string;
  alt: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  publishedAt: string | null;
  dateLabel: string;
  category: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  body: readonly [string, ...string[]];
  sections?: readonly NewsArticleSection[];
  posterImages?: readonly NewsArticleImage[];
  youtubeVideoId?: string;
  videoUrl?: string;
  publicationChannel: NewsPublicationChannel;
  archived?: boolean;
}

const PUBLISHED_NEWS_ARTICLES: readonly NewsArticle[] = [
  {
    id: '2026-12-17-jaac-december-roundup',
    title: 'Eagles Win Seven of Eight JAAC Games in December',
    publishedAt: '2026-12-17', dateLabel: 'DECEMBER 17, 2026', category: 'GAME RECAP',
    excerpt: 'SMP boys volleyball has yet to drop a set. Both varsity basketball teams head into the break at 3–1.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['The SMP boys won all four sets they played at Global Jaya on December 12. Their 2–0 wins over SPH Kemang Village and hosts GJS took them to 4–0 in JAAC volleyball, with eight sets won and none lost.'],
    sections: [
      {
        heading: 'SMP girls bounce back at Global Jaya',
        paragraphs: ['The girls lost their opener to SPH-KV 1–2, then beat GJS 2–1 in their second match of the morning. They head into January with two wins and two losses.'],
      },
      {
        heading: 'Four home wins for varsity basketball',
        paragraphs: [
          'Both teams beat ACG on December 5. The boys won 74–2 and the girls won 53–10.',
          'A week later, the boys beat GJS 52–29 and the girls won 54–27. Each team now has a 3–1 league record and six points.',
        ],
      },
      {
        heading: 'January fixtures',
        paragraphs: [
          'On January 14, the SMP girls A team hosts ACS at 15:00 while both B teams have their SPH Cup tournament. The varsity basketball SPH Cup runs January 15–16, followed by the SMP volleyball A tournament on January 18–19.',
          'The school lists both SMP volleyball teams at BSJ on January 16 at 09:30. JAAC still lists an undated game at SPH-LV. Check the venue with your coach before traveling.',
          'Both varsity basketball teams visit JIS for Naga Night on January 22. The girls play at 16:00. The school lists the boys at 17:30 and JAAC lists 16:00, so confirm tipoff with your coach.',
          'At SPH-KV on January 25, the girls play at 15:30 and the boys at 16:45. Both teams host ACS the next day at 16:00. All times are in WIB.',
        ],
      },
      {
        heading: 'ACSC basketball in February',
        paragraphs: ['The ACSC basketball tournaments are scheduled for February 9–13. Faith Academy in Manila hosts the boys, and YISS in Seoul hosts the girls. Individual game times are still to come.'],
      },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2026-11-15-season-one-sports-report',
    title: 'Season 1: The Final Sports Report',
    publishedAt: '2026-11-15', dateLabel: 'SHARED NOVEMBER 15, 2026', category: 'SPORTS REPORT',
    excerpt: 'Catch up on Season 1 with the final LV GameDay Sports Report.',
    image: 'https://i.ytimg.com/vi/tH9igR4XBi8/hqdefault.jpg',
    imageAlt: 'Season 1 final LV GameDay Sports Report video thumbnail',
    body: ['Watch the final Sports Report for Season 1, shared by Mr Mark on November 15.'],
    youtubeVideoId: 'tH9igR4XBi8',
    videoUrl: 'https://www.youtube.com/watch?v=tH9igR4XBi8',
    publicationChannel: 'published',
  },
  {
    id: '2026-11-15-varsity-basketball-lippo-cikarang-recap',
    title: 'Varsity Boys Rally, Fall One Point Short Against Lippo Cikarang',
    publishedAt: '2026-11-15', dateLabel: 'REPORTED NOVEMBER 15, 2026', category: 'GAME RECAP',
    excerpt: 'A 16–4 fourth quarter brought the Eagles back into contention in a 54–55 loss.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['In Mr Mark’s November 15 GameDay report, the varsity boys fell 54–55 to SPH Lippo Cikarang after a late comeback. Trailing 38–51 entering the fourth quarter, the Eagles outscored their opponents 16–4 before the final shot missed.'],
    sections: [
      {
        heading: 'Kiano leads the comeback',
        paragraphs: ['Kiano scored 12 of his team-high 14 points in the fourth quarter. He finished with eight rebounds and one block, shooting 6-for-8 from the field (75%).'],
      },
      {
        heading: 'Contributions across the team',
        paragraphs: ['Ryu recorded 13 points, seven rebounds, six steals, four assists and three blocks, shooting 5-for-16. Evans added three steals and made one of two three-point attempts. Ming also made one of two three-point attempts, while Sean shot 3-for-7 from the field.'],
      },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2026-11-08-varsity-girls-volleyball-jaac-final-recap',
    title: 'Varsity Girls Sweep JIS to Win the JAAC Final',
    publishedAt: '2026-11-08', dateLabel: 'REPORTED NOVEMBER 8, 2026', category: 'GAME RECAP',
    excerpt: 'The Eagles won the final 3–0: 25–21, 25–8 and 25–11.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['The varsity girls volleyball team beat JIS in straight sets in the JAAC final on November 6 at SPH-LV. Trisha’s November 8 GameDay report recorded set scores of 25–21, 25–8 and 25–11.'],
    sections: [
      {
        heading: 'Final contributions',
        highlights: [
          { label: 'Sam Chai', text: '10 kills and 11 aces.' },
          { label: 'Nicolyne', text: 'Four kills and four aces.' },
          { label: 'Christa', text: 'Two kills and three aces.' },
          { label: 'Elaine', text: 'Two kills and two aces.' },
          { label: 'Bev', text: 'Two blocks.' },
        ],
      },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2026-11-03-acsc-swimming-results',
    title: 'Eagles finish seventh at ACSC Swimming',
    publishedAt: '2026-11-03', dateLabel: 'NOVEMBER 3, 2026', category: 'SWIMMING',
    excerpt: SWIM_MEDAL_HIGHLIGHT,
    image: swimResultsPoster, imageAlt: 'Eagles swimming championship results poster',
    body: ['Nine girls and ten boys represented SPH in Seoul from October 29 to 31. ' + SWIM_MEDAL_HIGHLIGHT, 'Mingze Lee scored in five events. His best finish was eighth in the 200 individual medley in 3:05.08.'],
    posterImages: [{ src: swimResultsPoster, alt: 'SPH-LV Eagles Sports Media report with race times and placings' }],
    publicationChannel: 'published',
  },
  {
    id: '2026-10-29-sports-report',
    title: 'LV Game Day Sports Report, October 29',
    publishedAt: '2026-10-29', dateLabel: 'OCTOBER 29, 2026', category: 'SPORTS REPORT',
    excerpt: 'Watch the October 29 report from LV GameDay.',
    image: 'https://i.ytimg.com/vi/NXsadV_Vux8/hqdefault.jpg', imageAlt: 'October 29 LV Game Day Sports Report thumbnail',
    body: ['Watch the October 29 edition of the LV Game Day Sports Report below.'],
    youtubeVideoId: 'NXsadV_Vux8', videoUrl: 'https://www.youtube.com/watch?v=NXsadV_Vux8', publicationChannel: 'published',
  },
  {
    id: '2026-10-29-acsc-all-tournament', title: 'ACSC All-Tournament Honours: Samantha, Paul and Solomon',
    publishedAt: '2026-10-29', dateLabel: 'OCTOBER 29, 2026', category: 'ACSC AWARDS',
    excerpt: 'Samantha Chai, Paul Schleper and Solomon Schleper earned All-Tournament recognition at ACSC.',
    image: samanthaChaiAcsc, imageAlt: 'Samantha Chai ACSC All-Tournament poster',
    body: ['Congratulations to Samantha Chai (girls volleyball), Paul Schleper (boys volleyball) and Solomon Schleper (boys soccer) on their ACSC All-Tournament selections. Their award posters are featured here.'],
    posterImages: [
      { src: samanthaChaiAcsc, alt: 'Samantha Chai · ACSC Girls Volleyball All-Tournament' },
      { src: paulSchleperAcsc, alt: 'Paul Schleper · ACSC Boys Volleyball All-Tournament' },
      { src: solomonSchleperAcsc, alt: 'Solomon Schleper · ACSC Boys Soccer All-Tournament' },
    ], publicationChannel: 'published',
  },
  {
    id: '2026-10-29-soccer-recap', title: 'Soccer: Girls Beat BSJ 3–2, Boys Beat STL 3–0',
    publishedAt: '2026-10-29', dateLabel: 'OCTOBER 29, 2026', category: 'GAME RECAP',
    excerpt: 'Both varsity soccer teams won on October 27, with Grace scoring the girls’ late winner.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['The varsity soccer teams recorded two JAAC wins on October 27: the girls beat BSJ 3–2 and the boys beat St. Laurensia 3–0.'],
    sections: [
      { heading: 'Girls · SPH-LV 3–2 BSJ', paragraphs: ['Sherny Lim scored twice for an early 2–0 lead. BSJ drew level before Grace Priskila Nawipa scored the late winner. Key saves from the goalkeeper helped secure the result.'] },
      { heading: 'Boys · SPH-LV 3–0 St. Laurensia', paragraphs: ['Deven, Solomon Schleper and Ben Yulianto scored, with Ben converting a penalty.'] },
    ], publicationChannel: 'published',
  },
  {
    id: '2026-10-15-sports-report', title: "LV Game Day Sport’s Report: October 12, 2026",
    publishedAt: '2026-10-15', dateLabel: 'OCTOBER 15, 2026', category: 'SPORTS REPORT',
    excerpt: 'Watch the October 12 edition of the LV Game Day Sport’s Report.',
    image: 'https://i.ytimg.com/vi/6JxJXMnhXyY/hqdefault.jpg', imageAlt: 'LV Sports Report video thumbnail',
    body: ['Catch up with Eagles Athletics in the latest video report.'],
    youtubeVideoId: '6JxJXMnhXyY', videoUrl: 'https://youtu.be/6JxJXMnhXyY', publicationChannel: 'published',
  },
  {
    id: '2026-10-10-volleyball-players-of-the-week', title: 'Volleyball Players of the Week: Samantha Chai and Evans Sutjatma',
    publishedAt: '2026-10-10', dateLabel: 'OCTOBER 10, 2026', category: 'PLAYER OF THE WEEK',
    excerpt: 'The September 29 award edition recognizes Samantha Chai and Evans Sutjatma.',
    image: award26, imageAlt: 'Samantha Chai Player of the Week poster',
    body: ['Congratulations to Samantha Chai and Evans Sutjatma, the volleyball selections in the September 29 Player of the Week edition.'],
    sections: [
      { heading: 'Samantha Chai · Girls Volleyball', paragraphs: ['Samantha contributed 20 kills across the SPH Cup as the girls finished runner-up.'] },
      { heading: 'Evans Sutjatma · Boys Volleyball · Outside Hitter', paragraphs: ['Evans recorded four kills and three aces in the 2–0 win over ACG (25–18, 25–13). He kept plays alive during the SPH Cup and brought a positive spirit to the team.'] },
    ],
    posterImages: [{ src: award26, alt: 'Samantha Chai Volleyball Player of the Week' }, { src: award21, alt: 'Evans Sutjatma Volleyball Player of the Week' }],
    publicationChannel: 'published',
  },
  {
    id: '2026-10-10-sam-winardi-player-of-the-week', title: 'SMP Girls Basketball Player of the Week: Sam Winardi',
    publishedAt: '2026-10-10', dateLabel: 'OCTOBER 10, 2026', category: 'PLAYER OF THE WEEK',
    excerpt: 'Sam recorded 13 points, nine rebounds, two assists and two steals against BSJ.',
    image: award25, imageAlt: 'Sam Winardi Player of the Week poster',
    body: ['Sam Winardi is recognized in the September 29 Player of the Week edition. The SMP girls basketball guard contributed 13 points, nine rebounds, two assists and two steals against BSJ. Her speed in transition, coachability and positive spirit stood out.'],
    posterImages: [{ src: award25, alt: 'Sam Winardi Basketball Player of the Week' }], publicationChannel: 'published',
  },
  {
    id: '2026-10-10-volleyball-bsj-recap', archived: true, title: 'Volleyball Teams Sweep BSJ',
    publishedAt: '2026-10-10', dateLabel: 'OCTOBER 10, 2026', category: 'GAME RECAP',
    excerpt: 'Both varsity teams won 2–0 on October 2, with strong serving and contributions across the squads.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['Both varsity volleyball teams beat BSJ in straight sets on October 2, as reported in GameDay Summaries on October 3.'],
    sections: [
      { heading: 'Boys · 25–16, 25–23', paragraphs: ['Jared delivered five perfect-tempo sets, Jericho contributed three kills and John made four blocks. The bench added eight service aces in the last set.'] },
      { heading: 'Girls · 25–18, 25–14', paragraphs: ['Trisha served six aces. Sam Chai and Christa contributed in attack, with consistent passing from Louie and Yujin.'] },
    ], publicationChannel: 'published',
  },
  {
    id: '2026-10-10-girls-volleyball-cup', archived: true, title: 'Girls Volleyball Finish SPH Cup Runner-up',
    publishedAt: '2026-10-10', dateLabel: 'OCTOBER 10, 2026', category: 'SPH CUP',
    excerpt: 'Three wins in four matches earned the girls second place in the September 28–29 SPH Cup.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['The girls finished runner-up in the SPH Cup, beating SLH Moria 2–1, SMA 4 2–0 and St. Laurensia 2–0, with a 0–2 loss to SMA 15.'],
    sections: [
      { heading: 'Tournament contributions', paragraphs: ['Sam Chai finished with 20 kills across the tournament, including 16 across the two games highlighted in the report. Trisha recorded 14 tournament kills, with 11 kills and eight aces across those two games.', 'Louisa provided consistent passing. Ellyanna played three positions in one game, and Sammy adapted to the 5–1 system as setter.'] },
    ], publicationChannel: 'published',
  },
  {
    id: '2026-10-10-boys-basketball-st-john', archived: true, title: 'SMP Boys A Defeat St John 52–43',
    publishedAt: '2026-10-10', dateLabel: 'OCTOBER 10, 2026', category: 'GAME RECAP',
    excerpt: 'Coby’s double-double and a strong second-quarter defense helped the boys secure the win.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['In a GameDay Summaries report posted September 29, the SMP boys A team recorded a 52–43 win over St John. After a close first quarter, LV’s defense slowed St John in the second quarter.'],
    sections: [{ heading: 'Stat leaders', paragraphs: ['Coby contributed 17 points, 14 rebounds and five assists. Rainer scored 11 points on 5/6 shooting (83.3%). Denzel added 11 points and six steals, making one of four three-pointers. Matthew and Jacob each recorded a block.'] }],
    publicationChannel: 'published',
  },

  {
    id: '2026-09-29-soccer-players-of-the-week',
    title: 'Soccer Players of the Week: Isa and Solomon Schleper',
    publishedAt: '2026-09-29', dateLabel: 'SEPTEMBER 29, 2026', category: 'PLAYER OF THE WEEK',
    excerpt: 'Isa scored five goals across three matches, while Solomon helped lead the boys to second place in the SPH Cup.',
    image: award23, imageAlt: 'Isabelle Chendra Player of the Week poster',
    posterImages: [{ src: award23, alt: 'Isabelle Chendra Soccer Player of the Week' }, { src: award22, alt: 'Solomon Schleper Soccer Player of the Week' }],
    body: ['SPH-LV Athletics recognizes Isa and Solomon Schleper as Soccer Players of the Week.'],
    sections: [
      { heading: 'Isa · SMA Girls Soccer · Forward', paragraphs: [
        'Isa set the pace for the squad across three games, using her speed and quickness to keep opposing defenders on their heels. In the 11-0 win against SMK 31, her aggressiveness on offense produced two goals. She struck for another two goals the next day to help secure a 3-1 victory over PGRI 83. Against BSJ, she stayed sharp up front and scored the team’s lone goal. With five goals in three games, Isa consistently pushed the attack, tested goalkeepers, and helped lead the team to two wins.',
      ] },
      { heading: 'Solomon Schleper · Boys Soccer', paragraphs: [
        'Solomon earned Player of the Week after helping guide the team to a second-place finish in the SPH Cup. He scored a goal and gave an assist in the opening win over SDH LV, then stepped up against SMK 31 to score the winning goal on a free kick near the end of the match. Solomon consistently led his teammates on the pitch through four tough tournament games, pushed the pace on the attack, and showed the work ethic needed to play college soccer.',
      ] },
      { heading: 'About these selections', paragraphs: ['Selected based on submitted stats and performance data. Write-ups supplied by Mark Heil; generated by AI.'] },
    ], publicationChannel: 'published',
  },
  {
    id: '2026-09-29-coby-player-of-the-week', title: 'SMP Boys Basketball Player of the Week: Coby',
    publishedAt: '2026-09-29', dateLabel: 'SEPTEMBER 29, 2026', category: 'PLAYER OF THE WEEK',
    excerpt: 'Coby’s passing, defensive pressure and all-round contributions make the team better.',
    image: award24, imageAlt: 'Coby Michael Player of the Week poster',
    posterImages: [{ src: award24, alt: 'Coby Michael Basketball Player of the Week' }],
    body: ['Coby earned Player of the Week honors this week, but what stands out most is how much of his game is about making the team better. He’s a great passer — often leading the team in assists and consistently finding teammates when he is double teamed. On defense, his relentless pressure creates turnovers that turn into easy transition buckets for everyone, not just him. For the season, he is averaging 20 points, 8 assists, 8 rebounds, and 7 steals on 67% shooting.'],
    sections: [{ heading: 'Source', paragraphs: ['Player of the Week write-up supplied by Mark Heil, September 29, 2026.'] }],
    publicationChannel: 'published',
  },
  {
    id: '2026-09-26-basketball-b-teams-bsj', archived: true, title: 'SMP Basketball B Teams Battle BSJ',
    publishedAt: '2026-09-28', dateLabel: 'SEPTEMBER 28, 2026', category: 'GAME RECAP',
    excerpt: 'The girls B team lost by just one point, while Mason led the boys with 10 points.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['Both SMP basketball B teams faced BSJ on Saturday, September 26.'],
    sections: [
      { heading: 'Girls B · SPH-LV 11–12 BSJ', paragraphs: ['The girls B team fought a tight game and lost by one point. Aurel led the team with nine points. The score and scoring total reflect Giselle’s corrected game report.'] },
      { heading: 'Boys B · SPH-LV 22–31 BSJ', paragraphs: ['Mason led the way with 10 points and two steals, bringing energy on both ends. Keenan’s passing created good looks and assists for the team.'] },
    ], publicationChannel: 'published',
  },
  {
    id: '2026-09-28-volleyball-cup-schedule', archived: true, title: 'SPH Cup Volleyball: September 28–29 Schedule',
    publishedAt: '2026-09-28', dateLabel: 'SEPTEMBER 28, 2026', category: 'SPH CUP',
    excerpt: 'The boys play on Court 1 and the girls on Court 2, with the same opponents and start times.',
    image: eagleAppHomeBanner, imageAlt: 'SPH-LV Athletics Eagle App banner',
    body: ['The SMA boys and girls volleyball teams compete in the SPH Cup on September 28–29. Boys fixtures are on Court 1 and girls fixtures on Court 2.'],
    sections: [
      { heading: 'Monday, September 28', paragraphs: ['15:30 — SPH-LV vs SLH Moria', '17:30 — SPH-LV vs SMA 15'] },
      { heading: 'Tuesday, September 29', paragraphs: ['13:30 — SPH-LV vs SMA 4', '16:30 — SPH-LV vs St. Laurensia'] },
    ], publicationChannel: 'published',
  },

  {
    id: '2026-09-09-volleyball-players-of-the-week',
    title: 'Volleyball Players of the Week: Samantha Prijanto and Sehun Jeong',
    publishedAt: '2026-09-09',
    dateLabel: 'SEPTEMBER 9, 2026',
    category: 'PLAYER OF THE WEEK',
    excerpt: 'Recognizing Samantha Prijanto and Sehun Jeong in the September 9 Player of the Week edition.',
    image: poster4,
    imageAlt: 'Samantha Prijanto Player of the Week poster',
    body: ['SPH Lippo Village Athletics recognizes Samantha Prijanto and Sehun Jeong as Volleyball Players of the Week. Their official posters are featured here.'],
    posterImages: [
      { src: poster4, alt: 'Samantha Prijanto Volleyball Player of the Week poster' },
      { src: poster5, alt: 'Sehun Jeong Volleyball Player of the Week poster' },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2026-09-09-soccer-players-of-the-week',
    title: 'Soccer Players of the Week: Jillian Wongso and Jaehun Oh',
    publishedAt: '2026-09-09',
    dateLabel: 'SEPTEMBER 9, 2026',
    category: 'PLAYER OF THE WEEK',
    excerpt: 'Recognizing Jillian Wongso and Jaehun Oh in the September 9 Player of the Week edition.',
    image: poster3,
    imageAlt: 'Jillian Wongso Player of the Week poster',
    body: ['SPH Lippo Village Athletics recognizes Jillian Wongso and Jaehun Oh as Soccer Players of the Week. Their official posters are featured here.'],
    posterImages: [
      { src: poster3, alt: 'Jillian Wongso Soccer Player of the Week poster' },
      { src: poster2, alt: 'Jaehun Oh Soccer Player of the Week poster' },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2026-09-09-smp-basketball-players-of-the-week',
    title: 'SMP Basketball Players of the Week: Lenka Thambrin and Jacob Chandra',
    publishedAt: '2026-09-09',
    dateLabel: 'SEPTEMBER 9, 2026',
    category: 'PLAYER OF THE WEEK',
    excerpt: 'Recognizing Lenka Thambrin and Jacob Chandra in the September 9 Player of the Week edition.',
    image: poster0,
    imageAlt: 'Lenka Thambrin Player of the Week poster',
    body: ['SPH Lippo Village Athletics recognizes Lenka Thambrin and Jacob Chandra as SMP Basketball Players of the Week. Their official posters are featured here.'],
    posterImages: [
      { src: poster0, alt: 'Lenka Thambrin SMP Basketball Player of the Week poster' },
      { src: poster1, alt: 'Jacob Chandra SMP Basketball Player of the Week poster' },
    ],
    publicationChannel: 'published',
  },

  {
    id: '2026-09-04-sports-report',
    title: 'LV Sports Report: September 2, 2026',
    publishedAt: '2026-09-02',
    dateLabel: 'SEPTEMBER 2, 2026',
    category: 'SPORTS REPORT',
    excerpt: 'Watch the September 2 edition of the LV Sports Report with our student presenters.',
    image: sportsReportSeptember4,
    imageAlt: 'Student presenters announcing the September 2 LV Sports Report',
    body: ['Catch up with LV Athletics in the September 2 edition of the Sports Report. Watch the full episode below.'],
    youtubeVideoId: 'JCu8694AuqA',
    videoUrl: 'https://www.youtube.com/watch?v=JCu8694AuqA',
    publicationChannel: 'published',
  },
  {
    id: '2026-volleyball-players-of-the-week-nicolyne-alianna-jason-suhendra',
    title: 'Volleyball Players of the Week: Nicolyne Alianna and Jason Suhendra',
    publishedAt: '2026-08-26',
    dateLabel: 'AUGUST 26, 2026',
    category: 'PLAYER OF THE WEEK',
    excerpt: 'Nicolyne Alianna delivered timely points and strong blocks, while Jason Suhendra closed out KV with seven consecutive aces.',
    image: nicolyneAliannaPlayerOfWeek,
    imageAlt: 'Nicolyne Alianna Varsity Volleyball Player of the Week poster',
    body: [
      'SPH Lippo Village Athletics recognizes Grade 12 student Nicolyne Alianna and Jason Suhendra as this week’s Varsity Volleyball Players of the Week.',
    ],
    sections: [
      {
        heading: 'Nicolyne Alianna, Grade 12 · Opposite Hitter',
        paragraphs: [
          'Nicolyne stepped up this week with strong play and continued improvement. Against Parung Pargung, she finished one set as the team’s top point earner. Her blocking stood out in both the match and training throughout the week.',
        ],
      },
      {
        heading: 'Jason Suhendra · Middle',
        paragraphs: [
          'Jason battled through injury during the opening weeks of the season, but he stood out in the team’s first game at KV. After finding his serving range in the first set, he established the range and trajectory for his powerful topspin jump serve in the second.',
          'Jason closed out the game with seven consecutive aces, ending KV’s hopes of a comeback and delivering a memorable finish for the Eagles.',
        ],
      },
    ],
    posterImages: [
      {
        src: nicolyneAliannaPlayerOfWeek,
        alt: 'Nicolyne Alianna Varsity Volleyball Player of the Week poster',
      },
      {
        src: jasonSuhendraPlayerOfWeek,
        alt: 'Jason Suhendra Varsity Volleyball Player of the Week poster',
      },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2026-smp-basketball-player-of-the-week-dansen-wijaya',
    title: 'SMP Basketball Player of the Week: Danson Wijaya',
    publishedAt: '2026-08-26',
    dateLabel: 'AUGUST 26, 2026',
    category: 'PLAYER OF THE WEEK',
    excerpt: 'Grade 9 student Danson Wijaya sparked a second-half rally against ACS with scoring, rebounding, playmaking, and active defense.',
    image: dansonWijayaPlayerOfWeek,
    imageAlt: 'Danson Wijaya SMP Basketball Player of the Week poster',
    body: [
      'Grade 9 student Danson Wijaya earned SMP Basketball Player of the Week after an all-around performance against ACS.',
      'With SPH Lippo Village trailing by 15 points, Danson stepped up on both ends of the floor. His active defense and quick transition play helped cut the deficit to six points late in the fourth quarter. He led the team in scoring on 45% shooting, while also leading the squad in rebounds and assists and adding a steal.',
      'Danson’s effort and all-around play provided a major lift for the team during its second-half rally.',
    ],
    posterImages: [
      {
        src: dansonWijayaPlayerOfWeek,
        alt: 'Danson Wijaya SMP Basketball Player of the Week poster',
      },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2026-soccer-players-of-the-week-troy-biantoro-sherny-lim',
    title: 'Soccer Players of the Week: Troy Biantoro and Sherny Lim',
    publishedAt: '2026-08-23',
    dateLabel: 'AUGUST 23, 2026',
    category: 'PLAYER OF THE WEEK',
    excerpt: 'Troy Mihardja Biantoro and Sherny Lim opened the SMA Soccer season with performances defined by hard work, attacking impact, and commitment to their teammates.',
    image: troyMihardjaBiantoroPlayerOfWeek,
    imageAlt: 'Troy Mihardja Biantoro Varsity Soccer Player of the Week poster',
    body: [
      'SPH Lippo Village Athletics recognizes Grade 11 student Troy Mihardja Biantoro and sophomore Sherny Lim as this week’s Soccer Players of the Week following the Eagles’ friendly matches against SMK 31.',
    ],
    sections: [
      {
        heading: 'Troy Mihardja Biantoro, Grade 11',
        paragraphs: [
          'This will be Troy’s third year on the SMA Soccer team, and each year he has grown in different areas. This week, he delivered a strong performance on the wing and in midfield. Although he did not score or record an assist, he did everything the coaches asked of him.',
          'Troy worked hard throughout training, asked questions about how to improve, and then implemented that feedback during the friendly match against SMK 31.',
        ],
      },
      {
        heading: 'Sherny Lim, Sophomore',
        paragraphs: [
          'Sherny started the season strongly, scoring four goals and recording two assists in her first game against SMK 31. Playing on the wing, she used her speed to stretch the defense. Her love of dance and natural agility helped her dribble past defenders with confident ball control as she drove toward goal.',
          'She also consistently looked to involve her teammates in the offense, including Grace, a strong new player for SPH Lippo Village.',
        ],
      },
    ],
    posterImages: [
      {
        src: troyMihardjaBiantoroPlayerOfWeek,
        alt: 'Troy Mihardja Biantoro Varsity Soccer Player of the Week poster',
      },
      {
        src: shernyLimPlayerOfWeek,
        alt: 'Sherny Lim Varsity Soccer Player of the Week poster',
      },
    ],
    publicationChannel: 'published',
  },
  {
    id: '2025-26-sports-banquet-athletes-of-the-year',
    title: 'Top Seniors Honored at Annual Sports Banquet',
    publishedAt: '2026-08-17',
    dateLabel: 'AUGUST 17, 2026',
    category: 'ATHLETE SPOTLIGHT',
    excerpt: 'Seniors Nathan Mann and Shermaine Lim have been named the Grade 10–12 Male and Female Athletes of the Year after exceptional final seasons for the Eagles.',
    image: eagleAppHomeBanner,
    imageAlt: 'SPH Lippo Village Athletics Eagle banner',
    body: [
      'LIPPO VILLAGE — As the 2025–26 sports season comes to a close, the SPH Lippo Village community gathered for the annual Sports Awards Banquet to celebrate our finest athletes. In a night filled with school spirit, seniors Nathan Mann and Shermaine Lim stood out from the crowd, officially taking home the prestigious Grade 10–12 Male and Female Athlete of the Year awards.',
      'Proving they are just as dedicated in the classroom as they are on the court, both Nathan and Shermaine also received the Scholar Athlete Award. Balancing intense ACSC and JAAC training schedules with high academic standards, these two have truly defined what it means to be a student-athlete.',
    ],
    sections: [
      {
        heading: 'Nathan Mann: An Absolute Force on the Court and Field',
        paragraphs: [
          'Winning Grade 10–12 Male Athlete of the Year for the second straight year, Nathan has left a huge legacy at SPH. Whether he was spiking, dunking, or breaking throwing records, he dominated everywhere he played:',
        ],
        highlights: [
          {
            label: 'Varsity Volleyball',
            text: 'Nathan led the Eagles to back-to-back JAAC championships and was named team MVP. At ACSC, he made the All-Conference Team and took home the award for ACSC Best Hitter.',
          },
          {
            label: 'Varsity Basketball',
            text: 'After working countless hours in the weight room before the season started, he led the boys to a JAAC Championship and an ACSC second-place finish in Taiwan. He was named team MVP, made the All-Conference Team, and swept the international awards as ACSC Best Defender and ACSC Best Rebounder.',
          },
          {
            label: 'Track & Field',
            text: 'Nathan won the ACSC Gold Medal in Shot Put and broke the school record.',
          },
          {
            label: 'ACSC Legacy',
            text: 'SPH has won nine individual ACSC awards across the last three years, and Nathan holds five of them. He also wrapped up his high school sports career with 3-Year Participation Awards in both Volleyball and Basketball.',
          },
        ],
      },
      {
        heading: 'Shermaine Lim: SPH’s Five-Sport Standout',
        paragraphs: [
          'Most of us can barely handle balancing one sport with homework, but Shermaine competed across five different sports this year:',
        ],
        highlights: [
          {
            label: 'Varsity Badminton',
            text: 'Shermaine was named Most Valuable Player. She was locked in on every point, including a remarkable reflex save in which she returned an opponent’s smash over the net.',
          },
          {
            label: 'Varsity Volleyball',
            text: 'She brought infectious energy to every practice and match, earning the Most Inspirational Player award while helping the team reach its highest ACSC finish yet.',
          },
          {
            label: 'Varsity Basketball & Soccer',
            text: 'Shermaine played significant minutes at ACSC Basketball to help the team earn fourth place. She also played for ACSC Soccer, helping the squad finish higher than last year and take home the tournament Sportsmanship Award.',
          },
          {
            label: 'Track & Field',
            text: 'She trained and ran for the track team during the regular season as well.',
          },
          {
            label: 'True Dedication',
            text: 'By the end of Grade 12, Shermaine earned 3-Year Participation Awards in four separate sports: Volleyball, Basketball, Soccer, and Badminton.',
          },
        ],
      },
      {
        heading: 'Leaving a Legacy',
        paragraphs: [
          'Both Nathan and Shermaine have set the bar high for what it means to be an SPH Eagle. From dominating conference games to working hard in class and cheering on their teammates, they have shown what dedication and great sportsmanship look like. SPH Athletics will miss them next year.',
          'As they move on to their next chapters, both athletes have exciting plans ahead. Nathan is headed to college in Canada, where he will redshirt for the basketball team. Meanwhile, Shermaine is interning with our PE and Athletics Department, where she will help out and serve as an assistant coach for the girls’ soccer team before heading to Australia for college.',
        ],
      },
    ],
    publicationChannel: 'published',
  },
];

const PROTOTYPE_NEWS_ARTICLES: readonly NewsArticle[] = import.meta.env.VITE_RELEASE_CHANNEL === 'prototype' ? [
  {
    id: 'sample-basketball-overtime',
    title: 'VARSITY BASKETBALL SECURES THRILLING OVERTIME VICTORY',
    publishedAt: null,
    dateLabel: 'PROTOTYPE SAMPLE',
    category: 'GAMEDAY RECAP',
    excerpt: 'Marcus Reed drops 28 points as the Eagles storm back in the fourth quarter to take down JIS...',
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=1200&auto=format&fit=crop',
    imageAlt: 'Sample basketball story artwork',
    body: [
      'This page demonstrates the in-app article layout. Replace this sample with approved school reporting before publication.',
    ],
    publicationChannel: 'prototype',
  },
  {
    id: 'sample-girls-soccer-quarterfinals',
    title: 'GIRLS SOCCER ADVANCES TO REGIONAL QUARTERFINALS',
    publishedAt: null,
    dateLabel: 'PROTOTYPE SAMPLE',
    category: 'TEAM NEWS',
    excerpt: 'A dominant 3-1 performance sets up a clash with ACS next Tuesday under the lights.',
    image: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?q=80&w=1200&auto=format&fit=crop',
    imageAlt: 'Sample soccer story artwork',
    body: [
      'This page demonstrates the in-app article layout. Replace this sample with approved school reporting before publication.',
    ],
    publicationChannel: 'prototype',
  },
  {
    id: 'sample-track-records',
    title: 'TRACK & FIELD SETS THREE NEW SCHOOL RECORDS AT INVITATIONAL',
    publishedAt: null,
    dateLabel: 'PROTOTYPE SAMPLE',
    category: 'ACHIEVEMENT',
    excerpt: 'The weekend saw historic performances across the sprints and hurdles events from our varsity roster.',
    image: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=1200&auto=format&fit=crop',
    imageAlt: 'Sample track and field story artwork',
    body: [
      'This page demonstrates the in-app article layout. Replace this sample with approved school reporting before publication.',
    ],
    publicationChannel: 'prototype',
  },
] : [];

export const NEWS_ARTICLES: readonly NewsArticle[] = [
  ...PUBLISHED_NEWS_ARTICLES,
  ...PROTOTYPE_NEWS_ARTICLES,
];

export function visibleNewsArticles(isPrototype: boolean): readonly NewsArticle[] {
  return NEWS_ARTICLES.filter((article) => !article.archived && (
    isPrototype
      ? true
      : article.publicationChannel === 'published'
        && Boolean(article.publishedAt)
        && article.body.length > 0
  ));
}
