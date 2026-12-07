// Photo field for listing forms: a drop zone that also opens the file chooser.
// Checks stay in the page: dropped files go through the same onChange handler as picked ones.
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

export default function PhotoPicker({ id, preview, onChange, onRemove }) {
  const [dragging, setDragging] = useState(false);

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onChange({ target: { files: [file] } });
  }

  if (preview) {
    return (
      <div className="relative inline-block">
        <img src={preview} alt="Preview" className="h-32 w-32 rounded-lg border border-gray-200 object-cover" />
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove photo"
          className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-[color,transform] duration-150 ease-out hover:text-red-600 active:scale-[0.94]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-6 text-center transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 ${
        dragging ? "border-emerald-600 bg-emerald-50" : "border-gray-300 bg-gray-50/60 hover:border-gray-400"
      }`}
    >
      <ImagePlus className="h-6 w-6 text-emerald-700" aria-hidden="true" />
      <span className="text-sm font-medium text-gray-800">Add a photo</span>
      <span className="text-xs text-gray-500">Drag it here or click to choose. Images up to 5 MB.</span>
      <input id={id} type="file" accept="image/*" onChange={onChange} className="sr-only" />
    </label>
  );
}
