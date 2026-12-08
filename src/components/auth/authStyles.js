// Shared classes for the log in, sign up, reset and verify screens
export const primaryButton =
  "flex h-11 w-full items-center justify-center rounded-lg bg-emerald-700 font-medium text-white " +
  "transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] " +
  "hover:bg-emerald-800 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 motion-reduce:transition-none";

export const secondaryButton =
  "flex h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 font-medium text-gray-800 " +
  "transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] " +
  "hover:bg-gray-50 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 motion-reduce:transition-none";

export const textLink =
  "font-medium text-emerald-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-sm";

export const errorBox = "mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700";
