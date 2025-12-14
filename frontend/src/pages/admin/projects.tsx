import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type Project = { id: string; name: string; description: string };

export default function AdminProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const token = () => localStorage.getItem("token");
  const role = () => localStorage.getItem("role");

  const load = async () => {
    const t = token();
    if (!t) return router.push("/login");
    if (role() !== "ADMIN") {
      setError("Bạn không có quyền truy cập trang này.");
      setLoading(false);
      return;
    }
    try {
      // reuse public projects list
      const list = await api.projects(t);
      setProjects(list.map((p: any) => ({ ...p, id: p._id || p.id })));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createProject = async (e: FormEvent) => {
    e.preventDefault();
    const t = token();
    if (!t) return;
    try {
      await api.admin.createProject(t, name, description);
      setName("");
      setDescription("");
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const updateProject = async (projectId: string, data: Partial<Project>) => {
    const t = token();
    if (!t) return;
    try {
      await api.admin.updateProject(t, projectId, data);
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const deleteProject = async (projectId: string) => {
    const t = token();
    if (!t) return;
    try {
      await api.admin.deleteProject(t, projectId);
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Quản lý project</h1>
      </div>
      {loading && <p className="mt-4">Đang tải...</p>}
      {error && <p className="mt-4 text-red-600">{error}</p>}

      <form onSubmit={createProject} className="mt-4 space-y-3 rounded border bg-white p-4 shadow">
        <div>
          <label className="block text-sm font-medium">Tên project</label>
          <input
            className="mt-1 w-full rounded border px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Mô tả</label>
          <textarea
            className="mt-1 w-full rounded border px-3 py-2"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">
          Tạo mới
        </button>
      </form>

      <div className="mt-6 space-y-3">
        {projects.map((p) => (
          <div key={p.id} className="rounded border bg-white p-4 shadow">
            <div className="flex items-start justify-between gap-3">
              <div>
                <input
                  className="w-full rounded border px-2 py-1 text-sm font-semibold"
                  value={p.name}
                  onChange={(e) => updateProject(p.id, { name: e.target.value })}
                />
                <textarea
                  className="mt-2 w-full rounded border px-2 py-1 text-sm"
                  value={p.description}
                  onChange={(e) => updateProject(p.id, { description: e.target.value })}
                />
              </div>
              <button
                onClick={() => deleteProject(p.id)}
                className="rounded bg-red-600 px-3 py-1 text-white text-sm"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}

