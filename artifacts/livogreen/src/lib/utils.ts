/**
 * lib/utils.ts — CSS Class Name Utility
 *
 * Exports the `cn()` helper function used throughout the app to
 * combine Tailwind CSS class names safely. It merges class strings
 * and handles conflicts (e.g. two border-color classes) correctly.
 *
 * Usage example:
 *   cn("text-green-600", isActive && "font-bold", "px-4")
 *   → "text-green-600 font-bold px-4"
 */
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
