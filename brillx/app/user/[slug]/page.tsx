'use client' // Add this directive to mark the file as a client-side component

import { useParams } from 'next/navigation';

const UserProfile = () => {
  const { slug } = useParams(); // 'slug' is the dynamic parameter in the URL

  return (
    <div>
      <h1>User Profile</h1>
      <p>Displaying profile for user with slug: {slug}</p>
    </div>
  );
};

export default UserProfile;