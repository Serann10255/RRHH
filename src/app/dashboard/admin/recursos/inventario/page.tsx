import React from "react";
import InventarioTable from "@/shared/components/InventarioTable";

export default function InventarioPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Inventario de Recursos</h1>
      <InventarioTable />
    </div>
  );
}
