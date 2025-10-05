const mongoose = require("mongoose");

const stockSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: true,
    uppercase: true,
    unique: true,
  },
  likes: [
    {
      type: String, // IPs hasheadas
      required: true,
    },
  ],
});

module.exports = mongoose.model("Stock", stockSchema);
