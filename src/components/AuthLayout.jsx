import React from "react";
import { Link } from "react-router-dom";
import BrandArt from "@/components/account/BrandArt";

// Split-screen sign-in pages: the form on the left, a collage of real Berille products on the right.
export default function AuthLayout({ title, subtitle, footer, children, scene = "reader", wide = false }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] bg-[#FAF7F2] font-body">
      <div className="flex flex-col px-6 sm:px-12 lg:px-16 py-8">
        <Link to="/" className="inline-flex items-center gap-2 self-start" aria-label="Berille home">
          <img src="/berille-logo-navy-sm.png" alt="Berille" className="h-11 w-auto" />
        </Link>
        <div className={`flex-1 flex flex-col justify-center w-full mx-auto py-10 ${wide ? "max-w-[620px]" : "max-w-[420px]"}`}>
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-primary leading-[1.05]">{title}</h1>
          {subtitle && <p className="mt-3 text-[15px] text-foreground/70">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-sm text-foreground/70">{footer}</p>}
        </div>
        <p className="text-[11px] text-foreground/45">© {new Date().getFullYear()} Berille Publishers · Nairobi</p>
      </div>
      <div className="relative hidden lg:block">
        <BrandArt scene={scene} className="!sticky top-0 !h-screen" />
      </div>
    </div>
  );
}
