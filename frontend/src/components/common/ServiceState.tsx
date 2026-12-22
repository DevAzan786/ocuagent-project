import React from 'react';
import { Link } from 'react-router-dom';
export const ServiceState: React.FC<{ title: string; message?: string; onRetry?: () => void }> = ({ title, message, onRetry }) => (
  <main id="main-content" tabIndex={-1} className="m-6 p-6 bg-white border border-slate-200 rounded-xl" role="status">
    <h1 className="text-lg font-semibold">{title}</h1><p className="text-sm text-slate-600 mt-2">{message}</p>
    {onRetry && <button className="mt-4 rounded-lg px-4 py-2 bg-teal-700 text-white" onClick={onRetry}>Retry</button>}
    <Link className="block mt-4 text-sm text-teal-700 underline" to="/reception">Patient directory</Link>
  </main>
);
