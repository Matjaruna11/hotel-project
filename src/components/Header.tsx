"use client";

import { useEffect, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "./LanguageProvider";
import Image from "next/image";
import Link from "next/link";

export default function Header() {
  const { t, language } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [homeUrl, setHomeUrl] = useState("/");
  const [servicesUrl, setServicesUrl] = useState("/#services");

  useEffect(() => {
    const guestToken = localStorage.getItem("granada_guest_token");
    if (guestToken) {
      setHomeUrl("/");
      setServicesUrl(`/guest/${guestToken}`);
    }
  }, []);

    useEffect(() => {
    const guestToken = localStorage.getItem("granada_guest_token");
    if (guestToken) {
      // زر الرئيسية يعيد للواجهة الرئيسية للفندق (التي تعرض رقم الغرفة الحقيقي)
      setHomeUrl("/");
      // زر خدماتنا ينقل مباشرة لصفحة طلبات النزيل
      setServicesUrl(`/guest/${guestToken}`);
    }
  }, []);


  const myOrdersLabel: Record<string, string> = {
    ar: "طلباتي",
    en: "My Orders",
    fr: "Mes commandes",
    id: "Pesanan Saya",
    tr: "Siparişlerim",
    uz: "Buyurtmalarim",
  };

  return (
    <header className="header">
      <Link href={homeUrl} className="logo" onClick={() => setMenuOpen(false)}>
        <Image
          src="/images/logo.png"
          alt="شعار فندق غرناطة"
          width={50}
          height={50}
          className="logo-image"
        />
        <div>
          <h2>فندق غرناطة</h2>
          <span>Granada HOTEL</span>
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
          {myOrdersLabel[language] || "طلباتي"}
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
          aria-label="فتح وإغلاق القائمة"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "X" : "☰"}
        </button>
      </div>
    </header>
  );
}
