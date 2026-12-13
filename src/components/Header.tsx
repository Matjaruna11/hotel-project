"use client";

import { useEffect, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "./LanguageProvider";
import Image from "next/image";
import Link from "next/link";

export default function Header() {
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [homeUrl, setHomeUrl] = useState("/");
  const [servicesUrl, setServicesUrl] = useState("/#services");

  useEffect(() => {
    const guestToken = localStorage.getItem("aljabri_guest_token");

    if (guestToken) {
      setHomeUrl("/");
      setServicesUrl(`/guest/${guestToken}`);
    }
  }, []);

  return (
    <header className="header">
      <Link href={homeUrl} className="logo" onClick={() => setMenuOpen(false)}>
        <Image
          src="/images/logo.png"
          alt={t("hotelName")}
          width={50}
          height={50}
          className="logo-image"
        />
        <div>
          <h2>{t("hotelName")}</h2>
          <span>{t("hotelSub")}</span>
        </div>
      </Link>

      {/* روابط الموقع */}
      <nav className={`navigation ${menuOpen ? "active" : ""}`}>
        <Link href={homeUrl} onClick={() => setMenuOpen(false)}>
          {t("home")}
        </Link>

        <Link href={servicesUrl} onClick={() => setMenuOpen(false)}>
          {t("services")}
        </Link>

        <Link href="/my-orders" onClick={() => setMenuOpen(false)}>
          {t("myOrders")}
        </Link>

        <Link href="/#contact" onClick={() => setMenuOpen(false)}>
          {t("contact")}
        </Link>
      </nav>

      {/* حاوية الأزرار في الطرف المقابل */}
      <div className="header-actions">
        <LanguageSwitcher />
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "X" : "☰"}
        </button>
      </div>
    </header>
  );
}
