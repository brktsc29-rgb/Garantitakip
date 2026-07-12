import Link from "next/link";
import { BellRing, Mail, Smartphone, Globe } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { formatLocalDateTime } from "@/lib/date-format";

const CHANNEL_ICONS = {
  in_app: BellRing,
  email: Mail,
  web_push: Globe,
  mobile_push: Smartphone,
} as const;

export default async function BildirimlerPage() {
  const supabase = await createSupabaseServerClient();
  const { data: reminders } = await supabase
    .from("reminders")
    .select("id, reminder_type, scheduled_for, channel, status, product_id, products(product_name)")
    .order("scheduled_for", { ascending: false })
    .limit(50);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Bildirimler</h1>

      {!reminders || reminders.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 p-12 text-center">
          <BellRing className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
          <p className="text-lg font-semibold">Henüz bir bildiriminiz yok</p>
          <p className="text-sm text-muted-foreground">Ürün eklediğinizde garanti hatırlatmaları burada listelenir.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {reminders.map((reminder) => {
            const Icon = CHANNEL_ICONS[reminder.channel as keyof typeof CHANNEL_ICONS] ?? BellRing;
            const productName = (reminder.products as unknown as { product_name: string } | null)?.product_name ?? "Ürün";
            return (
              <Link key={reminder.id} href={`/urunler/${reminder.product_id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center gap-4 p-4">
                    <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        {productName} ürününüzün garantisiyle ilgili bir hatırlatma
                      </p>
                      <p className="text-sm text-muted-foreground">{formatLocalDateTime(reminder.scheduled_for)}</p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-muted-foreground">
                      {reminder.status === "sent" ? "Gönderildi" : reminder.status === "pending" ? "Planlandı" : reminder.status}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
