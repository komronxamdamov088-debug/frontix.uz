import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Seo, breadcrumbJsonLd } from "@/components/Seo";
import { Container } from "@/components/ui/Container";
import { TeamCard } from "@/components/ui/TeamCard";
import { CTASection } from "@/components/sections/CTASection";
import { getTeamMember, team } from "@/data/team";
import { SITE } from "@/data/site";
import { useLanguage } from "@/context/LanguageContext";
import { localizePath } from "@/i18n/langRoutes";
import NotFound from "@/pages/NotFound";

const ease = [0.16, 1, 0.3, 1] as const;

export default function TeamMemberPage() {
  const { slug = "" } = useParams();
  const { t, lang } = useLanguage();

  const member = getTeamMember(slug);
  if (!member) return <NotFound />;

  const path = `/team/${member.slug}`;
  const role = t.team.roles[member.roleKey];
  const bio = t.team.bios[member.roleKey];
  const others = team.filter((m) => m.slug !== member.slug && !m.hiddenInAll).slice(0, 3);
  // Short bios gave 46-85 char meta descriptions; prefix name + company context so snippets are 110-160 chars.
  const seoSuffix: Record<typeof lang, string> = {
    uz: "— FRONTIX jamoasi a'zosi, Toshkentdagi IT kompaniya.",
    ru: "— участник команды FRONTIX, IT-компании в Ташкенте.",
    en: "— member of the FRONTIX team, an IT company in Tashkent.",
  };
  const seoDescription = `${member.name} ${seoSuffix[lang]} ${bio}`;

  const jsonLd = [
    breadcrumbJsonLd(
      [
        { name: t.nav.home, path: "/" },
        { name: t.nav.team, path: "/team" },
        { name: member.name, path },
      ],
      lang,
    ),
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${SITE.url}${localizePath(lang, path)}#person`,
      name: member.name,
      jobTitle: role,
      description: bio,
      worksFor: { "@id": `${SITE.url}/#organization` },
      url: `${SITE.url}${localizePath(lang, path)}`,
    },
  ];

  return (
    <>
      <Seo title={`${member.name} — ${role} | FRONTIX`} description={seoDescription} keywords={`${member.name}, ${role}, FRONTIX, ${t.nav.team}`} path={path} jsonLd={jsonLd} />

      <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20">
        <Container className="relative">
          <Link
            to={localizePath(lang, "/team")}
            className="group mb-10 inline-flex items-center gap-1.5 text-sm font-medium text-ink/55 transition-colors hover:text-ink dark:text-paper/55 dark:hover:text-paper"
          >
            <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />
            {t.team.backToAll}
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="mx-auto max-w-2xl text-center"
          >
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{member.name}</h1>
            <p className="mt-3 text-lg font-medium text-brand-500">{role}</p>
            <p className="mt-6 text-base leading-relaxed text-ink/65 dark:text-paper/65 sm:text-lg">{bio}</p>
          </motion.div>
        </Container>
      </section>

      <Container className="max-w-5xl">
        <section className="pb-24">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/50 dark:text-paper/50">
            {t.team.backToAll}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {others.map((m, i) => (
              <Link key={m.slug} to={localizePath(lang, `/team/${m.slug}`)}>
                <TeamCard member={m} index={i} />
              </Link>
            ))}
          </div>
        </section>
      </Container>

      <CTASection />
    </>
  );
}
