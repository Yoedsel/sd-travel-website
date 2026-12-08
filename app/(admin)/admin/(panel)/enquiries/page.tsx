import { Suspense } from "react";
import { EnquiriesTable } from "@/components/admin/EnquiriesTable";

export const metadata = { title: "Enquiries" };

export default function EnquiriesPage() {
  return (
    <Suspense>
      <EnquiriesTable />
    </Suspense>
  );
}
