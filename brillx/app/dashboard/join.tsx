'use client'

// import { currentUser } from "@clerk/nextjs/server";
import DashNav from "@/components/DashNav";
// import styles from "./dashboard.module.css";
import styles from "./join.module.css";
import { useAuth, SignedIn, SignedOut, SignInButton, UserButton, useUser } from "@clerk/nextjs";
// import { getToken } from "@clerk/nextjs"; // or your auth utility

import { useState, useEffect, useRef } from "react";

export default function JoinPage() {
    const { isLoaded, userId, getToken } = useAuth();
    const { isSignedIn, user } = useUser();
    // const user = await currentUser();
    // middleware already protects this route, but we can be safe:
    // if (!user) return null;

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    const [selectedRole, setSelectedRole] = useState(null);
    const [joinOrCreateOrg, setJoinOrCreaeOrg] = useState(null);
    const [formData, setFormData] = useState({
        organizationName: '',
        organizationJoinId: '',
        adminName: '',
        email: '',
        phone: '',
        industry: '',
        size: '',
        website: '',
        description: ''
    });

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
    };

    const handleOrgRole = (role) => {
      setJoinOrCreaeOrg(role);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
        ...prev,
        [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // You'll implement the backend API call here
        console.log('Form submitted:', { role: selectedRole, ...formData });
    };

    const joinFunction = async (userType:string) =>{
      setLoading(true);
        setMessage(null);
    
        try {
          const token = await getToken(); // Clerk session JWT
    
          // 🧩 Example user data (replace with actual state or props)
          const userData = {
            c_id: user?.id.toString(),
            name: user?.fullName?.toString(),
            email: user?.emailAddresses.toString(),
            subType: "t0", // free plan
            userType: userType, // or "creator", "organization"
            organization: "none",
            organization_id: "",
          };
    
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/join`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(userData),
          });
    
          const data = await res.json();
    
          if (res.ok) {
            setMessage(data.message || "Joined successfully!");
            window.location.href = '/dashboard';
          } else {
            setMessage(data.message || "Failed to join.");
          }
        } catch (error) {
          console.error("Error joining user:", error);
          setMessage("An error occurred while joining.");
        } finally {
          setLoading(false);
        }
    };

    const handleUserJoin = async () => {
        console.log("User role selected");
        joinFunction("user");
      };

    const handleCreatorJoin = () => {
        // Redirect to creator signup or handle creator join logic
        console.log('Creator role selected');
        // window.location.href = '/signup?role=creator';
        joinFunction("creator");
    };


    const createOrganizationFunction = async (userType:string) =>{
      setLoading(true);
        setMessage(null);
    
        try {
          const token = await getToken(); // Clerk session JWT
    
          // 🧩 Example user data (replace with actual state or props)
          const userData = {
            organization_id: "",
            organization_name: formData.organizationName,
            organization_industry: formData.industry,
            organization_size: formData.size,
            organization_web_url: formData.website,
            organization_description: formData.description,
            admin_id: user?.id.toString(),
            admin_fullName: formData.adminName,
            admin_phone_number: formData.phone,
            admin_email: formData.email,
            organization_student_join_key: "",
            organization_instructor_join_key: "",
            student_ids: [],
            instructor_ids: [],
            created_at: "",
          };
    
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/create-organization`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(userData),
          });
    
          const data = await res.json();
    
          if (res.ok) {
            setMessage(data.message || "Joined successfully!");
            window.location.href = '/dashboard';
          } else {
            setMessage(data.message || "Failed to join.");
          }
        } catch (error) {
          console.error("Error joining user:", error);
          setMessage("An error occurred while joining.");
        } finally {
          setLoading(false);
        }
    };


    const joinOrganizationFunction = async (joinKey:string) =>{
      setLoading(true);
        setMessage(null);
    
        try {
          const token = await getToken(); // Clerk session JWT
    
          // 🧩 Example user data (replace with actual state or props)
          const userData = {
            c_id: user?.id.toString(),
            name: user?.fullName?.toString(),
            email: user?.emailAddresses.toString(),
            organization_join_key: joinKey,
          };
    
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/join-organization`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(userData),
          });
    
          const data = await res.json();
    
          if (res.ok) {
            setMessage(data.message || "Joined successfully!");
            if(data.message==="Joined")
            {
              window.location.href = '/dashboard';
            }
            else{
              window.alert(data.message)
            }
          } else {
            setMessage(data.message || "Failed to join.");
          }
        } catch (error) {
          console.error("Error joining user:", error);
          setMessage("An error occurred while joining.");
        } finally {
          setLoading(false);
        }
    };

    const handleOrganizationJoin = (e) => {
        e.preventDefault();

        var organizationJoinId = document.getElementById("organizationJoinId");

        var value = (organizationJoinId as HTMLInputElement)?.value;
          // Get the value of the input field
        if (value) {
          console.log(value);
        }

        joinOrganizationFunction(value);
        
      // joinFunction("creator");
    };

    const handleOrganizationCreate = (e) => {
      e.preventDefault();
      
      document.getElementById("organizationJoinId")?.innerText;
      console.log(formData);
      createOrganizationFunction("admin");
        // joinFunction("creator");
    };

  return (
    <div className={'main-container'}>
    <div className={styles['join-container']}>
      {!selectedRole ? (
        <>
          <div className={styles['join-header']}>
            <h1>Join BrillX</h1>
            <p>Choose how you want to get started with our learning platform</p>
          </div>

          <div className={styles['role-selection']}>
            <div className={styles['role-card']} onClick={handleUserJoin}>
              <div className={styles['role-icon']} style={{backgroundColor: '#3a86ff'}}>
                <i className="fas fa-user"></i>
              </div>
              <h2>User</h2>
              <p>Access courses, track your progress, and enhance your skills</p>
              <ul className={styles['feature-list']}>
                <li><i className="fas fa-check"></i> Enroll in courses</li>
                <li><i className="fas fa-check"></i> Track learning progress</li>
                <li><i className="fas fa-check"></i> Join live sessions</li>
                <li><i className="fas fa-check"></i> Earn certificates</li>
              </ul>
              <button className={styles['select-btn']}>Get Started as User</button>
            </div>

            <div className={styles['role-card']} onClick={handleCreatorJoin}>
              <div className={styles['role-icon']} style={{backgroundColor: '#8338ec'}}>
                <i className="fas fa-chalkboard-teacher"></i>
              </div>
              <h2>Creator</h2>
              <p>Create and share courses, teach students, and build your brand</p>
              <ul className={styles['feature-list']}>
                <li><i className="fas fa-check"></i> Create courses</li>
                <li><i className="fas fa-check"></i> Host live classes</li>
                <li><i className="fas fa-check"></i> Manage students</li>
                <li><i className="fas fa-check"></i> Analytics dashboard</li>
              </ul>
              <button className={styles['select-btn']}>Get Started as Creator</button>
            </div>

            <div className={styles['role-card']} onClick={() => handleRoleSelect('organization')}>
              <div className={styles['role-icon']} style={{backgroundColor: '#ff006e'}}>
                <i className="fas fa-building"></i>
              </div>
              <h2>Organization</h2>
              <p>Manage teams, create custom learning paths, and scale education</p>
              <ul className={styles['feature-list']}>
                <li><i className="fas fa-check"></i> Team management</li>
                <li><i className="fas fa-check"></i> Custom branding</li>
                <li><i className="fas fa-check"></i> Advanced analytics</li>
                <li><i className="fas fa-check"></i> Dedicated support</li>
              </ul>
              <button className={styles['select-btn']}>Get Started as Organization</button>
            </div>
          </div>
        </>
      ) : joinOrCreateOrg=== 'create' ? (
        <div className={styles['organization-form-container']}>
          <button className={styles['back-btn']} onClick={() => setJoinOrCreaeOrg(null)}>
            <i className="fas fa-arrow-left"></i> Back to Role Selection
          </button>

          <div className={styles['form-header']}>
            <div className={styles['form-icon']}>
              <i className="fas fa-building"></i>
            </div>
            <h1>Organization Registration</h1>
            <p>Tell us about your organization to get started</p>
          </div>

          <form className={styles['organization-create-form']} onSubmit={handleOrganizationCreate}>
            <div className={styles['form-section']}>
              <h3>Organization Information</h3>
              
              <div className={styles['form-group']}>
                <label htmlFor="organizationName">
                  Organization Name <span className={styles['required']}>*</span>
                </label>
                <input
                  type="text"
                  id="organizationName"
                  name="organizationName"
                  value={formData.organizationName}
                  onChange={handleInputChange}
                  placeholder="Enter your organization name"
                  required
                />
              </div>

              <div className={styles['form-row']}>
                <div className={styles['form-group']}>
                  <label htmlFor="industry">
                    Industry <span className={styles['required']}>*</span>
                  </label>
                  <select
                    id="industry"
                    name="industry"
                    value={formData.industry}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Industry</option>
                    <option value="technology">Technology</option>
                    <option value="education">Education</option>
                    <option value="healthcare">Healthcare</option>
                    <option value="finance">Finance</option>
                    <option value="retail">Retail</option>
                    <option value="manufacturing">Manufacturing</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className={styles['form-group']}>
                  <label htmlFor="size">
                    Organization Size <span className={styles['required']}>*</span>
                  </label>
                  <select
                    id="size"
                    name="size"
                    value={formData.size}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Size</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="501+">501+ employees</option>
                  </select>
                </div>
              </div>

              <div className={styles['form-group']}>
                <label htmlFor="website">Website</label>
                <input
                  type="url"
                  id="website"
                  name="website"
                  value={formData.website}
                  onChange={handleInputChange}
                  placeholder="https://yourcompany.com"
                />
              </div>

              <div className={styles['form-group']}>
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Tell us about your organization"
                  rows={4}
                />
              </div>
            </div>

            <div className={styles['form-section']}>
              <h3>Admin Contact Information</h3>

              <div className={styles['form-group']}>
                <label htmlFor="adminName">
                  Full Name <span className={styles['required']}>*</span>
                </label>
                <input
                  type="text"
                  id="adminName"
                  name="adminName"
                  value={formData.adminName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className={styles['form-row']}>
                <div className={styles['form-group']}>
                  <label htmlFor="email">
                    Email Address <span className={styles['required']}>*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="admin@yourcompany.com"
                    required
                  />
                </div>

                <div className={styles['form-group']}>
                  <label htmlFor="phone">
                    Phone Number <span className={styles['required']}>*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 000-0000"
                    required
                  />
                </div>
              </div>
            </div>

            <div className={styles['form-actions']}>
              <button type="button" className={styles['cancel-btn']} onClick={() => setSelectedRole(null)}>
                Cancel
              </button>
              <button type="submit" className={styles['submit-btn']}>
                <i className="fas fa-check"></i> Submit Application
              </button>
            </div>
          </form>
        </div>
      ) : joinOrCreateOrg==='join' ? (
        //Join Organization
        <div className={styles['organization-form-container']}>
          <button className={styles['back-btn']} onClick={() => setJoinOrCreaeOrg(null)}>
            <i className="fas fa-arrow-left"></i> Back to Role Selection
          </button>

          <div className={styles['form-header']}>
            <div className={styles['form-icon']}>
              <i className="fas fa-building"></i>
            </div>
            <h1>Join Organization</h1>
          </div>

          <form className={styles['organization-join-form']} onSubmit={handleOrganizationJoin}>
            <div className={styles['form-section']}>
              <div className={styles['form-group']}>
                <label htmlFor="organizationName">
                  Organization Join Id <span className={styles['required']}>*</span>
                </label>
                <input
                  type="text"
                  id="organizationJoinId"
                  name="organizationJoinId"
                  value={formData.organizationJoinId}
                  onChange={handleInputChange}
                  placeholder="Enter your organization joining Id"
                  required
                />
              </div>
            </div>

            <div className={styles['form-actions']}>
              <button type="button" className={styles['cancel-btn']} onClick={() => setSelectedRole(null)}>
                Cancel
              </button>
              <button type="submit" className={styles['submit-btn']}>
                <i className="fas fa-check"></i> Join
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className={styles['organization-form-container']}>
          <button className={styles['back-btn']} onClick={() => setSelectedRole(null)}>
            <i className="fas fa-arrow-left"></i> Back to Role Selection
          </button>
          <div className={styles['role-icon']} style={{backgroundColor: '#ff006e'}}>
                <i className="fas fa-building"></i>
          </div>
              <button className={styles['select-btn']} onClick={() => handleOrgRole('join')}>Join</button>
              <button className={styles['select-btn']} onClick={() => handleOrgRole('create')}>Create</button>

        </div>
      )}
    </div>
    </div>
  );
}
