import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

/** Enlace al módulo correspondiente, al pie de cada tarjeta. */
export function ModuleLink({ to, children }: { to: string; children: string }) {
  return (
    <Link
      to={to}
      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-ink underline-offset-4 hover:underline [&_svg]:size-3.5"
    >
      {children}
      <ArrowRight aria-hidden />
    </Link>
  )
}
