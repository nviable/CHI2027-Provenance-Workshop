import { useEffect, useMemo, useState, type CSSProperties, type MouseEvent } from 'react';
import type { JourneyPage, JourneyPhase } from '../lib/journey';

interface JourneyStripProps {
  currentPage: JourneyPage;
  phases: JourneyPhase[];
}

export default function JourneyStrip({ currentPage, phases }: JourneyStripProps) {
  const localIds = useMemo(
    () =>
      phases
        .filter((phase) => phase.page === currentPage)
        .flatMap((phase) => phase.items.map((item) => item.id)),
    [phases, currentPage]
  );

  const [activeId, setActiveId] = useState<string>(localIds[0] ?? '');
  const [headerHeight, setHeaderHeight] = useState<number>(106);

  // Measure the sticky site header so this strip docks flush underneath it on any viewport.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.site-header');
    if (!header) return;

    const updateOffset = () => {
      const next = Math.round(header.getBoundingClientRect().height);
      if (next > 0) {
        setHeaderHeight(next);
        document.documentElement.style.setProperty('--header-offset', `${next}px`);
      }
    };

    updateOffset();
    const ro = new ResizeObserver(updateOffset);
    ro.observe(header);
    window.addEventListener('resize', updateOffset);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
  }, []);

  // Scroll-spy for local sections.
  useEffect(() => {
    if (localIds.length === 0) return;

    const elements = localIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: `-${headerHeight + 56}px 0px -55% 0px`,
        threshold: [0, 0.2, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));

    // Sync initial hash if user arrived via a cross-page jump link.
    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId && localIds.includes(hashId)) {
      setActiveId(hashId);
    }

    return () => observer.disconnect();
  }, [localIds, headerHeight]);

  function handleLocalClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    setActiveId(id);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${id}`);
  }

  return (
    <nav
      className="journey-strip"
      aria-label="Workshop journey: submission, workshop, and outputs"
      style={{ '--journey-top': `${headerHeight}px` } as CSSProperties}
    >
      <div className="wrap journey-strip-inner">
        {phases.map((phase, idx) => {
          const isLocal = phase.page === currentPage;

          return (
            <div
              className="journey-phase-wrap"
              key={phase.id}
              style={{ '--phase-color': phase.color } as CSSProperties}
            >
              {idx > 0 ? (
                <span className="journey-arrow" aria-hidden="true">
                  →
                </span>
              ) : null}

              {isLocal ? (
                <div className="journey-phase is-local">
                  <span className="journey-phase-label">
                    <span
                      className="journey-dot"
                      style={{ backgroundColor: phase.color }}
                      aria-hidden="true"
                    />
                    <span>{phase.label}</span>
                  </span>
                  <div className="journey-pills">
                    {phase.items.map((item) => {
                      const isActive = activeId === item.id;
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          className={`journey-pill${isActive ? ' is-active' : ''}`}
                          aria-current={isActive ? 'location' : undefined}
                          onClick={(e) => handleLocalClick(e, item.id)}
                        >
                          {item.label}
                        </a>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <a className="journey-jump" href={phase.collapsedHref}>
                  <span
                    className="journey-dot"
                    style={{ backgroundColor: phase.color }}
                    aria-hidden="true"
                  />
                  <span>{phase.collapsedLabel}</span>
                  <span className="journey-jump-arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
