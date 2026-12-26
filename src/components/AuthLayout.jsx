import React from "react";
import { Link } from "react-router-dom";
import AuthBackdrop from "@/components/account/AuthBackdrop";
import { lastProfile } from "@/lib/returning";

// Sign-in pages: a photo behind, the form card in front (centred on phones, left on wide screens), the Berille logo top left.
export default function AuthLayout({ title, subtitle, footer, children, scene, wide = false }) {
  return (
    <div className="relative min-h-screen font-body">
      <AuthBackdrop scene={scene || lastProfile() || "login"} />
      <div className="relative min-h-screen flex flex-col">
        <Link to="/" className="absolute z-10 top-5 left-5 lg:top-8 lg:left-8" aria-label="Berille home">
          <img src="/berille-logo-white-sm.png" alt="Berille" className="h-10 lg:h-12 w-auto [filter:drop-shadow(0_2px_8px_rgba(0,15,35,0.75))]" />
        </Link>
        <div className={`flex-1 flex items-start lg:items-center justify-center lg:justify-start px-4 lg:pl-[max(180px,12.5vw)] pb-8 ${scene || lastProfile() ? "pt-[36vh]" : "pt-[47vh]"} lg:py-10`}>
          <div className={`w-full bg-[#FDFBF7] p-6 sm:p-9 shadow-[0_40px_100px_-30px_rgba(0,10,30,0.75)] ${wide ? "max-w-[560px]" : "max-w-[440px]"}`}>
            <h1 className="font-heading text-[2rem] sm:text-4xl font-semibold text-primary leading-[1.05]">{title}</h1>
            {subtitle && <div className="mt-2 text-[15px] text-foreground/70">{subtitle}</div>}
            <div className="mt-6">{children}</div>
            {footer && <p className="mt-6 text-sm text-foreground/70">{footer}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
