"use client";

import { useState, useEffect } from "react";
import { api } from "../../lib/api";

interface Product {
  id: string;
  name: string;
  salePrice: number;
  stock: number;
}

interface CartItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export default function VentasPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await api.get('/products');
      // Solo mostramos productos que tengan stock disponible
      setProducts(response.data.filter((p: Product) => p.stock > 0));
    } catch (error) {
      alert("Error al cargar los productos disponibles");
    }
  };

  const addToCart = () => {
    if (!selectedProductId) return alert("Por favor, selecciona un producto.");
    
    const qty = parseInt(quantity);
    if (qty <= 0) return alert("La cantidad debe ser mayor a 0.");

    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    // Verificar si ya está en el carrito para sumar la cantidad
    const existingItemIndex = cart.findIndex(item => item.productId === product.id);
    let currentCartQty = 0;
    if (existingItemIndex >= 0) {
      currentCartQty = cart[existingItemIndex].quantity;
    }

    if (currentCartQty + qty > product.stock) {
      return alert(`Inventario insuficiente. Solo hay ${product.stock} unidades de ${product.name}.`);
    }

    if (existingItemIndex >= 0) {
      const updatedCart = [...cart];
      updatedCart[existingItemIndex].quantity += qty;
      updatedCart[existingItemIndex].subtotal = updatedCart[existingItemIndex].quantity * product.salePrice;
      setCart(updatedCart);
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        quantity: qty,
        price: product.salePrice,
        subtotal: qty * product.salePrice
      }]);
    }
    
    // Resetear formulario de ingreso
    setQuantity("1");
    setSelectedProductId("");
  };

  const removeFromCart = (index: number) => {
    const updatedCart = [...cart];
    updatedCart.splice(index, 1);
    setCart(updatedCart);
  };

  const total = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const handleRegisterSale = async () => {
    if (cart.length === 0) return alert("El carrito está vacío.");
    setIsLoading(true);

    try {
      await api.post('/sales', {
        method: paymentMethod,
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price // Mandamos el precio al que se vendió históricamente
        }))
      });
      
      alert("¡Venta registrada con éxito!");
      setCart([]);
      await loadProducts(); // Recargar inventario actualizado
    } catch (error: any) {
      alert(error.response?.data?.error || "Error al registrar la venta");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Panel Izquierdo: Selección de Productos */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold mb-4 text-slate-800">Nueva Venta</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Producto</label>
            <select 
              className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 text-slate-900 bg-white"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
            >
              <option value="">-- Selecciona un calzado --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} - ${p.salePrice.toFixed(2)} (Stock: {p.stock})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Cantidad</label>
            <input 
              type="number" 
              min="1"
              className="mt-1 block w-full border border-slate-300 rounded-md shadow-sm p-2 text-slate-900"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>

          <button 
            type="button"
            onClick={addToCart}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition"
          >
            Agregar al Carrito
          </button>
        </div>
      </div>

      {/* Panel Derecho: Carrito y Cobro */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold mb-4 text-slate-800">Detalle de Cobro</h2>
        
        <div className="min-h- [200px] mb-4">
          {cart.length === 0 ? (
            <p className="text-slate-500 text-center mt-10">Agrega productos para cobrar</p>
          ) : (
            <ul className="divide-y divide-slate-200">
              {cart.map((item, index) => (
                <li key={index} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{item.name}</p>
                    <p className="text-sm text-slate-500">{item.quantity} x ${item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-slate-900">${item.subtotal.toFixed(2)}</span>
                    <button 
                      onClick={() => removeFromCart(index)}
                      className="text-red-500 hover:text-red-700 text-sm font-bold"
                    >
                      X
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-4">
          <div className="flex justify-between items-center text-xl font-bold text-slate-900">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Método de Pago</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-slate-900">
                <input 
                  type="radio" 
                  name="payment" 
                  value="CASH" 
                  checked={paymentMethod === 'CASH'}
                  onChange={() => setPaymentMethod('CASH')}
                /> Efectivo
              </label>
              <label className="flex items-center gap-2 text-slate-900">
                <input 
                  type="radio" 
                  name="payment" 
                  value="TRANSFER" 
                  checked={paymentMethod === 'TRANSFER'}
                  onChange={() => setPaymentMethod('TRANSFER')}
                /> Transferencia
              </label>
            </div>
          </div>

          <button 
            onClick={handleRegisterSale}
            disabled={isLoading || cart.length === 0}
            className="w-full bg-green-600 text-white py-3 px-4 rounded text-lg font-bold hover:bg-green-700 disabled:opacity-50 transition"
          >
            {isLoading ? 'Procesando...' : 'Confirmar Venta'}
          </button>
        </div>
      </div>
    </div>
  );
}