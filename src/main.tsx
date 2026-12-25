import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, NavLink, Route, Routes } from "react-router-dom";
import { useApi, type Info } from "./api";
import * as P from "./pages";
import "./index.css";

const links = [["/", "Home"], ["/about", "About"], ["/gallery", "Gallery"], ["/departments", "Departments"]];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-20 border-b border-royal/15 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link to="/" className="flex items-center gap-3 font-serif text-2xl leading-none text-royal">
          <img src="/logo.png" alt="" className="h-11 w-11 object-contain" onError={(e) => (e.currentTarget.style.display = "none")} />
          <span>MFM Ogijo<small className="block font-sans text-xs text-ink">Regional Headquarters</small></span>
        </Link>
        <button className="md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <nav onClick={() => setOpen(false)} className={`${open ? "flex" : "hidden"} w-full flex-col gap-3 text-base md:flex md:w-auto md:flex-row md:items-center md:gap-8`}>
          {links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => `border-b-2 py-1 hover:border-gold ${isActive ? "border-gold text-royal" : "border-transparent"}`}>{label}</NavLink>)}
          <a href="/#visit" className="btn !py-2">Plan Your Visit</a>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  const { data } = useApi<Info>("info", {});
  const socials = [["TikTok", data.tiktok], ["Facebook", data.facebook], ["YouTube", data.youtube]].filter(([, url]) => url);
  const heading = "mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#D4AF37]";
  return (
    <footer className="border-t-4 border-[#D4AF37] bg-[#35106B] text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 text-center md:grid-cols-[2fr_1fr_1.5fr] md:text-left">
        <div>
          <p className="font-serif text-3xl leading-tight">MFM Regional Headquarters, Ogijo</p>
          <p className="mt-3 text-base text-white/80">Mountain of Fire and Miracles Ministries</p>
        </div>
        <nav aria-label="Footer">
          <p className={heading}>Explore</p>
          <ul className="space-y-2">{links.map(([to, label]) => <li key={to}><Link to={to} className="hover:text-[#D4AF37]">{label}</Link></li>)}</ul>
        </nav>
        <div>
          {(data.address || data.phone) && <p className={heading}>Contact</p>}
          <p className="whitespace-pre-line">{data.address}</p>
          <p>{data.phone}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              {socials.map(([name, url]) => <li key={name}><a href={url} className="block rounded-sm border border-[#D4AF37] px-4 py-2 text-base transition hover:bg-[#D4AF37] hover:text-[#35106B]">{name}</a></li>)}
            </ul>
          )}
        </div>
      </div>
      <p className="border-t border-white/15 px-5 pb-6 pt-5 text-center text-sm text-white/70">© 2026 MFM Regional Headquarters, Ogijo</p>
    </footer>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<P.Home />} />
        <Route path="/about" element={<P.About />} />
        <Route path="/gallery" element={<P.Gallery />} />
        <Route path="/gallery/:date" element={<P.Album />} />
        <Route path="/departments" element={<P.Departments />} />
        <Route path="/departments/:slug" element={<P.MinistryPage />} />
        <Route path="/events/:id" element={<P.EventPage />} />
        <Route path="*" element={<P.NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  </StrictMode>,
);
