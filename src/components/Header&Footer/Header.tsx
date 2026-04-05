"use client";

import { type FC, useState, useEffect } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut, signIn } from "next-auth/react";
import NavLink from "./NavLink";
import { Button } from "~/components/ui/button";

const adminLinks = [
  { href: "/", label: "ಹೋಮ್ ಪೇಜ್" },
  { href: "/admin", label: "ಡ್ಯಾಶ್ಬೋರ್ಡ್" },
];

const userLinks = [
  { href: "/", label: "ಹೋಮ್ ಪೇಜ್" },
  { href: "/bookings", label: "ಬುಕಿಂಗ್" },
  { href: "/gallery", label: "ಗ್ಯಾಲರಿ" },
  { href: "/committee", label: "ಸಮಿತಿ" },
];

const Header: FC = () => {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname() ?? "";
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <div className={`relative z-50 ${isOpen ? "overflow-hidden" : ""}`}>
      <header className="sticky top-0 h-20 bg-black/60 backdrop-blur-md border-b border-white/10 shadow-lg p-4 flex items-center justify-between z-50 w-full transition-all duration-300">
        <div className="flex justify-center items-center h-full pl-2 md:pl-5">
          <Image
            src="https://utfs.io/f/SVkywvr9y613Ge3d4VotAgyMXxR0bflucYTpSUB8NDEs4mZ7"
            alt="Logo"
            width={600}
            height={200}
            className="w-auto h-12 md:h-14 drop-shadow-[0_0_10px_rgba(255,165,0,0.3)] transition-transform duration-300 hover:scale-105"
            priority
          />
        </div>

        <nav className="hidden md:flex items-center space-x-6 ml-auto px-5 z-40">
          <div className="flex bg-black/40 border border-white/10 rounded-full px-2 py-1 backdrop-blur-md shadow-inner">
            {session ? (
              isAdminRoute && session.user?.role === "admin" ? (
                adminLinks.map((link) => (
                  <NavLink
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    active={pathname === link.href}
                    className="text-sm px-4 py-2 rounded-full transition-all duration-300 hover:text-orange-400"
                  />
                ))
              ) : (
                userLinks.map((link) => (
                  <NavLink
                    key={link.href}
                    href={link.href}
                    label={link.label}
                    active={link.href === "/" ? pathname === link.href : pathname.startsWith(link.href)}
                    className="text-sm px-4 py-2 rounded-full transition-all duration-300 hover:text-orange-400"
                  />
                ))
              )
            ) : (
              userLinks.map((link) => (
                <NavLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={link.href === "/" ? pathname === link.href : pathname.startsWith(link.href)}
                  className="text-sm px-4 py-2 rounded-full transition-all duration-300 hover:text-orange-400"
                />
              ))
            )}
          </div>

          {!session ? (
            <Button
              onClick={() => signIn()}
              variant="outline"
              className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:text-orange-400 rounded-full px-6 transition-all"
            >
              Sign In
            </Button>
          ) : (
            <Button
              onClick={() => signOut()}
              variant="outline"
              className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-400 rounded-full px-6 transition-all"
            >
              ಲಾಗ್ ಔಟ್ (Log Out)
            </Button>
          )}
        </nav>

        <button
          aria-label="Open Menu"
          className="md:hidden text-orange-400 text-3xl focus:outline-hidden transition-transform hover:scale-110 active:scale-95"
          onClick={() => setIsOpen(true)}
        >
          &#9776;
        </button>
      </header>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-y-0 right-0 w-72 max-w-full bg-zinc-950/95 backdrop-blur-xl border-l border-white/10 shadow-2xl p-6 space-y-8 transform transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) z-50 
          ${isOpen ? "translate-x-0" : "translate-x-full"}`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <span className="text-orange-400 font-bold text-lg">Menu</span>
          <button
            aria-label="Close Menu"
            className="text-gray-400 hover:text-white transition-colors text-3xl"
            onClick={() => setIsOpen(false)}
          >
            &times;
          </button>
        </div>

        <div className="flex flex-col space-y-2 text-white">
          {session ? (
            isAdminRoute && session.user?.role === "admin" ? (
              adminLinks.map((link) => (
                <NavLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={pathname === link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-lg py-3 px-4 rounded-lg hover:bg-white/5 transition-colors w-full block"
                />
              ))
            ) : (
              userLinks.map((link) => (
                <NavLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={link.href === "/" ? pathname === link.href : pathname.startsWith(link.href)}
                  onClick={() => setIsOpen(false)}
                  className="text-lg py-3 px-4 rounded-lg hover:bg-white/5 transition-colors w-full block"
                />
              ))
            )
          ) : (
            userLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                active={link.href === "/" ? pathname === link.href : pathname.startsWith(link.href)}
                onClick={() => setIsOpen(false)}
                className="text-lg py-3 px-4 rounded-lg hover:bg-white/5 transition-colors w-full block"
              />
            ))
          )}
        </div>

        <div className="pt-4 border-t border-white/10 mt-auto">
          {!session ? (
            <Button
              onClick={() => { void signIn(); setIsOpen(false); }}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold h-12 text-lg rounded-xl shadow-lg shadow-orange-500/20"
            >
              Sign In
            </Button>
          ) : (
            <Button
              onClick={() => { void signOut(); setIsOpen(false); }}
              variant="destructive"
              className="w-full h-12 text-lg rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400 border border-red-500/20"
            >
              ಲಾಗ್ ಔಟ್ (Log Out)
            </Button>
          )}
        </div>
      </div>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-xs z-40 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

export default Header;
