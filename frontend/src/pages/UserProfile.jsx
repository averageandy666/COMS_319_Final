import React, { useEffect, useState } from "react";

export default function UserProfile() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8080/user/profile/1")
      .then((res) => res.json())
      .then((data) => setProfile(data));
  }, []);

  if (!profile) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">User Profile</h1>
      <p>Email: {profile.email}</p>
      <p>Name: {profile.name}</p>
    </div>
  );
}
