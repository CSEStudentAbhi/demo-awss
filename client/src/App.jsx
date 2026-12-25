import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleHelp,
  Command,
  Eye,
  FileText,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Shield,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";

const roleDetails = {
  admin: { label: "Admin", description: "Full access", color: "purple" },
  editor: { label: "Editor", description: "Can edit", color: "blue" },
  viewer: { label: "Viewer", description: "Read only", color: "gray" },
};

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}

function initials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    api("/auth/me")
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => {})
      .finally(() => setBooting(false));
  }, []);

  const signOut = async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setAuthError("");
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const result = await api(endpoint, { method: "POST", body: JSON.stringify(payload) });
      setUser(result.user);
    } catch (error) {
      setAuthError(error.message);
    }
  };

  if (booting) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) {
    return (
      <AuthScreen
        mode={authMode}
        setMode={(mode) => { setAuthMode(mode); setAuthError(""); }}
        error={authError}
        onSubmit={submitAuth}
      />
    );
  }
  return <Workspace user={user} onSignOut={signOut} />;
}

function AuthScreen({ mode, setMode, error, onSubmit }) {
  return (
    <main className="auth-page">
      <div className="auth-top"><Brand /><span>Workspace access, simplified.</span></div>
      <section className="auth-card">
        <div className="auth-icon"><ShieldCheck size={23} /></div>
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-subtitle">
          {mode === "login" ? "Sign in to continue to your workspace." : "New accounts start with viewer access."}
        </p>
        <form className="auth-form" onSubmit={onSubmit}>
          {mode === "register" && (
            <label>
              Full name
              <input name="name" autoComplete="name" placeholder="Jordan Lee" required maxLength={80} />
            </label>
          )}
          <label>
            Work email
            <input name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" minLength={8} required />
          </label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary auth-submit" type="submit">
            {mode === "login" ? "Sign in" : "Create account"} <ArrowUpRight size={16} />
          </button>
        </form>
        <p className="auth-switch">
          {mode === "login" ? "New to Orbit?" : "Already have an account?"}{" "}
          <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </section>
      <div className="auth-footer"><LockKeyhole size={13} /> Protected by role-based access control</div>
    </main>
  );
}

function Brand() {
  return <div className="brand"><div className="brand-mark"><Command size={17} strokeWidth={2.5} /></div><span>orbit<span className="brand-dot">.</span></span></div>;
}

function Workspace({ user, onSignOut }) {
  const [page, setPage] = useState("overview");
  const canManageUsers = user.role === "admin";
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /><button className="workspace-switch"><span>Acme workspace</span><ChevronDown size={14} /></button></div>
        <div className="nav-section-label">WORKSPACE</div>
        <nav className="side-nav">
          <button className={`nav-item ${page === "overview" ? "active" : ""}`} onClick={() => setPage("overview")}><LayoutDashboard size={17} /> Overview</button>
          <button className={`nav-item ${page === "content" ? "active" : ""}`} onClick={() => setPage("content")}><FileText size={17} /> Content</button>
          {canManageUsers && <button className={`nav-item ${page === "members" ? "active" : ""}`} onClick={() => setPage("members")}><Users size={17} /> Members</button>}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16} /></div><strong>Make more room</strong><p>Upgrade your workspace for more flexibility.</p><button>Explore plans <ArrowUpRight size={13} /></button></div>
          <button className="nav-item muted-nav"><Settings2 size={17} /> Settings</button>
          <button className="nav-item muted-nav"><CircleHelp size={17} /> Help & support</button>
          <div className="sidebar-profile">
            <Avatar user={user} />
            <div className="profile-copy"><strong>{user.name}</strong><span>{user.email}</span></div>
            <button className="icon-button profile-menu" title="Sign out" onClick={onSignOut}><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{page === "overview" ? "Overview" : page === "members" ? "Members" : "Content"}</strong></div>
          <div className="topbar-right"><button className="help-button"><CircleHelp size={15} /> Help center</button><span className="topbar-divider" /><Avatar user={user} small /></div>
        </header>
        {page === "overview" && <Overview user={user} onNavigate={setPage} />}
        {page === "members" && canManageUsers && <Members user={user} />}
        {page === "content" && <ContentPage user={user} />}
      </main>
    </div>
  );
}

function Avatar({ user, small = false }) {
  return <div className={`avatar ${small ? "avatar-small" : ""}`} title={user.name}>{initials(user.name)}</div>;
}

function Overview({ user, onNavigate }) {
  const currentRole = roleDetails[user.role];
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div><p className="eyebrow">{new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date()).toUpperCase()}</p><h1>Good morning, {user.name.split(" ")[0]} <span className="wave">✦</span></h1><p className="page-subtitle">Here’s what’s happening in your workspace today.</p></div>
        <button className="button button-primary" onClick={() => onNavigate("content")}><Plus size={16} /> New document</button>
      </div>
      <div className="notice-banner"><div className="notice-icon"><Shield size={17} /></div><div><strong>You’re signed in as {currentRole.label}</strong><p>{currentRole.description} permissions are active for your account.</p></div><span className={`role-pill ${currentRole.color}`}>{currentRole.label}</span></div>
      <div className="stats-grid">
        <StatCard icon={<FileText size={17} />} label="Total documents" value="24" change="+12%" positive />
        <StatCard icon={<Users size={17} />} label="Workspace members" value="8" change="+2 this month" positive />
        <StatCard icon={<Eye size={17} />} label="Views this week" value="1,284" change="+18.4%" positive />
        <StatCard icon={<ShieldCheck size={17} />} label="Access health" value="Healthy" change="All systems normal" />
      </div>
      <div className="content-grid">
        <section className="panel activity-panel">
          <div className="panel-heading"><div><h2>Recent activity</h2><p>Stay up to date with your team</p></div><button className="text-button">View all <ArrowUpRight size={14} /></button></div>
          <Activity name="Olivia Rhye" initialsText="OR" action="updated" target="Q4 Product Roadmap" time="12 min ago" color="peach" />
          <Activity name="Phoenix Baker" initialsText="PB" action="shared" target="Brand Guidelines" time="1 hour ago" color="lavender" />
          <Activity name="Lana Steiner" initialsText="LS" action="joined" target="the workspace" time="3 hours ago" color="mint" />
          <Activity name="Demi Wilkinson" initialsText="DW" action="commented on" target="Design System v2" time="Yesterday" color="sky" />
        </section>
        <section className="panel access-panel">
          <div className="panel-heading"><div><h2>Your access</h2><p>Permissions for your role</p></div><span className={`role-pill ${currentRole.color}`}>{currentRole.label}</span></div>
          <PermissionRow icon={<LayoutDashboard size={15} />} label="View dashboard" allowed />
          <PermissionRow icon={<FileText size={15} />} label="View documents" allowed />
          <PermissionRow icon={<FileText size={15} />} label="Edit documents" allowed={user.role === "admin" || user.role === "editor"} />
          <PermissionRow icon={<Users size={15} />} label="Manage members" allowed={user.role === "admin"} />
          <button className="access-link" onClick={() => onNavigate("content")}>Explore workspace <ArrowUpRight size={14} /></button>
        </section>
      </div>
      <p className="dashboard-footnote"><LockKeyhole size={13} /> Access is managed by your workspace administrator.</p>
    </div>
  );
}

function StatCard({ icon, label, value, change, positive }) {
  return <div className="stat-card"><div className="stat-top"><span className="stat-icon">{icon}</span><button className="icon-button"><MoreHorizontal size={17} /></button></div><p className="stat-label">{label}</p><div className="stat-bottom"><strong>{value}</strong><span className={`stat-change ${positive ? "positive" : ""}`}>{positive && <ArrowUpRight size={13} />}{change}</span></div></div>;
}

function Activity({ name, initialsText, action, target, time, color }) {
  return <div className="activity-row"><div className={`activity-avatar ${color}`}>{initialsText}</div><div className="activity-copy"><p><strong>{name}</strong> {action} <b>{target}</b></p><span>{time}</span></div><button className="icon-button"><MoreHorizontal size={16} /></button></div>;
}

function PermissionRow({ icon, label, allowed }) {
  return <div className="permission-row"><span className="permission-icon">{icon}</span><span>{label}</span><span className={`permission-state ${allowed ? "yes" : ""}`}>{allowed ? <><Check size={13} /> Allowed</> : <><X size={13} /> No access</>}</span></div>;
}

function Members({ user }) {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const refresh = useCallback(() => {
    setLoading(true);
    api("/users").then(({ users }) => setMembers(users)).catch((reason) => setError(reason.message)).finally(() => setLoading(false));
  }, []);
  useEffect(() => refresh(), [refresh]);

  const updateRole = async (id, role) => {
    setError(""); setNotice("");
    try {
      await api(`/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) });
      setNotice("Member role updated.");
      refresh();
    } catch (reason) { setError(reason.message); }
  };
  const removeMember = async (member) => {
    if (!window.confirm(`Remove ${member.name} from this workspace?`)) return;
    setError(""); setNotice("");
    try {
      await api(`/users/${member._id}`, { method: "DELETE" });
      setNotice(`${member.name} was removed.`);
      refresh();
    } catch (reason) { setError(reason.message); }
  };
  const filtered = useMemo(() => members.filter((member) => `${member.name} ${member.email}`.toLowerCase().includes(search.toLowerCase())), [members, search]);

  return (
    <div className="page-content members-page">
      <div className="welcome-row members-title-row"><div><p className="eyebrow">PEOPLE & PERMISSIONS</p><h1>Members</h1><p className="page-subtitle">Manage who has access to your workspace.</p></div><button className="button button-primary" onClick={() => { navigator.clipboard?.writeText(window.location.origin); setNotice("Workspace signup link copied. New accounts start as viewers."); }}><Plus size={16} /> Invite member</button></div>
      <div className="member-summary"><div className="member-summary-icon"><Users size={18} /></div><div><strong>{members.length} members</strong><span>in your workspace</span></div><div className="summary-avatars">{members.slice(0, 4).map((member) => <div key={member._id} className="mini-avatar">{initials(member.name)}</div>)}</div></div>
      <section className="panel member-panel">
        <div className="member-toolbar"><div><h2>All members</h2><p>Roles determine what each person can access.</p></div><label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search members" /></label></div>
        {(error || notice) && <div className={error ? "inline-error" : "inline-notice"} role="status">{error || notice}</div>}
        <div className="member-table-wrap"><table className="member-table"><thead><tr><th>NAME</th><th>ROLE</th><th>JOINED</th><th></th></tr></thead><tbody>
          {loading && <tr><td colSpan="4" className="empty-row">Loading members…</td></tr>}
          {!loading && filtered.map((member) => {
            const role = roleDetails[member.role];
            return <tr key={member._id}><td><div className="member-name"><div className={`activity-avatar ${role.color}`}>{initials(member.name)}</div><div><strong>{member.name}{member._id === user.id && <span className="you-label">YOU</span>}</strong><span>{member.email}</span></div></div></td><td><label className="role-select-wrap"><span className={`role-dot ${role.color}`} /><select value={member.role} disabled={member._id === user.id} onChange={(event) => updateRole(member._id, event.target.value)} aria-label={`Role for ${member.name}`}><option value="admin">Admin</option><option value="editor">Editor</option><option value="viewer">Viewer</option></select><ChevronDown size={13} /></label></td><td className="joined-date">{new Date(member.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</td><td><button className="icon-button row-more" title={`Remove ${member.name}`} disabled={member._id === user.id} onClick={() => removeMember(member)}><MoreHorizontal size={18} /></button></td></tr>;
          })}
          {!loading && filtered.length === 0 && <tr><td colSpan="4" className="empty-row">No members match your search.</td></tr>}
        </tbody></table></div>
        <div className="table-footer"><span>Showing {filtered.length} of {members.length} members</span><div><button disabled>Previous</button><button disabled>Next</button></div></div>
      </section>
      <div className="role-info-grid"><RoleInfo role="admin" icon={<ShieldCheck size={17} />} /><RoleInfo role="editor" icon={<FileText size={17} />} /><RoleInfo role="viewer" icon={<Eye size={17} />} /></div>
      <p className="dashboard-footnote"><LockKeyhole size={13} /> Role changes take effect immediately across the workspace.</p>
    </div>
  );
}

function RoleInfo({ role, icon }) {
  const details = {
    admin: "Manage members, roles, and all workspace settings.",
    editor: "Create and edit shared documents and content.",
    viewer: "View shared documents and workspace activity.",
  };
  return <div className="role-info-card"><span className={`role-info-icon ${role}`}>{icon}</span><div><strong>{roleDetails[role].label}</strong><p>{details[role]}</p></div></div>;
}

function ContentPage({ user }) {
  const editable = user.role === "admin" || user.role === "editor";
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const refresh = useCallback(() => {
    setLoading(true);
    api("/content")
      .then(({ documents: results }) => setDocuments(results))
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => refresh(), [refresh]);

  const saveDocument = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const documentData = Object.fromEntries(formData.entries());
    setError(""); setNotice("");
    try {
      if (editing?._id) {
        await api(`/content/${editing._id}`, { method: "PATCH", body: JSON.stringify(documentData) });
      } else {
        await api("/content", { method: "POST", body: JSON.stringify(documentData) });
      }
      setEditing(null);
      setNotice("Document saved.");
      refresh();
    } catch (reason) { setError(reason.message); }
  };
  const deleteDocument = async (document) => {
    if (!window.confirm(`Delete “${document.title}”?`)) return;
    setError(""); setNotice("");
    try {
      await api(`/content/${document._id}`, { method: "DELETE" });
      setNotice("Document deleted.");
      refresh();
    } catch (reason) { setError(reason.message); }
  };
  return <div className="page-content"><div className="welcome-row"><div><p className="eyebrow">WORKSPACE LIBRARY</p><h1>Documents</h1><p className="page-subtitle">Shared resources for your team.</p></div>{editable && <button className="button button-primary" onClick={() => setEditing({ title: "", category: "General", body: "" })}><Plus size={16} /> New document</button>}</div>
    {!editable && <div className="notice-banner"><div className="notice-icon"><Eye size={17} /></div><div><strong>Read-only access</strong><p>Your Viewer role can browse documents but can’t make changes.</p></div><span className="role-pill gray">Viewer</span></div>}
    {(error || notice) && <div className={error ? "inline-error" : "inline-notice"} role="status">{error || notice}</div>}
    <section className="panel documents-panel"><div className="panel-heading"><div><h2>All documents</h2><p>Recently updated workspace files</p></div><span className="document-total">{documents.length} documents</span></div>
      {loading && <div className="empty-documents">Loading documents…</div>}
      {!loading && documents.map((doc) => <div className="document-row" key={doc._id}><div className="document-icon"><FileText size={17} /></div><div className="document-copy"><strong>{doc.title}</strong><span>{doc.category} · Updated {new Date(doc.updatedAt).toLocaleDateString()}</span></div><div className="document-author">{doc.createdBy?.name || "Workspace member"}</div>{editable ? <div className="document-actions"><button className="icon-button" title="Edit document" onClick={() => setEditing(doc)}><Settings2 size={15} /></button><button className="icon-button" title="Delete document" onClick={() => deleteDocument(doc)}><X size={15} /></button></div> : <span className="read-label"><Eye size={14} /> Read only</span>}</div>)}
      {!loading && documents.length === 0 && <div className="empty-documents">No documents yet.{editable && " Create one to get started."}</div>}
    </section>
    <p className="dashboard-footnote"><LockKeyhole size={13} /> Document actions are limited by your {roleDetails[user.role].label} role.</p>
    {editing && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}><section className="document-modal" role="dialog" aria-modal="true" aria-labelledby="document-modal-title"><div className="modal-heading"><div><p className="eyebrow">WORKSPACE LIBRARY</p><h2 id="document-modal-title">{editing._id ? "Edit document" : "New document"}</h2></div><button className="icon-button" onClick={() => setEditing(null)} aria-label="Close dialog"><X size={18} /></button></div><form onSubmit={saveDocument}><label>Title<input name="title" defaultValue={editing.title} maxLength={120} required autoFocus /></label><label>Category<input name="category" defaultValue={editing.category} maxLength={40} /></label><label>Content<textarea name="body" defaultValue={editing.body} maxLength={20000} rows={6} placeholder="Write something for your team…" /></label><div className="modal-actions"><button type="button" className="button" onClick={() => setEditing(null)}>Cancel</button><button type="submit" className="button button-primary">Save document</button></div></form></section></div>}
  </div>;
}

export default App;
