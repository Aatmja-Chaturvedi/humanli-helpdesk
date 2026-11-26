import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const homePath = !isAuthenticated
    ? '/login'
    : isAdmin
      ? '/admin/dashboard'
      : '/dashboard';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F4FA] px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#17143A] text-[#7657E8] shadow-xl shadow-[#17143A]/15">
        <FileQuestion className="h-8 w-8 text-[#20BFA9]" aria-hidden="true" />
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#7657E8]">
        404 Error
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#25233D]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#77758E]">
        The page you are looking for doesn&apos;t exist or you don&apos;t have permission to view it.
      </p>
      <Link
        to={homePath}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7657E8] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#7657E8]/25 hover:bg-[#6242D6] transition-all"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Workspace
      </Link>
    </div>
  );
}
