"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { translations } from "../lib/translations";

type ServicePageProps = {
  serviceKey: "rooms" | "laundry" | "cafe" | "hotel";
  descKey: "roomsDesc" | "laundryDesc" | "cafeDesc" | "hotelDesc";
};

const pageTexts: Record<string, { heading: string; body: string; back: string }> = {
  ar: {
    heading: "هذه الخدمة متاحة لنزلاء الفندق فقط",
    body: "لبدء الطلب وإضافة المنتجات إلى سلتك، يرجى مسح رمز QR الموجود داخل غرفتك.",
    back: "العودة إلى الرئيسية",
  },
  en: {
    heading: "This service is available for hotel guests only",
    body: "To place an order and add items to your cart, please scan the QR code inside your room.",
    back: "Back to Home",
  },
  fr: {
    heading: "Ce service est réservé uniquement aux clients de l'hôtel",
    body: "Pour passer commande et ajouter des articles à votre panier, veuillez scanner le code QR dans votre chambre.",
    back: "Retour à l'accueil",
  },
  id: {
    heading: "Layanan ini hanya tersedia untuk tamu hotel",
    body: "Untuk memesan dan menambahkan item ke keranjang Anda, silakan pindai kode QR di dalam kamar Anda.",
    back: "Kembali ke Beranda",
  },
  tr: {
    heading: "Bu hizmet yalnızca otel misafirleri içindir",
    body: "Sipariş vermek ve sepetinize ürün eklemek için lütfen odanızdaki QR kodu tarayın.",
    back: "Ana Sayfaya Dön",
  },
  uz: {
    heading: "Ushbu xizmat faqat mehmonxona mehmonlari uchun",
    body: "Buyurtma berish va savatga mahsulot qo‘shish uchun xonangizdagi QR kodni skanerlang.",
    back: "Bosh sahifaga qaytish",
  },
};

export default function ServicePage({ serviceKey, descKey }: ServicePageProps) {
  const { t, language } = useLanguage();
  const currentLang = language || "ar";
  const text = pageTexts[currentLang] || pageTexts.ar;

  return (
    <main className="service-page" dir={currentLang === "ar" ? "rtl" : "ltr"}>
      <div className="service-page-header">
        <span className="section-label">{t("hotelSub")}</span>
        <h1>{t(serviceKey as keyof typeof translations.ar)}</h1>
        <p>{t(descKey as keyof typeof translations.ar)}.</p>
      </div>

      <div
        style={{
          maxWidth: 520,
          margin: "30px auto",
          padding: 30,
          background: "#fff",
          borderRadius: 14,
          border: "1px solid #c5a46d",
          textAlign: "center",
        }}
      >
        <h3 style={{ color: "#172b35", marginBottom: 10 }}>
          {text.heading}
        </h3>
        <p style={{ color: "#555", marginBottom: 20 }}>
          {text.body}
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "10px 22px",
            background: "#172b35",
            color: "#fff",
            borderRadius: 8,
            textDecoration: "none",
          }}
        >
          {text.back}
        </Link>
      </div>
    </main>
  );
}
