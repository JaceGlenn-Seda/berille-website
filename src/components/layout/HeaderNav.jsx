import { Link } from "react-router-dom";
import NavDropdown from "./NavDropdown";
import { NAV, READ_LINK } from "@/lib/nav";

export default function HeaderNav() {
  return (
    <nav className="hidden xl:flex items-center gap-6 2xl:gap-8">
      {NAV.map((m) => (
        <NavDropdown key={m.label} label={m.label} groups={m.groups} wide={m.wide} />
      ))}
      <Link to={READ_LINK.to} className="font-body text-[15px] font-medium leading-none text-primary hover:text-accent transition-colors">
        {READ_LINK.label}
      </Link>
    </nav>
  );
}
