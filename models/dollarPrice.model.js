const mongoose = require('mongoose');

const dollarPriceSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: 'dollar-price',
  },
  dollarPrice: {
    type: Number,
    required: true,
    validate: {
      validator: (value) => Number.isFinite(value) && value > 0,
      message: 'dollarPrice must be a positive number',
    },
  },
  lastModifiedAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('DollarPrice', dollarPriceSchema);
