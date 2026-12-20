import { getPrisma } from "@/lib/db/prisma";

export async function listCourses() {
  return (await getPrisma()).course.findMany({ orderBy: { createdAt: "desc" } });
}

export async function listPublishedCourses() {
  return (await getPrisma()).course.findMany({ orderBy: { publishedAt: "desc" } });
}

export async function getCourse(id: string) {
  return (await getPrisma()).course.findUnique({ where: { id } });
}

export async function getCourseBySlug(slug: string) {
  return (await getPrisma()).course.findUnique({ where: { slug } });
}

export type CourseInput = {
  slug: string;
  titleEn: string | null;
  titleZh: string | null;
  descriptionEn: string | null;
  descriptionZh: string | null;
  whatYoullLearnEn: string | null;
  whatYoullLearnZh: string | null;
  price: number;
  compareAtPrice: number | null;
  level: string | null;
  thumbnailUrl: string | null;
  publishedAt: Date | null;
};

export async function createCourse(input: CourseInput) {
  return (await getPrisma()).course.create({ data: input });
}

export async function updateCourse(id: string, input: CourseInput) {
  return (await getPrisma()).course.update({ where: { id }, data: input });
}

export async function deleteCourse(id: string) {
  return (await getPrisma()).course.delete({ where: { id } });
}
