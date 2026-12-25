export default function Loading() {
  return (
    <div className="grid animate-pulse gap-3" role="status" aria-label="Đang tải">
      <div className="mx-auto my-2 h-7 w-40 rounded-lg bg-raised" />
      <div className="h-40 rounded-2xl bg-surface" />
      <div className="h-32 rounded-2xl bg-surface" />
      <div className="h-56 rounded-2xl bg-surface" />
    </div>
  );
}
