"use client";

import { useParams } from "next/navigation";
import { EnquiryView } from "@/components/admin/EnquiryView";

export default function EnquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  return <EnquiryView key={id} id={id} />;
}
