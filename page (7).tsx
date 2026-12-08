import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import { CtaBand } from "@/components/ui";
import { POSTS, getPost } from "@/lib/posts";
import { SITE, whatsappLink } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: `/vastu-tips/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: [SITE.owner],
      url: `/vastu-tips/${post.slug}`,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const related = POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: SITE.owner },
    publisher: { "@type": "Organization", name: SITE.name },
    mainEntityOfPage: `${SITE.url}/vastu-tips/${post.slug}`,
    keywords: post.keywords.join(", "),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article className="mx-auto max-w-3xl px-6 pb-12 pt-36 md:pt-44">
        <Reveal>
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.2em] text-mist/72">
            <Link href="/vastu-tips" className="text-cyan hover:underline">
              ← Vastu Tips
            </Link>
          </nav>
        </Reveal>
        <Reveal delay={80}>
          <p className="mt-8 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-lilac">
            {post.category} · {post.readMinutes} min read
          </p>
          <h1 className="mt-4 font-display font-semibold text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.02] text-white">{post.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-mist/90">{post.description}</p>
          <p className="mt-6 flex items-center gap-3 border-y border-white/10 py-4 text-sm text-mist/80">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan to-violet font-display text-sm font-bold text-[#05031a]">
              PV
            </span>
            By {SITE.owner} ·{" "}
            {new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </Reveal>

        <div className="glass prose-cosmic mt-10 rounded-3xl px-6 pb-6 pt-1 md:px-10">
          {post.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          ))}
          <p className="!mt-8 border-t border-white/10 pt-6 !text-sm !text-mist/72">
            This article offers general traditional guidance. For advice specific to your home, business or birth chart,
            book a personal consultation.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact#book" className="btn btn-primary">
            Book a consultation
          </Link>
          <a href={whatsappLink(`Namaste, I read your article "${post.title}" and have a question.`)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Ask on WhatsApp
          </a>
        </div>

        <h2 className="mt-20 font-display text-3xl text-white">Keep reading</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {related.map((p) => (
            <Link key={p.slug} href={`/vastu-tips/${p.slug}`} className="glass glass-hover rounded-3xl p-6">
              <span className="text-[0.62rem] uppercase tracking-[0.22em] text-cyan">{p.category}</span>
              <h3 className="mt-3 font-display text-2xl leading-tight text-white">{p.title}</h3>
            </Link>
          ))}
        </div>
      </article>
      <CtaBand />
    </>
  );
}
