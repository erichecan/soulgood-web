import { getPrisma } from "@/lib/db/prisma";

export async function listBlogPosts() {
  return (await getPrisma()).blogPost.findMany({ orderBy: { createdAt: "desc" } });
}

export async function listPublishedBlogPosts() {
  return (await getPrisma()).blogPost.findMany({ orderBy: { publishedAt: "desc" } });
}

export async function getBlogPost(id: string) {
  return (await getPrisma()).blogPost.findUnique({ where: { id } });
}

export async function getBlogPostBySlug(slug: string) {
  return (await getPrisma()).blogPost.findUnique({ where: { slug } });
}

export type BlogPostInput = {
  slug: string;
  titleEn: string | null;
  titleZh: string | null;
  contentEn: string | null;
  contentZh: string | null;
  coverImageUrl: string | null;
  author: string | null;
  publishedAt: Date | null;
};

export async function createBlogPost(input: BlogPostInput) {
  return (await getPrisma()).blogPost.create({ data: input });
}

export async function updateBlogPost(id: string, input: BlogPostInput) {
  return (await getPrisma()).blogPost.update({ where: { id }, data: input });
}

export async function deleteBlogPost(id: string) {
  return (await getPrisma()).blogPost.delete({ where: { id } });
}
