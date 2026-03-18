const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // Customer Information
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  streetAddress: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: {
    type: String,
    required: true,
    enum: ['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong']
  },

  // Order Information
  product: {
    type: String,
    required: true,
    enum: [
      'Fiber Internet 300 Mbps',
      '5G Unlimited Mobile Plan',
      'Fiber Internet 1 Gbps',
      'Business Internet 500 Mbps',
      'VoIP Corporate Package'
    ]
  },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  unitPrice: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'In progress', 'Completed'],
    default: 'Pending'
  },
  createdBy: {
    type: String,
    required: true,
    enum: [
      'Mr. Michael Harris',
      'Mr. Ryan Cooper',
      'Ms. Olivia Carter',
      'Mr. Lucas Martin'
    ]
  }
}, { timestamps: true });

// Virtual for orderId
orderSchema.virtual('orderId').get(function () {
  return `ORD-${this._id.toString().slice(-6).toUpperCase()}`;
});

orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Order', orderSchema);
