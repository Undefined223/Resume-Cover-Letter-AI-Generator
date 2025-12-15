"use client";

import React from "react";

type Props = {
  minimal?: boolean;
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
};

export default function PersonalFields({ minimal, name, setName, email, setEmail, phone, setPhone }: Props) {
  if (!minimal && minimal !== undefined && minimal === false) return null; // only shown when minimal or always as before
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <label className="flex flex-col">
        <span className="text-sm font-medium">Name</span>
        <input value={name} onChange={e => setName(e.target.value)} className="mt-1 p-2 border rounded" />
      </label>
      <label className="flex flex-col">
        <span className="text-sm font-medium">Email</span>
        <input value={email} onChange={e => setEmail(e.target.value)} className="mt-1 p-2 border rounded" />
      </label>
      <label className="flex flex-col">
        <span className="text-sm font-medium">Phone</span>
        <input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 p-2 border rounded" />
      </label>
    </div>
  );
}
