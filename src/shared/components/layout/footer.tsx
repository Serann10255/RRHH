export function Footer() {
  return (
    <footer className="bg-card border-t mt-auto">
      <div className="container mx-auto py-6 px-4 md:px-6">
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} TalentoX. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
