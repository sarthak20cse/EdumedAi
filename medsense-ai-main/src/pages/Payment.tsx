import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CreditCard, CheckCircle, Loader2, ShieldCheck, Zap, Sparkles, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLanguage } from "@/hooks/useLanguage";

const Payment = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login to access payment");
      navigate("/login");
    }
  }, [navigate]);

  const handlePayment = async () => {
    setIsProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const resp = await fetch("/api/payment/mock", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!resp.ok) throw new Error("Payment failed");

      const data = await resp.json();
      
      // Simulate payment gateway delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setIsSuccess(true);
      toast.success(data.message || "Payment successful!");
      
      // Redirect after showing success for a bit
      setTimeout(() => {
        navigate("/");
      }, 3000);
    } catch (err) {
      toast.error("Payment failed. Please try again.");
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card border border-border rounded-3xl p-10 max-w-md w-full text-center shadow-elevated"
        >
          <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h1 className="text-3xl font-heading font-bold mb-4">Payment Successful!</h1>
          <p className="text-muted-foreground font-body mb-8">
            Your account has been credited with 10 extra AI searches. You can now continue your medical exploration.
          </p>
          <p className="text-sm text-primary font-medium animate-pulse">
            Redirecting you to home page...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] py-12 px-6">
      <div className="container max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl font-heading font-bold mb-4">Complete Your Payment</h1>
            <p className="text-muted-foreground text-lg font-body">Get instant access to high-quality AI medical intelligence</p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Order Summary */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-3xl p-8 shadow-soft"
          >
            <h2 className="text-xl font-heading font-bold mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Order Summary
            </h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-foreground">10 AI Searches</p>
                    <p className="text-xs text-muted-foreground font-body uppercase tracking-wider">Instant Credits</p>
                  </div>
                </div>
                <p className="font-bold text-lg">₹10.00</p>
              </div>
              
              <div className="flex justify-between items-center pt-2">
                <p className="text-muted-foreground">Subtotal</p>
                <p className="font-medium text-foreground">₹10.00</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">Processing Fee</p>
                <p className="text-green-500 font-medium">FREE</p>
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-border mt-4">
                <p className="text-xl font-heading font-bold">Total Amount</p>
                <p className="text-2xl font-heading font-bold text-primary">₹10.00</p>
              </div>
            </div>

            <div className="bg-secondary/50 p-4 rounded-xl flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-primary mt-0.5" />
              <p className="text-xs text-muted-foreground font-body leading-relaxed">
                Your transaction is secured with end-to-end encryption. Credits are added instantly to your account.
              </p>
            </div>
          </motion.div>

          {/* Payment Methods */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-card border border-border rounded-3xl p-8 shadow-soft">
              <h2 className="text-xl font-heading font-bold mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                Select Payment Method
              </h2>
              
              <div className="space-y-4 mb-8">
                <label className="flex items-center gap-4 p-4 rounded-2xl border-2 border-primary bg-primary/5 cursor-pointer transition-all">
                  <input type="radio" name="payment" defaultChecked className="w-5 h-5 accent-primary" />
                  <div className="flex-1">
                    <p className="font-bold text-foreground flex items-center gap-2">
                      UPI (GPay, PhonePe, Paytm)
                    </p>
                    <p className="text-xs text-muted-foreground font-body">Fast & Instant</p>
                  </div>
                  <IndianRupee className="w-5 h-5 text-primary" />
                </label>
                
                <label className="flex items-center gap-4 p-4 rounded-2xl border border-border hover:bg-secondary/50 cursor-pointer transition-all">
                  <input type="radio" name="payment" disabled className="w-5 h-5 accent-primary" />
                  <div className="flex-1 opacity-50">
                    <p className="font-bold text-foreground">Credit / Debit Card</p>
                    <p className="text-xs text-muted-foreground font-body">Coming soon</p>
                  </div>
                  <CreditCard className="w-5 h-5 text-muted-foreground opacity-50" />
                </label>
              </div>

              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full h-14 rounded-2xl font-bold text-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Processing Securely...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-6 h-6" />
                    Complete Secure Payment
                  </>
                )}
              </Button>
              
              <p className="text-center text-xs text-muted-foreground mt-6 font-body">
                By clicking "Complete Secure Payment", you agree to our Terms of Service.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
