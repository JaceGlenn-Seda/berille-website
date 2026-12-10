import { Link } from "react-router-dom";
import NavDropdown from "./NavDropdown";
import { NAV, READ_LINK, MERCH_LINK } from "@/lib/nav";

export default function HeaderNav() {
  return (
    <nav className="hidden xl:flex items-center gap-6 2xl:gap-8">
      {NAV.map((m) => (
        <NavDropdown key={m.label} label={m.label} groups={m.groups} wide={m.wide} />
      ))}
      {[READ_LINK, MERCH_LINK].map((l) => (
        <Link key={l.to} to={l.to} className="font-heading text-[19px] font-semibold leading-none text-white hover:text-accent transition-colors">{l.label}</Link>
      ))}
    </nav>
  );
}
