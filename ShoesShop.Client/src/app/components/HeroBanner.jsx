import { Button } from "./ui/button";

export function HeroBanner() {
  const scrollToProducts = (e) => {
    e.preventDefault();
    const productsSection = document.getElementById("products");
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="w-full px-4 md:px-6 pt-4">

      <div className="relative h-[500px] md:h-[550px] w-full overflow-hidden rounded-[2rem] bg-slate-900 shadow-sm">

        <div
          className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay"
          style={{
            backgroundImage: "url(https://images.unsplash.com/photo-1634996086190-431e727e490a?...)"
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/40 to-transparent" />

        <div className="relative mx-auto max-w-7xl h-full flex items-center px-8 md:px-12">
          <div className="max-w-2xl text-white">
            <span className="mb-4 inline-flex items-center rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-md border border-white/20">
              ✨ Bộ sưu tập mới
            </span>

            <h1 className="mb-6 text-5xl font-bold tracking-tight md:text-7xl leading-tight">
              NÂNG TẦM <br />
              <span className="text-gray-400">PHONG CÁCH</span>
            </h1>

            <p className="mb-10 text-lg leading-relaxed text-gray-300 max-w-xl">
              Khám phá bộ sưu tập giày cao cấp với thiết kế hiện đại. Trải nghiệm sự thoải mái tuyệt đối và khẳng định dấu ấn cá nhân.
            </p>

            <Button
              className="h-14 rounded-xl bg-white px-10 text-lg font-semibold text-slate-900 shadow-md transition-all hover:-translate-y-1 hover:bg-gray-100"
              onClick={scrollToProducts}
            >
              Mua sắm ngay
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
