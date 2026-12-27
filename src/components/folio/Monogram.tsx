// The two strokes share the same 30-degree cut as the knuckle mark.
export function Monogram({ className }: { className?: string }) {
  return <svg viewBox="0 0 75 38" width="55" height="28" fill="currentColor" aria-hidden className={className}>
    <path d="M9.5 1H44l-4.9 8.5H17.2l-1.3 5h18.8L29.8 23h-16L10.3 37H0L9.5 1Z"/>
    <path d="M48.9 1H75l-1.92 7.5L44.6 28.4h23.7L66.1 37H27l1.99-7.72L57.6 9.5H44L48.9 1Z"/>
  </svg>;
}
