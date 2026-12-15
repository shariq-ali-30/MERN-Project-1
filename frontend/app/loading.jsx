export default function Loading() {
  return (
    <div className="container-shell page-body route-loading" role="status" aria-live="polite">
      <span className="eyebrow">A moment, please</span>
      <div className="loading-line" />
      <p>Getting everything ready for you…</p>
    </div>
  );
}
