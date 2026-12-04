"use client";

import React, { useEffect, useState } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface UserRow {
  id: string;
  email: string;
  fullName: string;
  role: string;
  allowedSubjects: string[];
  allowedGrades: number[];
  canPublishDirectly: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("Teacher@123");
  const [role, setRole] = useState("teacher");
  const [canPublishDirectly, setCanPublishDirectly] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    const res = await fetch("/api/admin/users");
    if (!res.ok) {
      setError("Chỉ Super Admin mới có quyền quản lý tài khoản & phân quyền.");
      return;
    }
    const data = await res.json();
    setUsers(data.users || []);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        fullName,
        password,
        role,
        canPublishDirectly,
        allowedSubjects: ["math", "vietnamese", "english"],
        allowedGrades: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      }),
    });
    if (res.ok) {
      setEmail("");
      setFullName("");
      await loadUsers();
    } else {
      const d = await res.json();
      alert(d.error || "Không thể tạo tài khoản.");
    }
  };

  const toggleDirectPublish = async (user: UserRow) => {
    await fetch(`/api/admin/users/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        canPublishDirectly: !user.canPublishDirectly,
      }),
    });
    await loadUsers();
  };

  return (
    <AdminShell>
      <div className="space-y-6 max-w-6xl">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            Phân quyền Tài khoản (RBAC)
          </h1>
          <p className="text-sm text-slate-600">
            Super Admin tạo tài khoản giáo viên và cấp quyền xuất bản trực tiếp hoặc giới hạn phạm vi môn/lớp.
          </p>
        </div>

        {error ? (
          <div className="bg-white border border-rose-200 rounded-xl p-8 text-center text-rose-600 font-semibold">
            {error}
          </div>
        ) : (
          <>
            <form
              onSubmit={handleCreateUser}
              className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Họ tên
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Cô Lan Anh"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="lananh@dingdongkids.vn"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Vai trò
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  <option value="teacher">Teacher (Giáo viên)</option>
                  <option value="super_admin">Super Admin</option>
                  <option value="student">Student (Học sinh)</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 pb-2">
                <input
                  type="checkbox"
                  checked={canPublishDirectly}
                  onChange={(e) => setCanPublishDirectly(e.target.checked)}
                />
                Xuất bản trực tiếp
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-slate-900 text-[#D4F638] text-xs font-bold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Tạo tài khoản
              </button>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Họ tên & Email</th>
                      <th className="px-4 py-3">Vai trò</th>
                      <th className="px-4 py-3">Phạm vi Môn / Lớp</th>
                      <th className="px-4 py-3">Quyền xuất bản</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{u.fullName}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {u.role === "student"
                            ? "Học sinh"
                            : `Môn: ${u.allowedSubjects.join(", ") || "Tất cả"} · Lớp: ${u.allowedGrades.join(", ") || "Tất cả"}`}
                        </td>
                        <td className="px-4 py-3">
                          {u.role === "teacher" ? (
                            <button
                              type="button"
                              onClick={() => toggleDirectPublish(u)}
                              className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                u.canPublishDirectly
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                  : "bg-amber-50 text-amber-800 border-amber-300"
                              }`}
                            >
                              {u.canPublishDirectly
                                ? "Xuất bản trực tiếp"
                                : "Cần gửi duyệt (In Review)"}
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
