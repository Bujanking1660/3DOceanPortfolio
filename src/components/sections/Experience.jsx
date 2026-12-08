import { experience } from '../../data/experience'
import ZoneSection from './ZoneSection'

export default function Experience({ progress }) {
  return (
    <ZoneSection
      id="experience"
      kicker="Abyss"
      depth="4,000–6,000 m"
      title="Experience"
      lead="Jejak yang kutinggalkan di kedalaman — kompetisi, tim, dan kerja mandiri."
      progress={progress}
    >
      <ol className="exp">
        {experience.map((item) => (
          <li className="exp__item" key={`${item.year}-${item.title}`}>
            <span className="exp__year">{item.year}</span>
            <div>
              <p className="exp__title">{item.title}</p>
              <p className="exp__org">{item.org}</p>
              <p className="exp__desc">{item.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </ZoneSection>
  )
}
