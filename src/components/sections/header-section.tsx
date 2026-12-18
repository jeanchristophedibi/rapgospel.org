import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/data/home-data";

function truncate(str: string, length = 220) {
  if (!str) return "";
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function HeaderSection({ posts }: { posts: Post[] }) {
  if (!posts.length) return null;
  const post = posts[0];

  return (
    <header className="relative overflow-hidden dark">
      <div className="absolute inset-0 bg-cover bg-center scale-110">
        <Image src={post.cover_url.large} alt={post.title} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/55 to-background/85" />
      </div>

      <div className="relative z-10 px-4 pb-20 pt-28 sm:px-8 sm:pb-24 sm:pt-36 md:pt-44">
        <Link href={`/articles/${post.slug}`}>
          <div className="mx-auto max-w-6xl">
            <h1 className="mb-6 text-[14vw] font-bold leading-none tracking-tighter text-foreground sm:text-[11vw] md:text-[6vw]">{post.title}</h1>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-0">
              <p className="max-w-md text-sm leading-7 text-muted-foreground sm:text-base md:text-lg">{truncate(post.excerpt, 220)}</p>
              <span className="group flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary">
                EXPLORE
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 transition-transform group-hover:translate-x-1">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>
        </Link>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-20 h-24 bg-gradient-to-t from-background to-transparent sm:h-32" />
    </header>
  );
}
