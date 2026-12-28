import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { getAttribution } from "@/lib/attribution";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Phone, Mail, MapPin, CheckCircle2, ArrowRight, Gift, Loader2 } from "lucide-react";
import { Seo, breadcrumbJsonLd } from "@/components/Seo";
import { PageHero } from "@/components/sections/PageHero";
import { FaqSection, faqJsonLd } from "@/components/sections/FaqSection";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { services } from "@/data/services";
import { SITE } from "@/data/site";
import { useSeason } from "@/context/SeasonContext";
import { OFFERS } from "@/lib/season";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";
import type { Lang } from "@/i18n/translations";

interface FormState {
  name: string;
  phone: string;
  telegram: string;
  service: string;
  message: string;
}

// Shown when /api/contact fails: the form keeps its data and the visitor sends it
// via Telegram with an explicit click (a window.open after await is often blocked).
const sendError: Record<Lang, { text: string; button: string }> = {
  uz: {
    text: "So'rovni yuborib bo'lmadi. Ma'lumotlaringiz saqlandi — Telegram orqali bir bosishda yuboring.",
    button: "Telegram orqali yuborish",
  },
  ru: {
    text: "Не удалось отправить заявку. Ваши данные сохранены — отправьте их через Telegram в один клик.",
    button: "Отправить через Telegram",
  },
  en: {
    text: "We couldn't send your request. Your details are saved — send them via Telegram in one click.",
    button: "Send via Telegram",
  },
};

function isValidPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 12;
}

export default function Contact() {
  const { t, lang } = useLanguage();
  const { promoOpen } = useSeason();
  const [searchParams] = useSearchParams();
  const campaign = promoOpen ? searchParams.get("aksiya") : null;
  const isPromo = campaign === "yangi-yil";
  const isOffer = campaign === "chegirma";
  const offerOptions = OFFERS.map((o) => `${t.offers.items[o.key].name}: $${o.price}`);
  const serviceOptions = isPromo
    ? Object.values(t.promo.items)
    : isOffer
      ? offerOptions
      : services.map((s) => t.services[s.slug].title);
  const requestedOffer = isOffer ? OFFERS.findIndex((o) => o.key === searchParams.get("xizmat")) : -1;
  const defaultService = serviceOptions[Math.max(requestedOffer, 0)];
  const banner = isPromo ? t.promo : isOffer ? t.offers : null;
  const initialState: FormState = {
    name: "",
    phone: "",
    telegram: "",
    service: defaultService,
    message: "",
  };
  const [form, setForm] = useState<FormState>(initialState);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const phoneValid = isValidPhone(form.phone);
  // The options change with the language and when entering/leaving promo mode.
  const service = serviceOptions.includes(form.service) ? form.service : defaultService;
  // Marks campaign leads in Telegram: giveaway entries go to the draw, discount orders don't.
  const leadService = isPromo
    ? `🎁 YANGI YIL AKSIYASI: ${service}`
    : isOffer
      ? `🏷️ YANGI YIL CHEGIRMASI: ${service}`
      : service;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const openTelegramFallback = () => {
    const text = [
      `Yangi so'rov — ${SITE.name}`,
      `Ism: ${form.name}`,
      `Telefon: ${form.phone}`,
      form.telegram ? `Telegram: ${form.telegram}` : null,
      `Xizmat: ${leadService}`,
      `Loyiha tavsifi: ${form.message}`,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(`${SITE.telegramUrl}?text=${encodeURIComponent(text)}`, "_blank", "noreferrer");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!phoneValid) {
      setPhoneTouched(true);
      return;
    }
    setSending(true);
    setFailed(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, service: leadService, ...getAttribution() }),
      });
      if (!res.ok) throw new Error("request failed");
      setSubmitted(true);
      setForm(initialState);
      setPhoneTouched(false);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Seo
        title={t.seo.contact.title}
        description={t.seo.contact.description}
        keywords={t.seo.contact.keywords}
        path="/contact"
        jsonLd={[
          breadcrumbJsonLd(
            [
              { name: t.nav.home, path: "/" },
              { name: t.nav.contact, path: "/contact" },
            ],
            lang,
          ),
          faqJsonLd(lang),
        ]}
      />
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} description={t.contact.description} />

      <section className="pb-24 sm:pb-32">
        <Container>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.3fr]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-6"
            >
              <div className="rounded-3xl border border-ink/10 dark:border-white/10 bg-paper dark:bg-white/[0.02] p-8 shadow-soft">
                <h2 className="text-xl font-semibold">{t.contact.infoTitle}</h2>
                <ul className="mt-6 space-y-5 text-sm">
                  <li className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/10 text-brand-500">
                      <Phone size={16} />
                    </span>
                    <div className="flex flex-col">
                      {SITE.phones.map((p) => (
                        <a key={p.href} href={`tel:${p.href}`} className="text-ink/70 dark:text-paper/70 hover:text-ink dark:hover:text-paper transition-colors">
                          {p.label}
                        </a>
                      ))}
                    </div>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/10 text-brand-500">
                      <Mail size={16} />
                    </span>
                    <a href={`mailto:${SITE.email}`} className="text-ink/70 dark:text-paper/70 hover:text-ink dark:hover:text-paper transition-colors">
                      {SITE.email}
                    </a>
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/10 text-brand-500">
                      <MapPin size={16} />
                    </span>
                    <span className="text-ink/70 dark:text-paper/70">{SITE.city}</span>
                  </li>
                </ul>
              </div>

              {SITE.telegrams.map((tg, i) => (
                <a
                  key={tg.url}
                  href={tg.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between rounded-3xl bg-ink dark:bg-white/[0.03] border border-ink/10 dark:border-white/10 p-8 text-paper transition-colors hover:border-brand-500/40"
                >
                  <div>
                    {i === 0 && <h3 className="text-lg font-semibold">{t.contact.telegramTitle}</h3>}
                    <p className={i === 0 ? "mt-1 text-sm text-paper/55" : "text-lg font-semibold"}>{tg.handle}</p>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                    <Send size={17} />
                  </span>
                </a>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-3xl border border-ink/10 dark:border-white/10 bg-paper dark:bg-white/[0.02] p-8 shadow-soft sm:p-10"
            >
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                  >
                    <CheckCircle2 size={48} className="text-brand-500" />
                    <h3 className="mt-5 text-xl font-semibold">{t.contact.successTitle}</h3>
                    <p className="mt-2 max-w-sm text-sm text-ink/60 dark:text-paper/60">
                      {t.contact.successDescription}
                    </p>
                    <Button variant="secondary" className="mt-6" onClick={() => setSubmitted(false)}>
                      {t.contact.sendAgain}
                    </Button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 gap-5 sm:grid-cols-2"
                  >
                    {banner && (
                      <div className="flex items-start gap-3 rounded-2xl border border-brand-500/25 bg-brand-500/[0.07] p-4 sm:col-span-2">
                        <Gift size={20} className="mt-0.5 shrink-0 text-brand-500" />
                        <div>
                          <h2 className="font-semibold">{banner.formTitle}</h2>
                          <p className="mt-1 text-sm leading-relaxed text-ink/65 dark:text-paper/65">{banner.formNote}</p>
                        </div>
                      </div>
                    )}
                    <Field label={t.contact.labels.name} htmlFor="name" className="sm:col-span-1">
                      <input
                        id="name"
                        required
                        value={form.name}
                        onChange={(e) => update("name", e.target.value)}
                        placeholder={t.contact.placeholders.name}
                        className={inputClass}
                      />
                    </Field>

                    <Field label={t.contact.labels.phone} htmlFor="phone" className="sm:col-span-1">
                      <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        required
                        value={form.phone}
                        onChange={(e) => update("phone", e.target.value.replace(/[^0-9+()\s-]/g, ""))}
                        onBlur={() => setPhoneTouched(true)}
                        aria-invalid={phoneTouched && !phoneValid}
                        placeholder={t.contact.placeholders.phone}
                        className={cn(inputClass, phoneTouched && !phoneValid && "border-red-500/60 focus:border-red-500/60")}
                      />
                      {phoneTouched && !phoneValid && (
                        <p className="mt-1.5 text-xs text-red-500 dark:text-red-400">{t.contact.phoneInvalid}</p>
                      )}
                    </Field>

                    <Field label={t.contact.labels.telegram} htmlFor="telegram" className="sm:col-span-1">
                      <input
                        id="telegram"
                        value={form.telegram}
                        onChange={(e) => update("telegram", e.target.value)}
                        placeholder={t.contact.placeholders.telegram}
                        className={inputClass}
                      />
                    </Field>

                    <Field label={t.contact.labels.service} htmlFor="service" className="sm:col-span-1">
                      <Select
                        id="service"
                        value={service}
                        onChange={(value) => update("service", value)}
                        options={serviceOptions.map((title) => ({ value: title, label: title }))}
                        className={inputClass}
                      />
                    </Field>

                    <Field label={t.contact.labels.message} htmlFor="message" className="sm:col-span-2">
                      <textarea
                        id="message"
                        required
                        rows={5}
                        value={form.message}
                        onChange={(e) => update("message", e.target.value)}
                        placeholder={banner ? t.promo.messagePlaceholder : t.contact.placeholders.message}
                        className={`${inputClass} resize-none`}
                      />
                    </Field>

                    {failed && (
                      <div
                        role="alert"
                        className="sm:col-span-2 rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-sm"
                      >
                        <p className="text-red-600 dark:text-red-400">{sendError[lang].text}</p>
                        <Button type="button" variant="secondary" className="mt-3" onClick={openTelegramFallback}>
                          <Send size={16} />
                          {sendError[lang].button}
                        </Button>
                      </div>
                    )}

                    <div className="sm:col-span-2">
                      <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
                        {sending ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            {t.contact.sending}
                          </>
                        ) : (
                          <>
                            {t.contact.submit}
                            <ArrowRight size={17} />
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

        </Container>
      </section>

      <FaqSection showContactCta={false} />
    </>
  );
}

const inputClass =
  "w-full rounded-xl border border-ink/12 dark:border-white/15 bg-paper-2/50 dark:bg-white/[0.03] px-4 py-3 text-sm text-ink dark:text-paper placeholder:text-ink/35 dark:placeholder:text-paper/35 outline-none transition-colors focus:border-brand-500/60 focus:bg-paper dark:focus:bg-white/[0.05]";

function Field({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium text-ink/70 dark:text-paper/70">
        {label}
      </label>
      {children}
    </div>
  );
}
