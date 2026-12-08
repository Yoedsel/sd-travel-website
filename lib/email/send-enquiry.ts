import "server-only";
import { SITE } from "@/lib/constants";
import { absoluteUrl, formatDate } from "@/lib/utils";
import { escapeHtml, sendMail } from "./mailer";

type EnquiryEmailData = {
  id: string;
  referenceNumber: string;
  fullName: string;
  email: string;
  phone: string | null;
  nationality: string | null;
  tourTitle: string | null;
  arrivalDate: Date | null;
  departureDate: Date | null;
  adults: number;
  children: number;
  budget: string | null;
  message: string;
};

const wrap = (inner: string) => `
<div style="font-family:Arial,Helvetica,sans-serif;background:#FAF6EE;padding:24px;color:#16203A">
  <div style="max-width:600px;margin:0 auto;background:#fff;border:1px solid #E4DCCB;border-radius:12px;overflow:hidden">
    <div style="background:#111C45;color:#fff;padding:20px 24px;font-size:18px;font-weight:bold">${SITE.name}</div>
    <div style="padding:24px;line-height:1.6">${inner}</div>
  </div>
</div>`;

function rows(d: EnquiryEmailData) {
  const r: [string, string][] = [
    ["Reference", d.referenceNumber],
    ["Name", d.fullName],
    ["Email", d.email],
    ["Phone", d.phone ?? "—"],
    ["Nationality", d.nationality ?? "—"],
    ["Journey", d.tourTitle ?? "Not specified"],
    ["Arrival", formatDate(d.arrivalDate)],
    ["Departure", formatDate(d.departureDate)],
    ["Travellers", `${d.adults} adult(s), ${d.children} child(ren)`],
    ["Budget", d.budget ?? "—"],
  ];
  return r;
}

/** Notifies the SD Travels team and confirms receipt to the visitor. Best-effort. */
export async function sendEnquiryEmails(d: EnquiryEmailData) {
  const businessEmail = process.env.BUSINESS_EMAIL;
  const table = rows(d)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#4A5675">${k}</td><td><b>${escapeHtml(v)}</b></td></tr>`)
    .join("");
  const text = rows(d).map(([k, v]) => `${k}: ${v}`).join("\n");

  const jobs: Promise<boolean>[] = [];

  if (businessEmail) {
    jobs.push(
      sendMail({
        to: businessEmail,
        replyTo: d.email,
        subject: `New enquiry ${d.referenceNumber} — ${d.fullName}`,
        text: `${text}\n\nMessage:\n${d.message}\n\nOpen in CMS: ${absoluteUrl(`/admin/enquiries/${d.id}`)}`,
        html: wrap(`
          <h2 style="margin:0 0 12px">New travel enquiry</h2>
          <table>${table}</table>
          <p style="margin-top:16px"><b>Message</b><br>${escapeHtml(d.message).replace(/\n/g, "<br>")}</p>
          <p><a href="${absoluteUrl(`/admin/enquiries/${d.id}`)}" style="color:#F1592A">Open in the CMS →</a></p>`),
      }),
    );
  }

  jobs.push(
    sendMail({
      to: d.email,
      replyTo: businessEmail,
      subject: `We've received your enquiry (${d.referenceNumber})`,
      text: `Kuzuzangpo ${d.fullName},\n\nThank you for contacting ${SITE.name}. A travel designer will reply within 24 hours with ideas and a tailored quotation.\n\nYour reference: ${d.referenceNumber}\n\n${text}`,
      html: wrap(`
        <h2 style="margin:0 0 12px">Kuzuzangpo ${escapeHtml(d.fullName)},</h2>
        <p>Thank you for contacting ${SITE.name}. A travel designer will reply within 24 hours with ideas and a tailored quotation.</p>
        <p>Your reference: <b>${d.referenceNumber}</b></p>
        <table>${table}</table>`),
    }),
  );

  await Promise.allSettled(jobs);
}
