"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0";

export default function AdminPage() {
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

  //حالات الغرف و QR
  const [qrImage, setQrImage] = useState("");
  const [qrUrl, setQrUrl] = useState("");
  const [qrRoom, setQrRoom] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const [newRoomNum, setNewRoomNum] = useState("");
  const [newRoomFloor, setNewRoomFloor] = useState("");

  // حالات إضافة منتج  او خدمة جديدة 
  const [newProdCat, setNewProdCat] = useState("");
  const [newProdNameAr, setNewProdNameAr] = useState("");
  const [newProdNameEn, setNewProdNameEn] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");

  // حالات إضافة موظف جديد
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPass, setStaffPass] = useState("");
  const [staffRole, setStaffRole] = useState("employee");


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

  async function loadDashboard(currentToken = token) {
    const headers = {
      Accept: "application/json",
      Authorization: `Bearer ${currentToken}`,
    };

    const [me, orderData, roomData, serviceData, userData] = await Promise.all([
      fetch(`${API}/admin/me`, { headers }),
      fetch(`${API}/admin/orders`, { headers }),
      fetch(`${API}/admin/rooms`, { headers }),
      fetch(`${API}/admin/services`, { headers }),
      fetch(`${API}/admin/users`, { headers }),
    ]);

    if ([me, orderData, roomData, serviceData].some((r) => r.status === 401 || r.status === 403)) {
      throw new Error("انتهت جلسة الدخول أو لا تملكين صلاحية الإدارة");
    }

    if (![me, orderData, roomData, serviceData].every((r) => r.ok)) {
      throw new Error("تعذر تحميل بيانات لوحة الإدارة");
    }

    const [meResult, orderResult, roomResult, serviceResult, userResult] =
      await Promise.all([
        me.json(),
        orderData.json(),
        roomData.json(),
        serviceData.json(),
        userData.ok ? userData.json() : { data: [] },
      ]);

    setUser(meResult.user || meResult.data || meResult);
    setOrders(orderResult.data?.data || orderResult.data || []);
    setRooms(roomResult.data?.data || roomResult.data || []);
    setServices(serviceResult.data?.data || serviceResult.data || []);
    setStaff(userResult.data || []);
  }

  /*لكل غرفة دالة انشاء صورة لرمز ال QR*/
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
    } catch (err: any) {
      alert(err.message);
    } finally {
      setQrLoading(false);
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
      localStorage.setItem("granada_admin_token", result.token);
      setToken(result.token);
      await loadDashboard(result.token);
    } catch (err: any) {
      setError(err.message || "تعذر تسجيل الدخول");
      localStorage.removeItem("granada_admin_token");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await request("/admin/logout", { method: "POST" });
    } catch { }
    localStorage.removeItem("granada_admin_token");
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

  function exportOrdersCSV() {
    const statusMap: Record<string, string> = {
      new: "جديد",
      processing: "قيد التنفيذ",
      completed: "مكتمل",
      cancelled: "ملغي",
    };

    const headers = [
      "رقم الطلب",
      "الغرفة",
      "الأصناف المطلوبة",
      "الملاحظات",
      "الإجمالي (ر.س)",
      "الحالة",
      "تاريخ الطلب",
    ];

    const rows = orders.map((o) => [
      o.order_number,
      o.room?.room_number || "",
      (o.items || []).map((i: any) => `${i.product_name} (${i.quantity})`).join(" | "),
      (o.notes || "لا يوجد").replace(/;/g, " - ").replace(/\n/g, " "),
      o.total_amount,
      statusMap[o.status] || o.status,
      o.created_at ? new Date(o.created_at).toLocaleString("ar-SA") : "",
    ]);

    const csvContent = "\uFEFF" + [headers, ...rows].map((e) => e.join(";")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `granada-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }


  // تحديث تلقائي كل 20 ثانية للتنبيهات الداخلية الفورية
  useEffect(() => {
    const savedToken = localStorage.getItem("granada_admin_token");
    if (savedToken) {
      setToken(savedToken);
      loadDashboard(savedToken).catch(() => {
        localStorage.removeItem("granada_admin_token");
        setToken("");
      });
      const interval = setInterval(() => {
        loadDashboard(savedToken).catch(() => { });
      }, 20000);
      return () => clearInterval(interval);
    }
  }, []);

  // حساب الإحصائيات ومتوسط وقت المعالجة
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

  const newOrdersCount = orders.filter((o) => o.status === "new").length;

  const stats = [
    { title: "إجمالي الطلبات", value: orders.length },
    { title: "الطلبات الجديدة", value: newOrdersCount },
    { title: "متوسط وقت المعالجة", value: `${avgMinutes} دقيقة` },
    { title: "إجمالي المبيعات", value: `${totalRevenue.toFixed(2)} ر.س` },
  ];

  const menu = [
    { name: "الرئيسية" },
    { name: "الطلبات" },
    { name: "الغرف" },
    { name: "الخدمات والأسعار" },
    { name: "الموظفين والصلاحيات" },
    { name: "التقارير والإحصائيات" },
  ];

  if (!token || !user) {
    return (
      <main className="admin-login">
        <form className="login-card" onSubmit={login}>
          <div className="login-logo">✦</div>
          <h1>فندق غرناطة</h1>
          <p>لوحة تحكم الإدارة</p>
          <label>البريد الإلكتروني</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" required />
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

  return (
    <main className="admin-layout" dir="rtl">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>✦</span>
          <h2>غرناطة</h2>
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
            <span className="admin-badge">{user.role === "admin" ? "مدير النظام" : "موظف استقبال"}</span>
          </div>
        </header>

        {section === "الرئيسية" && (
          <>
            <h2 className="section-title">ملخص الفندق</h2>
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
            <OrdersTable orders={orders.slice(0, 6)} changeStatus={changeStatus} />
          </>
        )}

        {section === "الطلبات" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 className="section-title" style={{ margin: 0 }}>إدارة طلبات النزلاء وتفاصيلها</h2>
              <button className="gold-btn" onClick={() => loadDashboard()}>تحديث القائمة ↻</button>
            </div>
            <OrdersTable orders={orders} changeStatus={changeStatus} />
          </>
        )}

        {section === "الغرف" && (
          <>
            <h2 className="section-title">إضافة غرفة جديدة</h2>
            <form className="inline-form" onSubmit={addRoom}>
              <input placeholder="رقم الغرفة (مثال: 305)" value={newRoomNum} onChange={(e) => setNewRoomNum(e.target.value)} required />
              <input placeholder="الطابق (مثال: 3)" value={newRoomFloor} onChange={(e) => setNewRoomFloor(e.target.value)} />
              <button type="submit" className="navy-btn">+ إضافة غرفة</button>
            </form>

            <h2 className="section-title">الغرف المسجلة</h2>
            {qrImage && (
              <div className="qr-result">
                <h3>رمز QR للغرفة {qrRoom}</h3>
                <img src={qrImage} alt={`QR الغرفة ${qrRoom}`} />
                <p>امسحي الرمز لفتح صفحة النزيل.</p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", margin: "12px 0" }}>
                  <a href={qrImage} download={`room-${qrRoom}-qr.png`} className="gold-btn">تحميل صورة QR</a>
                  <button className="navy-btn" onClick={() => setQrImage("")}>إغلاق</button>
                </div>
                <p dir="ltr" style={{ fontSize: 12, wordBreak: "break-all" }}>{qrUrl}</p>
              </div>
            )}

            <div className="data-grid">
              {rooms.map((room) => (
                <div className="data-card" key={room.id}>
                  <span>🛏️</span>
                  <h3>غرفة {room.room_number}</h3>
                  <p>الطابق: {room.floor || "غير محدد"}</p>
                  <small>{room.is_active ? "نشطة" : "غير نشطة"}</small>
                  <button className="gold-btn" style={{ display: "block", width: "100%", marginTop: 14 }} onClick={() => generateRoomQR(room)} disabled={qrLoading}>
                    إنشاء رمز QR
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {section === "الخدمات والأسعار" && (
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

        {section === "الموظفين والصلاحيات" && (
          <>
            <h2 className="section-title">إضافة حساب موظف أو مشرف</h2>
            <form className="inline-form" onSubmit={addStaffUser}>
              <input placeholder="اسم الموظف" value={staffName} onChange={(e) => setStaffName(e.target.value)} required />
              <input type="email" placeholder="البريد الإلكتروني" value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} required />
              <input type="password" placeholder="كلمة المرور" value={staffPass} onChange={(e) => setStaffPass(e.target.value)} required />
              <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)}>
                <option value="employee">موظف استقبال / تشغيل</option>
                <option value="admin">مدير نظام (Admin)</option>
              </select>
              <button type="submit" className="navy-btn">+ إضافة موظف</button>
            </form>

            <h2 className="section-title">قائمة المستخدمين والصلاحيات</h2>
            <div className="orders-table-wrap">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>البريد الإلكتروني</th>
                    <th>الصلاحية</th>
                    <th>حالة الحساب</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>{u.role === "admin" ? "مدير نظام" : "موظف استقبال"}</td>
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

        {section === "التقارير والإحصائيات" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 className="section-title" style={{ margin: 0 }}>تقارير التشغيل والأداء</h2>
              <button className="navy-btn" onClick={exportOrdersCSV}>📥 تصدير البيانات (Excel / CSV)</button>
            </div>
            <div className="stats-grid">
              <div className="stat-card"><div><p>الطلبات المكتملة</p><strong>{completedOrders.length}</strong></div></div>
              <div className="stat-card"><div><p>الطلبات قيد التنفيذ</p><strong>{orders.filter((o) => o.status === "processing").length}</strong></div></div>
              <div className="stat-card"><div><p>متوسط وقت المعالجة</p><strong>{avgMinutes} دقيقة</strong></div></div>
              <div className="stat-card"><div><p>إجمالي المبيعات</p><strong>{totalRevenue.toFixed(2)} ر.س</strong></div></div>
            </div>
          </>
        )}
      </section>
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
        .admin-badge { background: #f5eddf; color: #806338; padding: 10px 16px; border-radius: 20px; }
        .alert-pill { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; padding: 9px 14px; border-radius: 20px; font-size: 13px; font-weight: bold; cursor: pointer; }
        .section-title { font-size: 19px; margin: 25px 0 18px; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
        .stat-card, .data-card { background: white; padding: 22px; border-radius: 12px; border: 1px solid #eee; }
        .stat-card { display: flex; align-items: center; gap: 15px; }
        .stat-card p { margin: 0 0 8px; color: #8a9392; font-size: 14px; }
        .stat-card strong { font-size: 25px; color: #172b35; }
        .data-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .data-card > span { font-size: 28px; }
        .data-card h3 { color: #172b35; }
        .data-card p { color: #8a9392; }
        .data-card small { color: #8a6a37; }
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

function OrdersTable({ orders, changeStatus }: { orders: any[]; changeStatus: (id: number, status: string) => void }) {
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
              <th>الإجمالي</th>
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
                  {(order.items || []).map((item: any, idx: number) => (
                    <div key={idx}>• {item.product_name} × {item.quantity}</div>
                  ))}
                  {order.notes && (
                    <div style={{ marginTop: 6, color: "#b45309", fontSize: 13 }}>
                      📝 ملاحظة: {order.notes}
                    </div>
                  )}
                </td>
                <td>{Number(order.total_amount) === 0 ? "مجاني" : `${order.total_amount} ر.س`}</td>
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

