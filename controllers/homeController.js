const Billing = require('../models/billingModel');

// Generate next bill number in series
exports.generateBillNumber = async () => {
  try {
    // Get the highest bill number from database
    const lastBilling = await Billing.findOne().sort({ billNo: -1 }).exec();
    
    if (!lastBilling) {
      // Start from 001 if no bills exist
      return 1;
    }
    
    // Increment the last bill number
    return lastBilling.billNo + 1;
  } catch (error) {
    console.error('Error generating bill number:', error.message);
    return 1;
  }
};

exports.index = async (req, res) => {
  try {
    // Generate next bill number for the UI
    const nextBillNo = await exports.generateBillNumber();
    res.render('index', { nextBillNo });
  } catch (error) {
    res.render('index', { nextBillNo: 1 });
  }
};
