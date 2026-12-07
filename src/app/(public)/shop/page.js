import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export const metadata = {
  title: 'Бүтээгдэхүүн',
  description: 'Aroma Beauty Clinic & Spa-ийн арьс арчилгааны бүтээгдэхүүн, онлайн дэлгүүр.',
};

// Add products here when they are ready: { id, name, price, image, description }
const products = [];

export default function ShopPage() {
  return (
    <div className="w-full">
      <section className="bg-secondary/30 border-b border-border py-16 px-4 text-center">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-primary mb-3">Бүтээгдэхүүн</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Клиник, спагийн мэргэжилтнүүдийн сонгосон арьс арчилгааны бүтээгдэхүүнийг онлайнаар худалдан авна.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        {products.length === 0 ? (
          <div className="flex flex-col items-center text-center py-16">
            <span className="w-20 h-20 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-6">
              <ShoppingBag className="w-9 h-9" />
            </span>
            <h2 className="text-2xl font-bold mb-2">Тун удахгүй</h2>
            <p className="text-muted-foreground max-w-md mb-8">
              Онлайн дэлгүүр бэлтгэгдэж байна. Одоохондоо бүтээгдэхүүний талаар салон дээр эсвэл утсаар лавлана уу.
            </p>
            <Link href="/booking" className="h-12 px-8 rounded-full bg-primary text-primary-foreground font-bold inline-flex items-center">
              Цаг захиалах
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <div key={p.id} className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="aspect-square bg-muted" style={p.image ? { backgroundImage: `url(${p.image})`, backgroundSize: 'cover' } : undefined} />
                <div className="p-4">
                  <h3 className="font-bold leading-snug">{p.name}</h3>
                  <p className="text-primary font-bold mt-2">₮{p.price.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
