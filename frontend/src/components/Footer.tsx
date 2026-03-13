import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-border bg-card mt-auto">
    <div className="container py-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center">
            <img 
              src="/logo1.png" 
              alt="MediFind Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-heading font-bold text-foreground">MediFind</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-muted-foreground font-body">
          <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
          <Link to="/help" className="hover:text-foreground transition-colors">Help</Link>
          <Link to="/feedback" className="hover:text-foreground transition-colors">Feedback</Link>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          Powered by AI for better health
        </p>
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <p className="text-xs text-center text-muted-foreground">
          ⚠️ <strong>Medical Disclaimer:</strong> This platform is for informational purposes only. Always consult a qualified healthcare professional before taking any medication.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
