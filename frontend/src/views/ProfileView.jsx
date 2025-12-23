import React, { useState, useEffect } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";


import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger
} from "@/components/ui/dialog";


import {
  User, Mail, Phone, Calendar, MapPin, Edit, LogOut, Trophy, Target, Zap, Loader2
} from "lucide-react";

export default function ProfileView() {
  const { logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ member: null, membership: null });


  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);


  const fetchProfile = async () => {
    try {
      const res = await api.get("/profile");
      if (res.data.success) {
        setData(res.data.data);
        // Pre-fill edit form
        setEditForm({
          name: res.data.data.member?.name || "",
          email: res.data.data.member?.email || "",
          phone: res.data.data.member?.phone || ""
        });
      }
    } catch (err) {
      console.error("Error fetching profile", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);


  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      await api.patch("/profile/update", editForm);
      alert("Profile updated successfully!");
      setIsEditOpen(false);
      fetchProfile();
    } catch (err) {
      alert("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };


  const getInitials = (name) => name ? name.substring(0, 2).toUpperCase() : "ME";


  const formatDate = (dateVal) => {
    if (!dateVal) return "N/A";


    if (dateVal._seconds) {
      return new Date(dateVal._seconds * 1000).toLocaleDateString("en-IN", {
        day: '2-digit', month: 'short', year: 'numeric'
      });
    }


    return new Date(dateVal).toLocaleDateString("en-IN", {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const { member, membership } = data;

  return (
    <div className="p-4 md:p-8 space-y-6 pb-24 animate-in fade-in duration-500">

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Profile Card */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row items-start gap-6">
          <Avatar className="w-24 h-24 border-4 border-primary">
            <AvatarFallback className="bg-primary/10 text-primary text-3xl font-bold">
              {getInitials(member?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-2xl font-bold">{member?.name || "Member"}</h2>
              {membership ? (
                <Badge className="mt-2 bg-amber-500 text-black hover:bg-amber-600">{membership.packageName}</Badge>
              ) : (
                <Badge variant="outline" className="mt-2">No Active Plan</Badge>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span>{member?.email || "No email linked"}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4" />
                <span>{member?.phone || "No phone linked"}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>Joined {formatDate(member?.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{member?.branch || "Main Branch"}</span>
              </div>
            </div>

            {/* Edit Profile Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Edit className="w-4 h-4 mr-2" /> Edit Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] bg-card text-card-foreground">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleUpdateProfile} disabled={saving}>
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </Card>

      {/* Achievements (Optional / Placeholder) */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">Achievements</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="p-6 text-center bg-card/50">
            <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-6 h-6 text-yellow-500" />
            </div>
            <h4 className="font-bold">Member</h4>
            <p className="text-xs text-muted-foreground">Club Status</p>
          </Card>
          <Card className="p-6 text-center bg-card/50">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <h4 className="font-bold">{member?.source || "Direct"}</h4>
            <p className="text-xs text-muted-foreground">Source</p>
          </Card>
          <Card className="p-6 text-center bg-card/50">
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
              <Zap className="w-6 h-6 text-destructive" />
            </div>
            <h4 className="font-bold">Active</h4>
            <p className="text-xs text-muted-foreground">Account Status</p>
          </Card>
        </div>
      </div>

      {/* Membership Details */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Membership Details</h3>
        {membership ? (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Plan Type</span>
              <span className="font-semibold">{membership.packageName}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Start Date</span>
              <span className="font-semibold">{formatDate(membership.startDate)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Expiry Date</span>
              <span className="font-semibold">{formatDate(membership.endDate)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Price</span>
              <span className="font-semibold">₹{membership.amount}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={membership.status === 'active' ? 'default' : 'secondary'} className="uppercase">
                {membership.status}
              </Badge>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground border-2 border-dashed rounded-lg">
            No active membership found.
          </div>
        )}
      </Card>

      {/* Settings Actions */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Settings</h3>
        <div className="space-y-3">
          {/* Linked to Edit Dialog */}
          <Button
            variant="outline"
            className="w-full justify-start bg-transparent hover:bg-muted/50"
            onClick={() => setIsEditOpen(true)}
          >
            <User className="w-4 h-4 mr-2" /> Account Settings
          </Button>

          {/* Placeholders */}
          <Button variant="outline" className="w-full justify-start bg-transparent hover:bg-muted/50">
            <Mail className="w-4 h-4 mr-2" /> Notification Preferences
          </Button>
          <Button variant="outline" className="w-full justify-start bg-transparent hover:bg-muted/50">
            <Calendar className="w-4 h-4 mr-2" /> Booking History
          </Button>
        </div>
      </Card>

      {/* Logout */}
      <Button variant="destructive" className="w-full" onClick={logout}>
        <LogOut className="w-4 h-4 mr-2" /> Logout
      </Button>
    </div>
  );
}