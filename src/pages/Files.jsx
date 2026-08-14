import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  FaFileAlt,
  FaDownload,
  FaTrash,
  FaImage,
  FaVideo,
  FaMusic,
  FaFolder,
  FaEye,
  FaTimes,
  FaThLarge,
  FaShareAlt,
} from "react-icons/fa";
import { auth } from "../firebase"; // apna sahi path daalo

// Category Filter Data — each with its own accent color identity
const CATEGORIES = [
  {
    id: "all",
    label: "All Files",
    icon: FaThLarge,
    activeBg: "bg-gray-900",
    idleIconBg: "bg-gray-100",
    idleIconColor: "text-gray-600",
  },
  {
    id: "image",
    label: "Images",
    icon: FaImage,
    activeBg: "bg-blue-600",
    idleIconBg: "bg-blue-50",
    idleIconColor: "text-blue-600",
  },
  {
    id: "video",
    label: "Videos",
    icon: FaVideo,
    activeBg: "bg-violet-600",
    idleIconBg: "bg-violet-50",
    idleIconColor: "text-violet-600",
  },
  {
    id: "document",
    label: "Documents",
    icon: FaFolder,
    activeBg: "bg-emerald-600",
    idleIconBg: "bg-emerald-50",
    idleIconColor: "text-emerald-600",
  },
  {
    id: "audio",
    label: "Audio",
    icon: FaMusic,
    activeBg: "bg-amber-500",
    idleIconBg: "bg-amber-50",
    idleIconColor: "text-amber-600",
  },
];

export default function Files() {
  const [files, setFiles] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    // Firebase auth state load hone mein thoda time leta hai,
    // isliye onAuthStateChanged use karna sabse safe hai
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        const storageKey = `myFiles_${user.uid}`;
        const storedFiles = JSON.parse(localStorage.getItem(storageKey)) || [];
        setFiles(storedFiles);
      } else {
        setFiles([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Delete Handler
  const handleDelete = (id) => {
    const user = auth.currentUser;
    if (!user) return;

    const storageKey = `myFiles_${user.uid}`;
    const updatedFiles = files.filter((file) => file.id !== id);
    setFiles(updatedFiles);
    localStorage.setItem(storageKey, JSON.stringify(updatedFiles));
  };

  // Download Handler
  const handleDownload = (file) => {
    if (file.preview) {
      const a = document.createElement("a");
      a.href = file.preview;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      alert(`Downloading ${file.name}...`);
    }
  };

  // Share Handler
  const handleShare = async (file) => {
    if (!file.preview) {
      alert("Preview not available for sharing.");
      return;
    }
    if (navigator.share) {
      try {
        const response = await fetch(file.preview);
        const blob = await response.blob();
        const shareFile = new File([blob], file.name, { type: file.type || blob.type });

        if (navigator.canShare && navigator.canShare({ files: [shareFile] })) {
          await navigator.share({ title: file.name, files: [shareFile] });
        } else {
          await navigator.share({ title: file.name, text: `Check out this file: ${file.name}` });
        }
      } catch (err) {
        console.log("Share cancelled or failed", err);
      }
    } else {
      navigator.clipboard.writeText(file.preview);
      alert("Sharing not supported on this browser — link copied instead!");
    }
  };

  const getFileIcon = (type) => {
    if (type?.startsWith("image/")) return <FaImage className="text-blue-500" size={32} />;
    if (type?.startsWith("video/")) return <FaVideo className="text-purple-500" size={32} />;
    if (type?.startsWith("audio/")) return <FaMusic className="text-amber-500" size={32} />;
    return <FaFileAlt className="text-emerald-500" size={32} />;
  };

  // Filter Logic
  const filteredFiles = files.filter((file) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "document") {
      return (
        !file.type?.startsWith("image/") &&
        !file.type?.startsWith("video/") &&
        !file.type?.startsWith("audio/")
      );
    }
    return file.type?.startsWith(activeCategory);
  });

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar />

      <main className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8 transition-all duration-300">
        
        {/* Title */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            My Files
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            Manage and organize all your uploaded media.
          </p>
        </div>

        {/* Category Filters (Mobile Horizontal Scrollable) */}
        <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-3 mb-6 scrollbar-none touch-pan-x">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 sm:gap-2.5 pl-1.5 pr-4 sm:pr-5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 active:scale-95 shrink-0 border ${
                  isActive
                    ? `${cat.activeBg} text-white border-transparent shadow-md`
                    : "bg-white text-gray-600 hover:bg-gray-50 border-gray-200 shadow-sm"
                }`}
              >
                <span
                  className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0 transition-colors duration-200 ${
                    isActive ? "bg-white/20" : cat.idleIconBg
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                      isActive ? "text-white" : cat.idleIconColor
                    }`}
                  />
                </span>
                <span className="leading-none">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Grid Area */}
        {filteredFiles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 sm:p-12 text-center max-w-md mx-auto my-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaFolder size={36} className="text-gray-400" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-gray-800">No Files Found</h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">
              {activeCategory === "all"
                ? "You haven't uploaded any files yet."
                : `No files found matching '${activeCategory}'.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredFiles.map((file) => (
              <div
                key={file.id}
                className="group bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Thumbnail Preview */}
                <div className="h-36 sm:h-40 bg-gray-100 flex items-center justify-center overflow-hidden relative border-b border-gray-100">
                  {file.type?.startsWith("image/") && file.preview ? (
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : file.type?.startsWith("video/") && file.preview ? (
                    <video
                      src={file.preview}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="p-4 bg-white rounded-xl shadow-sm flex items-center justify-center">
                      {getFileIcon(file.type)}
                    </div>
                  )}

                  {file.preview && (
                    <button
                      onClick={() => setSelectedMedia(file)}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 text-xs sm:text-sm font-medium"
                    >
                      <FaEye size={18} className="shrink-0" /> <span>Preview</span>
                    </button>
                  )}
                </div>

                {/* Info */}
                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      className="font-semibold text-gray-800 text-xs sm:text-sm line-clamp-1 group-hover:text-blue-600 transition-colors"
                      title={file.name}
                    >
                      {file.name}
                    </h3>

                    <div className="flex items-center justify-between text-[11px] sm:text-xs text-gray-400 mt-2 font-medium">
                      <span>{file.size}</span>
                      <span>{file.uploadedAt?.split(",")[0] || "Recent"}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleDownload(file)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg text-xs font-semibold transition-all duration-200 active:scale-95"
                    >
                      <FaDownload size={14} className="shrink-0" />
                      <span className="leading-none">Download</span>
                    </button>

                    <button
                      onClick={() => handleShare(file)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors active:scale-95 flex items-center justify-center"
                      title="Share File"
                    >
                      <FaShareAlt size={15} className="shrink-0" />
                    </button>

                    <button
                      onClick={() => handleDelete(file.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors active:scale-95 flex items-center justify-center"
                      title="Delete File"
                    >
                      <FaTrash size={15} className="shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Preview */}
        {selectedMedia && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="relative w-[95vw] sm:w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-2xl">
              <button
                onClick={() => setSelectedMedia(null)}
                className="absolute top-3 right-3 z-10 p-2 bg-black/60 text-white hover:bg-black rounded-full transition active:scale-95 flex items-center justify-center"
                aria-label="Close modal"
              >
                <FaTimes size={18} className="shrink-0" />
              </button>

              <div className="p-2 sm:p-4 flex items-center justify-center max-h-[80vh] bg-black">
                {selectedMedia.type?.startsWith("image/") ? (
                  <img
                    src={selectedMedia.preview}
                    alt={selectedMedia.name}
                    className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg"
                  />
                ) : (
                  <video
                    src={selectedMedia.preview}
                    controls
                    autoPlay
                    className="max-h-[75vh] w-full rounded-lg"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}