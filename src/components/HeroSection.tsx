import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBg})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
      <div className="absolute inset-0 bg-gold-radial opacity-50" />

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-display font-bold text-gold-gradient mb-6 tracking-wide">
          Reforge Your Minis
        </h1>
        <p className="text-lg md:text-xl text-secondary-foreground max-w-2xl mx-auto leading-relaxed">
          Upload a photo of your Warhammer miniature and describe how you want it recolored.
          Same brush strokes, same lighting — just a brand new color scheme.
        </p>
        <div className="mt-8 flex justify-center">
          <a
            href="#recolor"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-display font-semibold px-8 py-4 rounded-lg shadow-gold hover:brightness-110 transition-all duration-300 text-lg tracking-wide"
          >
            Start Recoloring
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
