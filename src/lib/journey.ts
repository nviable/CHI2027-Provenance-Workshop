import { cfpData, programmeData } from './content';

export type JourneyPage = 'cfp' | 'programme';

export interface JourneyItem {
  id: string;
  label: string;
  href: string;
}

export interface JourneyPhase {
  id: string;
  label: string;
  page: JourneyPage;
  color: string;
  collapsedLabel: string;
  collapsedHref: string;
  items: JourneyItem[];
}

export function getJourneyPhases(): JourneyPhase[] {
  const trackCount = cfpData.formats.length;
  const speakerCount = programmeData.speakers.length;
  const activityCount = programmeData.activities.length;

  return [
    {
      id: 'submit',
      label: '1 · Submit',
      page: 'cfp',
      color: 'var(--indigo)',
      collapsedLabel: `Submit (${trackCount} ${trackCount === 1 ? 'track' : 'tracks'})`,
      collapsedHref: '/cfp#tracks',
      items: [
        {
          id: 'tracks',
          label: trackCount === 2 ? 'Tracks 1–2' : 'Tracks',
          href: '#tracks',
        },
        {
          id: 'guidelines',
          label: 'Guidelines',
          href: '#guidelines',
        },
        {
          id: 'after-acceptance',
          label: 'Post-accept',
          href: '#after-acceptance',
        },
      ],
    },
    {
      id: 'workshop',
      label: '2 · Workshop',
      page: 'programme',
      color: 'var(--tangerine)',
      collapsedLabel: `Programme: ${speakerCount} ${speakerCount === 1 ? 'talk' : 'talks'} · ${activityCount} ${activityCount === 1 ? 'activity' : 'activities'}`,
      collapsedHref: '/programme#speakers',
      items: [
        {
          id: 'schedule',
          label: 'Schedule',
          href: '#schedule',
        },
        {
          id: 'speakers',
          label: `${speakerCount} ${speakerCount === 1 ? 'Talk' : 'Talks'}`,
          href: '#speakers',
        },
        ...programmeData.activities.map((activity) => {
          const slug = `act-${activity.letter.toLowerCase()}`;
          return {
            id: slug,
            label: `Act ${activity.letter}`,
            href: `#${slug}`,
          };
        }),
      ],
    },
    {
      id: 'outputs',
      label: '3 · Outputs',
      page: 'cfp',
      color: 'var(--emerald)',
      collapsedLabel: 'Archive & Report',
      collapsedHref: '/cfp#accepted-papers',
      items: [
        {
          id: 'accepted-papers',
          label: 'Archive',
          href: '#accepted-papers',
        },
      ],
    },
  ];
}
