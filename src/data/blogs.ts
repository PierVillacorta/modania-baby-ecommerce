export type Blog = {
  id: number;
  title: string;
  short_desc: string;
  long_desc: string;
  image: string;
};

export const blogs: Blog[] = [
  {
    id: 1,
    title: "¿Cómo elegir la talla correcta según los meses de tu bebé?",
    short_desc:
      "Guía práctica para acertar con las medidas de vestidos, conjuntos y calzado desde recién nacido hasta los 18 meses.",
    long_desc: `Comprar ropa de bebé puede ser un desafío porque crecen muy rápido durante su primer año. Con estas recomendaciones podrás elegir la talla ideal sin equivocarte.

**1. Fíjate en la medida en centímetros más que en la edad**
Cada bebé tiene su propio ritmo de crecimiento. Para el calzado (como nuestros zapatitos de 11 cm para 0-6 meses o 12 cm para 6-11 meses), mide siempre la planta del pie desde el talón hasta el dedo más largo y deja unos milímetros de holgura.

**2. Prefiere telas suaves y transpirables**
La piel de los recién nacidos es muy delicada. El algodón hipoalergénico y los forros interiores suaves evitan roces o irritaciones, especialmente en vestidos y pañaleros.

**3. Considera la temporada**
Si compras prendas para los próximos meses, calcula la estación del año en que tu bebé las usará para elegir entre mangas cortas, conjuntos abrigados o accesorios complementarios.

En Modania Baby detallamos las medidas exactas en cada prenda para ayudarte a elegir con total confianza.`,
    image:
      "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    title: "Cuidados esenciales para lavar y conservar la ropa de bebé",
    short_desc:
      "Aprende a lavar vestidos delicados, bordados y calzado infantil para mantener su suavidad y colores intactos por más tiempo.",
    long_desc: `Las prendas de bebé requieren un cuidado especial tanto para proteger su piel como para mantener intactos los detalles como perlas, lazos y bordados.

**1. Usa detergentes hipoalergénicos y neutros**
Evita detergentes con perfumes fuertes o suavizantes químicos tradicionales, ya que pueden quedar en las fibras y causar alergias.

**2. Lava las prendas delicadas a mano o en ciclo suave**
Los vestidos pomposos, con encajes o aplicaciones de perlas deben lavarse con agua fría o tibia y dentro de una bolsa de lavado si usas lavadora.

**3. Secado a la sombra**
Tender la ropa al aire libre pero lejos del sol directo evita que los tonos pastel y blancos pierdan su brillo natural.

**4. Limpieza del calzado de bebé**
Para los zapatitos blandos, basta con pasar un paño ligeramente húmedo con jabón neutro y dejar secar en un lugar ventilado sin exponerlos a fuentes de calor directo.

Siguiendo estos simples pasos, cada prenda de Modania Baby se mantendrá impecable y lista para cada ocasión especial.`,
    image:
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80",
  },
];