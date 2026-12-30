import { Waypoints } from "lucide-react";

export default function BrandMark({ className = "" }) {
  return <span className={`brand-mark ${className}`} aria-hidden="true"><Waypoints size={21} strokeWidth={2.25} /></span>;
}
