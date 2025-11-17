"use client";

import React, { useState, useRef, useEffect } from 'react';

import { useAuth, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import styles from "./community.module.css";

export default function CommunityPage() {
  const { isLoaded, userId, getToken } = useAuth();
  const [posts, setPosts] = useState<any>([]);
  const [caption, setCaption] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Fetch posts on component mount
  useEffect(() => {
    setLoading(true);
    fetchPosts();
    setLoading(false);
}, []);

  const fetchPosts = async () => {
    try {
        const token = await getToken(); // Clerk session JWT
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/getCommunityPosts`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      console.log(data)
      setPosts(data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    
    if (!selectedImage) {
      alert('Please select an image');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', selectedImage);
    formData.append('caption', caption);

    try {
        const token = await getToken(); // Clerk session JWT
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/createCommunityPosts`, {
        headers: {
            Authorization: `Bearer ${token}`,
          },
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        window.alert("Uploaded Succesfuly")
        document.location.href = "/community"
        // const newPost = await response.json();
        // // Add new post to the beginning of posts array
        // setPosts([newPost, ...posts]);
        // // Reset form
        // setCaption('');
        // setSelectedImage(null);
        // setImagePreview(null);
        // if (fileInputRef.current) {
        //   fileInputRef.current.value = '';
        // }
      } else {
        alert('Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Error creating post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles["main-content"]} id="mainContent">
      <div className={`${styles.page} ${styles.active}`} id="community">
        <div className={styles["page-header"]}>
          <div className={styles["header-content"]}>
            <div>
              <h2>BrillX Community</h2>
              <p>Share your moments with the community</p>
            </div>
          </div>
        </div>

        <div className={styles["community-container"]}>
          {/* Posts Feed - Left Side */}
          <div className={styles["posts-feed"]}>
            <h3 className={styles["section-title"]}> Community Feed</h3>
            <div className={styles["posts-list"]}>
              {!posts || posts.length === 0 ? (
                <div className={styles["empty-state"]}>
                  <i className="fas fa-image"></i>
                  <p>No posts yet. Be the first to share!</p>
                </div>
              ) : (
                posts.map((post) => (
                  <div key={post.id} className={styles["post-card"]}>
                    <div className={styles["post-header"]}>
                      <div className={styles["post-author"]}>
                        <div className={styles["author-avatar"]}>
                          {post.author?.substring(0, 2).toUpperCase() || 'U'}
                        </div>
                        <div className={styles["author-info"]}>
                          <span className={styles["author-name"]}>
                            {post.c_id || 'Anonymous'}
                          </span>
                          <span className={styles["post-time"]}>
                            {new Date(post.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {post.image_url && (
                      <div className={styles["post-image"]}>
                        <img 
                          src={`${process.env.NEXT_PUBLIC_API_BASE}${post.image_url}`} 
                          alt={post.caption} 
                        />
                      </div>
                    )}
                    
                    {post.caption && (
                      <div className={styles["post-caption"]}>
                        <p>{post.caption}</p>
                      </div>
                    )}
                    
                    <div className={styles["post-actions"]}>
                      <button className={styles["action-btn"]}>
                        <i className="far fa-heart"></i> Like
                      </button>
                      <button className={styles["action-btn"]}>
                        <i className="far fa-comment"></i> Comment
                      </button>
                      <button className={styles["action-btn"]} onClick={()=>{navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_API_BASE}${post.image_url}`)}}>
                        <i className="far fa-share-square"></i> Share (copy image url)
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Create Post - Right Side */}
          <div className={styles["create-post-sidebar"]}>
            <h3 className={styles["section-title"]}>Create Post</h3>
            <form onSubmit={handleSubmitPost} className={styles["create-post-form"]}>
              <div className={styles["form-group"]}>
                <label htmlFor="caption">Caption</label>
                <textarea
                  id="caption"
                  className={styles["caption-input"]}
                  placeholder="Write a caption..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  rows={4}
                />
              </div>

              <div className={styles["form-group"]}>
                <label>Upload Image</label>
                <div className={styles["upload-area"]}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className={styles["file-input"]}
                    id="file-upload"
                  />
                  
                  {!imagePreview ? (
                    <label htmlFor="file-upload" className={styles["upload-label"]}>
                      <i className="fas fa-cloud-upload-alt"></i>
                      <span>Click to upload image</span>
                      <small>PNG, JPG, JPEG up to 10MB</small>
                    </label>
                  ) : (
                    <div className={styles["image-preview"]}>
                      <img src={imagePreview} alt="Preview" />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className={styles["remove-image-btn"]}
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className={`${styles.btn} ${styles["btn-primary"]}`}
                disabled={loading || !selectedImage}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Posting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane"></i> Post
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
