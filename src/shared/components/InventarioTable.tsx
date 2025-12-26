import React, { useState } from "react";

// Datos de ejemplo, luego se conectará a la API
const recursosIniciales = [
  { id: 1, nombre: "Laptop Dell", tipo: "Computadora", cantidad: 5, estado: "Disponible" },
  { id: 2, nombre: "Monitor LG", tipo: "Monitor", cantidad: 8, estado: "Disponible" },
  { id: 3, nombre: "Teclado Logitech", tipo: "Accesorio", cantidad: 12, estado: "Disponible" },
  { id: 4, nombre: "Mouse Inalámbrico", tipo: "Accesorio", cantidad: 15, estado: "Disponible" },
];

export default function InventarioTable() {
  const [recursos, setRecursos] = useState(recursosIniciales);
  const [nuevoRecurso, setNuevoRecurso] = useState({
    nombre: "",
    tipo: "",
    cantidad: 0,
    estado: "Disponible"
  });
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const agregarRecurso = () => {
    if (nuevoRecurso.nombre && nuevoRecurso.tipo && nuevoRecurso.cantidad > 0) {
      const recurso = {
        id: recursos.length + 1,
        ...nuevoRecurso
      };
      setRecursos([...recursos, recurso]);
      setNuevoRecurso({ nombre: "", tipo: "", cantidad: 0, estado: "Disponible" });
      setMostrarFormulario(false);
    }
  };

  const eliminarRecurso = (id: number) => {
    setRecursos(recursos.filter(recurso => recurso.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Recursos de Inventario</h2>
        <button
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {mostrarFormulario ? "Cancelar" : "Agregar Recurso"}
        </button>
      </div>

      {mostrarFormulario && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <h3 className="text-lg font-medium mb-4">Nuevo Recurso</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre</label>
              <input
                type="text"
                value={nuevoRecurso.nombre}
                onChange={(e) => setNuevoRecurso({ ...nuevoRecurso, nombre: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder="Nombre del recurso"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo</label>
              <select
                value={nuevoRecurso.tipo}
                onChange={(e) => setNuevoRecurso({ ...nuevoRecurso, tipo: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Seleccionar tipo</option>
                <option value="Computadora">Computadora</option>
                <option value="Monitor">Monitor</option>
                <option value="Accesorio">Accesorio</option>
                <option value="Mobiliario">Mobiliario</option>
                <option value="Software">Software</option>
                <option value="Otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cantidad</label>
              <input
                type="number"
                value={nuevoRecurso.cantidad}
                onChange={(e) => setNuevoRecurso({ ...nuevoRecurso, cantidad: parseInt(e.target.value) || 0 })}
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder="Cantidad"
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Estado</label>
              <select
                value={nuevoRecurso.estado}
                onChange={(e) => setNuevoRecurso({ ...nuevoRecurso, estado: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2"
              >
                <option value="Disponible">Disponible</option>
                <option value="En uso">En uso</option>
                <option value="Mantenimiento">Mantenimiento</option>
                <option value="Fuera de servicio">Fuera de servicio</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-end space-x-2">
            <button
              onClick={() => setMostrarFormulario(false)}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              onClick={agregarRecurso}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Agregar
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-3 px-4 border-b text-left">ID</th>
              <th className="py-3 px-4 border-b text-left">Nombre</th>
              <th className="py-3 px-4 border-b text-left">Tipo</th>
              <th className="py-3 px-4 border-b text-left">Cantidad</th>
              <th className="py-3 px-4 border-b text-left">Estado</th>
              <th className="py-3 px-4 border-b text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {recursos.map((recurso) => (
              <tr key={recurso.id} className="hover:bg-gray-50">
                <td className="py-3 px-4 border-b">{recurso.id}</td>
                <td className="py-3 px-4 border-b font-medium">{recurso.nombre}</td>
                <td className="py-3 px-4 border-b">{recurso.tipo}</td>
                <td className="py-3 px-4 border-b">{recurso.cantidad}</td>
                <td className="py-3 px-4 border-b">
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                    recurso.estado === 'Disponible' ? 'bg-green-100 text-green-800' :
                    recurso.estado === 'En uso' ? 'bg-blue-100 text-blue-800' :
                    recurso.estado === 'Mantenimiento' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {recurso.estado}
                  </span>
                </td>
                <td className="py-3 px-4 border-b">
                  <button
                    onClick={() => eliminarRecurso(recurso.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {recursos.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No hay recursos en el inventario. Agrega el primer recurso.
        </div>
      )}
    </div>
  );
}
