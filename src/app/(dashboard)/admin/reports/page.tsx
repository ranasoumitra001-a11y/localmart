"use client"

import { Button } from "@/components/ui/button"
import { FileSpreadsheet, FileText } from "lucide-react"

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reports & Export</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { title: "Users Report", desc: "Export all user data", icon: FileSpreadsheet },
          { title: "Orders Report", desc: "Export order history", icon: FileText },
          { title: "Revenue Report", desc: "Export revenue data", icon: FileSpreadsheet },
          { title: "Products Report", desc: "Export product catalog", icon: FileText },
          { title: "Sellers Report", desc: "Export seller details", icon: FileSpreadsheet },
          { title: "Reviews Report", desc: "Export customer reviews", icon: FileText },
        ].map((report) => (
          <div key={report.title} className="glass-card rounded-2xl p-6 hover-lift">
            <report.icon className="h-10 w-10 text-primary/60 mb-3" />
            <h3 className="font-semibold mb-1">{report.title}</h3>
            <p className="text-sm text-muted-foreground mb-4">{report.desc}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-xl text-xs">CSV</Button>
              <Button variant="outline" size="sm" className="rounded-xl text-xs">Excel</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
