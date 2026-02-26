"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Shield, ShieldCheck, Plus, Trash2, Edit2, Save, X,
  Crown, Users, ChevronDown, ChevronUp, Loader2, AlertTriangle, Check
} from "lucide-react";

const ALL_PERMISSIONS = [
  "users", "credits", "billing", "conversations", "models",
  "providers", "system", "logs", "analytics", "settings",
  "channels", "integrations", "security", "prompts", "skills",
] as const;

type Permission = typeof ALL_PERMISSIONS[number];
type AdminRole = "super_admin" | "admin";

interface AdminRecord {
  id: string;
  role: AdminRole;
  permissions: Permission[];
  addedBy: string | null;
  createdAt: string;
  user: { id: string; name: string | null; email: string; image: string | null; plan: string };
}

const PERMISSION_LABELS: Record<Permission, string> = {
  users: "User Management",
  credits: "Credit Ledger",
  billing: "Billing & Plans",
  conversations: "Conversations",
  models: "Models & Routing",
  providers: "LLM Providers",
  system: "System Health",
  logs: "System Logs",
  analytics: "Analytics",
  settings: "Platform Settings",
  channels: "Channels",
  integrations: "Integrations",
  security: "Security",
  prompts: "System Prompts",
  skills: "Agent Skills",
};

export default function AdminsPage() {
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add admin form
  const [showAdd, setShowAdd] = useState(false);
  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState<AdminRole>("admin");
  const [addPerms, setAddPerms] = useState<Permission[]>([]);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Edit state
  const [editId, setEditId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<AdminRole>("admin");
  const [editPerms, setEditPerms] = useState<Permission[]>([]);
  const [editLoading, setEditLoading] = useState(false);

  // Delete confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/admins");
      if (!res.ok) {
        const d = await res.json();
        if (res.status === 403) setError("You need Super Admin access to manage admins.");
        else setError(d.error || "Failed to load");
        return;
      }
      const data = await res.json();
      setAdmins(data.admins || []);
    } catch (_e) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAdmins(); }, [fetchAdmins]);

  const handleAdd = async () => {
    if (!addEmail.trim()) return;
    setAddLoading(true);
    setAddError(null);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: addEmail.trim(), role: addRole, permissions: addPerms }),
      });
      const data = await res.json();
      if (!res.ok) { setAddError(data.error || "Failed"); return; }
      showToast(`Admin added: ${addEmail}`);
      setAddEmail(""); setAddRole("admin"); setAddPerms([]); setShowAdd(false);
      fetchAdmins();
    } catch (_e) { setAddError("Network error"); }
    finally { setAddLoading(false); }
  };

  const startEdit = (admin: AdminRecord) => {
    setEditId(admin.id);
    setEditRole(admin.role);
    setEditPerms(admin.permissions);
  };

  const handleEdit = async () => {
    if (!editId) return;
    setEditLoading(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminUserId: editId, role: editRole, permissions: editPerms }),
      });
      const data = await res.json();
      if (!res.ok) { showToast(data.error || "Failed", false); return; }
      showToast("Admin updated");
      setEditId(null);
      fetchAdmins();
    } catch (_e) { showToast("Network error", false); }
    finally { setEditLoading(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminUserId: deleteId }),
      });
      const data = await res.json();
      if (!res.ok) { showToast(data.error || "Failed", false); setDeleteId(null); return; }
      showToast("Admin access revoked");
      setDeleteId(null);
      fetchAdmins();
    } catch (_e) { showToast("Network error", false); }
    finally { setDeleteLoading(false); }
  };

  const togglePerm = (perm: Permission, list: Permission[], setList: (p: Permission[]) => void) => {
    setList(list.includes(perm) ? list.filter(p => p !== perm) : [...list, perm]);
  };

  const selectAll = (setList: (p: Permission[]) => void) => setList([...ALL_PERMISSIONS]);
  const clearAll = (setList: (p: Permission[]) => void) => setList([]);

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 className="w-7 h-7 animate-spin" style={{ color: "var(--admin-accent)" }} />
    </div>
  );

  if (error) return (
    <div className="admin-card p-8 text-center max-w-md mx-auto mt-12">
      <AlertTriangle className="w-8 h-8 mx-auto mb-3" style={{ color: "var(--admin-red)" }} />
      <p className="font-semibold" style={{ color: "var(--admin-text)" }}>{error}</p>
    </div>
  );

  const superAdmins = admins.filter(a => a.role === "super_admin");
  const regularAdmins = admins.filter(a => a.role === "admin");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--admin-text)" }}>Admin Management</h1>
          <p className="text-sm mt-1" style={{ color: "var(--admin-text-muted)" }}>
            {admins.length} admin{admins.length !== 1 ? "s" : ""} · Super admins have unrestricted access
          </p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-opacity hover:opacity-80"
          style={{ background: "var(--admin-accent)" }}
        >
          <Plus className="w-4 h-4" />
          Add Admin
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-sm font-medium text-white transition-all`}
          style={{ background: toast.ok ? "var(--admin-green)" : "var(--admin-red)" }}>
          {toast.ok ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          {toast.msg}
        </div>
      )}

      {/* Add Admin Form */}
      {showAdd && (
        <div className="admin-card p-6 border-2" style={{ borderColor: "var(--admin-accent)" }}>
          <h2 className="font-semibold text-base mb-4" style={{ color: "var(--admin-text)" }}>Add New Admin</h2>
          <div className="space-y-4">
            <div>
              <label className="admin-label">User Email (must already have an account)</label>
              <input
                type="email"
                value={addEmail}
                onChange={e => setAddEmail(e.target.value)}
                className="admin-input w-full"
                placeholder="user@example.com"
              />
            </div>

            {/* Role */}
            <div>
              <label className="admin-label">Role</label>
              <div className="flex gap-3">
                {(["admin", "super_admin"] as AdminRole[]).map(r => (
                  <button
                    key={r}
                    onClick={() => setAddRole(r)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                      addRole === r ? "text-white" : ""
                    }`}
                    style={addRole === r ? {
                      background: r === "super_admin" ? "#7C3AED" : "var(--admin-accent)",
                      borderColor: "transparent",
                      color: "white"
                    } : { borderColor: "var(--admin-border)", color: "var(--admin-text-secondary)" }}
                  >
                    {r === "super_admin" ? <Crown className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                    {r === "super_admin" ? "Super Admin" : "Admin"}
                  </button>
                ))}
              </div>
              {addRole === "super_admin" && (
                <p className="text-xs mt-1.5" style={{ color: "var(--admin-amber)" }}>
                  ⚠ Super admins have full unrestricted access to everything
                </p>
              )}
            </div>

            {/* Permissions (only for admin role) */}
            {addRole === "admin" && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="admin-label">Permissions</label>
                  <div className="flex gap-2">
                    <button onClick={() => selectAll(setAddPerms)} className="text-xs" style={{ color: "var(--admin-accent)" }}>All</button>
                    <span className="text-xs" style={{ color: "var(--admin-border)" }}>·</span>
                    <button onClick={() => clearAll(setAddPerms)} className="text-xs" style={{ color: "var(--admin-text-muted)" }}>None</button>
                  </div>
                </div>
                <PermissionGrid perms={addPerms} onChange={p => togglePerm(p, addPerms, setAddPerms)} />
              </div>
            )}

            {addError && <p className="text-sm" style={{ color: "var(--admin-red)" }}>{addError}</p>}

            <div className="flex gap-2">
              <button onClick={handleAdd} disabled={addLoading || !addEmail.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                style={{ background: "var(--admin-accent)" }}>
                {addLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                Add Admin
              </button>
              <button onClick={() => { setShowAdd(false); setAddError(null); setAddEmail(""); }}
                className="px-4 py-2 rounded-lg text-sm border"
                style={{ borderColor: "var(--admin-border)", color: "var(--admin-text-secondary)" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Super Admins */}
      <AdminSection
        title="Super Admins"
        icon={<Crown className="w-4 h-4" />}
        color="#7C3AED"
        admins={superAdmins}
        editId={editId}
        editRole={editRole}
        editPerms={editPerms}
        editLoading={editLoading}
        deleteId={deleteId}
        deleteLoading={deleteLoading}
        onEdit={startEdit}
        onEditRoleChange={setEditRole}
        onEditPermChange={(p) => togglePerm(p, editPerms, setEditPerms)}
        onEditSelectAll={() => selectAll(setEditPerms)}
        onEditClearAll={() => clearAll(setEditPerms)}
        onEditSave={handleEdit}
        onEditCancel={() => setEditId(null)}
        onDeleteRequest={setDeleteId}
        onDeleteConfirm={handleDelete}
        onDeleteCancel={() => setDeleteId(null)}
      />

      {/* Regular Admins */}
      <AdminSection
        title="Admins"
        icon={<Shield className="w-4 h-4" />}
        color="var(--admin-accent)"
        admins={regularAdmins}
        editId={editId}
        editRole={editRole}
        editPerms={editPerms}
        editLoading={editLoading}
        deleteId={deleteId}
        deleteLoading={deleteLoading}
        onEdit={startEdit}
        onEditRoleChange={setEditRole}
        onEditPermChange={(p) => togglePerm(p, editPerms, setEditPerms)}
        onEditSelectAll={() => selectAll(setEditPerms)}
        onEditClearAll={() => clearAll(setEditPerms)}
        onEditSave={handleEdit}
        onEditCancel={() => setEditId(null)}
        onDeleteRequest={setDeleteId}
        onDeleteConfirm={handleDelete}
        onDeleteCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

function PermissionGrid({ perms, onChange }: { perms: string[]; onChange: (p: Permission) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {ALL_PERMISSIONS.map(p => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium text-left transition-all`}
          style={perms.includes(p) ? {
            background: "var(--admin-accent-soft)",
            borderColor: "var(--admin-accent)",
            color: "var(--admin-accent)"
          } : {
            borderColor: "var(--admin-border)",
            color: "var(--admin-text-secondary)"
          }}
        >
          {perms.includes(p) && <Check className="w-3 h-3 flex-shrink-0" />}
          {!perms.includes(p) && <div className="w-3 h-3 flex-shrink-0" />}
          {PERMISSION_LABELS[p]}
        </button>
      ))}
    </div>
  );
}

interface AdminSectionProps {
  title: string;
  icon: React.ReactNode;
  color: string;
  admins: AdminRecord[];
  editId: string | null;
  editRole: AdminRole;
  editPerms: Permission[];
  editLoading: boolean;
  deleteId: string | null;
  deleteLoading: boolean;
  onEdit: (a: AdminRecord) => void;
  onEditRoleChange: (r: AdminRole) => void;
  onEditPermChange: (p: Permission) => void;
  onEditSelectAll: () => void;
  onEditClearAll: () => void;
  onEditSave: () => void;
  onEditCancel: () => void;
  onDeleteRequest: (id: string) => void;
  onDeleteConfirm: () => void;
  onDeleteCancel: () => void;
}

function AdminSection({
  title, icon, color, admins,
  editId, editRole, editPerms, editLoading,
  deleteId, deleteLoading,
  onEdit, onEditRoleChange, onEditPermChange, onEditSelectAll, onEditClearAll, onEditSave, onEditCancel,
  onDeleteRequest, onDeleteConfirm, onDeleteCancel
}: AdminSectionProps) {
  if (admins.length === 0) return (
    <div className="admin-card p-6">
      <div className="flex items-center gap-2 mb-3">
        <span style={{ color }}>{icon}</span>
        <h2 className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>{title}</h2>
        <span className="admin-badge admin-badge-gray">0</span>
      </div>
      <p className="text-sm" style={{ color: "var(--admin-text-muted)" }}>No {title.toLowerCase()} yet.</p>
    </div>
  );

  return (
    <div className="admin-card overflow-hidden">
      {/* Section header */}
      <div className="px-6 py-4 border-b flex items-center gap-2" style={{ borderColor: "var(--admin-border)" }}>
        <span style={{ color }}>{icon}</span>
        <h2 className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>{title}</h2>
        <span className="admin-badge admin-badge-gray ml-1">{admins.length}</span>
      </div>

      <div className="divide-y" style={{ borderColor: "var(--admin-border)" }}>
        {admins.map(admin => {
          const isEditing = editId === admin.id;
          const isDeleting = deleteId === admin.id;

          return (
            <div key={admin.id} className="p-5">
              {/* Admin row */}
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold text-white"
                  style={{ background: admin.role === "super_admin" ? "#7C3AED" : "var(--admin-accent)" }}>
                  {admin.user.name?.[0]?.toUpperCase() || admin.user.email[0]?.toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm" style={{ color: "var(--admin-text)" }}>
                      {admin.user.name || admin.user.email.split("@")[0]}
                    </p>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      admin.role === "super_admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                    }`}>
                      {admin.role === "super_admin" ? <Crown className="w-2.5 h-2.5" /> : <Shield className="w-2.5 h-2.5" />}
                      {admin.role === "super_admin" ? "Super Admin" : "Admin"}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-muted)" }}>{admin.user.email}</p>

                  {/* Permissions preview */}
                  {admin.role === "admin" && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {admin.permissions.length === 0 && (
                        <span className="text-xs italic" style={{ color: "var(--admin-text-muted)" }}>No permissions assigned</span>
                      )}
                      {admin.permissions.slice(0, 5).map(p => (
                        <span key={p} className="text-[10px] px-1.5 py-0.5 rounded"
                          style={{ background: "var(--admin-accent-soft)", color: "var(--admin-accent)" }}>
                          {PERMISSION_LABELS[p]}
                        </span>
                      ))}
                      {admin.permissions.length > 5 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded"
                          style={{ background: "var(--admin-bg-secondary)", color: "var(--admin-text-muted)" }}>
                          +{admin.permissions.length - 5} more
                        </span>
                      )}
                    </div>
                  )}
                  {admin.role === "super_admin" && (
                    <p className="text-[11px] mt-1.5 flex items-center gap-1" style={{ color: "#7C3AED" }}>
                      <ShieldCheck className="w-3 h-3" /> Full unrestricted access
                    </p>
                  )}
                </div>

                {/* Actions */}
                {!isEditing && !isDeleting && (
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => onEdit(admin)}
                      className="p-2 rounded-lg border hover:opacity-80 transition-opacity"
                      style={{ borderColor: "var(--admin-border)", color: "var(--admin-text-secondary)" }}
                      title="Edit">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => onDeleteRequest(admin.id)}
                      className="p-2 rounded-lg border hover:opacity-80 transition-opacity"
                      style={{ borderColor: "var(--admin-border)", color: "var(--admin-red)" }}
                      title="Revoke access">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Edit panel */}
              {isEditing && (
                <div className="mt-4 p-4 rounded-xl space-y-4"
                  style={{ background: "var(--admin-bg-secondary)", border: "1px solid var(--admin-border)" }}>
                  <div>
                    <label className="admin-label">Role</label>
                    <div className="flex gap-2 mt-1">
                      {(["admin", "super_admin"] as AdminRole[]).map(r => (
                        <button key={r} onClick={() => onEditRoleChange(r)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-all"
                          style={editRole === r ? {
                            background: r === "super_admin" ? "#7C3AED" : "var(--admin-accent)",
                            borderColor: "transparent", color: "white"
                          } : { borderColor: "var(--admin-border)", color: "var(--admin-text-secondary)" }}>
                          {r === "super_admin" ? <Crown className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                          {r === "super_admin" ? "Super Admin" : "Admin"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {editRole === "admin" && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="admin-label">Permissions</label>
                        <div className="flex gap-2">
                          <button onClick={onEditSelectAll} className="text-xs" style={{ color: "var(--admin-accent)" }}>All</button>
                          <span className="text-xs" style={{ color: "var(--admin-border)" }}>·</span>
                          <button onClick={onEditClearAll} className="text-xs" style={{ color: "var(--admin-text-muted)" }}>None</button>
                        </div>
                      </div>
                      <PermissionGrid perms={editPerms} onChange={onEditPermChange} />
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button onClick={onEditSave} disabled={editLoading}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white disabled:opacity-50"
                      style={{ background: "var(--admin-accent)" }}>
                      {editLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                      Save Changes
                    </button>
                    <button onClick={onEditCancel}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border"
                      style={{ borderColor: "var(--admin-border)", color: "var(--admin-text-secondary)" }}>
                      <X className="w-3 h-3" /> Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Delete confirm */}
              {isDeleting && (
                <div className="mt-4 p-4 rounded-xl flex items-center gap-4"
                  style={{ background: "#FFF5F5", border: "1px solid var(--admin-red)" }}>
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" style={{ color: "var(--admin-red)" }} />
                  <div className="flex-1">
                    <p className="text-sm font-medium" style={{ color: "var(--admin-text)" }}>
                      Revoke admin access for <strong>{admin.user.email}</strong>?
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-muted)" }}>They'll lose access immediately.</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={onDeleteConfirm} disabled={deleteLoading}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-white disabled:opacity-50"
                      style={{ background: "var(--admin-red)" }}>
                      {deleteLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Revoke"}
                    </button>
                    <button onClick={onDeleteCancel}
                      className="px-3 py-1.5 rounded-lg text-xs border"
                      style={{ borderColor: "var(--admin-border)", color: "var(--admin-text-secondary)" }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
