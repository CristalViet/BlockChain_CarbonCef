import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Layout } from "../../components/Layout";
import { api } from "../../lib/api";

type Project = { _id?: string; id?: string; name: string };

type FileWithName = {
  file: File;
  customName: string;
};

export default function NewClaimPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<string>();
  const [error, setError] = useState("");
  const [files, setFiles] = useState<FileWithName[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    api
      .projects(token)
      .then((list) => {
        setProjects(list);
        if (list.length) setProjectId(list[0]._id || list[0].id);
      })
      .catch((e) => setError(e.message));
  }, []);

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    Array.from(selectedFiles).forEach((file) => {
      // Kiểm tra file type
      const allowedTypes = ["application/pdf", "image/png", "image/jpeg"];
      if (!allowedTypes.includes(file.type)) {
        setError(`File type not allowed: ${file.name}. Only PDF, PNG, JPEG are allowed.`);
        return;
      }

      // Thêm file với tên mặc định là tên file gốc
      setFiles((prev) => [
        ...prev,
        { file, customName: file.name.replace(/\.[^/.]+$/, "") }, // Bỏ extension
      ]);
    });

    // Reset input để có thể chọn lại file giống nhau
    e.target.value = "";
  };

  const handleFileRemove = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileNameChange = (index: number, newName: string) => {
    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, customName: newName } : f))
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token || !projectId) throw new Error("Missing data");

      setSubmitting(true);
      setError("");

      // 1. Tạo claim
      const claim = await api.createClaim(token, projectId);
      const claimId = claim._id || claim.id;

      if (!claimId) throw new Error("Failed to create claim");

      // 2. Upload các files nếu có
      if (files.length > 0) {
        for (const fileWithName of files) {
          await api.uploadFile(
            token,
            claimId.toString(),
            fileWithName.file,
            fileWithName.customName
          );
        }
      }

      router.push("/claims");
    } catch (err: any) {
      setError(err.message || "Failed to create claim");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <h1 className="text-2xl font-semibold">Create new claim</h1>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium">Project</label>
          <select
            className="mt-1 w-full rounded border px-3 py-2"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            required
          >
            <option value="">Select a project</option>
            {projects.map((p) => (
              <option key={p._id || p.id} value={p._id || p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Evidence Files (PDF, PNG, JPEG)
          </label>
          <div className="space-y-3">
            {files.map((fileWithName, index) => (
              <div
                key={index}
                className="flex items-center gap-2 rounded border bg-gray-50 p-3"
              >
                <div className="flex-1">
                  <input
                    type="text"
                    value={fileWithName.customName}
                    onChange={(e) => handleFileNameChange(index, e.target.value)}
                    placeholder="Enter file name"
                    className="w-full rounded border px-3 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Original: {fileWithName.file.name} ({(fileWithName.file.size / 1024).toFixed(2)} KB)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleFileRemove(index)}
                  className="rounded bg-red-500 px-3 py-1 text-sm text-white hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}

            <label className="inline-block cursor-pointer rounded border border-blue-600 bg-white px-4 py-2 text-blue-600 hover:bg-blue-50">
              <span>+ Add File</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,image/png,image/jpeg"
                multiple
                onChange={handleFileAdd}
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            You can upload multiple files. Each file can have a custom name.
          </p>
        </div>

        {error && <div className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        <div className="flex gap-2">
          <button
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
            type="submit"
            disabled={submitting || !projectId}
          >
            {submitting ? "Creating..." : "Submit claim"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/claims")}
            className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </Layout>
  );
}

