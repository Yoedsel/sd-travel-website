import "server-only";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth";

/** A real hash, so a login for an unknown email takes as long as a wrong password (no user enumeration by timing). */
let dummyHash: Promise<string> | undefined;
const getDummyHash = () => (dummyHash ??= hashPassword("timing-safe-placeholder"));

export async function authenticateAdmin(email: string, password: string) {
  const admin = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
  const valid = await verifyPassword(password, admin?.passwordHash ?? (await getDummyHash()));
  if (!admin || !valid || !admin.isActive) return null;

  await prisma.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  return { id: admin.id, name: admin.name, email: admin.email };
}

export async function getDashboardStats() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [
    totalEnquiries,
    newEnquiries,
    last30Days,
    publishedTours,
    draftTours,
    destinations,
    experiences,
    testimonials,
    byStatus,
    recentEnquiries,
  ] = await prisma.$transaction([
    prisma.enquiry.count(),
    prisma.enquiry.count({ where: { status: "NEW" } }),
    prisma.enquiry.count({ where: { createdAt: { gte: since } } }),
    prisma.tour.count({ where: { status: "PUBLISHED" } }),
    prisma.tour.count({ where: { status: "DRAFT" } }),
    prisma.destination.count({ where: { status: "PUBLISHED" } }),
    prisma.experience.count({ where: { status: "PUBLISHED" } }),
    prisma.testimonial.count({ where: { isPublished: true } }),
    prisma.enquiry.groupBy({ by: ["status"], orderBy: { status: "asc" }, _count: { _all: true } }),
    prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        referenceNumber: true,
        fullName: true,
        status: true,
        createdAt: true,
        tour: { select: { title: true } },
      },
    }),
  ]);

  return {
    enquiries: {
      total: totalEnquiries,
      new: newEnquiries,
      last30Days,
      byStatus: Object.fromEntries(
        byStatus.map((s) => [s.status, typeof s._count === "object" ? (s._count._all ?? 0) : 0]),
      ),
    },
    content: { publishedTours, draftTours, destinations, experiences, testimonials },
    recentEnquiries,
  };
}

export { hashPassword };
