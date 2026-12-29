import { LuCheck } from "react-icons/lu";
import { Chip } from "../../components/Chip.tsx";
import { KundliHeroArt } from "../../components/KundliHeroArt.tsx";
import { ZodiacWheel } from "../../components/ZodiacWheel.tsx";
import { BirthFormCard } from "../landing/BirthFormCard.tsx";
import { HERO_FACTS } from "../landing/content.ts";
import { ClosingCta, Faq, ForExperts, HowItWorks, LifeAreas } from "../landing/LandingSections.tsx";
import { SamplePreview } from "../landing/SamplePreview.tsx";

export function KundliFormPage() {
  return (
    <div className="relative isolate -mt-4 grid gap-20 sm:-mt-6 sm:gap-28">
      <ZodiacWheel
        om
        inner={0.62}
        iconSize={0.17}
        className="absolute -top-40 right-[calc(50%-50vw-10rem)] -z-10 w-[32rem] text-accent-text opacity-20 sm:-top-56 sm:right-[calc(50%-50vw-16rem)] sm:w-[52rem] sm:opacity-25"
      />
      <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="animate-fade-up min-w-0">
          <Chip variant="eyebrow" icon={<span className="font-display text-base leading-none">ॐ</span>}>
            Free janam kundli
          </Chip>
          <h1 className="mt-5 max-w-xl text-[2.75rem] leading-none text-primary-text sm:text-6xl xl:text-7xl">Understand your life through your kundli</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-body-fg sm:text-lg sm:leading-8">
            Simple answers about your nature, relationships, work and future, drawn from the moment you were born.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-primary-text">
            {HERO_FACTS.map((fact) => (
              <li key={fact} className="flex items-center gap-1.5">
                <LuCheck aria-hidden className="text-accent-text" />
                {fact}
              </li>
            ))}
          </ul>
          <div aria-hidden className="ml-6 mt-8 hidden h-[17.5rem] w-[17.5rem] lg:block">
            <div className="w-[26rem] origin-top-left scale-[0.67]">
              <KundliHeroArt />
            </div>
          </div>
        </div>
        <div className="animate-fade-up-delay w-full min-w-0 max-w-xl lg:ml-auto">
          <BirthFormCard />
        </div>
      </section>

      <SamplePreview />
      <LifeAreas />
      <HowItWorks />
      <ForExperts />
      <Faq />
      <ClosingCta />
    </div>
  );
}
