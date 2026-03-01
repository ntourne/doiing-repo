export function BetaBanner() {
  return (
    <div className="w-full bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-sm text-amber-800">
      <span className="font-semibold">Beta</span>
      {' '}·{' '}
      This is an early experiment — things may break, change, or disappear without notice.
    </div>
  );
}
