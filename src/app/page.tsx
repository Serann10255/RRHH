
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/shared/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { PlaceHolderImages } from '@/core/constants/placeholder-images';
import { Header } from '@/shared/components/layout/header';
import { OAuthHandler } from '@/shared/components/OAuthHandler';

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');
  const missionImage = PlaceHolderImages.find(p => p.id === 'company-mission');

  return (
    <div className="flex flex-col">
      <OAuthHandler />
      <Header />
      {/* Hero Section */}
      <section 
        className="relative w-full h-[60vh] md:h-[70vh] flex items-center justify-center text-center text-white bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage?.imageUrl})`}}
      >
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative z-10 p-4 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold font-headline drop-shadow-lg">Encuentra el trabajo de tus sueños con TalentoX</h1>
          <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto drop-shadow-md">
            Conectamos talento excepcional con oportunidades innovadoras. Tu próximo paso profesional comienza aquí.
          </p>
          <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
            <Link href="/vacancies">Explorar Vacantes</Link>
          </Button>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-16 md:py-24 bg-card">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold font-headline text-primary">Nuestra Misión</h2>
              <p className="text-muted-foreground text-lg">
                En TalentoX, nuestra misión es simplificar el proceso de reclutamiento, haciéndolo más eficiente y humano. Creemos en el poder de la tecnología para unir a las personas adecuadas con los roles correctos, fomentando el crecimiento tanto para individuos como para empresas.
              </p>
              <ul className="space-y-2 pt-2">
                <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-accent" /> Conexiones significativas</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-accent" /> Crecimiento profesional</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-accent" /> Innovación en RRHH</li>
              </ul>
            </div>
            <div>
              {missionImage && (
                <Image
                  src={missionImage.imageUrl}
                  alt={missionImage.description}
                  width={600}
                  height={400}
                  className="rounded-lg shadow-lg"
                  data-ai-hint={missionImage.imageHint}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold font-headline">¿Listo para dar el siguiente paso?</h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            Crea tu perfil y deja que nuestro sistema inteligente te recomiende las mejores vacantes para ti.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
              <Link href="/register">Crear Cuenta</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/vacancies">Ver Todas las Vacantes</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

    