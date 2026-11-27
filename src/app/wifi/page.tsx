"use client";

import { useState } from "react";
import { useLanguage } from "../../components/LanguageProvider";

export default function WifiPage() {
  const { language } = useLanguage();
  const isRtl = (language || "ar") === "ar";
  const [copied, setCopied] = useState(false);

  const networkName = "Granada_Hotel_Guest";
  const wifiPassword = "Granada2026";

  function copyPassword() {
    navigator.clipboard.writeText(wifiPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <main className="service-page" dir={isRtl ? "rtl" : "ltr"}>
      <div className="service-page-header">
        <span className="section-label">FREE HIGH-SPEED WI-FI</span>
        <h1>خدمة الإنترنت اللاسلكي (Wi-Fi)</h1>
        <p>ابقَ على اتصال دائم مجاناً طوال فترة إقامتك في فندق غرناطة.</p>
      </div>

      <div
        style={{
          maxWidth: 500,
          margin: "30px auto",
          padding: 30,
          background: "#fff",
          borderRadius: 16,
          border: "1px solid #c5a46d",
          textAlign: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
        }}
      >
        {/* صورة باركود الواي فاي */}
        <div
          style={{
            width: 180,
            height: 180,
            margin: "0 auto 20px",
            padding: 12,
            background: "#f8f6f1",
            borderRadius: 12,
            border: "1px dashed #c5a46d",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src="/images/wifi-qr.png"
            alt="Wi-Fi QR Code"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                "/images/QRwifi.jpg";
            }}
          />
        </div>

        <p style={{ fontSize: 13, color: "#68767a", marginBottom: 20 }}>
          امسح الرمز بكاميرا الجوال للاتصال التلقائي أو استخدم البيانات التالية:
        </p>

        <div style={{ textAlign: "right", background: "#f7f5f0", padding: 16, borderRadius: 10, marginBottom: 18 }}>
          <p style={{ margin: "0 0 10px", color: "#172b35" }}>
            <strong>اسم الشبكة (SSID):</strong>{" "}
            <span dir="ltr" style={{ color: "#b88a43", fontWeight: "bold" }}>{networkName}</span>
          </p>
          <p style={{ margin: 0, color: "#172b35" }}>
            <strong>كلمة المرور:</strong>{" "}
            <span dir="ltr" style={{ color: "#b88a43", fontWeight: "bold" }}>{wifiPassword}</span>
          </p>
        </div>

        <button
          onClick={copyPassword}
          className="service-submit"
          style={{ width: "100%", cursor: "pointer" }}
        >
          {copied ? "✓ تم نسخ كلمة المرور" : "نسخ كلمة المرور"}
        </button>

        <div style={{ marginTop: 22, textAlign: "right", fontSize: 13, color: "#5c6b70", borderTop: "1px solid #eee", paddingTop: 15 }}>
          <strong style={{ color: "#172b35", display: "block", marginBottom: 6 }}>إرشادات الاتصال:</strong>
          <p style={{ margin: "4px 0" }}>1. افتح إعدادات Wi-Fi في جهازك واختر شبكة {networkName}.</p>
          <p style={{ margin: "4px 0" }}>2. أدخل كلمة المرور أعلاه واضغط اتصال.</p>
          <p style={{ margin: "4px 0" }}>3. في حال واجهت أي صعوبة، تواصل مع الاستقبال على تحويلة (0).</p>
        </div>
      </div>
    </main>
  );
}
