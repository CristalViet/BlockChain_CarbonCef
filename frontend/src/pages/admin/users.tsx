import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type User = { id: string; email: string; role: "USER" | "AUDITOR" | "ADMIN"; wallet: string | null };

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (!token) return router.push("/login");
    if (role !== "ADMIN") return setError("Bạn không có quyền truy cập trang này.");
    try {
      const data = await api.admin.users(token);
      setUsers(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateRole = async (userId: string, role: User["role"]) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      await api.admin.setUserRole(token, userId, role);
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Quản lý người dùng</h1>
      </div>
      {loading && <p className="mt-4">Đang tải...</p>}
      {error && <p className="mt-4 text-red-600">{error}</p>}
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="text-left text-sm font-semibold text-gray-700">
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Role</th>
              <th className="px-4 py-2">Wallet Address</th>
              <th className="px-4 py-2">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id} className="text-sm">
                <td className="px-4 py-2">{u.email}</td>
                <td className="px-4 py-2 uppercase">{u.role}</td>
                <td className="px-4 py-2">
                  {u.wallet ? (
                    <span className="font-mono text-xs text-gray-700" title={u.wallet}>
                      {u.wallet.slice(0, 10)}...{u.wallet.slice(-8)}
                    </span>
                  ) : (
                    <span className="text-gray-400 italic">Chưa có</span>
                  )}
                </td>
                <td className="px-4 py-2">
                  <select
                    className="rounded border px-2 py-1 text-sm"
                    value={u.role}
                    onChange={(e) => updateRole(u.id, e.target.value as User["role"])}
                  >
                    <option value="USER">USER</option>
                    <option value="AUDITOR">AUDITOR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

