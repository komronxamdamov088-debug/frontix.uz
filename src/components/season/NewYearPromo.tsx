import { ArrowRight, Check, Globe, Send, Smartphone, Workflow } from "lucide-react";
import gift from "@/assets/season/gift.webp";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { useLanguage } from "@/context/LanguageContext";
import { useSeason } from "@/context/SeasonContext";
import { PROMO_PATH } from "@/lib/season";

/** New Year giveaway. Independent of the decor toggle; hides itself after the deadline. */
export function NewYearPromo() {
  const { t } = useLanguage();
  const { promoOpen } = useSeason();
  if (!promoOpen) return null;

  const items = [
    { icon: Globe, label: t.promo.items.website },
    { icon: Send, label: t.promo.items.bot },
    { icon: Workflow, label: t.promo.items.crm },
    { icon: Smartphone, label: t.promo.items.app },
  ];

  return (
    <section id="aksiya" className="scroll-mt-20 pt-20 sm:pt-28">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-transparent bg-[#04060c] dark:border-white/10 text-paper sm:rounded-[2.5rem] lg:grid lg:grid-cols-[1.15fr_1fr]">
            <div className="relative z-10 px-6 pb-4 pt-10 sm:px-12 sm:pt-14 lg:py-16 lg:pl-16 lg:pr-0">
              <p className="text-sm font-medium text-[#ffc66b]">{t.promo.eyebrow}</p>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.12] text-balance sm:text-4xl xl:text-5xl">
                {t.promo.title} <span className="whitespace-nowrap text-[#ffc66b]">{t.promo.titleHighlight}</span>
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-paper/70 sm:text-lg">{t.promo.description}</p>

              <ul className="mt-7 flex flex-wrap gap-2.5">
                {items.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium">
                    <Icon size={15} className="text-brand-300" />
                    {label}
                  </li>
                ))}
              </ul>

              <ul className="mt-7 space-y-2.5 text-sm text-paper/80 sm:text-base">
                {t.promo.terms.map((term) => (
                  <li key={term} className="flex items-start gap-2.5">
                    <Check size={18} className="mt-0.5 shrink-0 text-[#ffc66b]" />
                    {term}
                  </li>
                ))}
              </ul>

              <div className="mt-9">
                <ButtonLink to={PROMO_PATH} size="lg" className="!bg-paper !text-ink">
                  {t.promo.cta}
                  <ArrowRight size={17} />
                </ButtonLink>
              </div>
            </div>

            <div className="relative h-80 sm:h-[420px] lg:h-auto" aria-hidden="true">
              <img
                src={gift}
                alt=""
                width={720}
                height={1260}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-[50%_62%] [mask-image:linear-gradient(to_bottom,transparent,#000_30%)] lg:[mask-image:linear-gradient(to_right,transparent,#000_38%)]"
              />
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
