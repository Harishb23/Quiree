import { BrandIcon } from '../../components/ui/BrandIcon'
import { FadeImg } from '../../components/ui/FadeImg'
import type { TemplateProps } from '../types'
import { useProfileView } from '../kit/useProfileView'
import { ActionIcon, Portrait, cx } from '../kit/parts'
import s from './SocialProfile.module.scss'

const BRAND: Record<string, string> = {
  Instagram: '#E1306C',
  YouTube: '#FF0033',
  LinkedIn: '#0A66C2',
  Facebook: '#1877F2',
  Twitter: '#111111',
  GitHub: '#24292F',
  WhatsApp: '#25D366',
  Website: '#5B4BDB',
}

/** Free · Social Media Profile — link-in-bio: avatar, short bio and big, thumb-friendly buttons. */
export default function SocialProfile(props: TemplateProps) {
  const v = useProfileView(props)
  const handle = v.permanentUrl.split('/').filter(Boolean).pop()
  return (
    <div className={cx(s.page, props.compact && s.compact)} style={v.style}>
      <main className={s.stack}>
        <div className={s.avatarWrap}>
          {v.cover && <FadeImg src={v.cover} alt="" className={s.coverDisc} aria-hidden />}
          <Portrait v={v} className={s.avatar} />
        </div>
        <h1 className={s.name}>{v.fullName}</h1>
        {handle && <p className={s.handle}>@{handle}</p>}
        {v.show('about') && v.data.summary && <p className={s.bio}>{v.data.summary}</p>}

        <ul className={s.buttons}>
          {v.show('social') &&
            v.data.socialLinks.map((l) => (
              <li key={l.platform}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className={s.button} data-social={l.platform} style={{ ['--brand' as string]: BRAND[l.platform] ?? '#5B4BDB' }}>
                  <span className={s.icon}>
                    <BrandIcon platform={l.platform} size={20} />
                  </span>
                  <span className={s.label}>{l.label}</span>
                </a>
              </li>
            ))}
          {v.quickActions
            .filter((a) => a.key !== 'map')
            .map((a) => (
              <li key={a.key}>
                <a href={a.href} className={cx(s.button, s.plain)} data-action={a.key} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}>
                  <span className={s.icon}>
                    <ActionIcon kind={a.key} size={20} />
                  </span>
                  <span className={s.label}>{a.label}</span>
                </a>
              </li>
            ))}
        </ul>
        {props.actions && <div className={s.actions}>{props.actions}</div>}
      </main>
    </div>
  )
}
