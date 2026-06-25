"use client"
import { useAuth } from "@/components/providers/auth-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function SellerSettingsPage() {
  const { profile } = useAuth()

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Store Settings</h1>
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="font-semibold border-b pb-2">Business Information</h3>
        <div className="space-y-2">
          <Label>Store Name</Label>
          <Input defaultValue={profile?.full_name} className="rounded-xl" />
        </div>
        <div className="space-y-2">
          <Label>Store Address</Label>
          <Textarea defaultValue={profile?.address || ""} className="rounded-xl min-h-[100px]" />
        </div>
        <div className="space-y-2">
          <Label>Contact Phone</Label>
          <Input defaultValue={profile?.phone || ""} className="rounded-xl" />
        </div>
        <Button className="rounded-xl gradient-primary text-white">Save Changes</Button>
      </div>
    </div>
  )
}
