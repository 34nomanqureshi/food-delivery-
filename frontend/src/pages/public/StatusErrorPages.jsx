import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Lock, SearchX } from 'lucide-react';

function StatusLayout({ icon: Icon, code, title, description }) {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-zinc-200 p-8 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-4">
          <Icon className="h-7 w-7" />
        </div>
        <p className="text-xs font-extrabold text-orange-600 tracking-widest uppercase">Error {code}</p>
        <h1 className="mt-1 text-2xl font-extrabold text-zinc-900 font-display">{title}</h1>
        <p className="mt-2 text-sm text-zinc-500">{description}</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link to="/" className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold">
            Go Home
          </Link>
          <Link to="/login" className="px-5 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-sm font-bold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function UnauthorizedPage() {
  return (
    <StatusLayout
      icon={Lock}
      code="401"
      title="Authentication Required"
      description="Your session has expired or you are not signed in. Please login to continue."
    />
  );
}

export function ForbiddenPage() {
  return (
    <StatusLayout
      icon={ShieldAlert}
      code="403"
      title="Access Forbidden"
      description="Your account role does not have permission to view this dashboard or resource."
    />
  );
}

export function NotFoundPage() {
  return (
    <StatusLayout
      icon={SearchX}
      code="404"
      title="Page Not Found"
      description="The page you requested does not exist or may have been moved."
    />
  );
}
