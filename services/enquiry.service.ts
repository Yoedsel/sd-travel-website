import "server-only";
import { prisma } from "@/lib/prisma";
import { notFound } from "@/lib/api-response";
import { generateReference } from "@/lib/utils";
import { sendEnquiryEmails } from "@/lib/email/send-enquiry";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { EnquiryStatus } from "@/lib/generated/prisma/enums";
import type { z } from "zod";
import type { enquiryCreateSchema } from "@/lib/validations/enquiry.schema";

type EnquiryInput = z.infer<typeof enquiryCreateSchema>;

const toDate = (v: string | null) => (v ? new Date(`${v}T00:00:00.000Z`) : null);

/**
 * Public submission workflow:
 * validate (route) → resolve tour → save → status history → emails (non-blocking for the response).
 */
export async function createEnquiry(input: EnquiryInput, meta: { ipAddress: string }) {
  const tour = input.tourSlug
    ? await prisma.tour.findFirst({ where: { slug: input.tourSlug, status: "PUBLISHED" }, select: { id: true, title: true } })
    : null;

  const enquiry = await prisma.enquiry.create({
    data: {
      referenceNumber: generateReference(),
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      phone: input.phone,
      nationality: input.nationality,
      tourId: tour?.id ?? null,
      arrivalDate: toDate(input.arrivalDate),
      departureDate: toDate(input.departureDate),
      adults: input.adults,
      children: input.children,
      budget: input.budget,
      message: input.message,
      source: "WEBSITE_FORM",
      ipAddress: meta.ipAddress,
      statusHistory: { create: { oldStatus: null, newStatus: "NEW" } },
    },
  });

  await sendEnquiryEmails({ ...enquiry, tourTitle: tour?.title ?? null });

  return { referenceNumber: enquiry.referenceNumber };
}

/* =============================== Admin =============================== */

const listSelect = {
  id: true,
  referenceNumber: true,
  fullName: true,
  email: true,
  nationality: true,
  status: true,
  source: true,
  arrivalDate: true,
  adults: true,
  children: true,
  createdAt: true,
  tour: { select: { title: true, slug: true } },
} satisfies Prisma.EnquirySelect;

export async function adminListEnquiries(query: { page: number; pageSize: number; q?: string; status?: EnquiryStatus }) {
  const where: Prisma.EnquiryWhereInput = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { fullName: { contains: query.q } },
            { email: { contains: query.q } },
            { referenceNumber: { contains: query.q } },
          ],
        }
      : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select: listSelect,
    }),
    prisma.enquiry.count({ where }),
  ]);
  return { items, total };
}

export async function adminGetEnquiry(id: string) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id },
    select: {
      ...listSelect,
      phone: true,
      departureDate: true,
      budget: true,
      message: true,
      updatedAt: true,
      notes: {
        orderBy: { createdAt: "desc" },
        select: { id: true, note: true, createdAt: true, adminUser: { select: { name: true } } },
      },
      statusHistory: {
        orderBy: { createdAt: "desc" },
        select: { id: true, oldStatus: true, newStatus: true, createdAt: true, adminUser: { select: { name: true } } },
      },
    },
  });
  if (!enquiry) throw notFound("Enquiry");
  return enquiry;
}

/** Changes status and records who changed it and when (audit trail). */
export async function adminUpdateEnquiryStatus(id: string, status: EnquiryStatus, adminUserId: string) {
  const current = await prisma.enquiry.findUnique({ where: { id }, select: { status: true } });
  if (!current) throw notFound("Enquiry");
  if (current.status === status) return adminGetEnquiry(id);

  await prisma.$transaction([
    prisma.enquiry.update({ where: { id }, data: { status } }),
    prisma.enquiryStatusHistory.create({
      data: { enquiryId: id, oldStatus: current.status, newStatus: status, adminUserId },
    }),
  ]);
  return adminGetEnquiry(id);
}

export async function adminAddEnquiryNote(id: string, note: string, adminUserId: string) {
  const exists = await prisma.enquiry.count({ where: { id } });
  if (!exists) throw notFound("Enquiry");
  return prisma.enquiryNote.create({
    data: { enquiryId: id, note, adminUserId },
    select: { id: true, note: true, createdAt: true, adminUser: { select: { name: true } } },
  });
}
