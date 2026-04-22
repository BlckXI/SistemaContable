"use client";

import { useState, useEffect } from "react";
import { api } from "../../lib/api";

interface Product {
  id: string;
  name: string;
  costPrice: number;
  salePrice: number;
  stock: number;
}

export default function ProductosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    costPrice: "",
    salePrice: "",
    stock: "0"
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await api.get('/products');
      setProducts(response.data);
    } catch (error) {
      alert("Error al cargar los productos");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await api.post('/products', {
        name: formData.name,
        costPrice: parseFloat(formData.costPrice),
        salePrice: parseFloat(formData.salePrice),
        stock: parseInt(formData.stock)
      });
      
      setFormData({ name: "", costPrice: "", salePrice: "", stock: "0" });
      await loadProducts();
    } catch (error) {
      alert("Error al guardar el producto");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Formulario de creación */}
      <div className="md:col-span-1">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-4">Nuevo Producto</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Nombre o Modelo</label>
              <input 
                type="text" 
                required 
                className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 text-slate-900"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Costo de Compra ($)</label>
              <input 
                type="number" 
                step="0.01"
                required 
                className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 text-slate-900"
                value={formData.costPrice}
                onChange={(e) => setFormData({...formData, costPrice: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Precio de Venta ($)</label>
              <input 
                type="number" 
                step="0.01"
                required 
                className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 text-slate-900"
                value={formData.salePrice}
                onChange={(e) => setFormData({...formData, salePrice: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Stock Inicial</label>
              <input 
                type="number" 
                required 
                className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 text-slate-900"
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: e.target.value})}
              />
            </div>
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-slate-800 text-white py-2 px-4 rounded hover:bg-slate-900 disabled:opacity-50"
            >
              {isLoading ? 'Guardando...' : 'Guardar Producto'}
            </button>
          </form>
        </div>
      </div>

      {/* Tabla de inventario */}
      <div className="md:col-span-2">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold mb-4">Inventario Actual</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Producto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Costo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Precio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Stock</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-slate-500">
                      No hay productos registrados
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-6 py-4 text-sm text-slate-900">{product.name}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">${product.costPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm text-slate-900">${product.salePrice.toFixed(2)}</td>
                      <td className={`px-6 py-4 text-sm font-bold ${product.stock < 5 ? 'text-red-600' : 'text-green-600'}`}>
                        {product.stock}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}