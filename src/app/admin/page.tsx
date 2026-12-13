"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function AdminPage() {
  const [reportDate, setReportDate] = useState("");
  const [reportToDate, setReportToDate] = useState("");

  const [token, setToken] = useState("");
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [section, setSection] = useState("الرئيسية");

  const [orders, setOrders] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);

  const [qrImage, setQrImage] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [qrRoom, setQrRoom] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [newRoomNum, setNewRoomNum] = useState("");
  const [newRoomFloor, setNewRoomFloor] = useState("");

  const [newProdCat, setNewProdCat] = useState("");
  const [newProdNameAr, setNewProdNameAr] = useState("");
  const [newProdNameEn, setNewProdNameEn] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");

  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPass, setStaffPass] = useState("");
  const [staffRole, setStaffRole] = useState("receptionist");

  const [wifiSsid, setWifiSsid] = useState("AlJabri_Hotel_Guest");
  const [wifiPass, setWifiPass] = useState("AlJabri2026");


  async function request(path: string, options: RequestInit = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "حدث خطأ في الاتصال");
    }
    return result;
  }

  /*جلب البيانات وعمليات الغرف و QR من بداية دالة (loadDashboard) */
  async function loadDashboard(currentToken = token) {
    if (!currentToken) return;
    const headers = {
      Accept: "application/json",
      Authorization: `Bearer ${currentToken}`,
    };

    /*لجلب بيانات الواي فاي*/
    fetch(`${API}/wifi-settings`).then((r) => r.json()).then((w) => {
      if (w?.ssid) setWifiSsid(w.ssid);
      if (w?.password) setWifiPass(w.password);
    }).catch(() => { });


    const meRes = await fetch(`${API}/admin/me`, { headers });
    if (meRes.status === 401 || meRes.status === 403) {
      throw new Error("انتهت جلسة الدخول أو لا تملكين صلاحية الإدارة");
    }
    const meResult = await meRes.json();
    const currentUser = meResult.user || meResult.data || meResult;
    setUser(currentUser);

    const isSuperAdmin = currentUser?.role === "admin";

    const [orderData, roomData, serviceData, userData] = await Promise.all([
      fetch(`${API}/admin/orders`, { headers }),
      fetch(`${API}/admin/rooms`, { headers }),
      fetch(`${API}/admin/services`, { headers }),
      isSuperAdmin ? fetch(`${API}/admin/users`, { headers }) : Promise.resolve(null),
    ]);

    const [orderResult, roomResult, serviceResult, userResult] = await Promise.all([
      orderData.ok ? orderData.json() : { data: [] },
      roomData.ok ? roomData.json() : { data: [] },
      serviceData.ok ? serviceData.json() : { data: [] },
      userData && userData.ok ? userData.json() : { data: [] },
    ]);

    setOrders(orderResult.data?.data || orderResult.data || []);
    setRooms(roomResult.data?.data || roomResult.data || []);
    setServices(serviceResult.data?.data || serviceResult.data || []);
    setStaff(userResult.data || []);
  }

  async function generateRoomQR(room: any) {
    setQrLoading(true);
    setQrImage("");
    setQrUrl("");
    try {
      const result = await request(`/admin/rooms/${room.id}/qr`, { method: "POST" });
      const image = await QRCode.toDataURL(result.qr_url, { width: 280, margin: 2 });
      setQrImage(image);
      setQrUrl(result.qr_url);
      setQrRoom(room.room_number);
      await loadDashboard();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setQrLoading(false);
    }
  }

  async function updateRoomStatus(roomId: number, operational_status: string) {
    try {
      await request(`/admin/rooms/${roomId}`, {
        method: "PUT",
        body: JSON.stringify({ operational_status }),
      });
      await loadDashboard();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function addRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!newRoomNum) return;
    try {
      await request("/admin/rooms", {
        method: "POST",
        body: JSON.stringify({ room_number: newRoomNum, floor: newRoomFloor }),
      });
      setNewRoomNum("");
      setNewRoomFloor("");
      await loadDashboard();
      alert("تمت إضافة الغرفة بنجاح");
    } catch (err: any) {
      alert(err.message);
    }
  }

  /*تسجيل الدخول والخروج، تحديث الطلبات، وإدارة الخدمات والأسعار */
  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok || !result.token) {
        throw new Error(result.message || "بيانات الدخول غير صحيحة");
      }
      localStorage.setItem("aljabri_admin_token", result.token);
      setToken(result.token);
      await loadDashboard(result.token);
    } catch (err: any) {
      setError(err.message || "تعذر تسجيل الدخول");
      localStorage.removeItem("aljabri_admin_token");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await request("/admin/logout", { method: "POST" });
    } catch { }
    localStorage.removeItem("aljabri_admin_token");
    setToken("");
    setUser(null);
    setOrders([]);
    setRooms([]);
    setServices([]);
    setStaff([]);
  }

  async function changeStatus(id: number, status: string) {
    try {
      await request(`/admin/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadDashboard();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function toggleServiceStatus(service: any) {
    try {
      await request(`/admin/services/${service.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_active: !service.is_active }),
      });
      await loadDashboard();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function updateProductPrice(productId: number, price: string) {
    try {
      await request(`/admin/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify({ price: Number(price) }),
      });
      await loadDashboard();
      alert("تم تحديث السعر بنجاح");
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function addNewProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newProdCat || !newProdNameAr) return;
    try {
      await request("/admin/products", {
        method: "POST",
        body: JSON.stringify({
          category_id: Number(newProdCat),
          price: Number(newProdPrice || 0),
          translations: {
            ar: { name: newProdNameAr },
            en: { name: newProdNameEn || newProdNameAr },
          },
        }),
      });
      setNewProdNameAr("");
      setNewProdNameEn("");
      setNewProdPrice("");
      await loadDashboard();
      alert("تمت إضافة الصنف بنجاح");
    } catch (err: any) {
      alert(err.message);
    }
  }

  /*إدارة الموظفين، تصدير التقارير CSV، والتحديث التلقائي (useEffect) */

  async function addStaffUser(e: React.FormEvent) {
    e.preventDefault();
    try {
      await request("/admin/users", {
        method: "POST",
        body: JSON.stringify({ name: staffName, email: staffEmail, password: staffPass, role: staffRole }),
      });
      setStaffName("");
      setStaffEmail("");
      setStaffPass("");
      await loadDashboard();
      alert("تم إنشاء حساب الموظف بنجاح");
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function toggleUserStatus(u: any) {
    try {
      await request(`/admin/users/${u.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_active: !u.is_active }),
      });
      await loadDashboard();
    } catch (err: any) {
      alert(err.message);
    }
  }



  useEffect(() => {
    const savedToken = token || localStorage.getItem("aljabri_admin_token") || "";
    if (!savedToken) return;

    if (!token) {
      setToken(savedToken);
    }

    loadDashboard(savedToken).catch(() => {
      localStorage.removeItem("aljabri_admin_token");
      setToken("");
    });

    const interval = setInterval(() => {
      loadDashboard(savedToken).catch(() => { });
    }, 20000);

    return () => clearInterval(interval);
  }, [token]);

  /* تعريف الأدوار الأربعة، الإحصائيات، وواجهة تسجيل الدخول */

  const roleLabels: Record<string, string> = {
    admin: "مدير النظام / المدير العام",
    receptionist: "موظف الاستقبال والحجوزات",
    housekeeping: "مشرف التدبير المنزلي",
    maintenance: "مسؤول الصيانة",
  };

  const roomStatusLabels: Record<string, { text: string; bg: string; color: string }> = {
    available: { text: "● متاحة وجاهزة", bg: "#dcfce7", color: "#15803d" },
    occupied: { text: "● مشغولة بنزيل", bg: "#dbeafe", color: "#1d4ed8" },
    needs_cleaning: { text: "● تحتاج تنظيف", bg: "#fef3c7", color: "#b45309" },
    maintenance: { text: "● تحت الصيانة (خارج الخدمة)", bg: "#fee2e2", color: "#b91c1c" },
  };

  const isAdmin = user?.role === "admin";
  const isReception = user?.role === "receptionist";
  const isHousekeeping = user?.role === "housekeeping";
  const isMaintenance = user?.role === "maintenance";

  function isItemForRole(item: any, role: string) {
    if (role === "admin" || role === "receptionist") return true;

    const serviceSlug = item.product?.category?.service?.slug || "";
    const sku = item.product?.sku || "";
    const name = (item.product_name || "").toLowerCase();

    if (role === "maintenance") {
      return sku === "HOTEL-002" || name.includes("صيانة") || name.includes("maintenance");
    }

    if (role === "housekeeping") {
      return (
        serviceSlug === "room-service" ||
        name.includes("تنظيف") ||
        name.includes("تعقيم") ||
        name.includes("مناشف")
      );
    }

    return true;
  }

  const visibleOrders = orders.filter((order) =>
    (order.items || []).some((item: any) => isItemForRole(item, user?.role))
  );



  const completedOrders = orders.filter((o) => o.status === "completed" && o.created_at && o.updated_at);
  const avgMinutes =
    completedOrders.length > 0
      ? Math.round(
        completedOrders.reduce(
          (acc, o) => acc + Math.max(1, (new Date(o.updated_at).getTime() - new Date(o.created_at).getTime()) / 60000),
          0
        ) / completedOrders.length
      )
      : 0;

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const newOrdersCount = visibleOrders.filter((o) => o.status === "new").length;

  const stats = isAdmin
    ? [
      { title: "إجمالي الطلبات", value: orders.length },
      { title: "الطلبات الجديدة", value: newOrdersCount },
      { title: "متوسط وقت المعالجة", value: `${avgMinutes} دقيقة` },
      { title: "إجمالي المبيعات", value: `${totalRevenue.toFixed(2)} ر.س` },
    ]
    : [
      { title: "الطلبات الجديدة", value: newOrdersCount },
      { title: "قيد التنفيذ", value: visibleOrders.filter((o) => o.status === "processing").length },
      { title: "غرف تحتاج تنظيف", value: rooms.filter((r) => r.operational_status === "needs_cleaning").length },
      { title: "غرف تحت الصيانة", value: rooms.filter((r) => r.operational_status === "maintenance").length },
    ];

  const menu = [
    { name: "الرئيسية", allowed: true },
    { name: "الطلبات", allowed: true },
    { name: "الغرف", allowed: true },
    { name: "الخدمات والأسعار", allowed: isAdmin },
    { name: "الموظفين والصلاحيات", allowed: isAdmin },
    { name: "التقارير والإحصائيات", allowed: isAdmin },
  ].filter((m) => m.allowed);

  if (!token || !user) {
    return (
      <main className="admin-login">
        <form className="login-card" onSubmit={login}>

          <div className="login-logo">
            <img
              src="/images/logo.png"
              alt="شعار فندق الجابري"
              style={{ width: 75, height: 75, objectFit: "contain", margin: "0 auto" }}
            />
          </div>
          <h1>فندق الجابري</h1>
          <p>لوحة تحكم الإدارة والتشغيل</p>
          <label>البريد الإلكتروني</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@aljabri.com" required />
          <label>كلمة المرور</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" required />
          {error && <div className="admin-error">{error}</div>}
          <button disabled={loading}>{loading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}</button>
        </form>
        <style jsx>{`
          .admin-login { min-height: 100vh; display: grid; place-items: center; background: #172b35; padding: 20px; direction: rtl; }
          .login-card { width: 100%; max-width: 420px; background: #fff; padding: 38px; border-radius: 18px; display: flex; flex-direction: column; gap: 14px; }
          .login-logo { text-align: center; color: #c5a46d; font-size: 48px; }
          h1, p { text-align: center; margin: 0; }
          h1 { color: #172b35; }
          p { color: #8a9392; margin-bottom: 15px; }
          label { color: #26373d; font-size: 14px; }
          input { padding: 13px; border: 1px solid #ddd; border-radius: 8px; font-size: 16px; }
          button { padding: 14px; background: #172b35; color: white; border: none; border-radius: 8px; cursor: pointer; margin-top: 10px; }
          button:disabled { opacity: 0.6; }
          .admin-error { color: #b42318; font-size: 14px; }
        `}</style>
      </main>
    );
  }

  /*الشريط الجانبي وأقسام «الرئيسية»، «الطلبات»، و «الغرف» */

  return (
    <main className="admin-layout" dir="rtl">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img
            src="/images/logo.png"
            alt="شعار فندق الجابري"
            style={{ width: 52, height: 52, objectFit: "contain", margin: "0 auto 6px" }}
          />
          <h2>فندق الجابري</h2>
          <small>إدارة الفندق</small>
        </div>
        <nav>
          {menu.map((item) => (
            <button key={item.name} className={section === item.name ? "active" : ""} onClick={() => setSection(item.name)}>
              <span>{item.name}</span>
              {item.name === "الطلبات" && newOrdersCount > 0 && <span className="nav-badge">{newOrdersCount}</span>}
            </button>
          ))}
        </nav>
        <button className="logout-button" onClick={logout}>↪ تسجيل الخروج</button>
      </aside>

      <section className="admin-content">
        <header className="admin-header">
          <div>
            <h1>{section}</h1>
            <p>مرحباً، {user.name}</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            {newOrdersCount > 0 && (
              <button className="alert-pill" onClick={() => setSection("الطلبات")}>
                🔔 تنبيه داخلي: {newOrdersCount} طلبات جديدة
              </button>
            )}
            <span className="admin-badge">{roleLabels[user.role] || user.role}</span>
          </div>
        </header>

        {section === "الرئيسية" && (
          <>
            <h2 className="section-title">ملخص التشغيل اليومي</h2>
            <div className="stats-grid">
              {stats.map((item) => (
                <div className="stat-card" key={item.title}>
                  <div>
                    <p>{item.title}</p>
                    <strong>{item.value}</strong>
                  </div>
                </div>
              ))}
            </div>
            <h2 className="section-title">أحدث الطلبات</h2>
            <OrdersTable
              orders={visibleOrders}
              changeStatus={changeStatus}
              hidePrices={!isAdmin}
              itemFilter={(item) => isItemForRole(item, user?.role)}
            />

          </>
        )}

        {section === "الطلبات" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 className="section-title" style={{ margin: 0 }}>إدارة طلبات النزلاء وتفاصيلها</h2>
              <button className="gold-btn" onClick={() => loadDashboard()}>تحديث القائمة ↻</button>
            </div>
            <OrdersTable
              orders={visibleOrders}
              changeStatus={changeStatus}
              hidePrices={!isAdmin}
              itemFilter={(item) => isItemForRole(item, user?.role)}
            />

          </>
        )}

        {section === "الغرف" && (
          <>
            {isAdmin && (
              <>
                <h2 className="section-title">إضافة غرفة جديدة</h2>
                <form className="inline-form" onSubmit={addRoom}>
                  <input placeholder="رقم الغرفة (مثال: 305)" value={newRoomNum} onChange={(e) => setNewRoomNum(e.target.value)} required />
                  <input placeholder="الطابق (مثال: 3)" value={newRoomFloor} onChange={(e) => setNewRoomFloor(e.target.value)} />
                  <button type="submit" className="navy-btn">+ إضافة غرفة</button>
                </form>
              </>
            )}

            {isReception && (
              <div style={{ marginBottom: 16 }}>
                <button
                  type="button"
                  className="navy-btn"
                  onClick={async () => {
                    const image = await QRCode.toDataURL(`WIFI:T:WPA;S:${wifiSsid};P:${wifiPass};;`, { width: 260, margin: 2 });
                    setQrImage(image);
                    setQrRoom(`شبكة الواي فاي (${wifiSsid})`);
                    setQrUrl("");
                  }}
                >
                  📶 عرض رمز QR لشبكة الواي فاي للنزيل
                </button>
              </div>
            )}



            <h2 className="section-title">إدارة حالات الغرف ورموز QR</h2>
            <p style={{ color: "#8a6a37", fontSize: 13, margin: "-10px 0 18px" }}>
              🕒 مواعيد الفندق المعتمدة: <strong>تسجيل الوصول الساعة 18:00</strong> | <strong>المغادرة الساعة 12:00</strong>
            </p>

            {qrImage && (
              <div className="qr-result">
                <h3>رمز QR للغرفة {qrRoom}</h3>
                <img src={qrImage} alt={`QR الغرفة ${qrRoom}`} />
                <p>امسح الرمز لفتح صفحة النزيل.</p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", margin: "12px 0" }}>
                  <a href={qrImage} download={`room-${qrRoom}-qr.png`} className="gold-btn">تحميل صورة QR</a>
                  <button className="navy-btn" onClick={() => setQrImage("")}>إغلاق</button>
                </div>
                <p dir="ltr" style={{ fontSize: 12, wordBreak: "break-all" }}>{qrUrl}</p>
              </div>
            )}

            <div className="data-grid">
              {rooms.map((room) => {
                const st = roomStatusLabels[room.operational_status] || roomStatusLabels.available;
                return (
                  <div className="data-card" key={room.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <h3 style={{ margin: 0 }}>🛏️ غرفة {room.room_number}</h3>
                      <span style={{ background: st.bg, color: st.color, padding: "4px 10px", borderRadius: 14, fontSize: 12, fontWeight: "bold" }}>
                        {st.text}
                      </span>
                    </div>
                    <p>الطابق: {room.floor || "غير محدد"}</p>

                    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
                      {(isAdmin || isReception) && (
                        <>
                          <button
                            className="gold-btn"
                            style={{
                              width: "100%",
                              /* لن يستطيع موظف الاستقبال تسكين نزيل في الغرفة إلا بعد أن يضغط مشرف التدبير المنزلي على ✓ تم التنظيف (الغرفة جاهزة) وتتحول حالتها إلى ● متاحة وجاهزة*/
                              opacity: room.operational_status === "maintenance" || room.operational_status === "needs_cleaning" ? 0.5 : 1,
                              cursor: room.operational_status === "maintenance" || room.operational_status === "needs_cleaning" ? "not-allowed" : "pointer",
                            }}
                            onClick={() => generateRoomQR(room)}
                            disabled={qrLoading || room.operational_status === "maintenance"}
                          >
                            تسجيل دخول (Check-in) وإنشاء QR
                          </button>
                          <button
                            className="navy-btn"
                            style={{ width: "100%" }}
                            onClick={() => updateRoomStatus(room.id, "needs_cleaning")}
                          >
                            تسجيل خروج (Check-out) ← للتنظيف
                          </button>
                        </>
                      )}

                      {(isAdmin || isHousekeeping) && room.operational_status === "needs_cleaning" && (
                        <button
                          style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#dcfce7", color: "#15803d", fontWeight: "bold", cursor: "pointer" }}
                          onClick={() => updateRoomStatus(room.id, "available")}
                        >
                          ✓ تم التنظيف (الغرفة جاهزة)
                        </button>
                      )}

                      {(isAdmin || isMaintenance) && (
                        room.operational_status === "maintenance" ? (
                          <button
                            style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#dcfce7", color: "#15803d", fontWeight: "bold", cursor: "pointer" }}
                            onClick={() => updateRoomStatus(room.id, "available")}
                          >
                            ✓ تم الإصلاح (إعادة للخدمة)
                          </button>
                        ) : (
                          <button
                            style={{ padding: "8px 12px", borderRadius: 8, border: "none", background: "#fee2e2", color: "#b91c1c", fontWeight: "bold", cursor: "pointer" }}
                            onClick={() => updateRoomStatus(room.id, "maintenance")}
                          >
                            ⚠️ وضع تحت الصيانة (خارج الخدمة)
                          </button>
                        )
                      )}

                      {isAdmin && (
                        <button
                          style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #fecaca", background: "#fff", color: "#b91c1c", fontSize: 12, cursor: "pointer" }}
                          onClick={async () => {
                            if (!confirm(`هل أنت متأكد من حذف غرفة ${room.room_number}؟`)) return;
                            await request(`/admin/rooms/${room.id}`, { method: "DELETE" });
                            await loadDashboard();
                          }}
                        >
                          🗑 حذف الغرفة
                        </button>
                      )}

                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* قسم «الخدمات والأسعار» الخاص بالمدير العام */}

        {section === "الخدمات والأسعار" && isAdmin && (
          <>
            <h2 className="section-title">إضافة صنف أو خدمة جديدة</h2>
            <form className="inline-form" onSubmit={addNewProduct}>
              <select value={newProdCat} onChange={(e) => setNewProdCat(e.target.value)} required>
                <option value="">اختر القسم / الفئة...</option>
                {services.map((s) =>
                  (s.categories || []).map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {(typeof s.name === "object" ? s.name.ar : s.name)} - {(typeof c.name === "object" ? c.name.ar : c.name)}
                    </option>
                  ))
                )}
              </select>
              <input placeholder="اسم الصنف بالعربية" value={newProdNameAr} onChange={(e) => setNewProdNameAr(e.target.value)} required />
              <input placeholder="الاسم بالإنجليزية" value={newProdNameEn} onChange={(e) => setNewProdNameEn(e.target.value)} />
              <input type="number" placeholder="السعر (0 للمجاني)" value={newProdPrice} onChange={(e) => setNewProdPrice(e.target.value)} />
              <button type="submit" className="navy-btn">+ إضافة الصنف</button>
            </form>

            <h2 className="section-title">خدمات الفندق والأسعار</h2>
            <div className="data-grid">
              {services.map((service) => (
                <div className="data-card" key={service.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid #f0eee9" }}>
                    <h3 style={{ margin: 0 }}>{typeof service.name === "object" ? service.name.ar || service.slug : service.name}</h3>
                    <button
                      onClick={() => toggleServiceStatus(service)}
                      style={{
                        padding: "6px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12,
                        background: service.is_active ? "#fee2e2" : "#dcfce7",
                        color: service.is_active ? "#b91c1c" : "#15803d",
                      }}
                    >
                      {service.is_active ? "إيقاف الخدمة" : "تفعيل الخدمة"}

                      {service.slug === "wifi" && (
                        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                          <label style={{ fontSize: 13, color: "#5c6b70" }}>
                            اسم الشبكة (SSID):
                            <input
                              value={wifiSsid}
                              onChange={(e) => setWifiSsid(e.target.value)}
                              style={{ width: "100%", marginTop: 4, padding: "8px 10px", border: "1px solid #ddd", borderRadius: 6 }}
                            />
                          </label>
                          <label style={{ fontSize: 13, color: "#5c6b70" }}>
                            كلمة المرور الحالية:
                            <input
                              value={wifiPass}
                              onChange={(e) => setWifiPass(e.target.value)}
                              style={{ width: "100%", marginTop: 4, padding: "8px 10px", border: "1px solid #ddd", borderRadius: 6 }}
                            />
                          </label>
                          <button
                            type="button"
                            className="gold-btn"
                            style={{ marginTop: 4 }}
                            onClick={async () => {
                              await request("/admin/wifi-settings", {
                                method: "PUT",
                                body: JSON.stringify({ ssid: wifiSsid, password: wifiPass }),
                              });
                              alert("تم تحديث كلمة مرور الواي فاي ورمز QR تلقائياً!");
                            }}
                          >
                            حفظ وتحديث QR
                          </button>
                        </div>
                      )}

                    </button>
                  </div>

                  {(service.categories || []).map((cat: any) => (
                    <div key={cat.id} style={{ marginTop: 14 }}>
                      <strong style={{ fontSize: 13, color: "#8a6a37" }}>{typeof cat.name === "object" ? cat.name.ar : cat.name}</strong>
                      {(cat.products || []).map((prod: any) => {
                        const arName = prod.translations?.find((t: any) => t.locale === "ar")?.name || prod.sku;
                        return (
                          <div key={prod.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px dashed #eee", fontSize: 13 }}>
                            <span>{arName}</span>
                            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                              <input type="number" defaultValue={prod.price} id={`price-${prod.id}`} style={{ width: 65, padding: "4px 6px", border: "1px solid #ddd", borderRadius: 5 }} />
                              <button
                                className="navy-btn"
                                style={{ padding: "4px 8px", fontSize: 11 }}
                                onClick={() => {
                                  const el = document.getElementById(`price-${prod.id}`) as HTMLInputElement;
                                  updateProductPrice(prod.id, el.value);
                                }}
                              >
                                حفظ
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
        {/* قسم «الموظفين والصلاحيات» وقسم «التقارير والإحصائيات»*/}

        {section === "الموظفين والصلاحيات" && isAdmin && (
          <>
            <h2 className="section-title">إضافة حساب موظف وتحديد دوره</h2>
            <form className="inline-form" onSubmit={addStaffUser}>
              <input placeholder="اسم الموظف" value={staffName} onChange={(e) => setStaffName(e.target.value)} required />
              <input type="email" placeholder="البريد الإلكتروني" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} required />
              <input type="password" placeholder="كلمة المرور" value={staffPass} onChange={(e) => setStaffPass(e.target.value)} required />
              <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)}>
                <option value="receptionist">موظف الاستقبال والحجوزات</option>
                <option value="housekeeping">مشرف التدبير المنزلي</option>
                <option value="maintenance">مسؤول الصيانة</option>
                <option value="admin">مدير النظام / المدير العام</option>
              </select>
              <button type="submit" className="navy-btn">+ إضافة موظف</button>
            </form>

            <h2 className="section-title">قائمة طاقم الفندق والصلاحيات</h2>
            <div className="orders-table-wrap">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>البريد الإلكتروني</th>
                    <th>الدور الوظيفي</th>
                    <th>حالة الحساب</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>{roleLabels[u.role] || u.role}</td>
                      <td style={{ color: u.is_active ? "#16a34a" : "#dc2626", fontWeight: "bold" }}>
                        {u.is_active ? "نشط" : "موقوف"}
                      </td>
                      <td>
                        {u.id === user.id ? (
                          <span style={{ color: "#8a9392", fontSize: 12 }}>حسابك الحالي</span>
                        ) : (
                          <button
                            className="gold-btn"
                            style={{ padding: "6px 12px", fontSize: 12 }}
                            onClick={() => toggleUserStatus(u)}
                          >
                            {u.is_active ? "إيقاف الحساب" : "تفعيل الحساب"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === "التقارير والإحصائيات" && isAdmin && (() => {
          const filteredReportOrders = orders.filter((o) => {
            const d = o.created_at ? o.created_at.slice(0, 10) : "";
            if (reportDate && d < reportDate) return false;
            if (reportToDate && d > reportToDate) return false;
            return true;
          });

          const reportRevenue = filteredReportOrders
            .filter((o) => o.status !== "cancelled")
            .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

          return (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
                <h2 className="section-title" style={{ margin: 0 }}>التقارير المالية والتشغيلية</h2>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <label style={{ fontSize: 13 }}>
                    من:{" "}
                    <input
                      type="date"
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                      style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ddd" }}
                    />
                  </label>
                  <label style={{ fontSize: 13 }}>
                    إلى:{" "}
                    <input
                      type="date"
                      value={reportToDate}
                      onChange={(e) => setReportToDate(e.target.value)}
                      style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ddd" }}
                    />
                  </label>
                  {(reportDate || reportToDate) && (
                    <button
                      type="button"
                      className="gold-btn"
                      onClick={() => {
                        setReportDate("");
                        setReportToDate("");
                      }}
                    >
                      عرض الكل
                    </button>
                  )}
                  <button
                    className="navy-btn"
                    onClick={async () => {
                      const params = new URLSearchParams();
                      if (reportDate) params.set("from", reportDate);
                      if (reportToDate) params.set("to", reportToDate);
                      const qs = params.toString() ? `?${params.toString()}` : "";

                      const res = await fetch(`${API}/admin/reports/export${qs}`, {
                        headers: { Authorization: `Bearer ${token}` },
                      });
                      const blob = await res.blob();
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `aljabri-financial-report-${new Date().toISOString().slice(0, 10)}.csv`;
                      a.click();
                    }}
                  >
                    📥 تصدير التقرير المالي (CSV)
                  </button>
                </div>
              </div>

              <div className="stats-grid" style={{ marginBottom: 24 }}>
                <div className="stat-card"><div><p>إجمالي الطلبات (المحددة)</p><strong>{filteredReportOrders.length}</strong></div></div>
                <div className="stat-card"><div><p>الطلبات المكتملة</p><strong>{filteredReportOrders.filter((o) => o.status === "completed").length}</strong></div></div>
                <div className="stat-card"><div><p>متوسط وقت المعالجة</p><strong>{avgMinutes} دقيقة</strong></div></div>
                <div className="stat-card"><div><p>صافي المبيعات</p><strong>{reportRevenue.toFixed(2)} ر.س</strong></div></div>
              </div>

              <h3 className="section-title">معاينة الفواتير والأسعار التفصيلية</h3>
              <div className="orders-table-wrap">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>رقم الطلب</th>
                      <th>الغرفة</th>
                      <th>الأصناف والأسعار الإفرادية</th>
                      <th>الإجمالي</th>
                      <th>التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReportOrders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.order_number}</strong></td>
                        <td>غرفة {o.room?.room_number || "—"}</td>
                        <td>
                          {(o.items || []).map((item: any, idx: number) => (
                            <div key={idx}>
                              • {item.product_name} × {item.quantity}{" "}
                              <span style={{ color: "#8a6a37", fontSize: 12 }}>
                                ({Number(item.unit_price) === 0 ? "مجاناً" : `${item.unit_price} ر.س`})
                              </span>
                            </div>
                          ))}
                        </td>
                        <td><strong>{Number(o.total_amount).toFixed(2)} ر.س</strong></td>
                        <td dir="ltr">{o.created_at ? o.created_at.slice(0, 16).replace("T", " ") : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          );
        })()}


      </section>

      {/* التنسيقات <style jsx global> ومكون جدول الطلبات OrdersTable*/}

      <style jsx global>{`
        .admin-layout { min-height: 100vh; display: flex; background: #f5f5f2; color: #26373d; font-family: inherit; }
        .admin-sidebar { width: 245px; flex-shrink: 0; background: #172b35; color: white; padding: 25px 16px; display: flex; flex-direction: column; min-height: 100vh; }
        .admin-brand { text-align: center; padding: 12px 0 35px; border-bottom: 1px solid #ffffff20; }
        .admin-brand span { color: #c5a46d; font-size: 38px; }
        .admin-brand h2 { margin: 5px; color: #c5a46d; }
        .admin-brand small { color: #ddd; }
        .admin-sidebar nav { display: grid; gap: 9px; margin-top: 30px; }
        .admin-sidebar nav button { border: 0; padding: 14px; color: white; background: transparent; text-align: right; border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; font-size: 15px; }
        .admin-sidebar nav button.active, .admin-sidebar nav button:hover { background: #c5a46d; color: #172b35; }
        .nav-badge { background: #dc2626; color: white; padding: 2px 8px; border-radius: 12px; font-size: 11px; }
        .logout-button { margin-top: auto; background: #ffffff15; color: white; border: 0; padding: 14px; border-radius: 8px; cursor: pointer; }
        .admin-content { flex: 1; min-width: 0; padding: 30px; }
        .admin-header { display: flex; align-items: center; justify-content: space-between; gap: 15px; background: white; padding: 20px 25px; border-radius: 12px; margin-bottom: 30px; }
        .admin-header h1 { margin: 0 0 6px; color: #172b35; }
        .admin-header p { margin: 0; color: #8a9392; }
        .admin-badge { background: #f5eddf; color: #806338; padding: 10px 16px; border-radius: 20px; font-weight: bold; }
        .alert-pill { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; padding: 9px 14px; border-radius: 20px; font-size: 13px; font-weight: bold; cursor: pointer; }
        .section-title { font-size: 19px; margin: 25px 0 18px; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .stat-card, .data-card { background: white; padding: 22px; border-radius: 12px; border: 1px solid #eee; }
        .stat-card { display: flex; align-items: center; gap: 15px; }
        .stat-card p { margin: 0 0 8px; color: #8a9392; font-size: 14px; }
        .stat-card strong { font-size: 25px; color: #172b35; }
        .data-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .data-card h3 { color: #172b35; }
        .data-card p { color: #8a9392; }
        .inline-form { display: flex; gap: 10px; flex-wrap: wrap; background: white; padding: 16px; border-radius: 12px; margin-bottom: 20px; border: 1px solid #eee; }
        .inline-form input, .inline-form select { padding: 10px 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 13px; }
        .navy-btn { background: #172b35; color: white; border: none; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; text-decoration: none; }
        .gold-btn { background: #c5a46d; color: #172b35; border: none; padding: 9px 16px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: bold; text-decoration: none; }
        .qr-result { background: white; padding: 24px; border-radius: 12px; border: 1px solid #c5a46d; text-align: center; margin-bottom: 20px; max-width: 380px; }
        .orders-table-wrap { background: white; border-radius: 12px; overflow-x: auto; }
        .orders-table { width: 100%; border-collapse: collapse; min-width: 720px; }
        .orders-table th, .orders-table td { padding: 15px; text-align: right; border-bottom: 1px solid #eee; font-size: 14px; vertical-align: top; }
        .orders-table th { background: #f8f7f4; color: #172b35; }
        .orders-table select { padding: 8px; border: 1px solid #ddd; border-radius: 6px; }
        .empty-orders { padding: 30px; text-align: center; color: #888; }
        @media(max-width: 950px) {
          .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .data-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media(max-width: 650px) {
          .admin-layout { flex-direction: column; }
          .admin-sidebar { width: 100%; min-height: auto; padding: 12px; }
          .admin-brand { padding: 5px; }
          .admin-brand span { font-size: 25px; }
          .admin-sidebar nav { display: flex; overflow-x: auto; margin-top: 12px; }
          .admin-sidebar nav button { white-space: nowrap; }
          .logout-button { margin-top: 12px; }
          .admin-content { padding: 15px; }
          .stats-grid { gap: 10px; }
          .stat-card { padding: 13px; }
          .data-grid { grid-template-columns: 1fr; }
          .admin-header { padding: 15px; }
        }
      `}</style>
    </main>
  );
}

function OrdersTable({
  orders,
  changeStatus,
  hidePrices = false,
  itemFilter,
}: {
  orders: any[];
  changeStatus: (id: number, status: string) => void;
  hidePrices?: boolean;
  itemFilter?: (item: any) => boolean;
}) {
  const names: Record<string, string> = { new: "جديد", processing: "قيد التنفيذ", completed: "مكتمل", cancelled: "ملغي" };

  return (
    <div className="orders-table-wrap">
      {orders.length === 0 ? (
        <div className="empty-orders">لا توجد طلبات حتى الآن</div>
      ) : (
        <table className="orders-table">
          <thead>
            <tr>
              <th>رقم الطلب</th>
              <th>الغرفة</th>
              <th>تفاصيل الطلب والملاحظات</th>
              {!hidePrices && <th>الإجمالي</th>}
              <th>الحالة</th>
              <th>تحديث الحالة</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td><strong>{order.order_number}</strong></td>
                <td><strong style={{ color: "#8a6a37" }}>غرفة {order.room?.room_number || "—"}</strong></td>
                <td>
                  {(order.items || [])
                    .filter((item: any) => (itemFilter ? itemFilter(item) : true))
                    .map((item: any, idx: number) => (
                      <div key={idx}>• {item.product_name} × {item.quantity}</div>
                    ))}
                  {order.notes && (
                    <div style={{ marginTop: 6, color: "#b45309", fontSize: 13 }}>
                      📝 ملاحظة: {order.notes}
                    </div>
                  )}
                </td>
                {!hidePrices && <td>{Number(order.total_amount) === 0 ? "مجاني" : `${order.total_amount} ر.س`}</td>}
                <td>{names[order.status] || order.status}</td>
                <td>
                  <select value={order.status} onChange={(e) => changeStatus(order.id, e.target.value)}>
                    <option value="new">جديد</option>
                    <option value="processing">قيد التنفيذ</option>
                    <option value="completed">مكتمل</option>
                    <option value="cancelled">ملغي</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}




