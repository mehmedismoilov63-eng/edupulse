export default function Loading() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="size-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <div className="text-sm text-text-3">Yuklanmoqda...</div>
      </div>
    </div>
  );
}
