import React from "react";
import { motion } from "framer-motion";

const statsData = [
  {
    id: 1,
    title: "Secure Storage",
    description:
      "Upload, organize, and safely store your photos, videos, documents, and important files in one secure personal cloud vault.",
    badge: "Secure Storage",
    bgGradient:
      "bg-gradient-to-br from-green-50/80 via-emerald-100/60 to-teal-50/80",
  },
  {
    id: 2,
    title: "Access Anywhere",
    description:
      "View and manage your files anytime from your laptop, tablet, or mobile device with seamless cloud access.",
    badge: "Cloud Access",
    bgGradient:
      "bg-gradient-to-br from-blue-50/80 via-sky-100/60 to-indigo-50/80",
  },
  {
    id: 3,
    title: "Smart Sharing",
    description:
      "Share files securely with friends, family, or teammates using private links and controlled access permissions.",
    badge: "Quick Sharing",
    bgGradient:
      "bg-gradient-to-br from-purple-50/80 via-violet-100/60 to-fuchsia-50/80",
  },
  {
    id: 4,
    title: "Privacy Protected",
    description:
      "Your files remain protected with strong encryption and secure authentication, ensuring only you can access your data.",
    badge: "Protected",
    bgGradient:
      "bg-gradient-to-br from-amber-50/80 via-orange-100/60 to-yellow-50/80",
  },
];

function StorageStats() {
  return (
    <section className="bg-slate-50/50 py-12 px-4 sm:px-8 lg:px-16 w-full overflow-hidden">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-10 text-center sm:text-left">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-2xl sm:text-3xl md:text-4xl font-bold text-black leading-tight"
        >
          Everything You Need to Store, <span className="text-blue-700">Protect & Access Your Files</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-gray-600 mt-3 text-sm sm:text-base max-w-3xl"
        >
          CloudVault helps you securely store, organize, access, and share your
          important files anytime, anywhere—all from one simple and reliable
          personal cloud storage platform.
        </motion.p>
      </div>

      {/* Cards */}
      <div className="max-w-7xl mx-auto">
        <div
          className="
            flex
            gap-6
            overflow-x-auto
            pb-8
            pt-2
            snap-x
            snap-mandatory
            scroll-smooth
            [scrollbar-width:none]
            [-ms-overflow-style:none]
            [&::-webkit-scrollbar]:hidden
          "
        >
          {statsData.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.45,
                delay: index * 0.1,
              }}
              whileHover={{
                y: -8,
                scale: 1.03,
              }}
              className={`
                w-[85vw]
                xs:w-[70vw]
                sm:w-[320px]
                md:w-[350px]
                flex-shrink-0
                snap-center
                ${item.bgGradient}
                backdrop-blur-md
                rounded-3xl
                p-7
                border
                border-white/80
                shadow-md
                hover:shadow-xl
                transition-all
                duration-300
                flex
                flex-col
                justify-between
                relative
              `}
            >
              {/* Content */}
              <div className="flex-1 pt-2">
                <h3 className="text-2xl font-bold text-slate-800 mb-3">
                  {item.title}
                </h3>

                <p className="text-slate-600 leading-7 text-[15px]">
                  {item.description}
                </p>
              </div>

              {/* Badge */}
              <div className="flex justify-end mt-8">
                <span className="px-4 py-1.5 rounded-full bg-white/70 backdrop-blur-md border border-white text-slate-700 text-xs font-semibold shadow-sm">
                  {item.badge}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default StorageStats;