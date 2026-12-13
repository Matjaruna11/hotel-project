"use client";

import { useEffect, useState } from "react";
import { translations } from "../lib/translations";
import { useLanguage } from "../components/LanguageProvider";
import Link from "next/link";
import Image from "next/image";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const services = [
  {
    number: "01",
    title: "rooms",
    descKey: "roomsDesc",
    slug: "room-service",
    image: "/images/rooms.jpg",
    link: "/rooms",
  },
  {
    number: "02",
    title: "laundry",
    descKey: "laundryDesc",
    slug: "laundry",
    image: "/images/laundry.jpg",
    link: "/laundry",
  },
  {
    number: "03",
    title: "cafe",
    descKey: "cafeDesc",
    slug: "cafe",
    image: "/images/cafe.jpg",
    link: "/cafe",
  },
  {
    number: "04",
    title: "hotel",
    descKey: "hotelDesc",
    slug: "hotel-services",
    image: "/images/hotel.jpg",
    link: "/hotel",
  },
  {
    number: "05",
    title: "wifi",
    descKey: "wifiDesc",
    slug: "wifi",
    image: "/images/wifi.jpg",
    link: "/wifi",
  },
  {
    number: "06",
    title: "reviews",
    descKey: "reviewsDesc",
    slug: "reviews",
    image: "/images/reviews.jpg",
    link: "/reviews",
  },
];

const roomCardTexts: Record<string, {
  checkingSub: string; checkingTitle: string; checkingDesc: string;
  roomSub: string; roomPrefix: string; roomDesc: string;
  scanSub: string; scanTitle: string; scanDesc: string;
}> = {
  ar: {
    checkingSub: "فندق الجابري", checkingTitle: "جارٍ التحقق...", checkingDesc: "يرجى الانتظار لحظة",
    roomSub: "أهلاً بك في غرفتك", roomPrefix: "الغرفة", roomDesc: "نتمنى لك إقامة سعيدة ومريحة",
    scanSub: "خدمة النزلاء الذكية", scanTitle: "امسح رمز QR", scanDesc: "يرجى مسح الرمز الموجود في غرفتك لتفعيل الطلبات",
  },
  en: {
    checkingSub: "Al-Jabri Hotel", checkingTitle: "Verifying...", checkingDesc: "Please wait a moment",
    roomSub: "Welcome to your room", roomPrefix: "Room", roomDesc: "We wish you a pleasant and comfortable stay",
    scanSub: "Smart Guest Service", scanTitle: "Scan QR Code", scanDesc: "Please scan the QR code inside your room to start ordering",
  },
  fr: {
    checkingSub: "Hôtel Al-Jabri", checkingTitle: "Vérification...", checkingDesc: "Veuillez patienter un instant",
    roomSub: "Bienvenue dans votre chambre", roomPrefix: "Chambre", roomDesc: "Nous vous souhaitons un agréable séjour",
    scanSub: "Service Client Intelligent", scanTitle: "Scannez le code QR", scanDesc: "Veuillez scanner le code QR dans votre chambre pour commander",
  },
  id: {
    checkingSub: "Hotel Al-Jabri", checkingTitle: "Memverifikasi...", checkingDesc: "Mohon tunggu sebentar",
    roomSub: "Selamat datang di kamar Anda", roomPrefix: "Kamar", roomDesc: "Semoga Anda menikmati masa menginap yang nyaman",
    scanSub: "Layanan Tamu Pintar", scanTitle: "Pindai Kode QR", scanDesc: "Silakan pindai kode QR di dalam kamar Anda untuk memesan",
  },
  tr: {
    checkingSub: "Al-Jabri Oteli", checkingTitle: "Doğrulanıyor...", checkingDesc: "Lütfen bir saniye bekleyin",
    roomSub: "Odanıza hoş geldiniz", roomPrefix: "Oda", roomDesc: "Keyifli ve konforlu bir konaklama dileriz",
    scanSub: "Akıllı Misafir Hizmeti", scanTitle: "QR Kodu Tarayın", scanDesc: "Sipariş vermek için lütfen odanızdaki QR kodu tarayın",
  },
  uz: {
    checkingSub: "Al-Jabri Mehmonxonasi", checkingTitle: "Tekshirilmoqda...", checkingDesc: "Iltimos, biroz kuting",
    roomSub: "Xonangizga xush kelibsiz", roomPrefix: "Xona", roomDesc: "Sizga maroqli va qulay dam olish tilaymiz",
    scanSub: "Aqlli Mehmon Xizmati", scanTitle: "QR kodni skanerlang", scanDesc: "Buyurtma berish uchun xonangizdagi QR kodni skanerlang",
  },
};

export default function Home() {
  const { t, language } = useLanguage();
  const cardText = roomCardTexts[language] || roomCardTexts.ar;
  const [guestToken, setGuestToken] = useState<string | null>(null);
  const [roomNumber, setRoomNumber] = useState<string | null>(null);
  const [checkingRoom, setCheckingRoom] = useState(true);
  const [showPhones, setShowPhones] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem("aljabri_guest_token");

    if (!savedToken) {
      setCheckingRoom(false);
      return;
    }

    fetch(`${API}/guest/rooms/${savedToken}`, {
      headers: { Accept: "application/json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.room?.room_number) {
          setGuestToken(savedToken);
          setRoomNumber(data.room.room_number);
        } else {
          localStorage.removeItem("aljabri_guest_token");
        }
      })
      .catch(() => { })
      .finally(() => setCheckingRoom(false));
  }, []);

  const departments = [
    { nameKey: "deptReception", ext: "0", phone: "+966120000001" },
    { nameKey: "deptRoomService", ext: "101", phone: "+966120000002" },
    { nameKey: "deptCafe", ext: "102", phone: "+966120000003" },
    { nameKey: "deptLaundry", ext: "103", phone: "+966120000004" },
    { nameKey: "deptMaintenance", ext: "104", phone: "+966120000005" },
  ];

  return (
    <main className="website">
      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="welcome-label">{t("welcome")}</span>

          <h1>
            {t("comfort")}
            <br />
            <span>{t("fromHere")}</span>
          </h1>

          <p>{t("heroDesc")}.</p>

          <a href="#services" className="hero-btn">
            {t("discover")}
            <span>←</span>
          </a>
        </div>

        <div className="room-card">
          {checkingRoom ? (
            <>
              <span>{cardText.checkingSub}</span>
              <h3>{cardText.checkingTitle}</h3>
              <p>{cardText.checkingDesc}</p>
            </>
          ) : roomNumber ? (
            <>
              <span>{cardText.roomSub}</span>
              <h3>
                {cardText.roomPrefix} {roomNumber}
              </h3>
              <p>{cardText.roomDesc}</p>
            </>
          ) : (
            <>
              <span>{cardText.scanSub}</span>
              <h3>{cardText.scanTitle}</h3>
              <p>{cardText.scanDesc}</p>
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid rgba(197, 164, 109, 0.3)", fontSize: 12, color: "#c5a46d", display: "flex", justifyContent: "space-between", gap: 10 }}>
              <span>🕒 {t("checkInTime")}</span>
              <span>🕛 {t("checkOutTime")}</span>
              </div>

            </>
          )}
        </div>

        <div className="hero-bottom">
          <span>HOSPITALITY • COMFORT • LUXURY</span>
          <span>01 / 04</span>
        </div>
      </section>

      {/* Introduction */}
      <section className="introduction">
        <span className="section-label">YOUR COMFORT IS OUR PRIORITY</span>

        <h2>{t("everythingTitle")}</h2>

        <p>{t("everythingDesc")}</p>
      </section>

      {/* Services */}
      <section className="services-section" id="services">
        <div className="section-heading">
          <div>
            <span className="section-label">OUR SERVICES</span>
            <h2>{t("servicesHeading")}</h2>
          </div>
        </div>

        <div className="services-grid">
          {services.map((service) => {
            const targetHref =
              guestToken && service.slug !== "reviews" && service.slug !== "wifi"
                ? `/guest/${guestToken}?service=${service.slug}`
                : service.link;

            return (
              <Link href={targetHref} className="service-card" key={service.number}>
                <div className="service-image">
                  <Image
                    src={service.image}
                    alt={t(service.title as keyof typeof translations.ar)}
                    width={500}
                    height={300}
                  />

                  <span className="service-number">{service.number}</span>

                  <span className="service-arrow">↗</span>
                </div>

                <div className="service-info">
                  <h3>{t(service.title as keyof typeof translations.ar)}</h3>
                  <p>{t(service.descKey as keyof typeof translations.ar)}.</p>

                  <span className="service-link">
                    {t("details")}
                    <span> ← </span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Contact */}
      <section
        className="contact-section"
        style={{ flexDirection: "column", alignItems: "stretch", gap: 20 }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 15,
          }}
        >
          <div>
            <span className="section-label">WE ARE HERE FOR YOU</span>
            <h2>{t("needHelpTitle")}</h2>
            <p>{t("needHelpDesc")}.</p>
          </div>

          <button
            type="button"
            onClick={() => setShowPhones(!showPhones)}
            className="contact-btn"
            style={{ border: "none", cursor: "pointer" }}
          >
            ☎ {t("receptionContact")}
          </button>
        </div>

        {showPhones && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 12,
              paddingTop: 15,
              borderTop: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            {departments.map((dept) => (
              <a
                key={dept.ext}
                href={`tel:${dept.phone}`}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 16px",
                  background: "rgba(255,255,255,0.08)",
                  borderRadius: 10,
                  border: "1px solid rgba(197, 164, 109, 0.4)",
                  color: "#fff",

                  textDecoration: "none",
                }}
              >
                <div>
                  <strong style={{ display: "block", fontSize: 14 }}></strong>
                  {t(dept.nameKey as keyof typeof translations.ar)}

                  <small style={{ color: "#c5a46d" }}></small>
                  {t("extLabel")} {dept.ext}

                </div>

                <span style={{ fontSize: 18 }}>📞</span>
              </a>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
