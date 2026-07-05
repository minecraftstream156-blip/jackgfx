import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BLOG } from "@/lib/site-data";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/_marketing/blog/$slug")({
  loader: ({ params }) => {
    const post = BLOG.find((p) => p.slug === params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Post — JackOG GFX" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `${loaderData.post.title} — JackOG GFX` },
        { name: "description", content: loaderData.post.excerpt },
        { property: "og:title", content: `${loaderData.post.title} — JackOG GFX` },
        { property: "og:description", content: loaderData.post.excerpt },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Post not found</h1>
      <Link to="/blog" className="mt-6 inline-block text-primary underline">Back to blog</Link>
    </div>
  ),
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-4 text-muted-foreground">{error.message}</p>
    </div>
  ),
  component: BlogPost,
});

function BlogPost() {
  const { post } = Route.useLoaderData();
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Link to="/blog" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-1 h-4 w-4" /> All posts
      </Link>
      <div className="mt-8 text-xs uppercase tracking-wider text-primary">
        {new Date(post.date).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })} · {post.read}
      </div>
      <h1 className="mt-2 font-display text-5xl font-semibold tracking-tight sm:text-6xl">{post.title}</h1>
      <p className="mt-6 text-lg text-muted-foreground">{post.excerpt}</p>
      <div className="prose prose-neutral dark:prose-invert mt-12 max-w-none text-foreground">
        <p>
          This is a preview. Full articles will be added shortly. In the meantime, you can{" "}
          <Link to="/contact" className="text-primary underline">reach out</Link> if you'd like to talk through
          any of the ideas in this piece.
        </p>
      </div>
    </article>
  );
}