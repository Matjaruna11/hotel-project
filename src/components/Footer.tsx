"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer" id="contact">
      <div className="footer-logo">
        <Image
          src="/images/logo.png"
          alt={t("hotelName")}
          width={50}
          height={50}
          className="logo-image"
        />
        <div>
          <h3>{t("hotelName")}</h3>
          <span>{t("hotelSub")}</span>
        </div>
      </div>

      <p>{t("footerTagline")}.</p>

      <p style={{ color: "#c5a46d", fontSize: 13, marginTop: 6 }}>
         🕒 {t("checkInTime")} &nbsp;•&nbsp; 🕛 {t("checkOutTime")}
      </p>


      <div
        style={{
          display: "flex",
          gap: "14px",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          margin: "18px 0 22px",
        }}
      >
        <a
          href="https://maps.app.goo.gl/mNPYbSUGZ6uoNng47"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            color: "#c5a46d",
            border: "1px solid rgba(197, 164, 109, 0.45)",
            padding: "7px 18px",
            borderRadius: "20px",
            fontSize: "14px",
            textDecoration: "none",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{t("hotelLocation")}</span>
        </a>

        <Link
          href="/admin"
          style={{
            color: "#cfd6d5",
            border: "1px solid rgba(255, 255, 255, 0.15)",
            padding: "7px 18px",
            borderRadius: "20px",
            fontSize: "14px",
            textDecoration: "none",
          }}
        >
          {t("adminPortal")}
        </Link>
      </div>

      <span className="copyright" dir="ltr">
        {t("rightsReserved")}
      </span>
    </footer>
  );
}
