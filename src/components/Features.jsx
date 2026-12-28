import {
  FaCloudUploadAlt,
  FaLock,
  FaFolderOpen,
  FaMobileAlt,
} from "react-icons/fa";
import { motion } from "framer-motion";

function Features() {
  const features = [
    {
      icon: <FaCloudUploadAlt size={40} className="text-blue-600" />,
      title: "Fast Upload",
      description: "Upload files quickly and securely to your cloud storage.",
    },
    {
      icon: <FaLock size={40} className="text-blue-600" />,
      title: "Secure Storage",
      description: "Your files are protected with authentication and encryption.",
    },
    {
      icon: <FaFolderOpen size={40} className="text-blue-600" />,
      title: "Easy File Management",
      description: "Organize your files into folders and access them anytime.",
    },
    {
      icon: <FaMobileAlt size={40} className="text-blue-600" />,
      title: "Access Anywhere",
      description: "Access your files from desktop, tablet or mobile devices.",
    },
  ];

  return (
    <section className="py-20 bg-gray-100">
      <h2 className="text-4xl font-bold text-center mb-12 text-blue-600">
        Our Features
      </h2>

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-8 px-6">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            initial={{
              opacity: 0,
              y: 40,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.5,
              delay: index * 0.15,
              ease: "easeOut",
            }}
            whileHover={{
              y: -8,
            }}
            style={{ willChange: "transform, opacity" }}
            className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow"
          >
            <div className="mb-4">{feature.icon}</div>

            <h3 className="text-xl font-semibold mb-3">
              {feature.title}
            </h3>

            <p className="text-gray-600">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default Features;
