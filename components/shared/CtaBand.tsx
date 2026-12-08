import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppLink } from "./WhatsAppLink";

export function CtaBand({
  title = "Let's design your Bhutan journey",
  text = "Tell us your dates and interests. A travel designer in Thimphu will reply within 24 hours with ideas and a tailored quotation.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="pattern-dzong">
      <div className="container-page flex flex-col items-start justify-between gap-8 py-20 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-medium text-white sm:text-4xl">{title}</h2>
          <p className="mt-4 text-lg text-white/75">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/enquiry" size="lg">Send an enquiry</ButtonLink>
          <WhatsAppLink variant="ghostLight" size="lg" />
        </div>
      </div>
    </section>
  );
}
