import { ArrowUpRight, Images } from 'lucide-react';
import { projectImage, studioImage, type Copy, type Language } from '@/lib/content';
import { localizedCopy, type Project, type Service } from '@/lib/site-content';
import { Media } from './Media';

export function Studio({ t, team, teamPhoto, catalogue }: { t: Copy; team: boolean; teamPhoto: string; catalogue: string }) {
  return <section className="catalogue-studio section-pad">
    <div className="section-heading reveal"><div><span className="eyebrow">{t.aboutLabel}</span><h2>{t.aboutTitle}</h2></div>
      <div><p>{t.aboutText}</p><span className="micro">{t.toolsLabel}</span><p className="design-tools">{t.designTools}</p></div>
    </div>
    {team && <div className="craft-photos reveal">
      {teamPhoto && <Media src={teamPhoto} className="reveal-frame" alt={t.studioTeamPhoto} loading="lazy" sizes="(max-width: 720px) 90vw, 31vw" />}
      <Media src={studioImage('sample')} className="reveal-frame" alt={t.studioSamplePhoto} loading="lazy" sizes="(max-width: 720px) 90vw, 31vw" />
      <Media src={studioImage('metalwork-clean')} className="reveal-frame" alt={t.studioFabricationPhoto} loading="lazy" sizes="(max-width: 720px) 90vw, 31vw" />
    </div>}
    {catalogue && <a className="text-link studio-catalogue" href={catalogue} download>{t.catalogue}<ArrowUpRight size={19} /></a>}
  </section>;
}

export function Projects({ t, projects, language, onOpenProject }: {
  t: Copy; projects: Project[]; language: Language;
  onOpenProject: (id: string) => void;
}) {
  return <section className="catalogue-work section-pad">
    <div className="section-heading reveal"><div><span className="eyebrow">01 / {t.selected}</span><h2>{t.projectsTitle}</h2></div><p>{t.projectsText}</p></div>
    <div className="real-projects">{projects.map((entry, index) => {
      const project = { ...entry, ...localizedCopy(entry.text, language) };
      const facts = [[t.clientLabel, project.client], [t.locationLabel, project.location], [t.areaLabel, project.area],
        [t.yearLabel, project.year]].filter(([, value]) => value);
      return <article className="real-project reveal" key={project.id} id={`project-${project.id}`}>
        <button type="button" className="real-project-photo project-gallery-trigger reveal-frame"
          aria-label={`${t.openProjectPhotos}: ${project.name}`} aria-haspopup="dialog" onClick={() => onOpenProject(project.id)}>
          <Media src={project.image} alt="" loading="lazy" />
          <span className="project-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <span className="image-open" aria-hidden="true"><Images size={20} /></span>
        </button>
        <div className="real-project-body reveal-caption"><div className="project-title-row"><h3>{project.name}</h3><span className="micro">{project.year}</span></div><h4>{project.title}</h4><p className="project-description">{project.text}</p>
          <details><summary>{t.projectDetails}<ArrowUpRight size={18} /></summary>
            <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </details>
        </div>
      </article>;
    })}</div>
  </section>;
}

export function Expertise({ t, services, language, contact }: { t: Copy; services: Service[]; language: Language; contact: boolean }) {
  return <section className="expertise section-pad">
    <div className="section-heading reveal"><div><span className="eyebrow">03 / {t.expertise}</span><h2>{t.expertTitle}</h2></div><p>{t.expertIntro}</p></div>
    <div className="services">{services.map((service, index) => {
      const { title, description } = localizedCopy(service.text, language);
      return <article className="reveal" key={service.id}>
        {service.image && <Media className="service-photo reveal-frame" src={service.image} alt={title} loading="lazy" />}
        <span className="micro">{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{description}</p>
        {contact && <a href="#contact" aria-label={`${t.start}: ${title}`}><ArrowUpRight size={19} /></a>}
      </article>;
    })}</div>
  </section>;
}

export function Materials({ t, contact }: { t: Copy; contact: boolean }) {
  return <section className="materials"><div className="material-image reveal"><Media src={studioImage('coating-restored')}
    className="reveal-frame" alt={t.materials} loading="lazy"
    sizes="(max-width: 720px) min(90vw, 420px), min(36vw, 460px)" quality={90} /></div>
    <div className="material-copy reveal"><span className="eyebrow">{t.materials}</span><h2>{t.materialTitle}</h2><p>{t.materialText}</p>
      <ul className="finish-points">{t.finishPoints.map(item => <li key={item}>{item}</li>)}</ul>
      {contact && <a href="#contact" className="text-link">{t.start}<ArrowUpRight size={19} /></a>}
    </div>
  </section>;
}

export function Applications({ t }: { t: Copy }) {
  const photos = ['mesob-cladding-elevation', 'olkai-detail', 'mesob-screen-oblique',
    'olkai-gold-frontage', 'hillside-canopy-lighting'];

  return <section className="catalogue-applications section-pad"><div className="section-heading reveal"><div><span className="eyebrow">{t.applicationsLabel}</span><h2>{t.applicationsTitle}</h2></div></div>
    <div className="application-grid">{photos.map((image, index) => <article className="reveal" key={image}>
      <Media src={projectImage(image)} className="reveal-frame" alt="" loading="lazy"
        sizes="(max-width: 720px) min(90vw, 300px), (max-width: 900px) 30vw, min(18vw, 285px)" quality={90} />
      <h3 className="reveal-caption">{t.applicationNames[index]}</h3>
    </article>)}</div>
  </section>;
}
