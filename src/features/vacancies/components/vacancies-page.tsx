import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/table"
import { Badge } from "@/ui/badge";
import { vacancies } from '@/services/database/data';

export default function VacanciesPage() {
  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="space-y-4 mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-headline">Vacantes Disponibles</h1>
        <p className="text-muted-foreground">Explora las oportunidades que tenemos para ti. ¡Aplica ahora!</p>
      </div>

      <div className="border rounded-lg bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Puesto</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Ubicación</TableHead>
              <TableHead className="text-right">Tipo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vacancies.map((vacancy) => (
              <TableRow key={vacancy.id}>
                <TableCell className="font-medium">{vacancy.title}</TableCell>
                <TableCell>{vacancy.department}</TableCell>
                <TableCell>{vacancy.location}</TableCell>
                <TableCell className="text-right">
                  <Badge 
                    variant={vacancy.type === 'Remoto' ? 'secondary' : 'outline'}
                    className={vacancy.type === 'Tiempo Completo' ? 'border-primary text-primary' : ''}
                  >
                    {vacancy.type}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

