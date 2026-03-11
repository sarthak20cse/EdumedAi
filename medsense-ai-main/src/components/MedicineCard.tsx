import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { TrendingUp, ExternalLink } from "lucide-react";
import type { Medicine } from "@/data/medicines";

const MedicineCard = ({ medicine }: { medicine: Medicine }) => {
  const inStockPrices = medicine.prices.filter(p => p.inStock).map(p => p.price);
  const lowestPrice = inStockPrices.length > 0 ? Math.min(...inStockPrices) : (medicine.prices.length > 0 ? Math.min(...medicine.prices.map(p => p.price)) : null);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        to={`/medicine/${medicine.id}`}
        className="block bg-card border border-border rounded-2xl p-5 shadow-soft hover:shadow-card transition-shadow group"
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-heading font-bold text-lg text-foreground group-hover:text-primary transition-colors">
              {medicine.brandName}
            </h3>
            <p className="text-sm text-muted-foreground font-body line-clamp-1">{medicine.genericName}</p>
          </div>
          <ExternalLink className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        <p className="text-xs text-muted-foreground font-body mb-3 bg-secondary px-2.5 py-1 rounded-md inline-block">
          {medicine.drugClass}
        </p>

        <p className="text-sm text-muted-foreground font-body line-clamp-2 mb-4 h-10">
          {medicine.simpleDescription}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="flex items-center gap-1.5">
            {lowestPrice !== null ? (
              <>
                <span className="text-xs text-muted-foreground">From</span>
                <span className="font-heading font-bold text-primary text-lg">${lowestPrice.toFixed(2)}</span>
              </>
            ) : (
              <span className="text-xs font-medium text-primary">View details</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{medicine.popularity}% popular</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default MedicineCard;
