"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Settings, Percent } from "lucide-react"

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Platform Settings</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="glass-card border-0">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Percent className="h-5 w-5" /> Commission Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Default Commission Rate (%)</Label>
              <Input type="number" defaultValue="10" className="rounded-xl" />
            </div>
            <Button className="rounded-xl">Save Changes</Button>
          </CardContent>
        </Card>
        <Card className="glass-card border-0">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Settings className="h-5 w-5" /> General Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Minimum Order Amount (₹)</Label>
              <Input type="number" defaultValue="100" className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Free Delivery Threshold (₹)</Label>
              <Input type="number" defaultValue="299" className="rounded-xl" />
            </div>
            <Button className="rounded-xl">Save Changes</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
