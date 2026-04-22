"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../lib/api";

export default function Dashboard() {
  const [productCount, setProductCount] = useState<number>(0);

  useEffect(() => {
    fetchResumen();
  }, []);

  const fetchResumen = async () => {
    try {
      const response = await api.get('/products');
      setProductCount(response.data.length);
    } catch (error) {
      console.error("Error al cargar resumen:", error);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-800 mb-6">Resumen del Negocio</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-slate-500 font-semibold">Total de Productos</h2>
          <p className="text-4xl font-bold text-blue-600 mt-2">{productCount}</p>
          <Link href="/productos" className="text-sm text-blue-500 hover:underline mt-4 block">
            Ver catálogo
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-slate-500 font-semibold">Acceso Rápido</h2>
          <Link href="/ventas" className="mt-4 block w-full text-center bg-green-600 text-white py-2 rounded hover:bg-green-700 transition">
            Registrar Venta
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-slate-500 font-semibold">Abastecimiento</h2>
          <Link href="/compras" className="mt-4 block w-full text-center bg-slate-800 text-white py-2 rounded hover:bg-slate-900 transition">
            Registrar Compra
          </Link>
        </div>
      </div>
    </div>
  );
}