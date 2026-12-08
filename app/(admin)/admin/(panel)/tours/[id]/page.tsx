"use client";

import { useParams } from "next/navigation";
import { TourForm } from "@/components/admin/TourForm";

export default function EditTourPage() {
  const { id } = useParams<{ id: string }>();
  return <TourForm key={id} tourId={id} />;
}
