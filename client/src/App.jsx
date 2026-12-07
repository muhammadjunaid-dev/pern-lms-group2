import { CheckCircle2, GraduationCap } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Toaster position="top-right" />
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <GraduationCap className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          PERN LMS Group 2 — Ready
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          React, Vite, and Tailwind CSS foundation initialized successfully.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600 border border-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          <span>Task 1.1 &amp; 1.2 Setup Complete</span>
        </div>
      </div>
    </div>
  );
}

export default App;
