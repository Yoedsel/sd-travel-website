import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="pattern-dzong flex min-h-svh items-center justify-center px-6 text-center text-white">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-3 text-5xl font-medium text-white">This trail leads nowhere</h1>
        <p className="mt-4 text-white/70">The page you&apos;re looking for has moved or no longer exists.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/tours" variant="ghostLight">View journeys</ButtonLink>
        </div>
      </div>
    </main>
  );
}
