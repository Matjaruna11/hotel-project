"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../components/LanguageProvider";

const initialReviews = [
  { id: 1, name: "أحمد السلمي", room: "102", rating: 5, comment: "إقامة رائعة وخدمة غرف سريعة جداً عبر الباركود، شكراً لفريق فندق الجابري.", date: "2026-12-10" },
  { id: 2, name: "Sarah Al-Harbi", room: "205", rating: 5, comment: "Clean rooms, fast Wi-Fi, and very polite reception staff.", date: "2026-12-11" },
  { id: 3, name: "محمد العتيبي", room: "104", rating: 4, comment: "موقع ممتاز وقريب من الخدمات، والكافيه متميز.", date: "2026-12-12" },
];

export default function ReviewsPage() {
  const { t, language } = useLanguage();
  const isRtl = (language || "ar") === "ar";

  const [reviews, setReviews] = useState(initialReviews);
  const [guestName, setGuestName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("aljabri_guest_reviews");
    if (saved) {
      try {
        setReviews([...JSON.parse(saved), ...initialReviews]);
      } catch {}
    }
  }, []);

  function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;

    const newItem = {
      id: Date.now(),
      name: guestName.trim() || (isRtl ? "نزيل الفندق" : "Hotel Guest"),
      room: "—",
      rating,
      comment: comment.trim(),
      date: new Date().toISOString().slice(0, 10),
    };

    const existing = JSON.parse(localStorage.getItem("aljabri_guest_reviews") || "[]");
    localStorage.setItem("aljabri_guest_reviews", JSON.stringify([newItem, ...existing]));

    setReviews([newItem, ...reviews]);
    setGuestName("");
    setComment("");
    setRating(5);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  }

  return (
    <main className="service-page" dir={isRtl ? "rtl" : "ltr"}>
      <div className="service-page-header">
        <span className="section-label">YOUR OPINION MATTERS</span>
        <h1>{t("reviewsPageTitle")}</h1>
        <p>{t("reviewsPageDesc")}.</p>
      </div>

      {/* نموذج إضافة تقييم داخل الموقع */}
      <form
        onSubmit={handleAddReview}
        style={{
          maxWidth: 620,
          margin: "0 auto 30px",
          padding: 26,
          background: "#fff",
          borderRadius: 16,
          border: "1px solid #c5a46d",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <h3 style={{ margin: 0, color: "#172b35" }}>{t("reviewsCtaBtn")}</h3>

        <div style={{ display: "flex", gap: 8, fontSize: 26, cursor: "pointer" }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              onClick={() => setRating(star)}
              style={{ color: star <= rating ? "#c5a46d" : "#ddd" }}
            >
              ★
            </span>
          ))}
        </div>

        <input
          type="text"
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder={isRtl ? "الاسم (اختياري)" : "Name (Optional)"}
          style={{ padding: 11, borderRadius: 8, border: "1px solid #ddd" }}
        />

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={isRtl ? "اكتب ملاحظاتك وتجربتك في فندق الجابري..." : "Write your feedback about Al-Jabri Hotel..."}
          rows={3}
          required
          style={{ padding: 11, borderRadius: 8, border: "1px solid #ddd" }}
        />

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button type="submit" className="service-submit" style={{ border: "none", cursor: "pointer" }}>
            {t("send")}
          </button>

          <a
            href="https://maps.app.goo.gl/mNPYbSUGZ6uoNng47"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "12px 20px",
              borderRadius: 8,
              border: "1px solid #172b35",
              color: "#172b35",
              textDecoration: "none",
              fontWeight: "bold",
              fontSize: 14,
            }}
          >
            Google Maps ↗
          </a>
        </div>

        {submitted && (
          <p style={{ color: "#15803d", fontWeight: "bold", margin: 0 }}>
            ✓ {isRtl ? "شكراً لك! تم نشر تقييمك بنجاح." : "Thank you! Your review has been published."}
          </p>
        )}
      </form>

      {/* عرض تقييمات الإقامة */}
      <div style={{ maxWidth: 620, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>
        {reviews.map((rev) => (
          <div
            key={rev.id}
            style={{
              background: "#fff",
              padding: 20,
              borderRadius: 12,
              border: "1px solid #e4d7c0",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <strong style={{ color: "#172b35" }}>{rev.name}</strong>
              <span style={{ color: "#c5a46d", fontSize: 16 }}>
                {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
              </span>
            </div>
            <p style={{ margin: "0 0 8px", color: "#4b5a5f", fontSize: 14, lineHeight: 1.6 }}>
              {rev.comment}
            </p>
            <small style={{ color: "#8a9392" }}>{rev.date}</small>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 28 }}>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "10px 28px",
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
    </main>
  );
}
