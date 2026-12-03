import { Loader2 } from 'lucide-react';

export default function Loading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
      <Loader2 className="w-10 h-10 text-amber-700 animate-spin" />
      <p className="text-sm font-medium text-stone-600 animate-pulse">
        Preparing your luxury salon experience...
      </p>
    </div>
  );
}
