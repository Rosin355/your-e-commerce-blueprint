import type { ReactNode } from 'react';

export default function WorkflowGuide({children, action}: {children: ReactNode; action?: ReactNode}) {
  return <aside aria-label="Prossimo passo" className="space-y-2 rounded-md border-l-2 border-primary bg-muted/40 px-4 py-3 text-sm">
    <p>{children}</p>
    {action}
  </aside>;
}
