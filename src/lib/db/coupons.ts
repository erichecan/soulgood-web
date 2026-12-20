import { getPrisma } from "@/lib/db/prisma";

export async function listCoupons() {
  return (await getPrisma()).coupon.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getCoupon(id: string) {
  return (await getPrisma()).coupon.findUnique({ where: { id } });
}

export type CouponInput = {
  code: string;
  discountType: string;
  discountValue: number;
  appliesTo: string;
  expiresAt: Date | null;
  usageLimit: number | null;
};

export async function createCoupon(input: CouponInput) {
  return (await getPrisma()).coupon.create({ data: input });
}

export async function updateCoupon(id: string, input: CouponInput) {
  return (await getPrisma()).coupon.update({ where: { id }, data: input });
}

export async function deleteCoupon(id: string) {
  return (await getPrisma()).coupon.delete({ where: { id } });
}
