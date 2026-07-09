const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const DeliveryZoneSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      enum: ['states', 'pincodes', 'countries', 'international'],
      default: 'states',
    },
    states: {
      type: [String],
      default: [],
    },
    pincodes: {
      type: [String],
      default: [],
    },
    countries: {
      type: [String],
      default: ['IN'],
    },
  },
  { timestamps: true }
);

module.exports = model('DeliveryZone', DeliveryZoneSchema);
