import { Link } from "react-router-dom";
import { useState } from "react";
import { FaBars, FaTimes, FaSearch } from "react-icons/fa";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();

    if (!search.trim()) return;

    console.log("Searching:", search);

    // Later you can navigate or filter files here
    // navigate(`/files?search=${search}`)
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-4">

        {/* Top Navbar */}
        <div className="flex items-center justify-between gap-5">

          {/* Logo */}
          <Link
            to="/"
            className="text-3xl font-bold text-blue-600 whitespace-nowrap"
          >
            CloudVault
          </Link>

          {/* Desktop Search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xl mx-8"
          >
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search your files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border text-gray-900 border-gray-300 rounded-full py-2.5 pl-5 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="submit"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-600"
              >
                <FaSearch />
              </button>
            </div>
          </form>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-7">
            <Link
              to="/"
              className="text-gray-900 hover:text-blue-600"
            >
              Home
            </Link>

            <Link
              to="/dashboard"
              className="text-gray-900 hover:text-blue-600"
            >
              Dashboard
            </Link>

            <Link
              to="/login"
              className="text-gray-900 hover:text-blue-600"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Register
            </Link>
          </div>

          {/* Mobile Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-2xl"
          >
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden mt-5 border-t pt-5">

            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="mb-5">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search files..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-full py-2.5 pl-5 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="submit"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-600"
                >
                  <FaSearch />
                </button>
              </div>
            </form>

            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="block py-3 border-b hover:text-blue-600"
            >
              Home
            </Link>

            <Link
              to="/dashboard"
              onClick={() => setMenuOpen(false)}
              className="block py-3 border-b hover:text-blue-600"
            >
              Dashboard
            </Link>

            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="block py-3 border-b hover:text-blue-600"
            >
              Login
            </Link>

            <Link
              to="/register"
              onClick={() => setMenuOpen(false)}
              className="block mt-4 bg-blue-600 text-white text-center py-3 rounded-lg hover:bg-blue-700"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;