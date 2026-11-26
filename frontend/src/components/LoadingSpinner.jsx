import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullHeight = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-[#77758E] ${
        fullHeight ? 'min-h-[320px]' : 'py-10'
      }`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#7657E8]" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
