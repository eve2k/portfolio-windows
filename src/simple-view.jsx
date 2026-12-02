import { profile, projects, skills, contact } from './data/content';
export function SimpleView() {
  return <main tabIndex={-1} id="main-content" className="simple-view">
    <nav aria-label="Portfolio sections"><a href="#projects">Projects</a><a href="#skills">Skills</a><a href="#contact">Contact</a><a href="/">Desktop view</a></nav>
    <header><h1>{profile.name}</h1><p>{profile.bio}</p></header>
    <section id="projects"><h2>Projects</h2><div className="project-grid">{projects.map(project => <article key={project.id}><img className="project-cover" src={project.cover} alt="" loading="lazy" width="640" height="360" /><h3>{project.title}</h3><p>{project.description}</p><p>{project.tags.join(' · ')}</p>{project.github && <a href={project.github} rel="noopener noreferrer" target="_blank">GitHub</a>} {project.demo && <a href={project.demo} rel="noopener noreferrer" target="_blank">Live demo</a>}</article>)}</div></section>
    <section id="skills"><h2>Skills</h2>{Object.entries(skills).map(([category, items]) => <div key={category}><h3>{category}</h3><p>{items.join(' · ')}</p></div>)}</section>
    <section id="contact"><h2>Contact</h2><a href={'mailto:' + contact.email}>{contact.email}</a><p>{['github', 'discord', 'linkedin'].filter(key => contact[key]).map(key => <a key={key} href={contact[key]} target="_blank" rel="noopener noreferrer">{key} </a>)}</p></section>
  </main>;
}
