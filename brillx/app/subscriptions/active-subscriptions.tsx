"use client";
import React, { useState } from "react";
import styles from "./active-subscription.module.css";

interface SubscriptionDetails {
  planName: string;
  planId: string;
  billingCycle: "monthly" | "yearly";
  amount: number;
  startDate: string;
  nextBillingDate: string;
  features: string[];
  status: "active" | "cancelled" | "expiring";
}

export default function  ActiveSubscriptionPage(){
  // Mock subscription data - replace with actual data from your backend
  const [subscription] = useState<SubscriptionDetails>({
    planName: "Pro",
    planId: "pro",
    billingCycle: "monthly",
    amount: 7999,
    startDate: "2025-01-15",
    nextBillingDate: "2025-12-15",
    features: [
      "Up to 50,000 users",
      "Advanced analytics",
      "Priority support",
      "All features access",
      "Advance AI Features",
      "API access",
      "Custom integrations",
    ],
    status: "active",
  });

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpgrade = () => {
    window.location.href = "/subscriptions";
  };

  const handleCancelSubscription = async () => {
    setIsProcessing(true);
    try {
      // Call your API to cancel subscription
      const response = await fetch("/api/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: subscription.planId }),
      });
      
      if (response.ok) {
        console.log("Subscription cancelled successfully");
        // Redirect or update UI
      }
    } catch (error) {
      console.error("Failed to cancel subscription", error);
    } finally {
      setIsProcessing(false);
      setShowCancelModal(false);
    }
  };

  const handleDownloadInvoice = async () => {
    // Implement invoice download logic
    console.log("Downloading invoice...");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className={styles.container}>
      {/* Header Section */}
      <div className={styles.header}>
        <div className={styles.statusBadge}>
          <svg className={styles.checkIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
          <span>Active Subscription</span>
        </div>
        <h1 className={styles.title}>Your {subscription.planName} Plan</h1>
        <p className={styles.subtitle}>
          You're all set! Enjoy premium features and exclusive benefits.
        </p>
      </div>

      {/* Main Content Grid */}
      <div className={styles.contentGrid}>
        {/* Subscription Details Card */}
        <div className={styles.mainCard}>
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.planName}>{subscription.planName} Plan</h2>
              <p className={styles.billingInfo}>
                Billed {subscription.billingCycle === "monthly" ? "Monthly" : "Annually"}
              </p>
            </div>
            <div className={styles.priceTag}>
              <span className={styles.currency}>₹</span>
              <span className={styles.amount}>{subscription.amount}</span>
              <span className={styles.period}>
                /{subscription.billingCycle === "monthly" ? "mo" : "yr"}
              </span>
            </div>
          </div>

          <div className={styles.divider} />

          {/* Billing Information */}
          <div className={styles.billingSection}>
            <div className={styles.infoRow}>
              <span className={styles.label}>Subscription Started</span>
              <span className={styles.value}>{formatDate(subscription.startDate)}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Next Billing Date</span>
              <span className={styles.value}>{formatDate(subscription.nextBillingDate)}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Payment Method</span>
              <span className={styles.value}>•••• •••• •••• 4242</span>
            </div>
          </div>

          <div className={styles.divider} />

          {/* Features List */}
          <div className={styles.featuresSection}>
            <h3 className={styles.featuresTitle}>Your Plan Includes:</h3>
            <ul className={styles.features}>
              {subscription.features.map((feature, index) => (
                <li key={index}>
                  <svg className={styles.featureCheckIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className={styles.actionButtons}>
            <button className={styles.upgradeButton} onClick={handleUpgrade}>
              Upgrade Plan
            </button>
            <button className={styles.invoiceButton} onClick={handleDownloadInvoice}>
              Download Invoice
            </button>
          </div>
        </div>

        {/* Side Cards */}
        <div className={styles.sideCards}>
          {/* Quick Actions Card */}
          <div className={styles.sideCard}>
            <h3 className={styles.sideCardTitle}>Quick Actions</h3>
            <div className={styles.quickActions}>
              <button className={styles.actionItem}>
                <svg className={styles.actionIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span>Update Payment Method</span>
              </button>
              <button className={styles.actionItem}>
                <svg className={styles.actionIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>View Billing History</span>
              </button>
              <button className={styles.actionItem}>
                <svg className={styles.actionIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Manage Preferences</span>
              </button>
            </div>
          </div>

          {/* Support Card */}
          <div className={styles.sideCard}>
            <h3 className={styles.sideCardTitle}>Need Help?</h3>
            <p className={styles.supportText}>
              Our support team is here to assist you with any questions or concerns.
            </p>
            <button className={styles.supportButton}>
              Contact Support
            </button>
          </div>

          {/* Cancel Subscription */}
          <div className={styles.dangerCard}>
            <h3 className={styles.dangerCardTitle}>Cancel Subscription</h3>
            <p className={styles.dangerText}>
              You can cancel your subscription at any time. You'll continue to have access until {formatDate(subscription.nextBillingDate)}.
            </p>
            <button
              className={styles.cancelButton}
              onClick={() => setShowCancelModal(true)}
            >
              Cancel Subscription
            </button>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className={styles.modalOverlay} onClick={() => setShowCancelModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>Cancel Subscription?</h3>
            <p className={styles.modalText}>
              Are you sure you want to cancel your {subscription.planName} plan? You'll lose access to all premium features after {formatDate(subscription.nextBillingDate)}.
            </p>
            <div className={styles.modalActions}>
              <button
                className={styles.modalCancelButton}
                onClick={() => setShowCancelModal(false)}
                disabled={isProcessing}
              >
                Keep Subscription
              </button>
              <button
                className={styles.modalConfirmButton}
                onClick={handleCancelSubscription}
                disabled={isProcessing}
              >
                {isProcessing ? "Processing..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

