import { SiteHeader } from '@/components/landing/site-header'
import { Hero } from '@/components/landing/hero'
import { Features } from '@/components/landing/features'
import { HowItWorks } from '@/components/landing/how-it-works'
import { AccountOptions } from '@/components/landing/account-options'
import { CallToAction, SiteFooter } from '@/components/landing/cta-footer'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <AccountOptions />
        <CallToAction />
      </main>
      <SiteFooter />
    </>
  )
}
