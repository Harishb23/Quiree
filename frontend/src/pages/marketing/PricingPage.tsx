import { ShieldCheck } from 'lucide-react'
import { PhotoWall } from '../../components/ui/PhotoWall'
import { pricingFaq } from '../../content/siteContent'
import { CtaBanner, PlanGrid, RevealPage, SectionHeading } from './shared'
import { FaqList } from './FaqList'
import { PageHero } from './PageHero'
import styles from './Marketing.module.scss'

export default function PricingPage() {
  return (
    <RevealPage>
      <PageHero shift={10}>
        <span className={styles.eyebrow}>Pricing</span>
        <h1>
          Simple, <span className={styles.gradientText}>transparent</span> pricing
        </h1>
        <p>Start free. Upgrade for more professional modes and every premium template. Your QR code never changes.</p>
      </PageHero>

      <section className={styles.section} aria-label="Plans">
        <PlanGrid comparison />
        <p className={styles.centered} style={{ gap: 8, alignItems: 'center', fontSize: 14 }}>
          <ShieldCheck size={16} aria-hidden /> Secure payments by Razorpay · Plans activate after server-side
          verification
        </p>
      </section>

      <section className={`${styles.section} ${styles.narrow}`} aria-labelledby="faq-title">
        <PhotoWall variant="sides" shift={5} />
        <SectionHeading id="faq-title" eyebrow="FAQ" title="Frequently asked questions" />
        <div data-reveal="">
          <FaqList items={pricingFaq} />
        </div>
      </section>

      <CtaBanner title="Start free today" subtitle="No credit card required for the Free plan." />
    </RevealPage>
  )
}
