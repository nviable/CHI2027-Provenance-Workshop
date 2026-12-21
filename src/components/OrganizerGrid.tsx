import { useMemo, useState, type CSSProperties } from 'react';
import type { OrganizerPerson } from '../lib/content';

interface OrganizerGridProps {
  people: OrganizerPerson[];
}

// 6 brand pigments from public/assets/logo.svg
const BRAND_RINGS = ['#3b4198', '#dc5847', '#f0983d', '#409268', '#3380d8', '#dbaf36'];

function getInitials(name: string): string {
  const parts = name.split(' ').filter((part) => !part.endsWith('.'));
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function OrganizerCard({ person, index }: { person: OrganizerPerson; index: number }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoPath = person.photo ? `/assets/organizers/${person.photo}` : null;
  const ringColor = BRAND_RINGS[index % BRAND_RINGS.length];

  return (
    <article className={`person${person.lead ? ' lead' : ''}`}>
      {person.website ? (
        <a
          className="person-link"
          href={person.website}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${person.name}'s website`}
          title={`Visit ${person.name}'s website`}
        >
          <svg
            viewBox="0 0 20 20"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 4h5v5" />
            <path d="M16 4l-7.5 7.5" />
            <path d="M15 11.5v3.25A1.25 1.25 0 0 1 13.75 16h-8.5A1.25 1.25 0 0 1 4 14.75v-8.5A1.25 1.25 0 0 1 5.25 5H8.5" />
          </svg>
        </a>
      ) : null}

      <div
        className="ph"
        style={{ backgroundColor: ringColor, '--ring-color': ringColor } as CSSProperties}
      >
        {photoPath && !imgFailed ? (
          <img
            src={photoPath}
            alt={`Portrait of ${person.name}`}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span aria-hidden="true">{getInitials(person.name)}</span>
        )}
      </div>
      <h3>{person.name}</h3>
      <div className="role">{person.role}</div>
      <div className="aff">{person.affiliation}</div>
    </article>
  );
}

type SortMode = 'default' | 'az' | 'shuffle';

function shuffleList<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function OrganizerGrid({ people }: OrganizerGridProps) {
  const [selectedCommittee, setSelectedCommittee] = useState<string>('All');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [shuffledOrder, setShuffledOrder] = useState<string[]>([]);

  const colorIndexByName = useMemo(() => {
    const map = new Map<string, number>();
    people.forEach((p, idx) => map.set(p.name, idx));
    return map;
  }, [people]);

  const committees = useMemo(() => {
    const unique = Array.from(new Set(people.map((p) => p.committee)));
    return ['All', ...unique];
  }, [people]);

  const displayed = useMemo(() => {
    const base =
      selectedCommittee === 'All'
        ? people
        : people.filter((p) => p.committee === selectedCommittee);

    if (sortMode === 'az') {
      return [...base].sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortMode === 'shuffle' && shuffledOrder.length > 0) {
      const rank = new Map(shuffledOrder.map((name, idx) => [name, idx]));
      return [...base].sort((a, b) => (rank.get(a.name) ?? 0) - (rank.get(b.name) ?? 0));
    }

    return base;
  }, [people, selectedCommittee, sortMode, shuffledOrder]);

  function handleShuffle() {
    setShuffledOrder(shuffleList(people.map((p) => p.name)));
    setSortMode('shuffle');
  }

  return (
    <div>
      <div className="organizer-toolbar">
        {committees.length > 2 ? (
          <div className="filter-bar" role="group" aria-label="Filter organizers by committee">
            {committees.map((committee) => {
              const count =
                committee === 'All'
                  ? people.length
                  : people.filter((p) => p.committee === committee).length;
              return (
                <button
                  key={committee}
                  type="button"
                  className="filter-btn"
                  aria-pressed={selectedCommittee === committee}
                  onClick={() => setSelectedCommittee(committee)}
                >
                  {committee} ({count})
                </button>
              );
            })}
          </div>
        ) : (
          <div />
        )}

        <div className="sort-bar" role="group" aria-label="Sort organizers">
          <button
            type="button"
            className="sort-btn"
            aria-pressed={sortMode === 'default'}
            onClick={() => setSortMode('default')}
            title="Default order"
          >
            Default
          </button>
          <button
            type="button"
            className="sort-btn"
            aria-pressed={sortMode === 'az'}
            onClick={() => setSortMode('az')}
            title="Sort alphabetically A–Z"
          >
            <svg
              viewBox="0 0 20 20"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 14V4" />
              <path d="M2.5 11.5L5 14l2.5-2.5" />
              <path d="M11 6h6" />
              <path d="M11 10h4.5" />
              <path d="M11 14h3" />
            </svg>
            A–Z
          </button>
          <button
            type="button"
            className="sort-btn"
            aria-pressed={sortMode === 'shuffle'}
            onClick={handleShuffle}
            title="Shuffle order randomly"
          >
            <svg
              viewBox="0 0 20 20"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 3h2.5v2.5" />
              <path d="M3 15l4.5-4.5" />
              <path d="M17.5 3L11 9.5" />
              <path d="M15 17h2.5v-2.5" />
              <path d="M3 5l14.5 12" />
            </svg>
            Shuffle
          </button>
        </div>
      </div>

      <div className="people" aria-live="polite">
        {displayed.map((person) => (
          <OrganizerCard
            key={person.name}
            person={person}
            index={colorIndexByName.get(person.name) ?? 0}
          />
        ))}
      </div>
    </div>
  );
}
