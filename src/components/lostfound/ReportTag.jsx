// Signature detail for Lost & Found: a small luggage tag with the report type and date,
// like the paper tag on an item at a lost-property desk.
export default function ReportTag({ type, date, className = "" }) {
  const lost = type === "lost";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md rounded-l-[3px] border bg-white py-1 pl-2 pr-2.5 text-xs font-medium shadow-sm ${
        lost ? "border-red-200 text-red-800" : "border-emerald-200 text-emerald-800"
      } ${className}`}
    >
      {/* the tag's eyelet */}
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ring-1 ${lost ? "ring-red-300" : "ring-emerald-300"}`}
      />
      {lost ? "Lost" : "Found"}
      {date && <span className="font-normal text-gray-500">{date}</span>}
    </span>
  );
}
