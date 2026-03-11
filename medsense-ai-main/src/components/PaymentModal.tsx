import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreditCard, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const PaymentModal = ({ isOpen, onClose }: PaymentModalProps) => {
  const navigate = useNavigate();

  const handleGoToPayment = () => {
    onClose();
    navigate("/payment");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-heading font-bold">Search Limit Reached</DialogTitle>
          <DialogDescription className="text-muted-foreground font-body py-2">
            You've used all your free searches. Get 10 more high-quality AI medicine analyses for just ₹10.
          </DialogDescription>
        </DialogHeader>
        <div className="bg-secondary/50 p-6 rounded-2xl border border-border flex items-center justify-between mb-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Plan</p>
            <p className="font-heading font-bold text-lg text-foreground">10 Extra Searches</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Price</p>
            <p className="font-heading font-bold text-2xl text-primary">₹10</p>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleGoToPayment}
            className="w-full h-12 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <CreditCard className="w-5 h-5" />
            Go to Payment Page
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
