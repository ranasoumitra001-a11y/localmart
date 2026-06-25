"use client"

import { useAuth } from "@/components/providers/auth-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/lib/utils"
import { User, Mail, Phone, Calendar, MapPin, Shield, Gift } from "lucide-react"

export default function AccountPage() {
  const { profile } = useAuth()

  if (!profile) return null

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">My Account</h1>

      {/* Profile Card */}
      <div className="glass-card rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <Avatar className="h-20 w-20">
            <AvatarImage src={profile.avatar_url || undefined} />
            <AvatarFallback className="gradient-primary text-white text-xl font-bold">
              {getInitials(profile.full_name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-bold">{profile.full_name}</h2>
            <p className="text-muted-foreground">{profile.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="capitalize text-xs">{profile.role}</Badge>
              {profile.is_verified && <Badge className="bg-blue-500/10 text-blue-600 text-xs"><Shield className="h-3 w-3 mr-1" /> Verified</Badge>}
            </div>
          </div>
        </div>
        <Separator className="mb-6" />
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm"><User className="h-4 w-4" /> Full Name</Label>
            <Input value={profile.full_name} readOnly className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4" /> Email</Label>
            <Input value={profile.email} readOnly className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4" /> Phone</Label>
            <Input value={profile.phone ? `+91 ${profile.phone}` : "Not provided"} readOnly className="rounded-xl" />
          </div>
          {profile.address && (
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4" /> Address</Label>
              <Input value={profile.address} readOnly className="rounded-xl" />
            </div>
          )}
        </div>
      </div>

      {/* Referral Code */}
      {profile.referral_code && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold flex items-center gap-2 mb-3"><Gift className="h-5 w-5 text-primary" /> Your Referral Code</h3>
          <div className="flex items-center gap-3">
            <Input value={profile.referral_code} readOnly className="font-mono font-bold text-center rounded-xl" />
            <Button variant="outline" className="rounded-xl" onClick={() => { navigator.clipboard.writeText(profile.referral_code!); }}>
              Copy
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Share this code with friends and earn rewards!</p>
        </div>
      )}
    </div>
  )
}
