import { useEffect, useState } from "react";
import { auth } from "../firebase";
import Sidebar from "../components/Sidebar";
import {
  FaUserCircle,
  FaEnvelope,
  FaPhone,
  FaCloud,
  FaUserCheck,
} from "react-icons/fa";

function Profile() {
  const [user, setUser] = useState(null);
  const [storageUsed, setStorageUsed] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);

  useEffect(() => {
    setUser(auth.currentUser);

    const files = JSON.parse(localStorage.getItem("myFiles")) || [];

    setTotalFiles(files.length);

    let total = 0;

    files.forEach((file) => {
      total += parseFloat(file.size || 0);
    });

    setStorageUsed(total);
  }, []);

  const percentage = Math.min((storageUsed / 100) * 100, 100);

  return (
    <div className="flex min-h-screen bg-gray-100">

      <Sidebar />

      <main className="flex-1 p-5 sm:p-8 mt-16 lg:mt-0">

        {/* Heading */}

        <div className="mb-8">

          <h1 className="text-4xl font-bold text-blue-600">
            My Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your CloudVault account.
          </p>

        </div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* Left Card */}

          <div className="bg-white rounded-3xl shadow-lg p-8 text-center">

            <img
              src={`https://ui-avatars.com/api/?name=${
                user?.displayName || "User"
              }&background=2563eb&color=fff&size=256`}
              alt="Profile"
              className="w-32 h-32 rounded-full mx-auto border-4 border-blue-600"
            />

            <h2 className="text-2xl font-bold mt-5">
              {user?.displayName || "CloudVault User"}
            </h2>

            <p className="text-gray-500 mt-2">
              {user?.email}
            </p>

            <div className="mt-5 inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full">

              <FaUserCheck />

              Active Account

            </div>

            <button
              className="
              mt-6
              w-full
              bg-blue-600
              text-white
              py-3
              rounded-xl
              hover:bg-blue-700
              transition
              "
            >
              Edit Profile
            </button>

          </div>

          {/* Right */}

          <div className="lg:col-span-2 space-y-6">

            {/* Personal Information */}

            <div className="bg-white rounded-3xl shadow-lg p-6">

              <h2 className="text-2xl font-bold mb-6">
                Personal Information
              </h2>

              <div className="grid md:grid-cols-2 gap-6">

                <div>

                  <label className="font-semibold">
                    Full Name
                  </label>

                  <div className="flex items-center mt-2 border rounded-xl p-3 bg-gray-50">

                    <FaUserCircle className="text-blue-600 mr-3" />

                    <input
                      readOnly
                      value={user?.displayName || ""}
                      className="bg-transparent outline-none w-full"
                    />

                  </div>

                </div>

                <div>

                  <label className="font-semibold">
                    Email
                  </label>

                  <div className="flex items-center mt-2 border rounded-xl p-3 bg-gray-50">

                    <FaEnvelope className="text-blue-600 mr-3" />

                    <input
                      readOnly
                      value={user?.email || ""}
                      className="bg-transparent outline-none w-full"
                    />

                  </div>

                </div>

                <div>

                  <label className="font-semibold">
                    Phone
                  </label>

                  <div className="flex items-center mt-2 border rounded-xl p-3 bg-gray-50">

                    <FaPhone className="text-blue-600 mr-3" />

                    <input
                      readOnly
                      value="+91 XXXXX XXXXX"
                      className="bg-transparent outline-none w-full"
                    />

                  </div>

                </div>

                <div>

                  <label className="font-semibold">
                    Account Type
                  </label>

                  <div className="mt-2 border rounded-xl p-3 bg-gray-50">

                    Free Plan

                  </div>

                </div>

              </div>

            </div>

            {/* Storage */}

            <div className="bg-white rounded-3xl shadow-lg p-6">

              <div className="flex items-center gap-3">

                <FaCloud className="text-3xl text-blue-600" />

                <h2 className="text-2xl font-bold">
                  Storage Overview
                </h2>

              </div>

              <div className="mt-8">

                <div className="flex justify-between mb-2">

                  <span>Storage Used</span>

                  <span>
                    {storageUsed.toFixed(2)} MB / 100 MB
                  </span>

                </div>

                <div className="w-full bg-gray-200 rounded-full h-4">

                  <div
                    className="bg-blue-600 h-4 rounded-full"
                    style={{
                      width: `${percentage}%`,
                    }}
                  ></div>

                </div>

              </div>

              <div className="grid grid-cols-2 gap-5 mt-8">

                <div className="bg-blue-50 rounded-xl p-5 text-center">

                  <p className="text-gray-500">
                    Uploaded Files
                  </p>

                  <h3 className="text-3xl font-bold text-blue-600 mt-2">
                    {totalFiles}
                  </h3>

                </div>

                <div className="bg-green-50 rounded-xl p-5 text-center">

                  <p className="text-gray-500">
                    Account Status
                  </p>

                  <h3 className="text-3xl font-bold text-green-600 mt-2">
                    Active
                  </h3>

                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

export default Profile;