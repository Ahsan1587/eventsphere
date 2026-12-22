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
  const pendingApps = apps.filter((a) => a.status === "pending").length;
  return (
    <div className="admin-shell">
      <Toast msg={toast.msg} type={toast.type} />
      <aside className="admin-sidebar">
        <div className="admin-brand">
          Event<span>Sphere</span>
        </div>
        <p className="admin-menu-title">EXHIBITOR MENU</p>
        <Link to="/exhibitor" className="admin-link active">
          <span>🏠 Overview</span>
        </Link>
        <Link to="/expos" className="admin-link">
          <span>🎪 Browse Expos</span>
          <span className="admin-count">{apps.length}</span>
        </Link>
        <Link to="/messages" className="admin-link">
          <span>💬 Messages</span>
        </Link>
        <Link to="/feedback" className="admin-link">
          <span>⭐ Feedback</span>
        </Link>
        <button className="admin-link" onClick={load}>
          <span>🔄 Refresh Data</span>
        </button>
      </aside>
      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <h2>Exhibitor Dashboard</h2>
            <p className="muted">
              Welcome, {user?.name} •{" "}
              {profile.companyName || "Apni Company Profile complete karo"}
            </p>
          </div>
          <Link to="/expos" className="te-btn small">
            Browse Expos →
          </Link>
        </div>
        <div className="admin-stats">
          <div className="admin-stat navy">
            <b>{stats?.totalBooths || 0}</b>
            <p>🏢 My Booths</p>
          </div>
          <div className="admin-stat red2">
            <b>{stats?.totalVisits || 0}</b>
            <p>👀 Booth Visits</p>
          </div>
          <div className="admin-stat navy2">
            <b>{stats?.totalProducts || 0}</b>
            <p>📦 My Products</p>
          </div>
          <div className="admin-stat red">
            <b>{pendingApps}</b>
            <p>📅 Pending Appointments</p>
          </div>
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>📋 My Applications — Pending: {pendingApps}</h3>
            <span className="msg-count">{apps.length}</span>
          </div>
          <div className="ex-body">
            {apps.map((a) => (
              <div key={a._id} className="admin-row">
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
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>🏢 My Booths</h3>
            <span className="msg-count">{booths.length}</span>
          </div>
          <div className="ex-body">
            {booths.map((b) => (
              <div key={b._id} className="admin-row">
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
        </div>
        <div className="fb-card" style={{ marginBottom: 18 }}>
          <div className="fb-card-head">
            <h3>🏢 Company Profile</h3>
          </div>
          <form onSubmit={saveProfile} className="fb-form">
            <div className="dh-grid">
              <div>
                <label>Company Name *</label>
                <input
                  value={profile.companyName || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, companyName: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Industry</label>
                <input
                  value={profile.industry || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, industry: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label>Description *</label>
              <textarea
                value={profile.description || ""}
                onChange={(e) =>
                  setProfile({ ...profile, description: e.target.value })
                }
                required
              />
            </div>
            <div className="dh-grid">
              <div>
                <label>Contact Name *</label>
                <input
                  value={profile.contactName || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, contactName: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Contact Email *</label>
                <input
                  value={profile.contactEmail || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, contactEmail: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Contact Phone *</label>
                <input
                  value={profile.contactPhone || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, contactPhone: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Website</label>
                <input
                  value={profile.website || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, website: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label>Company Logo Link</label>
              <input
                value={profile.logo || ""}
                onChange={(e) =>
                  setProfile({ ...profile, logo: e.target.value })
                }
              />
            </div>
            {profile.logo && (
              <img src={profile.logo} className="dh-logo" alt="logo" />
            )}
            <button className="te-btn ex-full">Save Profile</button>
          </form>
          <form onSubmit={uploadLogo} className="dh-upload">
            <label>Ya Logo File Upload Karo (Cloudinary)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files[0])}
            />
            <button className="btn-dark">Upload Logo</button>
          </form>
        </div>
        <div className="fb-card">
          <div className="fb-card-head">
            <h3>📦 Add Product / Service</h3>
          </div>
          <form onSubmit={addProduct} className="fb-form">
            <div className="dh-grid">
              <div>
                <label>Product Name *</label>
                <input
                  value={product.name}
                  onChange={(e) =>
                    setProduct({ ...product, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Category *</label>
                <input
                  value={product.category}
                  onChange={(e) =>
                    setProduct({ ...product, category: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label>Type</label>
                <select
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
                <label>Price (Rs)</label>
                <input
                  type="number"
                  value={product.price}
                  onChange={(e) =>
                    setProduct({ ...product, price: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label>Description *</label>
              <textarea
                value={product.description}
                onChange={(e) =>
                  setProduct({ ...product, description: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label>Product Image Link</label>
              <input
                value={product.image}
                onChange={(e) =>
                  setProduct({ ...product, image: e.target.value })
                }
              />
            </div>
            <div className="dh-upload inner">
              <label>Ya Product Image File Upload Karo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProductFile(e.target.files[0])}
              />
            </div>
            {product.image && (
              <img src={product.image} className="dh-preview" alt="" />
            )}
            <button className="te-btn ex-full">Add Product</button>
          </form>
          <div className="ex-body" style={{ paddingTop: 0 }}>
            <h4>My Products ({products.length})</h4>
            {products.map((p) => (
              <div key={p._id} className="dh-product">
                {p.image && <img src={p.image} alt="" />}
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
  );
}
