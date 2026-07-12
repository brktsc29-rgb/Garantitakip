import { ShieldCheck } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-secondary/40 px-4 py-10">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-8 w-8 text-primary" aria-hidden="true" />
        <span className="text-xl font-semibold">Garanti Takip</span>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
