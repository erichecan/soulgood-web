"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-guard";
import { getPrisma } from "@/lib/db/prisma";

export async function markSubmissionReviewed(id: string) {
  await requireAdmin();
  await (await getPrisma()).formSubmission.update({ where: { id }, data: { status: "REVIEWED" } });
  revalidatePath("/admin/submissions");
}

export async function deleteSubmission(id: string) {
  await requireAdmin();
  await (await getPrisma()).formSubmission.delete({ where: { id } });
  revalidatePath("/admin/submissions");
}

export async function deleteSubscriber(id: string) {
  await requireAdmin();
  await (await getPrisma()).newsletterSubscriber.delete({ where: { id } });
  revalidatePath("/admin/subscribers");
}
