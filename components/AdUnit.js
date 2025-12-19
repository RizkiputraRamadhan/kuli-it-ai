export default function AdUnit({ size = "responsive", className = "" }) {
  return (
    <div className={`bg-[#1e1f20] border border-[#333] flex items-center justify-center text-xs text-gray-500 select-none overflow-hidden ${className}`}>
      <div className="text-center p-2">
        <span className="font-bold block mb-1">ADVERTISEMENT</span>
        {size === "vertical" && "160x600 / 300x600"}
        {size === "horizontal" && "728x90 / Responsive"}
        {size === "square" && "300x250"}
      </div>
    </div>
  );
}