import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCloudUploadAlt, FaFileAlt } from "react-icons/fa";
import Sidebar from "../components/Sidebar";
import useCloudFiles from "../hooks/useCloudFiles";
import { uploadCloudFile } from "../services/cloudFiles";

const MAX_FILE_SIZE = 100 * 1024 * 1024; // App policy limit (100 MB).

export default function Upload() {
  const navigate = useNavigate();
  const { user, folders, files } = useCloudFiles();
  const [selected, setSelected] = useState(null);
  const [folderId, setFolderId] = useState("");
  const [existingId, setExistingId] = useState("");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [allowDuplicate, setAllowDuplicate] = useState(false);

  const startUpload = async () => {
    if (!selected || !user) {
      setError("Please choose a file and sign in.");
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      setError("File exceeds the 100 MB app limit.");
      return;
    }
    setError("");
    setProgress(0);
    setUploading(true);
    try {
      const existingFile = existingId
        ? files.find((f) => f.id === existingId)
        : null;
      await uploadCloudFile({
        uid: user.uid,
        file: selected,
        folderId: folderId || null,
        existingFile,
        allowDuplicate,
        onProgress: setProgress,
      });
      navigate("/files");
    } catch (e) {
      setError(
        e.code === "duplicate-file"
          ? `${e.message} Select the existing file in “Create new version” or tick “Upload duplicate anyway”.`
          : e.message,
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="cv-layout">
      <Sidebar />
      <main className="cv-page max-w-4xl">
        <h1 className="text-3xl font-bold">Upload to CloudVault</h1>
        <p className="cv-muted mt-1 mb-7">
          Your file will be uploaded to Cloudinary and indexed in Firestore.
        </p>
        <section className="cv-upload-card">
          <label className="cv-dropzone">
            <FaCloudUploadAlt className="text-5xl text-blue-500" />
            <h2 className="text-xl font-semibold mt-3">
              Choose a file to upload
            </h2>
            <p className="cv-muted text-sm mt-1">
              Any file type · Maximum 100 MB
            </p>
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                setSelected(e.target.files?.[0] || null);
                setError("");
              }}
            />
          </label>
          {selected && (
            <div className="cv-selected-file">
              <FaFileAlt className="text-2xl text-blue-500" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">{selected.name}</p>
                <p className="cv-muted text-sm">
                  {(selected.size / 1024 / 1024).toFixed(2)} MB ·{" "}
                  {selected.type || "Unknown type"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-red-500"
              >
                Remove
              </button>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            <label className="cv-label">
              Save in folder
              <select
                className="cv-select w-full mt-2"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
              >
                <option value="">Root / My Files</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="cv-label">
              Create new version (optional)
              <select
                className="cv-select w-full mt-2"
                value={existingId}
                onChange={(e) => setExistingId(e.target.value)}
              >
                <option value="">Upload as new file</option>
                {files
                  .filter((f) => !f.deleted)
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <label className="flex items-center gap-2 mt-4 text-sm">
            <input
              type="checkbox"
              checked={allowDuplicate}
              onChange={(e) => setAllowDuplicate(e.target.checked)}
            />{" "}
            Upload duplicate anyway (not recommended)
          </label>
          {uploading && (
            <div className="mt-6">
              <div className="flex justify-between text-sm mb-2">
                <span>Uploading to cloud...</span>
                <b>{progress}%</b>
              </div>
              <div className="cv-progress">
                <div style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          {error && <p className="cv-alert mt-4">{error}</p>}
          <div className="flex gap-3 mt-6">
            <button
              type="button"
              className="cv-button"
              disabled={!selected || uploading}
              onClick={startUpload}
            >
              {uploading ? "Uploading..." : "Upload File"}
            </button>
            <button
              type="button"
              className="cv-button secondary"
              disabled={uploading}
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}