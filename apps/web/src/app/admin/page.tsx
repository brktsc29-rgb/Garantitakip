import { Users, Package, FileText, CheckCircle2, XCircle, HardDrive, TrendingUp, AlertCircle } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { writeAuditLog } from "@/server/services/audit-service";
import type { AdminDashboardStats } from "@garantitakip/types";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes;
  let unitIndex = -1;
  do {
    value /= 1024;
    unitIndex += 1;
  } while (value >= 1024 && unitIndex < units.length - 1);
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase.rpc("get_admin_stats");
  const stats = data as unknown as AdminDashboardStats | null;

  await writeAuditLog({ userId: user?.id ?? null, action: "admin.stats_viewed", entityType: "admin_dashboard" });

  if (error || !stats) {
    return <p className="text-danger">İstatistikler yüklenemedi.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Sistem İstatistikleri</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Tile icon={Users} label="Toplam Kullanıcı" value={stats.totalUsers} />
        <Tile icon={Package} label="Toplam Ürün" value={stats.totalProducts} />
        <Tile icon={FileText} label="Toplam Belge" value={stats.totalDocuments} />
        <Tile icon={HardDrive} label="Depolama Kullanımı" value={formatBytes(stats.storageUsageBytes)} />
        <Tile icon={CheckCircle2} label="Başarılı OCR" value={stats.ocrSuccessCount} tone="success" />
        <Tile icon={XCircle} label="Başarısız OCR" value={stats.ocrFailureCount} tone="danger" />
        <Tile icon={TrendingUp} label="Bugün Kayıt Olan" value={stats.newSignupsToday} />
        <Tile icon={TrendingUp} label="Bu Ay Kayıt Olan" value={stats.newSignupsThisMonth} />
        <Tile icon={CheckCircle2} label="Bildirim Başarı Oranı" value={`%${Math.round(stats.notificationSuccessRate * 100)}`} />
        <Tile icon={AlertCircle} label="Son 7 Gün Hata" value={stats.recentErrorCount} tone="danger" />
      </div>

      <Card>
        <CardContent className="p-4 text-sm text-muted-foreground">
          Gizlilik ilkesi gereği admin kullanıcıların özel belge görsellerini doğrudan görüntüleyemez; yalnızca
          toplu istatistiklere erişebilir. Bu sayfaya her erişim denetim kaydına (audit_logs) yazılır.
        </CardContent>
      </Card>
    </div>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  tone?: "default" | "success" | "danger";
}) {
  const toneClass = { default: "text-foreground", success: "text-success", danger: "text-danger" }[tone];
  return (
    <Card>
      <CardContent className="flex flex-col gap-1 p-4">
        <Icon className={`h-5 w-5 ${toneClass}`} />
        <span className="text-xl font-bold">{value}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </CardContent>
    </Card>
  );
}
