/**
 * Configurable pricing tiers for e-commerce products
 * Product limit | Price (INR)
 * Up to 49     | Free allowance
 * 50 products  | ₹1,000
 * 100 products | ₹1,500
 * (Configurable for 150, 200, etc.)
 */

const PRICING_TIERS = [
  {
    tier: "free",
    label: "Free Starter Allowance",
    limit: 49,
    price: 0,
    description: "Up to 49 active products included free",
  },
  {
    tier: "tier_50",
    label: "50 Products Package",
    limit: 50,
    price: 1000,
    description: "Expand catalog up to 50 active products",
  },
  {
    tier: "tier_100",
    label: "100 Products Package",
    limit: 100,
    price: 1500,
    description: "Scale catalog up to 100 active products",
  },
  {
    tier: "tier_150",
    label: "150 Products Package",
    limit: 150,
    price: 2000,
    description: "Scale catalog up to 150 active products",
  },
  {
    tier: "tier_200",
    label: "200 Products Package",
    limit: 200,
    price: 2500,
    description: "Scale catalog up to 200 active products",
  },
];

function getNextTier(currentLimit = 49) {
  return PRICING_TIERS.find((t) => t.limit > currentLimit) || null;
}

function getTierByLimit(limit) {
  return PRICING_TIERS.find((t) => t.limit === Number(limit)) || null;
}

function getTierByName(tierName) {
  return PRICING_TIERS.find((t) => t.tier === tierName) || null;
}

/**
 * Total package prices are non-cumulative.
 * Differential pricing: If user already paid ₹1000, upgrading to ₹1500 charges only ₹500 difference.
 */
function calculateUpgradePrice(totalPaid = 0, targetTierPrice = 1000) {
  return Math.max(0, targetTierPrice - totalPaid);
}

module.exports = {
  PRICING_TIERS,
  getNextTier,
  getTierByLimit,
  getTierByName,
  calculateUpgradePrice,
};

