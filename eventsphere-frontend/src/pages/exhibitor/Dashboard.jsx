import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
export default function ExhibitorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [booths, setBooths] = useState([]);
  const [products, setProducts] = useState([]);
  const [apps, setApps] = useState([]);
  const [profile, setProfile] = useState({
    companyName: "",
    industry: "",
    description: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    website: "",
    logo: "",
  });
  const [product, setProduct] = useState({
    name: "",
    category: "",
    type: "product",
    price: "",
    description: "",
    image: "",
  });
  const [toast, setToast] = useState({ msg: "", type: "" });
  const [logoFile, setLogoFile] = useState(null);
  const [productFile, setProductFile] = useState(null);
  const show = (msg, type = "") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "" }), 4000);
  };
  const load = async () => {
    try {
      const d = await api.get("/exhibitors/dashboard");
      setStats(d.data);
      const b = await api.get("/exhibitors/booths/my");
      setBooths(b.data.booths || []);
      const p = await api.get("/exhibitors/products/my");
      setProducts(p.data.products || []);
      const a = await api.get("/applications/my");
      setApps(a.data.applications || []);
      const pr = await api.get("/exhibitors/profile");
      if (pr.data.profile)
        setProfile({
          companyName: pr.data.profile.companyName || "",
          industry: pr.data.profile.industry || "",
          description: pr.data.profile.description || "",
          contactName: pr.data.profile.contactName || "",
          contactEmail: pr.data.profile.contactEmail || "",
          contactPhone: pr.data.profile.contactPhone || "",
          website: pr.data.profile.website || "",
          logo: pr.data.profile.logo || "",
        });
    } catch {}
  };
  useEffect(() => {
    load();
  }, []);
  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put("/exhibitors/profile", profile);
      show("Profile saved successfully.");
      load();
    } catch (err) {
      show(err.response?.data?.message || "Save failed", "error");
    }
  };
  const uploadLogo = async (e) => {
    e.preventDefault();
    if (!logoFile) return show("Please select a logo file first.", "error");
    const fd = new FormData();
    fd.append("logo", logoFile);
    try {
      const r = await api.post("/exhibitors/upload-logo", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      show("Logo uploaded successfully.");
      setProfile({ ...profile, logo: r.data.logo });
      load();
    } catch (err) {
      show(
        err.response?.data?.message ||
          "Logo upload failed. Logo Link use karein.",
        "error",
      );
    }
  };
  const addProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...product,
        price: product.price ? Number(product.price) : null,
      };
      const created = await api.post("/exhibitors/products", payload);
      const newId = created.data.product?._id;
      if (productFile && newId) {
        const fd = new FormData();
        fd.append("image", productFile);
        try {
          await api.post(`/exhibitors/products/${newId}/image`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        } catch {}
      }
      show("Product added successfully.");
      setProduct({
        name: "",
        category: "",
        type: "product",
        price: "",
        description: "",
        image: "",
      });
      setProductFile(null);
      load();
    } catch (err) {
      show(err.response?.data?.message || "Add failed", "error");
    }
  };
  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/exhibitors/products/${id}`);
      show("Product deleted.");
      load();
    } catch {
      show("Delete failed", "error");
    }
  };
  const inp = {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    fontSize: 14,
    background: "#f8fafc",
    outline: "none",
  };
  const lbl = {
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 6,
    display: "block",
    color: "#334155",
  };
  const pendingApps = apps.filter((a) => a.status === "pending").length;
  return (
    <div className="container section">
      <Toast msg={toast.msg} type={toast.type} />
      <div
        style={{
          background: "linear-gradient(120deg,#0f172a,#b45309)",
          color: "#fff",
          borderRadius: 18,
          padding: 24,
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 26 }}>Exhibitor Dashboard</h2>
          <p style={{ color: "#e2e8f0", margin: "6px 0 0" }}>
            Welcome, {user?.name} •{" "}
            {profile.companyName || "Apni Company Profile complete karo"}
          </p>
        </div>
        <Link
          to="/expos"
          className="btn"
          style={{ background: "#f59e0b", color: "#111", border: "none" }}
        >
          Browse Expos →
        </Link>
      </div>
      <div className="stat-grid" style={{ marginTop: 16 }}>
        <div className="stat" style={{ borderTop: "4px solid #f59e0b" }}>
          <b style={{ fontSize: 26 }}>🏢 {stats?.totalBooths || 0}</b>
          <p className="muted">My Booths</p>
        </div>
        <div className="stat" style={{ borderTop: "4px solid #22c55e" }}>
          <b style={{ fontSize: 26 }}>👀 {stats?.totalVisits || 0}</b>
          <p className="muted">Booth Visits</p>
        </div>
        <div className="stat" style={{ borderTop: "4px solid #3b82f6" }}>
          <b style={{ fontSize: 26 }}>📦 {stats?.totalProducts || 0}</b>
          <p className="muted">My Products</p>
        </div>
        <div className="stat" style={{ borderTop: "4px solid #a855f7" }}>
          <b style={{ fontSize: 26 }}>📅 {pendingApps}</b>
          <p className="muted">Pending Appointments</p>
        </div>
      </div>
      <div className="dash">
        <div className="sidebar">
          <Link to="/exhibitor" className="active">
            Overview
          </Link>
          <Link to="/expos">Browse Expos</Link>
          <Link to="/messages">Messages</Link>
          <Link to="/feedback">Feedback</Link>
        </div>
        <div>
          <div className="box">
            <h3>
              📋 My Applications ({apps.length}) — Pending: {pendingApps}
            </h3>
            {apps.map((a) => (
              <div
                key={a._id}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <span>
                  <b>{a.expo?.title}</b>
                  <br />
                  <small className="muted">{a.companyName}</small>
                </span>
                <span className="badge">{a.status}</span>
              </div>
            ))}
            {apps.length === 0 && (
              <p className="muted">
                No applications yet.{" "}
                <Link to="/expos">Expos pe jake Apply karo →</Link>
              </p>
            )}
          </div>
          <div className="box">
            <h3>🏢 My Booths</h3>
            {booths.map((b) => (
              <div
                key={b._id}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <span>
                  <b>Booth #{b.boothNumber}</b> — {b.expo?.title}
                  <br />
                  <small className="muted">{b.location}</small>
                </span>
                <span className="badge">Reserved</span>
              </div>
            ))}
            {booths.length === 0 && (
              <p className="muted">
                No booths reserved yet. Expo pe jake Booth Reserve karo.
              </p>
            )}
          </div>
          <div className="box">
            <h3>🏢 Company Profile</h3>
            <form onSubmit={saveProfile} style={{ marginTop: 12 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <div>
                  <label style={lbl}>Company Name *</label>
                  <input
                    style={inp}
                    value={profile.companyName || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, companyName: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Industry</label>
                  <input
                    style={inp}
                    value={profile.industry || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, industry: e.target.value })
                    }
                  />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Description *</label>
                <textarea
                  style={{ ...inp, minHeight: 80 }}
                  value={profile.description || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, description: e.target.value })
                  }
                  required
                />
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginTop: 12,
                }}
              >
                <div>
                  <label style={lbl}>Contact Name *</label>
                  <input
                    style={inp}
                    value={profile.contactName || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, contactName: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Contact Email *</label>
                  <input
                    style={inp}
                    value={profile.contactEmail || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, contactEmail: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Contact Phone *</label>
                  <input
                    style={inp}
                    value={profile.contactPhone || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, contactPhone: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Website</label>
                  <input
                    style={inp}
                    value={profile.website || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, website: e.target.value })
                    }
                  />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Company Logo Link</label>
                <input
                  style={inp}
                  value={profile.logo || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, logo: e.target.value })
                  }
                />
              </div>
              {profile.logo && (
                <img
                  src={profile.logo}
                  style={{
                    width: 140,
                    height: 90,
                    objectFit: "cover",
                    borderRadius: 12,
                    marginTop: 10,
                    border: "1px solid #eee",
                  }}
                  alt="logo"
                />
              )}
              <button
                className="btn"
                style={{ marginTop: 14, width: "100%", padding: 12 }}
              >
                Save Profile
              </button>
            </form>
            <form
              onSubmit={uploadLogo}
              style={{
                marginTop: 16,
                background: "#f8fafc",
                padding: 14,
                borderRadius: 12,
              }}
            >
              <label style={lbl}>Ya Logo File Upload Karo (Cloudinary)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files[0])}
              />
              <button className="btn-dark" style={{ marginTop: 10 }}>
                Upload Logo
              </button>
            </form>
          </div>
          <div className="box">
            <h3>📦 Add Product / Service</h3>
            <form onSubmit={addProduct} style={{ marginTop: 12 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <div>
                  <label style={lbl}>Product Name *</label>
                  <input
                    style={inp}
                    value={product.name}
                    onChange={(e) =>
                      setProduct({ ...product, name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Category *</label>
                  <input
                    style={inp}
                    value={product.category}
                    onChange={(e) =>
                      setProduct({ ...product, category: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label style={lbl}>Type</label>
                  <select
                    style={inp}
                    value={product.type}
                    onChange={(e) =>
                      setProduct({ ...product, type: e.target.value })
                    }
                  >
                    <option value="product">Product</option>
                    <option value="service">Service</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Price (Rs)</label>
                  <input
                    style={inp}
                    type="number"
                    value={product.price}
                    onChange={(e) =>
                      setProduct({ ...product, price: e.target.value })
                    }
                  />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Description *</label>
                <textarea
                  style={{ ...inp, minHeight: 80 }}
                  value={product.description}
                  onChange={(e) =>
                    setProduct({ ...product, description: e.target.value })
                  }
                  required
                />
              </div>
              <div style={{ marginTop: 12 }}>
                <label style={lbl}>Product Image Link</label>
                <input
                  style={inp}
                  value={product.image}
                  onChange={(e) =>
                    setProduct({ ...product, image: e.target.value })
                  }
                />
              </div>
              <div
                style={{
                  marginTop: 12,
                  background: "#f8fafc",
                  padding: 14,
                  borderRadius: 12,
                }}
              >
                <label style={lbl}>Ya Product Image File Upload Karo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProductFile(e.target.files[0])}
                />
              </div>
              {product.image && (
                <img
                  src={product.image}
                  style={{
                    width: "100%",
                    height: 160,
                    objectFit: "cover",
                    borderRadius: 12,
                    marginTop: 10,
                  }}
                  alt=""
                />
              )}
              <button
                className="btn"
                style={{ marginTop: 14, width: "100%", padding: 12 }}
              >
                Add Product
              </button>
            </form>
            <div style={{ marginTop: 18 }}>
              <h4>My Products ({products.length})</h4>
              {products.map((p) => (
                <div
                  key={p._id}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: "12px 0",
                    borderBottom: "1px solid #eee",
                    alignItems: "center",
                  }}
                >
                  {p.image && (
                    <img
                      src={p.image}
                      style={{
                        width: 90,
                        height: 70,
                        objectFit: "cover",
                        borderRadius: 10,
                      }}
                      alt=""
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <b>{p.name}</b> — {p.category} — {p.type} —{" "}
                    <b>Rs {p.price ?? "-"}</b>
                    <br />
                    <small className="muted">
                      {p.description || "No description"}
                    </small>
                  </div>
                  <button
                    className="btn-danger"
                    onClick={() => deleteProduct(p._id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
              {products.length === 0 && (
                <p className="muted">
                  No products yet. Upar se pehla Product add karo.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
