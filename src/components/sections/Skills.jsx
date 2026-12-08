import { profile } from '../../data/profile'
import ZoneSection from './ZoneSection'

export default function Skills({ progress }) {
  return (
    <ZoneSection
      id="skills"
      kicker="Twilight Zone"
      depth="200–1,000 m"
      title="Skills"
      lead="Perangkat yang biasa kupakai untuk membangun pengalaman web."
      progress={progress}
    >
      <div className="skills">
        {profile.skills.map((group) => (
          <div className="skills__group" key={group.group}>
            <h3>{group.group}</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </ZoneSection>
  )
}
