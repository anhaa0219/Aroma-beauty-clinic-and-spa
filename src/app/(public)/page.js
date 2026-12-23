import Link from 'next/link';
import { Suspense } from 'react';
import { salonInfo } from "@/lib/data";
import { getCachedServices } from '@/lib/serviceStore';

export const dynamic = 'force-dynamic';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'DaySpa',
  name: 'Aroma Beauty Clinic & Spa',
  url: 'https://aromaspa.mn',
  telephone: `+976${salonInfo.details.bookingPhone}`,
  address: { '@type': 'PostalAddress', streetAddress: salonInfo.details.location, addressLocality: 'Улаанбаатар', addressCountry: 'MN' },
  openingHours: 'Mo-Su 09:00-20:00',
};

async function FeaturedServices() {
  // The rest of the home page must work even if the database doesn't answer
  const services = await getCachedServices().catch(() => []);
  return services.slice(0, 3).map((service) => (
      <div key={service.id} className="bg-card border border-border rounded-2xl p-8 shadow-sm hover:shadow-md transition-all flex flex-col group">
        <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">{service.name}</h4>
        <p className="text-sm text-muted-foreground mb-8 grow">⏱ {service.durationMinutes} минут</p>
        <div className="flex flex-wrap justify-between items-center gap-3 border-t border-border pt-6 mt-auto">
          <span className="font-bold text-primary text-lg">
            {service.price ? `₮${service.price.toLocaleString()}` : 'Үнэ лавлах'}
          </span>
          <Link href={`/booking?serviceId=${service.id}`} 
            className="text-sm bg-primary/10 text-primary px-6 py-2 rounded-full font-bold hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
          >
            Захиалах
          </Link>
        </div>
      </div>
  ));
}

export default function HomePage() {
  return (
    <div className="flex flex-col w-full font-sans">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      
      {/* 1. HERO SECTION */}
      <div className="relative w-full min-h-[85vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        
        {/* --- DESKTOP Background Image (Hidden on phones) --- */}
        <div 
          className="hidden md:block absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?q=80&w=2070&auto=format&fit=crop')" }}
        />

        {/* --- MOBILE Background Image (Hidden on tablets/laptops) --- */}
        <div 
          className="block md:hidden absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=1000&auto=format&fit=crop')" }}
        />
        
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-background z-0"></div>
        
        <div className="relative z-10 flex flex-col items-center mt-16 max-w-4xl">
          <span className="text-primary tracking-[0.3em] uppercase text-sm font-bold mb-4 drop-shadow-md">
            Тайван амгалангийн орон зай
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-white text-balance drop-shadow-xl">
            Aroma Beauty Clinic & Spa
          </h1>
          <p className="text-xl text-gray-200 max-w-2xl mx-auto mb-10 font-light drop-shadow-md">
            Улаанбаатар хотын төвд орчин үеийн гоо сайхны эмчилгээ, гүн амралтыг мэдрээрэй.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4">
            <Link href={'/booking'} 
              className="bg-primary text-primary-foreground px-8 py-4 rounded-full text-lg font-bold hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 cursor-pointer"
            >
              Цаг захиалах
            </Link>
          </div>
        </div>
      </div>

      {/* 2. INTRODUCTION SECTION */}
      <div className="w-full bg-background py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-sm font-bold tracking-[0.2em] text-primary uppercase mb-3">Бидний философи</h2>
          <h3 className="text-3xl md:text-4xl font-semibold mb-8 text-foreground">Жинхэнэ гоо сайхан дотоод амгалангаас эхэлдэг.</h3>
          
          <div className="w-12 h-1 bg-primary/30 mx-auto mb-8 rounded-full"></div>
          
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto font-light">
            Далайн эдгээх хүчнээс санаа авсан манай эмчилгээнүүд дээд зэрэглэлийн далайн гаралтай бүтээгдэхүүнээр бие, сэтгэлийг тань сэргээнэ. Хотын шуугианаас холдож, нарийн дизайнтай тайван орчинд амраарай.
          </p>
          
        </div>
      </div>

      {/* 3. WHY CHOOSE US */}
      <div className="w-full bg-secondary/30 py-24 px-4 border-y border-border">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">Aroma Spa-г онцлох зүйл</h2>
            <p className="text-muted-foreground font-light text-lg">Биднийг ялгаатай болгодог давуу талууд.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-10 bg-card rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border border-border/50 group">
              <div className="w-16 h-16 mx-auto bg-primary/10 text-primary rounded-full flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                🌊
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Далайн эдгээлт</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Далайн эрдэс бодисоор баялаг Thalgo брэндийн бүтээгдэхүүн арьс, биеийг тань байгалийн жамаар сэргээнэ.</p>
            </div>
            <div className="p-10 bg-card rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border border-border/50 group">
              <div className="w-16 h-16 mx-auto bg-primary/10 text-primary rounded-full flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                ✨
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Туршлагатай мэргэжилтнүүд</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Гоо сайхны анагаах ухаанд олон жилийн туршлагатай, гэрчилгээжсэн мэргэжилтнүүд танд үйлчилнэ.</p>
            </div>
            <div className="p-10 bg-card rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 border border-border/50 group">
              <div className="w-16 h-16 mx-auto bg-primary/10 text-primary rounded-full flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform">
                🌿
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">Тайван орчин</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Эрчимтэй хотын гудамжаас холдож, нам гүм, үзэсгэлэнтэй дизайнтай амралтын орчинд орно уу.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. POPULAR SERVICES */}
      <div className="w-full py-24 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div>
              <h2 className="text-sm font-bold tracking-[0.2em] text-primary uppercase mb-2">Тансаг мэдрэмж</h2>
              <h3 className="text-3xl font-bold text-foreground">Онцлох үйлчилгээ</h3>
            </div>
            <Link href={'/services'} 
              className="hidden md:flex items-center text-primary font-bold hover:opacity-70 transition-opacity"
            >
              Бүх үйлчилгээг үзэх <span className="ml-2">&rarr;</span>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Suspense fallback={null}>
              <FeaturedServices />
            </Suspense>
          </div>
          
          <Link href={'/services'} 
            className="mt-10 w-full md:hidden text-primary font-bold text-center border-2 border-primary/20 py-4 rounded-xl hover:bg-primary/5 transition-colors"
          >
            Бүх үйлчилгээг үзэх
          </Link>
        </div>
      </div>

      {/* 5. FINAL Loyalty Member CALL TO ACTION */}
      <div className="w-full py-24 px-4 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        
        <div className="max-w-3xl mx-auto flex flex-col items-center text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">Өөрийгөө амраах цаг боллоо</h2>
          <p className="mb-10 text-primary-foreground/80 text-lg md:text-xl font-light max-w-2xl">
            Мэргэжилтнүүдийнхээ цагийг урьдчилан захиалаарай. Клиникийн эмчилгээ, спа амралтын төгс нэгдлийг мэдрээрэй.
          </p>
          <Link href={'/booking'} 
            className="bg-background text-primary px-12 py-5 rounded-full font-extrabold text-lg hover:scale-105 transition-transform shadow-2xl"
          >
            Цаг захиалах
          </Link>
        </div>
      </div>

    </div>
  );
}