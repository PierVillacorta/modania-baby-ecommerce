import { Link } from "react-router-dom";
import { blogs } from "../data/blogs";

export const BlogsPage = () => {
  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 lg:px-8 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-pink-baby">
            Consejos y novedades
          </p>
          <h1 className="mt-2 font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark">
            Blog Modania Baby
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-pink-baby" />
        </div>

        <div className="flex flex-col gap-8">
          {blogs.map((blog) => (
            <article
              key={blog.id}
              className="grid grid-cols-1 md:grid-cols-[280px_1fr] overflow-hidden
                rounded-3xl border border-pink-baby/25 bg-white shadow-xs
                hover:shadow-md hover:-translate-y-1 transition-all duration-300"
            >
              <img
                src={blog.image}
                alt={blog.title}
                className="h-56 w-full object-cover md:h-full bg-pink-hover/10"
              />
              <div className="flex flex-col justify-center p-7 md:p-8">
                <h2 className="font-serif-baby text-2xl font-bold text-taupe-dark leading-snug">
                  {blog.title}
                </h2>
                <p className="mt-3 text-sm md:text-base leading-relaxed text-taupe-baby/80">
                  {blog.short_desc}
                </p>
                <Link
                  to={`/blogs/${blog.id}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold
                    text-pink-baby hover:text-taupe-dark transition-colors duration-300"
                >
                  Leer artículo completo →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};