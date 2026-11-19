"use client";

import { useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { useLanguage } from "./LanguageProvider";
import Image from "next/image";

export default function Header() {

  const { t } = useLanguage();

 // التحكم في فتح وإغلاق قائمة الجوال
 const [menuOpen, setMenuOpen] = useState(false);

    return (
       
      <header className="header">
        
        <div className="logo">
        <Image
        src="/images/logo.png"
        alt="شعار فندق غرناطة"
         width={50} height={50} 
        className="logo-image"
        />
          <div>
            <h2>فندق غرناطة</h2>
            <span>Granada HOTEL</span>
          </div>
        </div>
        
          {/* روابط الموقع */}
        <nav className={`navigation ${menuOpen ? "active" : ""}`}>

          <a href="#home" onClick={() => setMenuOpen(false)}>{t("home")}</a>

          <a href="#services" onClick={() => setMenuOpen(false)}>{t("services")}</a>

          <a href="#contact" onClick={() => setMenuOpen(false)}>{t("contact")}</a>

        </nav>
      {/* 3. حاوية الأزرار في الطرف المقابل (تضم زر اللغة وزر القائمة معاً) */}
      <div className="header-actions">
        <LanguageSwitcher />
        {/* زر لقائمة الجوال */}
        <button
         className="menu-toggle"
         //هذا السطر يعكس حالة القائمة اذا مغلقة يفتحها واذا مفتوحة يغلقها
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