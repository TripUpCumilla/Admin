import React, { useState, useRef } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useAuthStore } from '../store/useAuthStore';
import { motion } from 'motion/react';
import { Save, User, Building2, Palette, Image as ImageIcon, CheckCircle2, Loader2, Camera } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile } from 'firebase/auth';
import { storage, auth } from '../lib/firebase';

export default function Settings() {
  const { settings, updateSettings } = useSettingsStore();
  const { user, setUser } = useAuthStore();
  const [formData, setFormData] = useState({ ...settings });
  const [showSuccess, setShowSuccess] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const storageRef = ref(storage, `profiles/${user.uid}/${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);

      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: downloadURL });
        setUser({
          ...user,
          photoURL: downloadURL,
        });
      }
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please check your Firebase Storage rules.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-500">Customize your agency profile and application preferences.</p>
      </div>

      {showSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-6 py-4 rounded-2xl flex items-center gap-3"
        >
          <CheckCircle2 className="w-5 h-5" />
          Settings updated successfully!
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Agency Profile */}
        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <Building2 className="w-5 h-5 text-[#ff4da6]" />
            <h2 className="text-xl font-bold">Agency Profile</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">Agency Name</label>
              <input
                type="text"
                value={formData.agencyName}
                onChange={(e) => setFormData({ ...formData, agencyName: e.target.value })}
                className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">Tagline</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-medium text-gray-400">Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full bg-[#0f0f14] border border-white/5 rounded-xl py-3 px-4 outline-none focus:border-[#ff4da6] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Branding & Theme */}
        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <Palette className="w-5 h-5 text-[#ff4da6]" />
            <h2 className="text-xl font-bold">Branding & Theme</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-sm font-medium text-gray-400">Primary Accent Color</label>
              <div className="flex items-center gap-4">
                <input
                  type="color"
                  value={formData.primaryColor}
                  onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                  className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer"
                />
                <span className="text-sm font-mono uppercase">{formData.primaryColor}</span>
              </div>
            </div>
            <div className="space-y-4">
              <label className="text-sm font-medium text-gray-400">Secondary Accent Color</label>
              <div className="flex items-center gap-4">
                <input
                  type="color"
                  value={formData.secondaryColor}
                  onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                  className="w-12 h-12 rounded-xl bg-transparent border-none cursor-pointer"
                />
                <span className="text-sm font-mono uppercase">{formData.secondaryColor}</span>
              </div>
            </div>
          </div>
        </div>

        {/* User Profile */}
        <div className="bg-[#1a1a24] p-8 rounded-3xl border border-white/5 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/5 pb-4">
            <User className="w-5 h-5 text-[#ff4da6]" />
            <h2 className="text-xl font-bold">User Profile</h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative group">
              <img 
                src={user?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`} 
                alt="Avatar" 
                className="w-24 h-24 rounded-3xl border border-white/10 object-cover"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl flex items-center justify-center text-white"
              >
                {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
            <div>
              <h3 className="text-lg font-bold">{user?.displayName}</h3>
              <p className="text-gray-500">{user?.email}</p>
              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="text-[#ff4da6] text-sm font-bold mt-2 hover:underline flex items-center gap-2"
              >
                {uploading ? 'Uploading...' : 'Change Profile Picture'}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-[#ff4da6] hover:bg-[#ff85c2] text-white px-10 py-4 rounded-xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-[#ff4da6]/20"
          >
            <Save className="w-5 h-5" />
            Save All Changes
          </button>
        </div>
      </form>
    </div>
  );
}
