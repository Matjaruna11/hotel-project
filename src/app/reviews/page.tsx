
import Link from "next/link";
export default function ReviewsPage() {
  return (
    <main className="service-page">
      <div className="service-page-header">
        <span className="section-label">YOUR OPINION MATTERS</span>

        <h1>رأيك يهمنا</h1>

        <p>
          نسعد بمعرفة تجربتك، فتقييمك يساعدنا على تحسين خدماتنا.
        </p>

        <a
          href="https://share.google/vSTPGXgugxhD3Q8sr"
          target="_blank"
          rel="noopener noreferrer"
          className="service-submit"
        >
          قيّم تجربتك معنا
        </a>
      </div>

            <div style={{ textAlign: "center", marginTop: 24 }}>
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
          ← العودة للرئيسية
        </Link>
      </div>

    </main>
  );
}