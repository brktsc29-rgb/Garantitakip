import { Download } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function VerilerPage() {
  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Verilerinizi Dışa Aktarın</CardTitle>
          <CardDescription>
            Ürünlerinizin ve belgelerinizin kaydını istediğiniz zaman JSON veya CSV olarak indirebilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <a href="/api/export?format=json">
            <Button variant="outline">
              <Download className="h-4 w-4" aria-hidden="true" />
              JSON olarak indir
            </Button>
          </a>
          <a href="/api/export?format=csv">
            <Button variant="outline">
              <Download className="h-4 w-4" aria-hidden="true" />
              CSV olarak indir (ürünler)
            </Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
