// Generic skeleton block; compose these to mimic the shape of the
// real content while data is loading.
export const SkeletonBlock = ({ className = "" }) => (
  <div className={`skeleton rounded-lg ${className}`} />
);

export const SkeletonCard = () => (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
    <SkeletonBlock className="mb-3 h-4 w-24" />
    <SkeletonBlock className="h-8 w-32" />
  </div>
);

export const SkeletonRow = () => (
  <div className="flex items-center justify-between py-3">
    <div className="flex items-center gap-3">
      <SkeletonBlock className="h-10 w-10 rounded-full" />
      <div>
        <SkeletonBlock className="mb-2 h-3 w-32" />
        <SkeletonBlock className="h-3 w-20" />
      </div>
    </div>
    <SkeletonBlock className="h-5 w-16" />
  </div>
);
