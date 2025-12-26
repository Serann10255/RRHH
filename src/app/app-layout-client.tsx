"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  ArrowRightLeft,
  Book,
  ClipboardCheck,
  ClipboardList,
  FilePlus,
  FileText,
  LogOut,
  ShieldCheck,
  UserPlus,
  Users,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Package,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/ui/sidebar";
import { Button } from "@/ui/button";
import { Footer } from "@/shared/components/layout/footer";

interface AppLayoutClientProps {
  children: React.ReactNode;
}

export function AppLayoutClient({ children }: AppLayoutClientProps) {
  const pathname = usePathname();

  // Rutas que requieren sidebar y header (rutas autenticadas)
  const protectedRoutes = ["/dashboard", "/incorporacion"];
  const shouldShowSidebar = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  const [openSections, setOpenSections] = React.useState<
    Record<string, boolean>
  >({
    incorporacion: true,
    nomina: false,
    formacion: false,
    evaluacion: false,
    transiciones: false,
    sst: false,
    pesv: false,
    administracion: false,
  });

  function toggleSection(key: string) {
    setOpenSections((s) => ({ ...s, [key]: !s[key] }));
  }

  // Si no está en una ruta protegida, solo renderizar children sin sidebar
  if (!shouldShowSidebar) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <header className="w-full bg-card/80 backdrop-blur-sm shadow-sm sticky top-0 z-40 border-b px-0">
        <div className="flex h-16 items-center justify-between w-full">
          <div className="flex items-center gap-2 pl-4 md:pl-6">
            <SidebarTrigger />
            <Link href="/dashboard" className="flex items-center gap-2">
              <Briefcase className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold font-headline">TalentoX</span>
            </Link>
          </div>
          <nav className="flex items-center gap-2 sm:gap-4 pr-4 md:pr-6">
            <Button variant="ghost" asChild>
              <Link href="/vacancies">Vacantes</Link>
            </Button>
            <Button asChild>
              <Link href="/">
                <LogOut />
                Cerrar sesión
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <div className="flex min-h-screen">
        <Sidebar>
          <SidebarContent>
            <SidebarHeader>
              <h2 className="text-lg font-semibold">Secciones</h2>
            </SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/dashboard/registro">
                    <FilePlus />
                    Registro
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton asChild>
                    <Link href="/incorporacion">
                      <>
                        <UserPlus />
                        Incorporación
                      </>
                    </Link>
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle incorporacion"
                    className="p-1"
                    onClick={() => toggleSection("incorporacion")}
                  >
                    {openSections.incorporacion ? (
                      <ChevronUp className="size-4" />
                    ) : (
                      <ChevronDown className="size-4" />
                    )}
                  </button>
                </div>
                {openSections.incorporacion && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    <li>
                      <a
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/incorporacion/documentos"
                      >
                        <FileText className="size-4" />
                        Documentos
                      </a>
                    </li>
                    <li>
                      <a
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/incorporacion/asignar-recursos"
                      >
                        <UserPlus className="size-4" />
                        Asignar Recursos
                      </a>
                    </li>
                  </ul>
                )}
              </SidebarMenuItem>

              {/* MÓDULOS TEMPORALMENTE OCULTOS - Para mostrar, solo descomenta este bloque */}
              {/* 
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton>
                    <ClipboardList />
                    Nómina
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle nomina"
                    className="p-1"
                    onClick={() => toggleSection("nomina")}
                  >
                    {openSections.nomina ? <ChevronUp /> : <ChevronDown />}
                  </button>
                </div>
                {openSections.nomina && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    {[
                      "gestión de salarios",
                      "pagos",
                      "bonos",
                      "deducciones",
                      "reportes",
                      "indemnizaciones",
                      "ausencias",
                    ].map((label) => (
                      <li key={label}>
                        <a
                          className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          href={`#/nomina/${label.replace(/\s+/g, "-")}`}
                        >
                          <ClipboardList className="size-4" />
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton>
                    <Book />
                    Formación
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle formacion"
                    className="p-1"
                    onClick={() => toggleSection("formacion")}
                  >
                    {openSections.formacion ? <ChevronUp /> : <ChevronDown />}
                  </button>
                </div>
                {openSections.formacion && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    {["curso", "planes", "progreso"].map((label) => (
                      <li key={label}>
                        <a
                          className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          href={`#/formacion/${label}`}
                        >
                          <Book className="size-4" />
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton>
                    <ClipboardCheck />
                    Evaluación
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle evaluacion"
                    className="p-1"
                    onClick={() => toggleSection("evaluacion")}
                  >
                    {openSections.evaluacion ? <ChevronUp /> : <ChevronDown />}
                  </button>
                </div>
                {openSections.evaluacion && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    {["evaluaciones", "reconocimientos"].map((label) => (
                      <li key={label}>
                        <a
                          className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          href={`#/evaluacion/${label}`}
                        >
                          <ClipboardCheck className="size-4" />
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton>
                    <ArrowRightLeft />
                    Transiciones
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle transiciones"
                    className="p-1"
                    onClick={() => toggleSection("transiciones")}
                  >
                    {openSections.transiciones ? (
                      <ChevronUp />
                    ) : (
                      <ChevronDown />
                    )}
                  </button>
                </div>
                {openSections.transiciones && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    {["ascensos", "retiros"].map((label) => (
                      <li key={label}>
                        <a
                          className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          href={`#/transiciones/${label}`}
                        >
                          <ArrowRightLeft className="size-4" />
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton>
                    <ShieldCheck />
                    SST
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle sst"
                    className="p-1"
                    onClick={() => toggleSection("sst")}
                  >
                    {openSections.sst ? <ChevronUp /> : <ChevronDown />}
                  </button>
                </div>
                {openSections.sst && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    {[
                      "Gestión de riesgos",
                      "plan de accion",
                      "capacitaciones",
                      "reportes de incidentes",
                      "inspecciones y auditorias",
                      "estadisticas y reportes",
                    ].map((label) => (
                      <li key={label}>
                        <a
                          className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          href={`#/sst/${label.replace(/\s+/g, "-")}`}
                        >
                          <ShieldCheck className="size-4" />
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton asChild>
                    <Link href="/dashboard/pesv">
                      <FileText />
                      PESV
                    </Link>
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle pesv"
                    className="p-1"
                    onClick={() => toggleSection("pesv")}
                  >
                    {openSections.pesv ? <ChevronUp /> : <ChevronDown />}
                  </button>
                </div>
                {openSections.pesv && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    {["FASE 1", "FASE 2", "FASE 3", "FASE 4"].map((label) => (
                      <li key={label}>
                        <a
                          className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          href={`#/pesv/${label
                            .replace(/\s+/g, "-")
                            .toLowerCase()}`}
                        >
                          <FileText className="size-4" />
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </SidebarMenuItem>
              */}

              {/* Administracion section */}
              <SidebarMenuItem>
                <div className="flex items-center justify-between w-full">
                  <SidebarMenuButton>
                    <ShieldCheck />
                    Administración
                  </SidebarMenuButton>
                  <button
                    aria-label="Toggle administracion"
                    className="p-1"
                    onClick={() => toggleSection("administracion")}
                  >
                    {openSections.administracion ? (
                      <ChevronUp />
                    ) : (
                      <ChevronDown />
                    )}
                  </button>
                </div>
                {openSections.administracion && (
                  <ul data-sidebar="menu-sub" className="mx-3.5">
                    <li>
                      <Link
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/dashboard/admin/users"
                      >
                        <Users className="size-4" />
                        Usuarios
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/dashboard/admin/roles"
                      >
                        <ShieldCheck className="size-4" />
                        Roles
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/dashboard/admin/recursos"
                      >
                        <UserPlus className="size-4" />
                        Recursos
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/dashboard/admin/recursos/inventario"
                      >
                        <Package className="size-4" />
                        Inventario
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/dashboard/admin/vacantes"
                      >
                        <Briefcase className="size-4" />
                        Gestión de Vacantes
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="flex h-7 items-center gap-2 rounded-md px-2 text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        href="/dashboard/admin/settings"
                      >
                        <FileText className="size-4" />
                        Configuración
                      </Link>
                    </li>
                  </ul>
                )}
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
        <div className="flex flex-col flex-1 min-w-0">
          <main className="flex-grow min-w-0">{children}</main>
          <Footer />
        </div>
      </div>
    </SidebarProvider>
  );
}
