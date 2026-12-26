import { Link } from "react-router-dom";
import NavDropdown from "./NavDropdown";
import { NAV, READ_LINK } from "@/lib/nav";

const linkCls = "font-body text-[15px] font-medium leading-none text-white hover:text-accent transition-colors";

export default function HeaderNav() {
  return (
    <nav className="hidden xl:flex items-center gap-6 2xl:gap-8">
      {NAV.map((m) =>
        m.to
          ? <Link key={m.label} to={m.to} className={linkCls}>{m.label}</Link>
          : <NavDropdown key={m.label} label={m.label} groups={m.groups} wide={m.wide} />
      )}
      <Link to={READ_LINK.to} className={linkCls}>{READ_LINK.label}</Link>
    </nav>
  );
}
