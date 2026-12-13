"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "../../../components/LanguageProvider";
import { translations } from "../../../lib/translations";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const hotelDepartments = [
  { nameKey: "deptReception", ext: "0", phone: "+966120000001" },
  { nameKey: "deptRoomService", ext: "101", phone: "+966120000002" },
  { nameKey: "deptCafe", ext: "102", phone: "+966120000003" },
  { nameKey: "deptLaundry", ext: "103", phone: "+966120000004" },
  { nameKey: "deptMaintenance", ext: "104", phone: "+966120000005" },
];

export default function GuestPage({
  params,
}: {
  params: { token: string };
}) {
  const searchParams = useSearchParams();
  const { t, language } = useLanguage();
  const currentLang = language || "ar";
  const isRtl = currentLang === "ar";

  const [room, setRoom] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [serviceLoading, setServiceLoading] = useState(false);
  const [cart, setCart] = useState<Record<number, any>>({});
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [extending, setExtending] = useState(false);
  const [extendMsg, setExtendMsg] = useState("");


  useEffect(() => {
    async function verifyRoom() {
      try {
        const response = await fetch(
          `${API}/guest/rooms/${params.token}`,
          { headers: { Accept: "application/json" } }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            `${data.message || "Invalid room token"}`
          );
        }


        setRoom(data.room);
        if (data.expires_at) setExpiresAt(data.expires_at);

        localStorage.setItem("aljabri_guest_token", params.token);


        const servicesResponse = await fetch(`${API}/services`, {
          headers: { Accept: "application/json" },
        });

        const servicesData = await servicesResponse.json();

        if (servicesData.success) {
          setServices(servicesData.data);
        }

        const serviceSlug = searchParams.get("service");
        if (serviceSlug) {
          openService(serviceSlug);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    verifyRoom();
  }, [params.token, searchParams]);

  async function openService(slug: string) {
    setServiceLoading(true);
    setSelectedService(null);

    try {
      const response = await fetch(`${API}/services/${slug}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error("Failed to load service");
      }

      setSelectedService(result.data);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setServiceLoading(false);
    }
  }

  function addToCart(product: any, name: string) {
    setCart((prev) => ({
      ...prev,
      [product.id]: {
        product,
        name,
        quantity: (prev[product.id]?.quantity || 0) + 1,
      },
    }));
  }

  function changeQuantity(id: number, amount: number) {
    setCart((prev) => {
      const current = prev[id];
      if (!current) return prev;

      const newQuantity = current.quantity + amount;
      const updated = { ...prev };

      if (newQuantity <= 0) {
        delete updated[id];
      } else {
        updated[id] = { ...current, quantity: newQuantity };
      }

      return updated;
    });
  }

  async function submitOrder() {
    const items = Object.values(cart);

    if (items.length === 0) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API}/guest/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          room_token: params.token,
          locale: currentLang,
          notes,
          items: items.map((item: any) => ({
            product_id: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Error");
      }

      setOrderConfirmation(result);

      const savedOrders = JSON.parse(
        localStorage.getItem("aljabri_guest_orders") || "[]"
      );
      /*لعزل طلبات كل غرفة في صفحة طلباتي نحفظ room_token مع كل طلب  */
      const newOrder = {
        order_number: result.order.order_number,
        tracking_token: result.tracking_token,
        room_token: params.token,
        room_number: room?.room_number,
        created_at: result.order.created_at,
      };

      localStorage.setItem(
        "aljabri_guest_orders",
        JSON.stringify([newOrder, ...savedOrders])
      );

      setCart({});
      setNotes("");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  }
  if (loading) {
    return (
      <main dir={isRtl ? "rtl" : "ltr"} style={{ paddingTop: 120, textAlign: "center" }}>
        ...
      </main>
    );
  }

  if (error) {
    return (
      <main
        dir={isRtl ? "rtl" : "ltr"}
        style={{
          minHeight: "100vh",
          paddingTop: 130,
          paddingLeft: 20,
          paddingRight: 20,
          background: "#f7f5f0",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            maxWidth: 520,
            width: "100%",
            background: "#fff",
            padding: "36px 28px",
            borderRadius: 16,
            border: "1px solid #c5a46d",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
          }}
        >
          <div style={{ fontSize: 38, marginBottom: 10 }}>🕛</div>
          <h2 style={{ color: "#172b35", margin: "0 0 10px" }}>
            {isRtl ? "انتهت مدة الإقامة المحددة" : "Stay Period Ended"}
          </h2>
          <p style={{ color: "#5c6b70", fontSize: 15, lineHeight: 1.6, marginBottom: 22 }}>
            {error}
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={extending}
              onClick={async () => {
                setExtending(true);
                try {
                  const res = await fetch(`${API}/guest/rooms/${params.token}/extend`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({ nights: 1 }),
                  });
                  if (res.ok) {
                    window.location.reload();
                  } else {
                    alert(isRtl ? "يرجى مراجعة الاستقبال لتجديد الإقامة." : "Please contact reception.");
                  }
                } finally {
                  setExtending(false);
                }
              }}
              style={{
                padding: "11px 22px",
                background: "#b88a43",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: 14,
              }}
            >
              {extending ? "..." : isRtl ? "تمديد الإقامة (+1 ليلة)" : "Extend Stay (+1 Night)"}
            </button>

            <Link
              href="/"
              style={{
                padding: "11px 22px",
                background: "#172b35",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
                fontWeight: "bold",
                fontSize: 14,
              }}
            >
              {t("backToHome")}
            </Link>
          </div>
        </div>
      </main>
    );
  }


  return (
    <div style={{ background: "#f7f5f0", minHeight: "100vh", paddingTop: 110, paddingBottom: 70 }}>
      <main
        dir={isRtl ? "rtl" : "ltr"}
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "0 24px",
          textAlign: "center",
          color: "#26373d",
        }}
      >
        {/* بطاقة الترحيب ورقم الغرفة */}
        <div
          style={{
            background: "#fff",
            padding: "32px 24px",
            borderRadius: 16,
            border: "1px solid #e4d7c0",
            marginBottom: 35,
            boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
          }}
        >
          <span style={{ color: "#b88a43", fontSize: 13, letterSpacing: 1 }}>
            {t("hotelSub")} • SMART GUEST SERVICE
          </span>
          <h1 style={{ color: "#172b35", margin: "14px 0 12px", fontSize: 28, lineHeight: 1.4 }}>
            {t("welcome")}
          </h1>
          <h2 style={{ color: "#b88a43", margin: "0 0 22px", fontSize: 22, fontWeight: "bold" }}>
            {t("roomLabel")} {room?.room_number}
          </h2>

          {/* شريط مواعيد الإقامة وتنبيه التمديد المدمج بأناقة */}
          <div
            style={{
              maxWidth: 560,
              margin: "0 auto 20px",
              padding: "12px 18px",
              background: "#faf7f0",
              borderRadius: 12,
              border: "1px solid #e4d7c0",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              fontSize: 13,
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", gap: 18, flexWrap: "wrap", color: "#5c6b70" }}>
              <span>🕒 {isRtl ? "الوصول: 18:00" : "Check-in: 18:00"}</span>
              <span>•</span>
              <span>🕛 {isRtl ? "المغادرة: 12:00" : "Check-out: 12:00"}</span>
            </div>

            {expiresAt && (
              <div
                style={{
                  paddingTop: 10,
                  borderTop: "1px dashed #d8c7a8",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <span style={{ color: "#172b35" }}>
                  {isRtl ? "تنتهي إقامتك الحالية:" : "Stay valid until:"}{" "}
                  <strong dir="ltr" style={{ color: "#b88a43" }}>
                    {new Date(expiresAt).toLocaleString(isRtl ? "ar-SA" : "en-US", {
                      timeZone: "Asia/Riyadh",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </strong>
                </span>

                <button
                  type="button"
                  disabled={extending}
                  onClick={async () => {
                    setExtending(true);
                    try {
                      const res = await fetch(`${API}/guest/rooms/${params.token}/extend`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json", Accept: "application/json" },
                        body: JSON.stringify({ nights: 1 }),
                      });
                      const data = await res.json();
                      if (res.ok && data.expires_at) {
                        setExpiresAt(data.expires_at);
                        setExtendMsg(isRtl ? "✓ تم تجديد إقامتك وصلاحية الباركود بنجاح" : "✓ Stay & QR extended successfully");
                        setTimeout(() => setExtendMsg(""), 4000);
                      }
                    } finally {
                      setExtending(false);
                    }
                  }}
                  style={{
                    padding: "6px 14px",
                    background: "#fff",
                    color: "#172b35",
                    border: "1px solid #c5a46d",
                    borderRadius: 20,
                    cursor: "pointer",
                    fontWeight: "bold",
                    fontSize: 12,
                  }}
                >
                  {extending ? "..." : isRtl ? "تمديد الإقامة (+1 ليلة)" : "Extend Stay (+1 Night)"}
                </button>
              </div>
            )}

            {extendMsg && (
              <div style={{ color: "#15803d", fontWeight: "bold", fontSize: 12 }}>
                {extendMsg}
              </div>
            )}
          </div>

          <p style={{ color: "#5c6b70", marginBottom: 20 }}>
            {t("everythingDesc")}
          </p>
          <Link
            href="/my-orders"
            style={{
              display: "inline-block",
              padding: "10px 26px",
              background: "#172b35",
              color: "#fff",
              borderRadius: 8,
              textDecoration: "none",
              fontWeight: "bold",
              fontSize: 14,
            }}
          >
            {t("myOrders")}
          </Link>
        </div>

        {/* شبكة الخدمات الرئيسية */}
        <div
          id="services"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            textAlign: isRtl ? "right" : "left",
          }}
        >
          {services
            .filter((service) => service.slug !== "wifi")
            .map((service) => {
              const serviceName = service.name?.[currentLang] || service.name?.ar || "";
              const serviceDesc = service.description?.[currentLang] || service.description?.ar || "";
              const isSelected = selectedService?.id === service.id;

              return (
                <div
                  key={service.id}
                  style={{
                    padding: "22px",
                    border: isSelected ? "2px solid #b88a43" : "1px solid #e4d7c0",
                    borderRadius: "14px",
                    background: "#fff",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
                  }}
                >
                  <div>
                    {service.image && (
                      <img
                        src={service.image}
                        alt={serviceName}
                        style={{
                          width: "100%",
                          height: "130px",
                          objectFit: "cover",
                          borderRadius: 8,
                          marginBottom: 14,
                        }}
                      />
                    )}

                    <h3 style={{ color: "#172b35", marginBottom: 8, fontSize: 18 }}>
                      {serviceName}
                    </h3>
                    <p style={{ color: "#68767a", fontSize: 14, lineHeight: 1.5, marginBottom: 18 }}>
                      {serviceDesc}
                    </p>
                  </div>

                  <button
                    onClick={() => openService(service.slug)}
                    style={{
                      width: "100%",
                      padding: "10px 16px",
                      background: isSelected ? "#172b35" : "#b88a43",
                      color: "#fff",
                      border: "none",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontWeight: "bold",
                      fontSize: 14,
                    }}
                  >
                    {t("details")}
                  </button>
                </div>
              );
            })}
        </div>
        {serviceLoading && (
          <p style={{ marginTop: 30, color: "#172b35", fontWeight: "bold" }}>
            ...
          </p>
        )}

        {/* تفاصيل الخدمة المختارة والمنتجات */}
        {selectedService && (
          <div
            style={{
              marginTop: 40,
              padding: "28px",
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e4d7c0",
              textAlign: isRtl ? "right" : "left",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #eee",
                paddingBottom: 15,
                marginBottom: 20,
              }}
            >
              <h2 style={{ color: "#172b35", margin: 0 }}>
                {selectedService.name?.[currentLang] || selectedService.name?.ar}
              </h2>

              <button
                onClick={() => setSelectedService(null)}
                style={{
                  padding: "8px 16px",
                  background: "#f3efe6",
                  color: "#172b35",
                  border: "1px solid #d8c7a8",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: "bold",
                }}
              >
                {t("closeService")} ✕
              </button>
            </div>

            {selectedService.slug === "hotel-services" && (
              <div
                style={{
                  marginBottom: 28,
                  padding: 20,
                  background: "#f7f5f0",
                  borderRadius: 12,
                  border: "1px solid #c5a46d",
                }}
              >
                <h3 style={{ color: "#172b35", margin: "0 0 6px" }}>
                  📞 {t("directCallTitle")}
                </h3>
                <p style={{ color: "#68767a", fontSize: 13, margin: "0 0 16px" }}>
                  {t("directCallDesc")}
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: 12,
                  }}
                >
                  {hotelDepartments.map((dept) => (
                    <a
                      key={dept.ext}
                      href={`tel:${dept.phone}`}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px 14px",
                        background: "#fff",
                        borderRadius: 8,
                        border: "1px solid #d8c7a8",
                        textDecoration: "none",
                        color: "#172b35",
                      }}
                    >
                      <div>
                        <strong style={{ display: "block", fontSize: 14 }}>
                          {t(dept.nameKey as keyof typeof translations.ar)}
                        </strong>
                        <small style={{ color: "#8a9392" }}>
                          {t("extLabel")}: {dept.ext}
                        </small>
                      </div>
                      <span
                        style={{
                          background: "#172b35",
                          color: "#fff",
                          padding: "6px 12px",
                          borderRadius: 6,
                          fontSize: 12,
                          fontWeight: "bold",
                        }}
                      >
                        {t("callNow")} ☎
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selectedService.categories?.map((category: any) => (
              <div key={category.id} style={{ marginTop: 25 }}>
                <h3 style={{ color: "#b88a43", marginBottom: 15, fontSize: 18 }}>
                  {category.name?.[currentLang] || category.name?.ar}
                </h3>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
                    gap: 18,
                  }}
                >
                  {category.products?.map((product: any) => {
                    const translation =
                      product.translations?.find((item: any) => item.locale === currentLang) ||
                      product.translations?.find((item: any) => item.locale === "en") ||
                      product.translations?.find((item: any) => item.locale === "ar");

                    const productName = translation?.name || "Item";

                    return (
                      <div
                        key={product.id}
                        style={{
                          padding: 18,
                          border: "1px solid #e4d7c0",
                          borderRadius: 12,
                          background: "#fcfbf8",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        <div>
                          {product.image && (
                            <img
                              src={product.image}
                              alt={productName}
                              style={{
                                width: "100%",
                                height: 130,
                                objectFit: "cover",
                                borderRadius: 8,
                                marginBottom: 12,
                              }}
                            />
                          )}

                          <h4 style={{ color: "#172b35", margin: "0 0 6px", fontSize: 16 }}>
                            {productName}
                          </h4>

                          {translation?.description && (
                            <p style={{ color: "#68767a", fontSize: 13, margin: "0 0 12px" }}>
                              {translation.description}
                            </p>
                          )}
                        </div>

                        <div>
                          <strong style={{ color: "#b88a43", fontSize: 15 }}>
                            {Number(product.price) === 0
                              ? t("freeBadge")
                              : `${product.price} ${product.currency || "SAR"}`}
                          </strong>

                          <button
                            onClick={() => addToCart(product, productName)}
                            style={{
                              display: "block",
                              width: "100%",
                              marginTop: 12,
                              padding: "10px 14px",
                              background: "#172b35",
                              color: "white",
                              border: "none",
                              borderRadius: 8,
                              cursor: "pointer",
                              fontWeight: "bold",
                              fontSize: 14,
                            }}
                          >
                            {t("addToCart")} +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        {/* سلة الطلبات */}
        <div
          style={{
            marginTop: 40,
            padding: 28,
            background: "#fff",
            border: "1px solid #c5a46d",
            borderRadius: 16,
            textAlign: isRtl ? "right" : "left",
            boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
          }}
        >
          <h2 style={{ color: "#172b35", marginBottom: 15 }}>{t("cartTitle")} 🛒</h2>

          {Object.values(cart).length === 0 ? (
            <p style={{ color: "#68767a" }}>—</p>
          ) : (
            <>
              {Object.values(cart).map((item: any) => (
                <div
                  key={item.product.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 0",
                    borderBottom: "1px solid #eee",
                  }}
                >
                  <span style={{ fontWeight: "bold", color: "#172b35" }}>
                    {item.name}
                  </span>

                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button
                      onClick={() => changeQuantity(item.product.id, -1)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        background: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      −
                    </button>

                    <strong style={{ minWidth: 24, textAlign: "center" }}>
                      {item.quantity}
                    </strong>

                    <button
                      onClick={() => changeQuantity(item.product.id, 1)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        border: "1px solid #ccc",
                        background: "#fff",
                        cursor: "pointer",
                      }}
                    >
                      +
                    </button>
                  </div>

                  <strong style={{ color: "#b88a43" }}>
                    {(Number(item.product.price) * item.quantity).toFixed(2)} SAR
                  </strong>
                </div>
              ))}

              {(() => {
                const totalAmount = Object.values(cart).reduce(
                  (sum: number, item: any) => sum + Number(item.product.price) * item.quantity,
                  0
                );
                return totalAmount > 0 ? (
                  <h3 style={{ marginTop: 18, color: "#172b35" }}>
                    {t("total")}: {totalAmount.toFixed(2)} SAR
                  </h3>
                ) : (
                  <p style={{ marginTop: 14, color: "#16a34a", fontWeight: "bold" }}>
                    ✓ {t("freeService")}
                  </p>
                );
              })()}

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("notes")}
                style={{
                  width: "100%",
                  padding: 12,
                  marginTop: 12,
                  borderRadius: 8,
                  border: "1px solid #ddd",
                }}
              />

              <button
                onClick={submitOrder}
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: 14,
                  marginTop: 16,
                  background: "#172b35",
                  color: "white",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: 15,
                }}
              >
                {submitting ? t("sending") : t("send")}
              </button>
            </>
          )}
        </div>

        {orderConfirmation && (
          <div
            style={{
              marginTop: 25,
              padding: 25,
              background: "#e8f5e9",
              border: "1px solid #81c784",
              borderRadius: 12,
              textAlign: "center",
            }}
          >
            <h2 style={{ color: "#1b5e20" }}>✓</h2>
            <p>{t("orderNumberLabel")}:</p>
            <h3 style={{ margin: "8px 0", color: "#172b35" }} dir="ltr">
              {orderConfirmation.order?.order_number}
            </h3>
            <Link
              href="/my-orders"
              style={{
                display: "inline-block",
                marginTop: 12,
                padding: "9px 22px",
                background: "#172b35",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
                fontSize: 14,
              }}
            >
              {t("myOrders")}
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}




