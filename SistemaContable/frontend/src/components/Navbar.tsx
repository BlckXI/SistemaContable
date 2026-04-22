import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-slate-800 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-xl font-bold">
          Calzado Suavecito
        </Link>
        <div className="flex gap-4">
          <Link href="/productos" className="hover:text-slate-300">Productos</Link>
          <Link href="/ventas" className="hover:text-slate-300">Ventas</Link>
          <Link href="/compras" className="hover:text-slate-300">Compras</Link>
        </div>
      </div>
    </nav>
  );
}