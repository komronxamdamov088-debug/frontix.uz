import { ArrowRight, Globe, LayoutDashboard, QrCode, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { useLanguage } from "@/context/LanguageContext";
import { useSeason } from "@/context/SeasonContext";
import { OFFERS, offerPath, type OfferKey } from "@/lib/season";

const icons: Record<OfferKey, LucideIcon> = { website: Globe, qr: QrCode, admin: LayoutDashboard };

/** New Year discounts for everyone who isn't among the 10 giveaway winners. Same deadline as the giveaway. */
export function NewYearOffers() {
  const { t } = useLanguage();
  const { promoOpen } = useSeason();
  if (!promoOpen) return null;

  return (
    <section id="chegirma" className="scroll-mt-20 pt-14 sm:pt-20">
      <Container>
        <Reveal>
          <h2 className="max-w-2xl text-2xl font-semibold leading-tight text-balance sm:text-4xl">{t.offers.title}</h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink/65 dark:text-paper/65 sm:text-lg">{t.offers.description}</p>
        </Reveal>

        <ul className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {OFFERS.map(({ key, oldPrice, price }, i) => {
            const Icon = icons[key];
            const item = t.offers.items[key];
            return (
              <li key={key}>
                <Reveal delay={i * 0.08} className="h-full">
                  <div className="flex h-full flex-col rounded-3xl border border-ink/10 bg-paper p-6 dark:border-white/10 dark:bg-white/[0.04] sm:p-7">
                    <div className="flex items-center gap-3">
                      <Icon size={22} className="shrink-0 text-brand-500" />
                      <h3 className="text-lg font-semibold">{item.name}</h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink/65 dark:text-paper/65">{item.description}</p>
                    <p className="mb-6 mt-6 flex items-baseline gap-3">
                      <span className="text-4xl font-semibold tracking-tight text-brand-500">${price}</span>
                      <s className="text-lg text-ink/60 dark:text-paper/60">
                        <span className="sr-only">{t.offers.oldPrice} </span>${oldPrice}
                      </s>
                    </p>
                    <div className="mt-auto">
                      <ButtonLink to={offerPath(key)} variant="secondary">
                        {t.offers.cta}
                        <ArrowRight size={16} />
                      </ButtonLink>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
