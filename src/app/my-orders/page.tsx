"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [guestUrl, setGuestUrl] = useState("/");

  async function loadOrders() {
    setLoading(true);
    const savedOrders = JSON.parse(
      localStorage.getItem("granada_guest_orders") || "[]"
    );

    const results = await Promise.all(
      savedOrders.map(async (saved: any) => {
        try {
          const response = await fetch(
            `${API}/guest/orders/${saved.order_number}`,
            {
              headers: {
                Accept: "application/json",
                "X-Guest-Token": saved.tracking_token,
              },
            }
          );

          const data = await response.json();
          if (!response.ok) return null;

          return {
            ...saved,
            ...data.order,
          };
        } catch {
          return null;
        }
      })
    );

    setOrders(results.filter(Boolean));
    setLoading(false);
  }

  useEffect(() => {
    const token = localStorage.getItem("granada_guest_token");
    if (token) {
      setGuestUrl(`/guest/${token}`);
    }
    loadOrders();
  }, []);

  const statusConfig: Record<string, { label: string; bg: string; color: string }> = {
    new: { label: "جديد", bg: "#fef3c7", color: "#b45309" },
    processing: { label: "قيد التنفيذ", bg: "#dbeafe", color: "#1d4ed8" },
    completed: { label: "مكتمل", bg: "#dcfce7", color: "#15803d" },
    cancelled: { label: "ملغي", bg: "#fee2e2", color: "#b91c1c" },
  };

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        paddingTop: 115,
        paddingBottom: 70,
        paddingLeft: 20,
        paddingRight: 20,
        background: "#f7f5f0",
        color: "#26373d",
      }}
    >
      <main style={{ maxWidth: 880, margin: "0 auto" }}>
        {/* رأس الصفحة */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 15,
            background: "#fff",
            padding: "22px 26px",
            borderRadius: 14,
            border: "1px solid #e4d7c0",
            marginBottom: 24,
          }}
        >
          <div>
            <h1 style={{ color: "#172b35", margin: "0 0 6px", fontSize: 24 }}>
              طلباتي
            </h1>
            <p style={{ margin: 0, color: "#68767a", fontSize: 14 }}>
              تابع طلباتك وحالة تنفيذها مباشرة من فريق فندق غرناطة.
            </p>
          </div>

          <button
            onClick={loadOrders}
            style={{
              background: "#172b35",
              color: "#fff",
              padding: "10px 20px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontWeight: "bold",
              fontSize: 14,
            }}
          >
            تحديث الحالة ↻
          </button>
        </div>

        {loading && (
          <p style={{ textAlign: "center", padding: 30, color: "#172b35" }}>
            جارٍ تحميل طلباتك...
          </p>
        )}

        {!loading && orders.length === 0 && (
          <div
            style={{
              background: "#fff",
              padding: 40,
              borderRadius: 14,
              border: "1px solid #e4d7c0",
              textAlign: "center",
            }}
          >
            <h3 style={{ color: "#172b35", marginBottom: 8 }}>
              لا توجد طلبات حتى الآن
            </h3>
            <p style={{ color: "#68767a", marginBottom: 22 }}>
              يمكنك تصفح خدمات الفندق وإرسال طلبك في أي وقت.
            </p>

            <Link
              href={guestUrl}
              style={{
                display: "inline-block",
                padding: "10px 24px",
                background: "#b88a43",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
                fontWeight: "bold",
              }}
            >
              العودة للخدمات
            </Link>
          </div>
        )}

        {/* بطاقات الطلبات */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {orders.map((order: any) => {
            const st = statusConfig[order.status] || {
              label: order.status,
              bg: "#f3f4f6",
              color: "#374151",
            };
            const isFree = Number(order.total_amount) === 0;

            return (
              <div
                key={order.order_number}
                style={{
                  background: "#fff",
                  padding: "22px 26px",
                  borderRadius: 14,
                  border: "1px solid #e4d7c0",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
                }}
              >
                {/* الصف العلوي: رقم الطلب + شارة الحالة */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 10,
                    paddingBottom: 14,
                    marginBottom: 14,
                    borderBottom: "1px solid #f0ece1",
                  }}
                >
                  <div>
                    <span style={{ fontSize: 12, color: "#8a9392" }}>
                      رقم الطلب
                    </span>
                    <h3
                      dir="ltr"
                      style={{
                        margin: "2px 0 0",
                        color: "#172b35",
                        fontSize: 17,
                      }}
                    >
                      {order.order_number}
                    </h3>
                  </div>

                  <span
                    style={{
                      background: st.bg,
                      color: st.color,
                      padding: "6px 14px",
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: "bold",
                    }}
                  >
                    {st.label}
                  </span>
                </div>

                {/* تفاصيل الغرفة والتوقيت */}
                <div
                  style={{
                    display: "flex",
                    gap: 24,
                    flexWrap: "wrap",
                    fontSize: 14,
                    color: "#5c6b70",
                    marginBottom: 14,
                  }}
                >
                  <span>
                    <strong style={{ color: "#172b35" }}>الغرفة:</strong>{" "}
                    {order.room_number || order.room?.room_number}
                  </span>
                  <span>
                    <strong style={{ color: "#172b35" }}>التوقيت:</strong>{" "}
                    {order.created_at
                      ? new Date(order.created_at).toLocaleString("ar-SA")
                      : "—"}
                  </span>
                </div>

                {/* قائمة الأصناف */}
                <div
                  style={{
                    background: "#faf8f4",
                    padding: "12px 16px",
                    borderRadius: 10,
                    marginBottom: 14,
                  }}
                >
                  {order.items?.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "5px 0",
                        fontSize: 14,
                        color: "#172b35",
                      }}
                    >
                         <span>{item.product_name}</span>
                      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                        <span style={{ fontSize: 13, color: Number(item.unit_price) === 0 ? "#16a34a" : "#68767a" }}>
                          {Number(item.unit_price) === 0 ? "مجاناً" : `${item.unit_price} ر.س`}
                        </span>
                        <strong style={{ color: "#b88a43" }}>
                          × {item.quantity}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>

                {/* الإجمالي أو مجانية الخدمة */}
                <div style={{ textAlign: "left", fontSize: 15 }}>
                  {isFree ? (
                    <span style={{ color: "#16a34a", fontWeight: "bold" }}>
                      ✓ خدمة غرفة مجانية
                    </span>
                  ) : (
                    <strong style={{ color: "#172b35" }}>
                      الإجمالي:{" "}
                      <span style={{ color: "#b88a43" }}>
                        {order.total_amount} ر.س
                      </span>
                    </strong>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* زر العودة */}
        {orders.length > 0 && (
          <div style={{ marginTop: 28, textAlign: "center" }}>
            <Link
              href={guestUrl}
              style={{
                display: "inline-block",
                padding: "11px 28px",
                background: "#b88a43",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
                fontWeight: "bold",
                fontSize: 14,
              }}
            >
              ← العودة إلى خدمات الغرفة
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
