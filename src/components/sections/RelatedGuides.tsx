import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Link } from "@/components/i18n/LocalizedLink";
import { getBlogPosts } from "@/data/blog";
import type { Service } from "@/data/services";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang } from "@/i18n/translations";

const HEADING: Record<Lang, string> = {
  uz: "Foydali qo'llanmalar",
  ru: "Полезные руководства",
  en: "Helpful guides",
};

interface RelatedGuidesProps {
  /** Guides about this service come first. */
  service: Service["slug"];
  /** Exclude the post the reader is already on. */
  excludeSlug?: string;
  limit?: number;
  /** Per-page seed: rotates the order so links spread over all guides instead of always the first few. */
  seed?: string;
}

function rotate<T>(items: T[], seed: string): T[] {
  if (items.length < 2 || !seed) return items;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const o = h % items.length;
  return [...items.slice(o), ...items.slice(0, o)];
}

/** Internal links from service/solution/blog pages into the blog (and between posts). */
export function RelatedGuides({ service, excludeSlug, limit = 3, seed = "" }: RelatedGuidesProps) {
  const { lang } = useLanguage();
  const all = getBlogPosts(lang).filter((p) => p.slug !== excludeSlug);
  const same = rotate(all.filter((p) => p.relatedService === service), seed);
  const rest = rotate(all.filter((p) => p.relatedService !== service), seed);
  const posts = [...same, ...rest].slice(0, limit);
  if (posts.length === 0) return null;

  return (
    <section className="pb-16">
      <Container>
        <div className="mx-auto max-w-2xl">
          <Reveal>
            <h2 className="text-xl font-semibold sm:text-2xl">{HEADING[lang]}</h2>
          </Reveal>
          <ul className="mt-6 space-y-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  to={`/blog/${post.slug}`}
                  className="group flex items-start justify-between gap-4 rounded-2xl border border-ink/10 p-5 transition-colors hover:border-brand-500/40 dark:border-white/10"
                >
                  <span className="text-[15px] font-medium leading-snug">{post.title}</span>
                  <ArrowUpRight size={18} className="mt-0.5 shrink-0 text-brand-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
