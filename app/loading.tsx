export default function Loading() {
  return (
    <div className="flex min-h-[60svh] items-center justify-center" role="status" aria-label="Loading">
      <span className="size-10 animate-spin rounded-full border-2 border-line border-t-orange" />
    </div>
  );
}
