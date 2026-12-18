import React, { useState } from 'react';
import {
  PORTFOLIO_PROJECTS,
  ProjectCaseStudy,
  ProjectCategory,
} from '../data/marketplaceData';

type FilterOption = 'All' | ProjectCategory;
const FILTER_OPTIONS: FilterOption[] = ['All', 'F&B', 'Creative', 'Local Brand'];

interface PortfolioSectionProps {
  onSelectProject: (project: ProjectCaseStudy) => void;
  onSpotlightMove: (e: React.PointerEvent<HTMLElement>) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  onSelectProject,
  onSpotlightMove,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');

  const filteredProjects =
    activeFilter === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((project) => project.category === activeFilter);

  return (
    <section className="section" id="portfolio">
      <div className="wrap">
        <div className="section-head reveal">
          <div>
            <div className="eyebrow">Featured portfolio</div>
            <h2>Dari ide mentah, jadi pengalaman nyata.</h2>
          </div>
          <p>
            Eksplorasi desain dan konsep website untuk menunjukkan arah kualitas visual serta
            struktur konversi yang dapat dibangun untuk bisnismu.
          </p>
        </div>

        <div className="filter-tabs reveal" role="tablist" aria-label="Filter kategori portfolio">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={activeFilter === option}
              className={`filter-btn whitespace-nowrap shrink-0 ${
                activeFilter === option ? 'active' : ''
              }`}
              onClick={() => setActiveFilter(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="portfolio-grid" id="portfolioGrid">
          {filteredProjects.map((project) => {
            const isFeaturedWide =
              (activeFilter === 'All' && project.id === 'atelier') ||
              (activeFilter !== 'All' && filteredProjects.length === 1);

            return (
              <article
                key={project.id}
                className={`project spotlight-card reveal visible ${
                  isFeaturedWide ? 'featured-wide' : ''
                }`}
                data-category={project.category}
                onPointerMove={onSpotlightMove}
                onClick={() => onSelectProject(project)}
              >
                <div className="project-art">
                  <div className="browser">
                    <div className="browser-bar">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="browser-content">
                      <div className="mock-nav">
                        <b>{project.navBrand}</b>
                        <span>{project.navLinks}</span>
                      </div>
                      <div className="mock-hero">
                        {project.heroTitleLine1}
                        <br />
                        {project.heroTitleLine2}
                      </div>
                      <div className="mock-sub">{project.heroSub}</div>
                      <span className="mock-button" style={{ background: project.ctaBg }}>
                        {project.ctaLabel}
                      </span>
                      <div className="mock-menu">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="project-info">
                  <div className="project-meta">
                    <span>{project.metaLeft}</span>
                    <span>·</span>
                    <span>{project.metaRight}</span>
                  </div>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <button
                    type="button"
                    className="text-link whitespace-nowrap"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProject(project);
                    }}
                  >
                    Lihat detail konsep <span className="arrow">↗</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
