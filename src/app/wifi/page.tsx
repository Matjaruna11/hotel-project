"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { useLanguage } from "../../components/LanguageProvider";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function WifiPage() {
  const { t, language } = useLanguage();
  const isRtl = (language || "ar") === "ar";
  const [copied, setCopied] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [backUrl, setBackUrl] = useState("/");
  const [checking, setChecking] = useState(true);
  const [networkName, setNetworkName] = useState("AlJabri_Hotel_Guest");
  const [wifiPassword, setWifiPassword] = useState("AlJabri2026");
  const [qrSrc, setQrSrc] = useState("");

   useEffect(() => {
    async function checkGuestAndLoadWifi() {
      const token = localStorage.getItem("aljabri_guest_token");
      if (!token) {
        setIsGuest(false);
        setChecking(false);
        return;
      }

      try {
        // التحقق الفعلي من الخادم أن رمز الغرفة صالح ونشط ولم ينتهِ
        const verifyRes = await fetch(`${API}/guest/rooms/${token}`, {
          headers: { Accept: "application/json" },
        });

        if (!verifyRes.ok) {
          localStorage.removeItem("aljabri_guest_token");
          setIsGuest(false);
          setChecking(false);
          return;
        }

        setIsGuest(true);
        setBackUrl(`/guest/${token}`);

        const wifiRes = await fetch(`${API}/wifi-settings`);
        const res = await wifiRes.json();
        const ssid = res?.ssid || "AlJabri_Hotel_Guest";
        const pass = res?.password || "AlJabri2026";
        setNetworkName(ssid);
        setWifiPassword(pass);

        const url = await QRCode.toDataURL(`WIFI:T:WPA;S:${ssid};P:${pass};;`, {
          width: 180,
          margin: 1,
        });
        if (url) setQrSrc(url);
      } catch {
        setIsGuest(false);
      } finally {
        setChecking(false);
      }
    }

    checkGuestAndLoadWifi();
  }, []);



  function copyPassword() {
    navigator.clipboard.writeText(wifiPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <main className="service-page" dir={isRtl ? "rtl" : "ltr"}>
      <div className="service-page-header">
        <span className="section-label">FREE HIGH-SPEED WI-FI</span>
        <h1>{t("wifiPageTitle")}</h1>
        <p>{t("wifiPageDesc")}.</p>
      </div>

      {!checking && !isGuest ? (
        <div
          style={{
            maxWidth: 500,
            margin: "30px auto",
            padding: 32,
            background: "#fff",
            borderRadius: 16,
            border: "1px solid #e4d7c0",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔒</div>
          <h3 style={{ color: "#172b35", marginBottom: 10 }}>
            {t("wifiGuestOnlyTitle")}
          </h3>
          <p style={{ color: "#5c6b70", fontSize: 14, lineHeight: 1.7, marginBottom: 22 }}>
            {t("wifiGuestOnlyDesc")}
          </p>

          <Link
            href="/"
            style={{
              display: "inline-block",
              padding: "11px 28px",
              background: "#172b35",
              color: "#fff",
              borderRadius: 8,
              textDecoration: "none",
              fontWeight: "bold",
              fontSize: 14,
            }}
          >
            {isRtl ? "← " : "→ "}
            {t("backToHome")}
          </Link>
        </div>
      ) : (
        !checking && (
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
            <div
              style={{
                width: 180,
                height: 180,
                margin: "0 auto 20px",
                padding: 10,
                background: "#f8f6f1",
                borderRadius: 12,
                border: "1px dashed #c5a46d",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={qrSrc ||"/images/QRwifi.jpg"}
                alt="Wi-Fi QR Code"
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </div>

            <p style={{ fontSize: 13, color: "#68767a", marginBottom: 20 }}>
              {t("wifiScanHint")}
            </p>

            <div
              style={{
                textAlign: isRtl ? "right" : "left",
                background: "#f7f5f0",
                padding: 16,
                borderRadius: 10,
                marginBottom: 18,
              }}
            >
              <p style={{ margin: "0 0 10px", color: "#172b35" }}>
                <strong>{t("wifiSsidLabel")}</strong>{" "}
                <span dir="ltr" style={{ color: "#b88a43", fontWeight: "bold" }}>
                  {networkName}
                </span>
              </p>
              <p style={{ margin: 0, color: "#172b35" }}>
                <strong>{t("wifiPassLabel")}</strong>{" "}
                <span dir="ltr" style={{ color: "#b88a43", fontWeight: "bold" }}>
                  {wifiPassword}
                </span>
              </p>
            </div>

            <button
              onClick={copyPassword}
              className="service-submit"
              style={{ width: "100%", cursor: "pointer" }}
            >
              {copied ? t("wifiCopiedBtn") : t("wifiCopyBtn")}
            </button>

            <div
              style={{
                marginTop: 22,
                textAlign: isRtl ? "right" : "left",
                fontSize: 13,
                color: "#5c6b70",
                borderTop: "1px solid #eee",
                paddingTop: 15,
              }}
            >
              <strong style={{ color: "#172b35", display: "block", marginBottom: 6 }}>
                {t("wifiGuideTitle")}
              </strong>
              <p style={{ margin: "4px 0" }}>{t("wifiGuide1")}</p>
              <p style={{ margin: "4px 0" }}>{t("wifiGuide2")}</p>
              <p style={{ margin: "4px 0" }}>{t("wifiGuide3")}</p>
            </div>

            <div style={{ marginTop: 22 }}>
              <Link
                href={backUrl}
                style={{
                  display: "inline-block",
                  padding: "10px 26px",
                  background: "#f3efe6",
                  color: "#172b35",
                  border: "1px solid #d8c7a8",
                  borderRadius: 8,
                  textDecoration: "none",
                  fontWeight: "bold",
                  fontSize: 14,
                }}
              >
                {isRtl ? "← " : "→ "}
                {t("back")}
              </Link>
            </div>
          </div>
        )
      )}
    </main>
  );
}
