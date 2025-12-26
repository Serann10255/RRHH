import Link from 'next/link';
import { Button } from '@/ui/button';
import { Briefcase } from 'lucide-react';

export function Header() {
  return (
    <header className="w-full bg-card/80 backdrop-blur-sm shadow-sm sticky top-0 z-40 px-0">
      <div className="flex h-16 items-center justify-between w-full">
        <Link href="/" className="flex items-center gap-2 pl-4 md:pl-6">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold font-headline">TalentoX</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-4 pr-4 md:pr-6">
          <Button variant="ghost" asChild>
            <Link href="/vacancies">Vacantes</Link>
          </Button>
          <Button asChild>
            <Link href="/login">Iniciar Sesión</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}

