const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Customer delivery & billing addresses (replaces marqwon_store_customer_addresses & active delivery location).
 */
const customerAddressSchema = new Schema(
  {
    addressId: { type: String, required: true, unique: true, trim: true, index: true },
    ownerKey: { type: String, required: true, trim: true, index: true }, // e.g. user:<id> | cust:<customerId> | guest:<guestId>
    customer: { type: Schema.Types.ObjectId, ref: "Customer", default: null, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    siteClientId: { type: String, default: "global", trim: true, index: true },
    label: { type: String, default: "Home", trim: true, maxlength: 60 },
    name: { type: String, default: "", trim: true, maxlength: 120 },
    phone: { type: String, default: "", trim: true, maxlength: 40 },
    line1: { type: String, default: "", trim: true, maxlength: 240 },
    street: { type: String, default: "", trim: true, maxlength: 240 },
    city: { type: String, default: "", trim: true, maxlength: 100 },
    state: { type: String, default: "", trim: true, maxlength: 100 },
    pincode: { type: String, required: true, trim: true, maxlength: 20 },
    country: { type: String, default: "India", trim: true, maxlength: 80 },
    isDefault: { type: Boolean, default: false },
    isActiveLocation: { type: Boolean, default: false },
  },
  { timestamps: true }
);

customerAddressSchema.index({ ownerKey: 1, siteClientId: 1, isDefault: -1 });

module.exports = mongoose.model("CustomerAddress", customerAddressSchema);
