import React from "react";
import { Link } from "react-router-dom";

// Split-screen sign-in pages: the form on the left, a real Berille photo on the right.
export default function AuthLayout({ title, subtitle, footer, children, image = "/merch/notebook-2.webp", caption = "Discipleship Through Literature", wide = false }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] bg-[#FAF7F2] font-body">
      <div className="flex flex-col px-6 sm:px-12 lg:px-16 py-8">
        <Link to="/" className="inline-flex items-center gap-2 self-start" aria-label="Berille home">
          <img src="/berille-logo-navy-sm.png" alt="Berille" className="h-9 w-auto" />
        </Link>
        <div className={`flex-1 flex flex-col justify-center w-full mx-auto py-10 ${wide ? "max-w-[620px]" : "max-w-[420px]"}`}>
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-primary leading-[1.05]">{title}</h1>
          {subtitle && <p className="mt-3 text-[15px] text-foreground/70">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-sm text-foreground/70">{footer}</p>}
        </div>
        <p className="text-[11px] text-foreground/45">© {new Date().getFullYear()} Berille Publishers · Nairobi</p>
      </div>
      <div className="relative hidden lg:block overflow-hidden bg-[#001a33]">
        <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#001a33]/90 via-[#001a33]/20 to-transparent" />
        <div className="absolute left-12 right-12 bottom-12 text-white">
          <div className="text-[11px] uppercase tracking-[0.3em] text-accent">Berille Publishers</div>
          <div className="mt-3 font-heading italic text-4xl xl:text-5xl leading-[1.05]">{caption}</div>
        </div>
      </div>
    </div>
  );
}
