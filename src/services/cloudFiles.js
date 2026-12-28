import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

const filesCollection = collection(db, "files");
const foldersCollection = collection(db, "folders");

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export function subscribeToFiles(uid, callback, onError = console.error) {
  const q = query(filesCollection, where("userId", "==", uid));
  return onSnapshot(
    q,
    (snapshot) =>
      callback(
        snapshot.docs
          .map((item) => ({ id: item.id, ...item.data() }))
          .sort(
            (a, b) =>
              (b.updatedAt?.seconds || b.uploadedAt?.seconds || 0) -
              (a.updatedAt?.seconds || a.uploadedAt?.seconds || 0),
          ),
      ),
    onError,
  );
}

export function subscribeToFolders(uid, callback, onError = console.error) {
  const q = query(foldersCollection, where("userId", "==", uid));
  return onSnapshot(
    q,
    (snapshot) =>
      callback(
        snapshot.docs
          .map((item) => ({ id: item.id, ...item.data() }))
          .sort(
            (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
          ),
      ),
    onError,
  );
}

async function sha256(file) {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function findDuplicate(uid, fileHash) {
  const q = query(filesCollection, where("userId", "==", uid));
  const result = await getDocs(q);
  return (
    result.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .find((item) => item.hash === fileHash && !item.deleted) || null
  );
}

function uploadToCloudinary(file, folder, onProgress) {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    return Promise.reject(
      new Error(
        "Missing VITE_CLOUDINARY_CLOUD_NAME or VITE_CLOUDINARY_UPLOAD_PRESET in .env",
      ),
    );
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    if (folder) formData.append("folder", folder);

    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve({
            downloadURL: data.secure_url,
            publicId: data.public_id,
            resourceType: data.resource_type,
          });
        } catch (err) {
          reject(err);
        }
      } else {
        reject(
          new Error(`Cloudinary upload failed (${xhr.status}): ${xhr.responseText}`),
        );
      }
    };

    xhr.onerror = () =>
      reject(new Error("Network error while uploading to Cloudinary."));
    xhr.send(formData);
  });
}

export async function uploadCloudFile({
  uid,
  file,
  folderId = null,
  onProgress,
  existingFile = null,
  allowDuplicate = false,
}) {
  if (!uid || !file) throw new Error("Please sign in and choose a file.");
  const hash = await sha256(file);
  const duplicate = await findDuplicate(uid, hash);
  if (duplicate && duplicate.id !== existingFile?.id && !allowDuplicate) {
    const error = new Error(`This file already exists as “${duplicate.name}”.`);
    error.code = "duplicate-file";
    error.duplicate = duplicate;
    throw error;
  }

  const fileDoc = existingFile ? doc(db, "files", existingFile.id) : null;
  const targetDoc = fileDoc || doc(filesCollection);
  const versionId = crypto.randomUUID();
  const cloudinaryFolder = `cloudvault/${uid}/${targetDoc.id}`;

  const { downloadURL, publicId, resourceType } = await uploadToCloudinary(
    file,
    cloudinaryFolder,
    onProgress,
  );

  const version = {
    versionId,
    name: file.name,
    size: file.size,
    type: file.type || "application/octet-stream",
    provider: "cloudinary",
    cloudinaryPublicId: publicId,
    cloudinaryResourceType: resourceType || "auto",
    storagePath: null,
    downloadURL,
    hash,
    createdAt: new Date().toISOString(),
  };

  const baseData = {
    userId: uid,
    name: file.name,
    size: file.size,
    type: file.type || "application/octet-stream",
    folderId: existingFile ? existingFile.folderId || null : folderId,
    provider: "cloudinary",
    cloudinaryPublicId: publicId,
    cloudinaryResourceType: resourceType || "auto",
    storagePath: null,
    downloadURL,
    hash,
    deleted: false,
    updatedAt: serverTimestamp(),
  };

  // Create/update the parent document first; Firestore rules verify ownership through it.
  if (existingFile) {
    await updateDoc(fileDoc, baseData);
  } else {
    await setDoc(targetDoc, {
      ...baseData,
      uploadedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
  }

  const versionsRef = collection(db, "files", targetDoc.id, "versions");
  await addDoc(versionsRef, { ...version, createdAt: serverTimestamp() });
  return { id: targetDoc.id, ...baseData, ...version };
}

export async function createFolder(uid, name, parentId = null) {
  const cleanName = name.trim();
  if (!cleanName) throw new Error("Folder name is required.");
  return addDoc(foldersCollection, {
    userId: uid,
    name: cleanName,
    parentId,
    createdAt: serverTimestamp(),
  });
}

export async function renameCloudFile(fileId, name) {
  if (!name.trim()) throw new Error("File name cannot be empty.");
  await updateDoc(doc(db, "files", fileId), {
    name: name.trim(),
    updatedAt: serverTimestamp(),
  });
}

export async function moveCloudFile(fileId, folderId) {
  await updateDoc(doc(db, "files", fileId), {
    folderId: folderId || null,
    updatedAt: serverTimestamp(),
  });
}

export async function moveToTrash(fileId) {
  await updateDoc(doc(db, "files", fileId), {
    deleted: true,
    deletedAt: serverTimestamp(),
  });
}

export async function restoreFromTrash(fileId) {
  await updateDoc(doc(db, "files", fileId), {
    deleted: false,
    deletedAt: null,
    updatedAt: serverTimestamp(),
  });
}

export async function permanentlyDeleteFile(file) {
  // Unsigned frontend upload ke saath Cloudinary asset API se direct delete safe nahi hota,
  // isliye yahan Firestore versions subcollection aur main document delete ho rahe hain.
  const versions = await getDocs(collection(db, "files", file.id, "versions"));
  await Promise.all(
    versions.docs.map((versionDoc) => deleteDoc(versionDoc.ref)),
  );
  await deleteDoc(doc(db, "files", file.id));
}

export async function restoreFileVersion(fileId, version) {
  await updateDoc(doc(db, "files", fileId), {
    name: version.name,
    size: version.size,
    type: version.type,
    provider: version.provider || "cloudinary",
    cloudinaryPublicId: version.cloudinaryPublicId || null,
    cloudinaryResourceType: version.cloudinaryResourceType || "auto",
    storagePath: version.storagePath || null,
    downloadURL: version.downloadURL,
    hash: version.hash,
    updatedAt: serverTimestamp(),
  });
}

export async function getFileVersions(fileId) {
  const q = query(
    collection(db, "files", fileId, "versions"),
    orderBy("createdAt", "desc"),
  );
  const result = await getDocs(q);
  return result.docs.map((item) => ({ id: item.id, ...item.data() }));
}