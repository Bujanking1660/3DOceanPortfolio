import { profile } from '../../data/profile'
import ZoneSection from './ZoneSection'

export default function About({ progress }) {
  return (
    <ZoneSection
      id="about"
      kicker="Sunlight Zone"
      depth="0–200 m"
      title="About"
      lead="Sedikit tentang siapa yang sedang menyelam bersamamu."
      progress={progress}
    >
      <div className="about">
        <p className="about__text">{profile.about}</p>

        <dl className="facts">
          <div>
            <dt>Focus</dt>
            <dd>{profile.focus}</dd>
          </div>
          <div>
            <dt>Based in</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>Open for work</dd>
          </div>
        </dl>
      </div>
    </ZoneSection>
  )
}
