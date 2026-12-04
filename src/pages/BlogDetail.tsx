import { useParams, Link, Navigate } from "react-router-dom";
import { blogs } from "../data/blogs";

export const BlogDetail = () => {
  const { id } = useParams();
  const blog = blogs.find((b) => b.id === Number(id));

  if (!blog) return <Navigate to="/blogs" replace />;

  return (
    <section className="min-h-screen w-full bg-crema text-taupe-baby px-4 sm:px-6 lg:px-8 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-taupe-baby/70 hover:text-taupe-dark transition-colors mb-6"
        >
          ← Volver al blog
        </Link>

        <article className="bg-white rounded-3xl border border-pink-baby/25 p-6 md:p-10 shadow-xs">
          <img
            src={blog.image}
            alt={blog.title}
            className="w-full h-72 object-cover rounded-2xl mb-8 bg-pink-hover/10"
          />

          <h1 className="font-serif-baby text-3xl md:text-4xl font-bold text-taupe-dark leading-tight mb-4">
            {blog.title}
          </h1>

          <div className="h-1 w-14 rounded-full bg-pink-baby mb-6" />

          <div className="prose max-w-none text-taupe-baby/85 leading-relaxed whitespace-pre-line text-sm md:text-base">
            {blog.long_desc}
          </div>

          <div className="mt-10 pt-6 border-t border-taupe-baby/10 text-center">
            <Link
              to="/categories"
              className="inline-block rounded-full bg-taupe-baby px-8 py-3.5
                text-xs md:text-sm font-bold uppercase tracking-wide text-crema
                transition-all duration-300 hover:bg-taupe-dark shadow-xs"
            >
              Explorar colección de bebé
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
};