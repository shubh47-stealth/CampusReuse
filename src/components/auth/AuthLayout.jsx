import { ShieldCheck } from "lucide-react";
import { COLLEGE_DOMAIN } from "../../config/college";

// Quiet frame for the account screens: a plain page on phones, a bordered card from sm up
export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="sm:flex sm:min-h-[calc(100dvh-4rem)] sm:items-center sm:justify-center sm:px-4 sm:py-12">
      <div className="mx-auto w-full max-w-md px-5 pb-12 pt-8 sm:rounded-2xl sm:border sm:border-gray-200 sm:bg-white sm:p-8 sm:shadow-sm">
        <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          For @{COLLEGE_DOMAIN} students
        </p>
        {subtitle && <p className="mt-4 text-sm text-gray-600">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-gray-500">{footer}</div>}
      </div>
    </div>
  );
}
