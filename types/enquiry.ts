import type { EnquirySource, EnquiryStatus } from "@/lib/generated/prisma/enums";

export type EnquiryListItem = {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  nationality: string | null;
  status: EnquiryStatus;
  source: EnquirySource;
  arrivalDate: string | Date | null;
  adults: number;
  children: number;
  createdAt: string | Date;
  tour: { title: string; slug: string } | null;
};

export type EnquiryDetail = EnquiryListItem & {
  phone: string | null;
  departureDate: string | Date | null;
  budget: string | null;
  message: string;
  updatedAt: string | Date;
  notes: { id: string; note: string; createdAt: string | Date; adminUser: { name: string } | null }[];
  statusHistory: {
    id: string;
    oldStatus: EnquiryStatus | null;
    newStatus: EnquiryStatus;
    createdAt: string | Date;
    adminUser: { name: string } | null;
  }[];
};

export type EnquirySubmitResult = { referenceNumber: string };
