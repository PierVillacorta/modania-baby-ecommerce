export const About = () => {
  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 lg:px-8 py-16">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby mb-2">
            Nuestra esencia
          </p>
          <h1 className="font-serif-baby text-4xl md:text-5xl font-bold text-taupe-dark">
            ¿Quiénes Somos?
          </h1>
          <div className="w-16 h-1 bg-pink-baby mx-auto mt-4 rounded-full" />
          <p className="max-w-3xl mx-auto mt-6 text-base md:text-lg leading-relaxed text-taupe-baby/85">
            En <strong>Modania Baby</strong> nos dedicamos a vestir los primeros
            años de vida con prendas llenas de delicadeza, comodidad y estilo.
            Seleccionamos telas suaves pensadas especialmente para proteger la
            piel sensible de cada bebé.
          </p>
        </div>

        {/* Visión y Misión */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <article className="bg-white rounded-3xl p-8 md:p-10 border border-pink-baby/25 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <span className="text-xs font-bold uppercase tracking-widest text-pink-baby">
              Hacia dónde vamos
            </span>
            <h2 className="font-serif-baby text-2xl font-bold text-taupe-dark mt-1 mb-4">
              Visión
            </h2>
            <p className="text-sm md:text-base leading-7 text-taupe-baby/85">
              Ser la tienda de ropa infantil preferida por las familias,
              destacando por la calidad de nuestras prendas, la cercanía en la
              atención y diseños tiernos para cada etapa del crecimiento.
            </p>
          </article>

          <article className="bg-white rounded-3xl p-8 md:p-10 border border-pink-baby/25 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <span className="text-xs font-bold uppercase tracking-widest text-pink-baby">
              Nuestro compromiso
            </span>
            <h2 className="font-serif-baby text-2xl font-bold text-taupe-dark mt-1 mb-4">
              Misión
            </h2>
            <p className="text-sm md:text-base leading-7 text-taupe-baby/85">
              Ofrecer vestidos, conjuntos y calzado de bebé cómodos, seguros y
              accesibles, acompañando a madres y padres en momentos inolvidables
              desde el nacimiento.
            </p>
          </article>
        </div>

        {/* Frase final */}
        <div className="text-center mt-14 bg-pink-hover/20 border border-pink-baby/25 rounded-3xl p-8">
          <p className="font-serif-baby text-xl md:text-2xl italic text-taupe-dark">
            “Vistiendo con amor y ternura los primeros pasos de tu bebé.”
          </p>
        </div>
      </div>
    </section>
  );
};