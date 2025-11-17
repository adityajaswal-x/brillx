"use client";
import React, { useEffect, useState } from "react";
import Script from "next/script";
import styles from "./subscriptions.module.css";
import ActiveSubscriptionPage from "./active-subscriptions"
import { useAuth, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";


declare global{
    interface Window{
        Razorpay: any;
    }
}


const SubscriptionsPage = () => {
    const { isLoaded, userId, getToken } = useAuth();
    const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
    const [processingPlan, setProcessingPlan] = useState<string | null>(null);
    const [isSub, setSub] = useState(false);
    const [loading, setLoading] = useState(true);


    const callProtected = async () => {
        try {
        const token = await getToken(); // Clerk session JWT
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/isSubscribed`, {
            headers: {
            Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setSub(data.isSub); // assuming API returns { type: "none" | "user" | ... }
        console.log(data.isSub);
        } catch (error) {
        console.error("Error fetching user type:", error);
        setSub(false);
        } finally {
        setLoading(false);
        }
    };

    useEffect(() => {
      callProtected();
    }, []);

    if (loading) {
      return <p>Loading...</p>;
    }

    const plans = [
      {
        id: "t1",
        name: "Basic",
        description: "Perfect for getting started",
        monthlyPrice: 2999,
        yearlyPrice: 29999,
        features: [
          "Up to 10,000 users",
          "Basic analytics",
          "Email support",
          "Core features access",
          "AI Features",
        ],
        recommended: false,
      },
      {
        id: "t2",
        name: "Pro",
        description: "Best for growing",
        monthlyPrice: 7999,
        yearlyPrice: 79999,
        features: [
          "Up to 50,000 users",
          "Advanced analytics",
          "Priority support",
          "All features access",
          "Advance AI Features",
          "API access",
          "Custom integrations",
        ],
        recommended: true,
      },
      {
        id: "t3",
        name: "Enterprise",
        description: "For large organizations",
        monthlyPrice: 19999,
        yearlyPrice: 199999,
        features: [
          "Unlimited users",
          "Real-time analytics",
          "24/7 dedicated support",
          "All features access",
          "Advance AI Features",
          "Advanced API access",
          "Custom integrations",
          "Dedicated account manager",
        ],
        recommended: false,
      },
    ];
  
    const handleSubscribe = async (planId: string, amount: number) => {
      setProcessingPlan(planId);
  
      try {
        const response = await fetch("/api/create-order", { method: "POST" });
        const data = await response.json();
  
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: amount * 100,
          currency: "INR",
          name: "BrillX",
          description: `${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan - ${billingCycle}`,
          order_id: data.orderId,
          handler: async function (response: any) {
            console.log("Payment Successful", response);
          
            try {
              const token = await getToken(); // Clerk session JWT
              const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/subscribe`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  // Send the Clerk token so FastAPI can authenticate the user
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  type: planId,              // or amount / billingCycle if needed
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });
          
              const result = await res.json();
              console.log("Subscription saved:", result);
          
            } catch (err) {
              console.error("Failed to save subscription:", err);
            }
          },
          prefill: {
            name: "Aditya Jaswal",
            email: "ajcrownx@gmail.com",
            contact: "7590878893",
          },
          theme: {
            color: "#3399cc",
          },
        };
  
        const rzp1 = new window.Razorpay(options);
        rzp1.open();
      } catch (error) {
        console.error("Payment Failed", error);
      } finally {
        setProcessingPlan(null);
      }
    };
  
    return (
      isSub?<ActiveSubscriptionPage />:
      (<>
      <div className={styles.container}>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" />
  
        {/* Header Section */}
        <div className={styles.header}>
          <h1 className={styles.title}>Choose Your Plan</h1>
          <p className={styles.subtitle}>
            Select the perfect plan for your needs. Upgrade, downgrade, or cancel anytime.
          </p>
  
          {/* Billing Toggle */}
          <div className={styles.billingToggle}>
            <span className={billingCycle === "monthly" ? styles.active : ""}>Monthly</span>
            <button
              className={styles.toggleSwitch}
              onClick={() => setBillingCycle(billingCycle === "monthly" ? "yearly" : "monthly")}
              aria-label="Toggle billing cycle"
            >
              <span className={billingCycle === "yearly" ? styles.toggleActive : ""} />
            </button>
            <span className={billingCycle === "yearly" ? styles.active : ""}>
              Yearly
              <span className={styles.saveBadge}>Save 17%</span>
            </span>
          </div>
        </div>
  
        {/* Pricing Cards */}
        <div className={styles.pricingGrid}>
          {plans.map((plan) => {
            const price = billingCycle === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
            const isProcessing = processingPlan === plan.id;
  
            return (
              <div
                key={plan.id}
                className={`${styles.pricingCard} ${plan.recommended ? styles.recommended : ""}`}
              >
                {plan.recommended && <div className={styles.recommendedBadge}>Most Popular</div>}
  
                <div className={styles.cardHeader}>
                  <h3 className={styles.planName}>{plan.name}</h3>
                  <p className={styles.planDescription}>{plan.description}</p>
                </div>
  
                <div className={styles.pricing}>
                  <span className={styles.currency}>₹</span>
                  <span className={styles.amount}>{price}</span>
                  <span className={styles.period}>/{billingCycle === "monthly" ? "mo" : "yr"}</span>
                </div>
  
                <ul className={styles.features}>
                  {plan.features.map((feature, index) => (
                    <li key={index}>
                      <svg
                        className={styles.checkIcon}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
  
                <button
                  className={`${styles.subscribeButton} ${plan.recommended ? styles.primary : styles.secondary}`}
                  onClick={() => handleSubscribe(plan.id, price)}
                  disabled={isProcessing}
                >
                  {isProcessing ? "Processing..." : "Subscribe Now"}
                </button>
              </div>
            );
          })}
        </div>
  
        {/* FAQ Section */}
        <div className={styles.faq}>
          <h2>Frequently Asked Questions</h2>
          <div className={styles.faqGrid}>
            <div className={styles.faqItem}>
              <h3>Can I change plans later?</h3>
              <p>Yes, you can upgrade or downgrade your plan at any time from your account settings.</p>
            </div>
            <div className={styles.faqItem}>
              <h3>What payment methods do you accept?</h3>
              <p>We accept all major credit/debit cards, UPI, net banking, and digital wallets via Razorpay.</p>
            </div>
            <div className={styles.faqItem}>
              <h3>Is there a free trial?</h3>
              <p>Yes, all plans come with a 14-day free trial. No credit card required to start.</p>
            </div>
            <div className={styles.faqItem}>
              <h3>Can I cancel anytime?</h3>
              <p>Absolutely. Cancel your subscription anytime with no cancellation fees.</p>
            </div>
          </div>
        </div>
      </div>
      </>)
    );
  };
  
export default SubscriptionsPage;


// const PaymentPage = () => {
//     const AMOUNT = 100;
//     const [isProcessing, setIsProcessing] = useState(false);

//     const handlePayment = async () => {
//         setIsProcessing(true);

//         try {
//             const response = await fetch("/api/create-order", { method: "POST" });
//             const data = await response.json();

//             const options = {
//                 key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
//                 amount: AMOUNT * 100,
//                 currency: "INR",
//                 name: "BrillX",
//                 description: "Test Transaction",
//                 order_id: data.orderId,
//                 handler: function(response:any){
//                     console.log("Payment Successful", response);
//                 },
//                 prefill: {
//                     name: "Aditya Jaswal",
//                     email: "ajcrownx@gmail.com",
//                     contact: "7590878893",
//                 },
//                 theme: {
//                     color: "#3399cc",
//                 },
//             };


//             const rzp1 = new window.Razorpay(options);
//             rzp1.open();

//         } catch (error) {
//             console.error("Payment Failed", error);
//         } finally{
//             setIsProcessing(false);
//         }
//     };
    

//     return(
//         <div className="flex flex-col item-center justify-center min-h-screen bg-gray-100">
//             <Script src="https://checkout.razorpay.com/v1/checkout.js" />
//             <div className="p-6 bg-white rounded-lg shadow-md">
//                 <h1 className="text-2xl font-bold mb-4">Payment Page</h1>
//                 <p className="mb-4">Amount to pay {AMOUNT} INR</p>
//                 <button
//                     onClick={handlePayment}
//                     disabled={isProcessing}
//                     className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
//                 >
//                     {isProcessing ? 'Processing...' : "Pay Now"}
//                 </button>

//             </div>
//         </div>
//     );
// }


// export default PaymentPage;