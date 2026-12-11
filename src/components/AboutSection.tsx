import { ABOUT_CONTENT, SITE_META } from '../lib/portfolioData';
import { AnimatedContent } from './AnimatedContent';
import { ProfileCard } from './ProfileCard';

export function AboutSection() {
  return (
    <section
      id="sobre"
      className="scroll-mt-28 mx-auto max-w-[1200px] px-6 sm:px-10 py-24 sm:py-36"
    >
      <AnimatedContent distance={72} direction="vertical" duration={0.8} ease="power3.out" threshold={0.12}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 max-w-[60ch]">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#F5F5F5]">
              {ABOUT_CONTENT.heading}
            </h2>

            <div className="mt-8 space-y-5">
              {ABOUT_CONTENT.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-[15px] sm:text-base leading-[1.75] text-[#D4D4D4]"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <ProfileCard
              avatarUrl={ABOUT_CONTENT.avatarUrl}
              avatarAlt={ABOUT_CONTENT.avatarAlt}
              name="Hubert Ramos"
              title={SITE_META.role}
              footerLabel={SITE_META.brand}
            />
          </div>
        </div>
      </AnimatedContent>
    </section>
  );
}

