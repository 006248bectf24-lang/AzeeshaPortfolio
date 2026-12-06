import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  Mail,
  MailOpen,
  Pencil,
  Plus,
  Reply,
  Send,
  Trash2
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import SeoHead from "../components/SeoHead";

const CONTENT_TYPES = ["projects", "skills", "experience", "education", "blogs"];

const FIELD_CONFIG = {
  projects: ["title", "category", "description", "challenges", "stack", "image", "live", "github"],
  skills: ["group", "items"],
  experience: ["role", "company", "period", "description"],
  education: ["degree", "institution", "period", "description"],
  blogs: ["title", "slug", "tags", "excerpt", "content"]
};

/**
 * Compresses an uploaded image file in the browser so it stays lightweight in MongoDB.
 */
function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Protected Admin CMS Dashboard for managing projects (with image upload),
 * skills, experience, education, Markdown blog posts, and contact inbox messages.
 */
export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [section, setSection] = useState("projects");
  const [items, setItems] = useState([]);
  const [messages, setMessages] = useState([]);
  const [overview, setOverview] = useState(null);
  const [form, setForm] = useState({ published: true });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [replyingId, setReplyingId] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  async function loadOverviewAndMessages() {
    try {
      const [ovRes, msgRes] = await Promise.all([
        api.get("/admin/overview"),
        api.get("/admin/messages")
      ]);
      setOverview(ovRes.data);
      setMessages(msgRes.data);
    } catch (err) {
      if (err.response?.status === 401) {
        await logout();
        navigate("/admin");
      }
    }
  }

  async function loadSectionItems(target = section) {
    if (target === "messages" || target === "overview") return;
    try {
      setError("");
      const res = await api.get(`/admin/${target}`);
      setItems(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load data");
    }
  }

  useEffect(() => {
    loadOverviewAndMessages();
  }, []);

  useEffect(() => {
    loadSectionItems(section);
  }, [section]);

  const handleLogout = async () => {
    await logout();
    navigate("/admin");
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ published: true });
    setNotice("");
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setNotice("");
    setForm({
      ...item,
      stack: Array.isArray(item.stack) ? item.stack.join(", ") : item.stack || "",
      items: Array.isArray(item.items) ? item.items.join(", ") : item.items || "",
      tags: Array.isArray(item.tags) ? item.tags.join(", ") : item.tags || "",
      screenshots: Array.isArray(item.screenshots) ? item.screenshots : []
    });
  };

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const res = await api.post("/admin/upload", { image: dataUrl, filename: file.name });
      setForm((prev) => ({ ...prev, image: res.data.url }));
      setNotice("Image uploaded and attached to project.");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleScreenshotsUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const existing = Array.isArray(form.screenshots) ? form.screenshots : [];
    const remainingSlots = Math.max(0, 4 - existing.length);
    if (remainingSlots === 0) {
      setError("Maximum 4 screenshots per project.");
      return;
    }

    setUploading(true);
    setError("");
    try {
      const uploadedUrls = [];
      for (const file of files.slice(0, remainingSlots)) {
        const dataUrl = await compressImageToDataUrl(file);
        const res = await api.post("/admin/upload", { image: dataUrl, filename: file.name });
        uploadedUrls.push(res.data.url);
      }
      setForm((prev) => ({
        ...prev,
        screenshots: [...(Array.isArray(prev.screenshots) ? prev.screenshots : []), ...uploadedUrls]
      }));
      setNotice(`${uploadedUrls.length} screenshot(s) attached to project.`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Screenshot upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const payload = { ...form };

    if (typeof payload.stack === "string") {
      payload.stack = payload.stack
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    }
    if (typeof payload.items === "string") {
      payload.items = payload.items
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    }
    if (typeof payload.tags === "string") {
      payload.tags = payload.tags
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    }

    try {
      if (editingId) {
        await api.put(`/admin/${section}/${editingId}`, payload);
        setNotice("Changes saved.");
      } else {
        await api.post(`/admin/${section}`, payload);
        setNotice("New item created.");
      }
      setEditingId(null);
      setForm({ published: true });
      await Promise.all([loadSectionItems(section), loadOverviewAndMessages()]);
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  }

  async function togglePublish(item) {
    try {
      await api.put(`/admin/${section}/${item._id}`, {
        published: item.published === false
      });
      await Promise.all([loadSectionItems(section), loadOverviewAndMessages()]);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update publish state");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this item?")) return;
    try {
      await api.delete(`/admin/${section}/${id}`);
      if (editingId === id) resetForm();
      await Promise.all([loadSectionItems(section), loadOverviewAndMessages()]);
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  }

  async function toggleMessageRead(msg) {
    try {
      const res = await api.patch(`/admin/messages/${msg._id}/read`, { read: !msg.read });
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? res.data : m)));
      loadOverviewAndMessages();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update message");
    }
  }

  async function deleteMessage(id) {
    if (!window.confirm("Delete this message?")) return;
    await api.delete(`/admin/messages/${id}`);
    setMessages((prev) => prev.filter((m) => m._id !== id));
    if (replyingId === id) {
      setReplyingId(null);
      setReplyDraft("");
    }
    loadOverviewAndMessages();
  }

  async function sendMessageReply(e, msg) {
    e.preventDefault();
    if (!replyDraft.trim()) {
      setError("Please write a reply message first.");
      return;
    }
    setSendingReply(true);
    setError("");
    setNotice("");
    try {
      const res = await api.post(`/admin/messages/${msg._id}/reply`, {
        replyText: replyDraft.trim()
      });
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? res.data.data : m)));
      setReplyingId(null);
      setReplyDraft("");
      setNotice(`Reply email sent to ${msg.email}.`);
      loadOverviewAndMessages();
    } catch (err) {
      setError(err.response?.data?.message || "Could not send reply email");
    } finally {
      setSendingReply(false);
    }
  }

  const fields = FIELD_CONFIG[section] || [];

  return (
    <div className="dashboard">
      <SeoHead title="Admin Dashboard — Azeesha Naveed" />

      <aside className="dash-side">
        <Link to="/" className="brand">
          <span className="brand-mark">AN</span>
          <span>
            Studio<span className="brand-dot">.</span>
          </span>
        </Link>

        <p className="dash-label">WORKSPACE</p>
        <button
          type="button"
          className={section === "overview" ? "dash-active" : ""}
          onClick={() => setSection("overview")}
        >
          <LayoutDashboard size={16} /> Overview
        </button>

        {CONTENT_TYPES.map((type) => (
          <button
            type="button"
            className={section === type ? "dash-active" : ""}
            onClick={() => {
              setSection(type);
              resetForm();
            }}
            key={type}
          >
            <FolderKanban size={16} />
            {type[0].toUpperCase() + type.slice(1)}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setSection("messages")}
          className={section === "messages" ? "dash-active" : ""}
        >
          <Mail size={16} />
          Messages <span className="count">{messages.length}</span>
        </button>

        <div className="dash-bottom">
          <button type="button" onClick={() => navigate("/")}>
            View website <ArrowUpRight size={15} />
          </button>
          <button type="button" onClick={handleLogout}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <main className="dash-main">
        <div className="dash-top">
          <div>
            <span className="eyebrow">PORTFOLIO CMS / ADMIN</span>
            <h1>Good to see you.</h1>
            <p>Manage your public portfolio, blog posts, and visitor messages from one place.</p>
          </div>
          <div className="admin-avatar">AN</div>
        </div>

        <div className="dash-stats">
          <div>
            <span>TOTAL PROJECTS</span>
            <strong>{overview?.counts?.projects ?? "—"}</strong>
          </div>
          <div>
            <span>INBOX MESSAGES</span>
            <strong>
              {overview?.counts?.messages ?? messages.length}
              {overview?.counts?.unreadMessages > 0 && (
                <small className="unread-badge">{overview.counts.unreadMessages} unread</small>
              )}
            </strong>
          </div>
          <div>
            <span>ACTIVE SECTION</span>
            <strong className="stat-section">{section}</strong>
          </div>
        </div>

        {section === "overview" ? (
          <section className="manage-panel">
            <h2>Recent Activity</h2>
            <p className="muted-sub">Latest content updates and incoming contact messages.</p>
            {(overview?.recentActivity || []).map((act) => (
              <div className="manage-row" key={`${act.kind}-${act.id}`}>
                <div>
                  <strong>{act.label}</strong>
                  <small>
                    {act.kind} · {act.meta} · {new Date(act.at).toLocaleString()}
                  </small>
                </div>
              </div>
            ))}
            {!overview?.recentActivity?.length && (
              <p className="empty-state">No recent activity recorded yet.</p>
            )}
          </section>
        ) : section === "messages" ? (
          <section className="manage-panel">
            <h2>Contact inbox</h2>
            {error && <p className="error-msg">{error}</p>}
            {notice && <p className="success-msg">{notice}</p>}
            {messages.map((msg) => (
              <article className={`message-row ${msg.read ? "msg-read" : "msg-unread"}`} key={msg._id}>
                <div className="message-body">
                  <strong>
                    {msg.name} {!msg.read && <span className="pill-new">NEW</span>}
                    {msg.repliedAt && <span className="pill-replied">REPLIED</span>}
                  </strong>
                  <a href={`mailto:${msg.email}`}>{msg.email}</a>
                  <small>
                    {msg.subject} · {new Date(msg.createdAt).toLocaleDateString()}
                  </small>
                  <p>{msg.message}</p>

                  {msg.replyText && (
                    <div className="replied-box">
                      <small>
                        Your reply ·{" "}
                        {msg.repliedAt ? new Date(msg.repliedAt).toLocaleString() : "Sent"}
                      </small>
                      <p>{msg.replyText}</p>
                    </div>
                  )}

                  {replyingId === msg._id && (
                    <form className="reply-box" onSubmit={(e) => sendMessageReply(e, msg)}>
                      <small>
                        Replying to <strong>{msg.email}</strong> (Subject: Re: {msg.subject})
                      </small>
                      <textarea
                        rows={3}
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder={`Write your reply to ${msg.name}…`}
                        required
                      />
                      <div className="reply-actions">
                        <button
                          type="submit"
                          className="btn btn-primary small-btn"
                          disabled={sendingReply}
                        >
                          <Send size={14} /> {sendingReply ? "Sending…" : "Send Reply"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost small-btn"
                          onClick={() => {
                            setReplyingId(null);
                            setReplyDraft("");
                          }}
                        >
                          Cancel
                        </button>
                        <a
                          className="mailto-fallback"
                          href={`mailto:${msg.email}?subject=${encodeURIComponent(
                            `Re: ${msg.subject}`
                          )}&body=${encodeURIComponent(replyDraft)}`}
                        >
                          Open in Mail app
                        </a>
                      </div>
                    </form>
                  )}
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    title="Reply by email"
                    aria-label="Reply by email"
                    onClick={() => {
                      setError("");
                      setNotice("");
                      setReplyingId(replyingId === msg._id ? null : msg._id);
                      setReplyDraft(msg.replyText || "");
                    }}
                  >
                    <Reply size={16} />
                  </button>
                  <button
                    type="button"
                    title={msg.read ? "Mark as unread" : "Mark as read"}
                    aria-label={msg.read ? "Mark as unread" : "Mark as read"}
                    onClick={() => toggleMessageRead(msg)}
                  >
                    <MailOpen size={16} />
                  </button>
                  <button
                    type="button"
                    className="danger-icon"
                    aria-label="Delete message"
                    onClick={() => deleteMessage(msg._id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
            {!messages.length && <p className="empty-state">No messages yet.</p>}
          </section>
        ) : (
          <div className="manage-layout">
            <section className="manage-panel">
              <div className="panel-heading">
                <div>
                  <h2>{section[0].toUpperCase() + section.slice(1)}</h2>
                  <p>Create, update, publish/unpublish, or remove content.</p>
                </div>
                <button type="button" className="btn btn-primary small-btn" onClick={resetForm}>
                  <Plus size={16} /> New item
                </button>
              </div>

              {error && <p className="error-msg">{error}</p>}
              {notice && <p className="success-msg">{notice}</p>}

              {items.map((item) => (
                <div className="manage-row" key={item._id}>
                  <div>
                    <strong>
                      {item.title || item.group || item.role || item.degree || "Untitled"}
                    </strong>
                    <small>
                      {item.category || item.company || item.institution || item.period || ""}
                      {item.published === false ? " · Draft" : " · Published"}
                    </small>
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      title={item.published === false ? "Publish" : "Unpublish"}
                      aria-label={item.published === false ? "Publish" : "Unpublish"}
                      onClick={() => togglePublish(item)}
                    >
                      {item.published === false ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button type="button" aria-label="Edit item" onClick={() => startEdit(item)}>
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="danger-icon"
                      aria-label="Delete item"
                      onClick={() => handleDelete(item._id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
              {!items.length && <p className="empty-state">No content yet. Add your first item.</p>}
            </section>

            <form className="manage-panel editor-panel" onSubmit={handleSave}>
              <h2>{editingId ? "Edit item" : "Create item"}</h2>

              {fields.map((field) => (
                <label key={field}>
                  {field}
                  {field === "description" ||
                  field === "challenges" ||
                  field === "content" ||
                  field === "excerpt" ? (
                    <textarea
                      rows={field === "content" ? 6 : 3}
                      value={form[field] || ""}
                      onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                      placeholder={
                        field === "content"
                          ? "Markdown supported (# Heading, **bold**, - list)"
                          : field
                      }
                    />
                  ) : (
                    <input
                      value={form[field] || ""}
                      onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                      placeholder={
                        field === "stack" || field === "items" || field === "tags"
                          ? "Comma separated values"
                          : field === "image"
                          ? "Paste image URL or upload below"
                          : field
                      }
                    />
                  )}
                </label>
              ))}

              {section === "projects" && (
                <>
                  <div className="upload-box">
                    <label className="upload-btn">
                      <ImagePlus size={15} />
                      <span>{uploading ? "Uploading image…" : "Upload project cover image"}</span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                    </label>
                    {form.image && (
                      <div className="upload-preview">
                        <img src={form.image} alt="Project preview" />
                        <button
                          type="button"
                          className="clear-img-btn"
                          onClick={() => setForm({ ...form, image: "" })}
                        >
                          Remove image
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="upload-box">
                    <label className="upload-btn">
                      <ImagePlus size={15} />
                      <span>
                        {uploading ? "Uploading…" : "Add project detail screenshots (up to 4)"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleScreenshotsUpload}
                        hidden
                      />
                    </label>
                    {Array.isArray(form.screenshots) && form.screenshots.length > 0 && (
                      <div className="screenshots-preview-grid">
                        {form.screenshots.map((src, idx) => (
                          <div key={`${src.slice(0, 32)}-${idx}`} className="screenshot-thumb">
                            <img src={src} alt={`Screenshot ${idx + 1}`} />
                            <button
                              type="button"
                              className="clear-img-btn"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  screenshots: prev.screenshots.filter((_, i) => i !== idx)
                                }))
                              }
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.published !== false}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published on public website
              </label>

              <button className="btn btn-primary submit-btn" type="submit">
                Save changes <CheckCircle2 size={16} />
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
