import { AlertTriangle, RotateCcw } from 'lucide-react';

export function ErrorState({ message = 'Failed to load data.', onRetry }) {
  return (
    <div className="card border-rose-200 bg-rose-50/40 px-6 py-10 text-center">
      <AlertTriangle className="w-7 h-7 text-rose-600 mx-auto mb-2" />
      <p className="text-sm font-medium text-rose-800">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          <RotateCcw className="w-4 h-4" />
          Retry
        </button>
      )}
    </div>
  );
}
