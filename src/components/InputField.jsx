function InputField({ label, type = "text", placeholder, value, onChange }) {
  return (
    <div className="mb-4 sm:mb-5">
      <label className="block text-gray-700 text-sm sm:text-base font-medium mb-1.5 sm:mb-2">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 sm:px-4 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
      />
    </div>
  );
}

export default InputField;