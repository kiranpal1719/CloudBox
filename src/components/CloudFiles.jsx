import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaFileAlt,
  FaImage,
  FaVideo,
  FaMusic,
  FaFolder,
  FaSearch,
  FaTrashRestore,
  FaTrash,
  FaHistory,
  FaDownload,
  FaFolderPlus,
  FaTimes,
} from "react-icons/fa";
import Sidebar from "./Sidebar";
import useCloudFiles from "../hooks/useCloudFiles";
import {
  createFolder,
  moveToTrash,
  restoreFromTrash,
  permanentlyDeleteFile,
  renameCloudFile,
  moveCloudFile,
  getFileVersions,
  restoreFileVersion,
  uploadCloudFile,
} from "../services/cloudFiles";

const formatSize = (bytes = 0) =>
  bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const iconFor = (type = "") =>
  type.startsWith("image/") ? (
    <FaImage className="text-blue-500" />
  ) : type.startsWith("video/") ? (
    <FaVideo className="text-purple-500" />
  ) : type.startsWith("audio/") ? (
    <FaMusic className="text-amber-500" />
  ) : (
    <FaFileAlt className="text-emerald-500" />
  );

export default function CloudFiles({ mode = "all" }) {
  const navigate = useNavigate();
  const { user, files, folders, loading, error } = useCloudFiles();
  const [search, setSearch] = useState("");
  const [folderId, setFolderId] = useState("all");
  const [category, setCategory] = useState("all");
  const [message, setMessage] = useState("");
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [versionTarget, setVersionTarget] = useState(null);
  const [versions, setVersions] = useState([]);
  const [busyId, setBusyId] = useState("");
  const [migrating, setMigrating] = useState(false);

  const legacyKey = user ? `myFiles_${user.uid}` : "";
  const legacyFiles = user
    ? (() => {
        try {
          return JSON.parse(localStorage.getItem(legacyKey) || "[]");
        } catch {
          return [];
        }
      })()
    : [];

  const migratableCount = legacyFiles.filter(
    (item) =>
      item.preview &&
      !files.some(
        (cloud) =>
          cloud.name === item.name &&
          cloud.size === Number(item.sizeBytes || 0),
      ),
  ).length;

  const visibleFiles = useMemo(
    () =>
      files
        .filter((file) => {
          if (mode === "trash" ? !file.deleted : file.deleted) return false;
          if (mode === "recent" && !file.uploadedAt) return false;
          if (folderId !== "all" && file.folderId !== folderId) return false;
          if (category === "image" && !file.type?.startsWith("image/"))
            return false;
          if (category === "video" && !file.type?.startsWith("video/"))
            return false;
          if (category === "audio" && !file.type?.startsWith("audio/"))
            return false;
          if (
            category === "document" &&
            /^(image|video|audio)\//.test(file.type || "")
          )
            return false;
          return file.name.toLowerCase().includes(search.toLowerCase());
        })
        .sort(
          (a, b) =>
            (b.updatedAt?.seconds || b.uploadedAt?.seconds || 0) -
            (a.updatedAt?.seconds || a.uploadedAt?.seconds || 0),
        )
        .slice(0, mode === "recent" ? 10 : undefined),
    [files, mode, folderId, category, search],
  );

  const migrateLegacy = async () => {
    if (!user || !legacyFiles.length) return;
    setMigrating(true);
    let migrated = 0;
    try {
      for (const old of legacyFiles) {
        if (!old.preview) continue;
        const response = await fetch(old.preview);
        const blob = await response.blob();
        const file = new File([blob], old.name || "legacy-file", {
          type: old.type || blob.type || "application/octet-stream",
        });
        await uploadCloudFile({
          uid: user.uid,
          file,
          folderId: null,
          allowDuplicate: false,
        });
        migrated += 1;
      }
      setMessage(
        `Migrated ${migrated} legacy file(s). Files without saved previews could not be recovered.`,
      );
    } catch (e) {
      setMessage(`Migration stopped after ${migrated} file(s): ${e.message}`);
    } finally {
      setMigrating(false);
    }
  };

  const addFolder = async () => {
    const name = window.prompt("Enter folder name");
    if (!name?.trim() || !user) return;
    try {
      await createFolder(user.uid, name, folderId === "all" ? null : folderId);
      setMessage("Folder created.");
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleVersions = async (file) => {
    setVersionTarget(file);
    try {
      setVersions(await getFileVersions(file.id));
    } catch (e) {
      setMessage(e.message);
    }
  };

  const saveRename = async () => {
    try {
      await renameCloudFile(renameTarget.id, renameValue);
      setRenameTarget(null);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const download = (file) => {
    const a = document.createElement("a");
    a.href = file.downloadURL;
    a.download = file.name;
    a.target = "_blank";
    a.rel = "noreferrer";
    a.click();
  };

  return (
    <div className="cv-layout">
      <Sidebar />
      <main
        className="cv-page"
        style={{
          paddingTop: "88px",
          paddingLeft: "28px",
          paddingRight: "28px",
          maxWidth: "none",
          marginLeft: 0,
        }}
      >
        <div className="flex flex-wrap justify-between items-start gap-3 mb-6 text-left">
          <div>
            <h1 className="text-3xl font-bold text-left">
              {mode === "trash"
                ? "Recycle Bin"
                : mode === "recent"
                  ? "Recent Files"
                  : mode === "dashboard"
                    ? "Dashboard"
                    : "My Files"}
            </h1>
            <p className="cv-muted mt-1 text-left">
              {mode === "trash"
                ? "Restore files or permanently remove them."
                : "Search, filter and organize your cloud files."}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="cv-button secondary" onClick={addFolder}>
              <FaFolderPlus /> New Folder
            </button>
            <button className="cv-button" onClick={() => navigate("/upload")}>
              + Upload
            </button>
          </div>
        </div>

        {error && <p className="cv-alert">{error}</p>}
        {message && <p className="cv-alert">{message}</p>}

        {legacyFiles.length > 0 && (
          <div className="cv-alert flex flex-wrap items-center justify-between gap-3">
            <span>
              Found {legacyFiles.length} old browser file record(s). Only files
              with a saved preview can be migrated ({migratableCount} possible).
            </span>
            <button
              className="cv-small-button"
              disabled={migrating || migratableCount === 0}
              onClick={migrateLegacy}
            >
              {migrating ? "Migrating..." : "Migrate old files"}
            </button>
          </div>
        )}

        <div className="cv-toolbar">
          <div className="cv-search">
            <FaSearch />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files by name..."
            />
          </div>
          {mode !== "trash" && (
            <>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="cv-select"
              >
                <option value="all">All types</option>
                <option value="image">Images</option>
                <option value="video">Videos</option>
                <option value="audio">Audio</option>
                <option value="document">Documents</option>
              </select>
              <select
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="cv-select"
              >
                <option value="all">All folders</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        {folders.length > 0 && mode !== "trash" && (
          <div className="flex flex-wrap gap-2 mb-5">
            {folders.map((folder) => (
              <button
                key={folder.id}
                onClick={() => setFolderId(folder.id)}
                className={`cv-folder-chip ${folderId === folder.id ? "selected" : ""}`}
              >
                <FaFolder />
                {folder.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p className="cv-muted">Loading your cloud files...</p>
        ) : visibleFiles.length === 0 ? (
          <div className="cv-empty">
            <FaFolder className="text-4xl text-blue-500" />
            <h2 className="text-xl font-semibold mt-3">No files found</h2>
            <p className="cv-muted mt-1">
              {mode === "trash"
                ? "Your recycle bin is empty."
                : "Upload a file or change your search/filter."}
            </p>
          </div>
        ) : (
          <div className="cv-file-grid">
            {visibleFiles.map((file) => (
              <article key={file.id} className="cv-file-card">
                <div className="cv-file-preview">
                  {file.type?.startsWith("image/") ? (
                    <img src={file.downloadURL} alt={file.name} />
                  ) : file.type?.startsWith("video/") ? (
                    <video src={file.downloadURL} controls />
                  ) : (
                    <span className="text-4xl">{iconFor(file.type)}</span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold truncate" title={file.name}>
                    {file.name}
                  </h3>
                  <p className="cv-muted text-sm mt-1">
                    {formatSize(file.size)} · {file.type || "Unknown type"}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {mode === "trash" ? (
                      <>
                        <button
                          className="cv-small-button"
                          onClick={() =>
                            restoreFromTrash(file.id).catch((e) =>
                              setMessage(e.message),
                            )
                          }
                        >
                          <FaTrashRestore /> Restore
                        </button>
                        <button
                          className="cv-small-button danger"
                          onClick={async () => {
                            if (
                              confirm(
                                "Permanently delete this file and its versions?",
                              )
                            ) {
                              setBusyId(file.id);
                              try {
                                await permanentlyDeleteFile(file);
                              } catch (e) {
                                setMessage(e.message);
                              } finally {
                                setBusyId("");
                              }
                            }
                          }}
                          disabled={busyId === file.id}
                        >
                          <FaTrash /> Delete forever
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="cv-small-button"
                          onClick={() => download(file)}
                        >
                          <FaDownload /> Download
                        </button>
                        <button
                          className="cv-small-button"
                          onClick={() => {
                            setRenameTarget(file);
                            setRenameValue(file.name);
                          }}
                        >
                          Rename
                        </button>
                        <button
                          className="cv-small-button"
                          onClick={() => handleVersions(file)}
                        >
                          <FaHistory /> Versions
                        </button>
                        <select
                          aria-label={`Move ${file.name} to folder`}
                          className="cv-select text-xs py-1"
                          value={file.folderId || ""}
                          onChange={(e) =>
                            moveCloudFile(
                              file.id,
                              e.target.value || null,
                            ).catch((err) => setMessage(err.message))
                          }
                        >
                          <option value="">Root</option>
                          {folders.map((folder) => (
                            <option key={folder.id} value={folder.id}>
                              {folder.name}
                            </option>
                          ))}
                        </select>
                        <button
                          className="cv-small-button danger"
                          onClick={() =>
                            moveToTrash(file.id).catch((e) =>
                              setMessage(e.message),
                            )
                          }
                        >
                          <FaTrash /> Trash
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {renameTarget && (
          <div className="cv-modal">
            <div className="cv-modal-card">
              <button
                className="float-right"
                onClick={() => setRenameTarget(null)}
              >
                <FaTimes />
              </button>
              <h2 className="text-xl font-bold mb-4">Rename file</h2>
              <input
                className="cv-input"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
              />
              <div className="flex gap-2 mt-4">
                <button className="cv-button" onClick={saveRename}>
                  Save
                </button>
                <button
                  className="cv-button secondary"
                  onClick={() => setRenameTarget(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {versionTarget && (
          <div className="cv-modal">
            <div className="cv-modal-card max-w-xl">
              <button
                className="float-right"
                onClick={() => setVersionTarget(null)}
              >
                <FaTimes />
              </button>
              <h2 className="text-xl font-bold mb-4">
                Version history: {versionTarget.name}
              </h2>
              {versions.length === 0 ? (
                <p className="cv-muted">No versions found.</p>
              ) : (
                versions.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-3 border-b py-3"
                  >
                    <div>
                      <p className="font-medium">{v.name}</p>
                      <p className="cv-muted text-xs">
                        {formatSize(v.size)} ·{" "}
                        {v.createdAt?.toDate?.().toLocaleString?.() ||
                          "Saved version"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <a
                        className="cv-small-button"
                        href={v.downloadURL}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open
                      </a>
                      <button
                        className="cv-small-button"
                        onClick={async () => {
                          try {
                            await restoreFileVersion(versionTarget.id, v);
                            setVersionTarget(null);
                            setMessage("Version restored.");
                          } catch (e) {
                            setMessage(e.message);
                          }
                        }}
                      >
                        Restore
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}