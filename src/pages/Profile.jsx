import { FaUserCircle, FaEnvelope, FaCloud, FaUserCheck } from "react-icons/fa";
import Sidebar from "../components/Sidebar";
import useCloudFiles from "../hooks/useCloudFiles";

export default function Profile() {
  const { user, files } = useCloudFiles();
  const activeFiles = files.filter((file) => !file.deleted);
  const bytes = activeFiles.reduce(
    (total, file) => total + (file.size || 0),
    0,
  );
  const limit = 5 * 1024 * 1024 * 1024;
  const percentage = Math.min((bytes / limit) * 100, 100);
  const size =
    bytes < 1024 ** 2
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / 1024 ** 2).toFixed(2)} MB`;
  return (
    <div className="cv-layout">
      <Sidebar />
      <main className="cv-page">
        <h1 className="text-3xl font-bold mb-2">My Profile</h1>
        <p className="cv-muted mb-7">
          Your CloudVault account and storage overview.
        </p>
        <div className="cv-file-card p-7 max-w-3xl">
          <div className="flex items-center gap-4">
            <FaUserCircle className="text-5xl text-blue-500" />
            <div>
              <h2 className="text-xl font-bold">
                {user?.displayName || "CloudVault User"}
              </h2>
              <p className="cv-muted">{user?.email}</p>
              <span className="inline-flex items-center gap-2 text-green-500 text-sm mt-2">
                <FaUserCheck /> Active account
              </span>
            </div>
          </div>
          <hr className="my-6 border-slate-600" />
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <p className="cv-muted text-sm">Email</p>
              <p className="font-medium mt-1">
                <FaEnvelope className="inline mr-2" />
                {user?.email}
              </p>
            </div>
            <div>
              <p className="cv-muted text-sm">Files in cloud</p>
              <p className="font-medium mt-1">{activeFiles.length} files</p>
            </div>
          </div>
          <div className="mt-8">
            <div className="flex justify-between mb-2">
              <span className="font-semibold">
                <FaCloud className="inline mr-2 text-blue-500" />
                Storage used
              </span>
              <span>{size} / 5 GB</span>
            </div>
            <div className="cv-progress">
              <div style={{ width: `${percentage}%` }} />
            </div>
            <p className="cv-muted text-xs mt-2">
              Usage is calculated from active Firestore file records. The 5 GB
              figure is an app display quota, not a Firebase plan guarantee.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
