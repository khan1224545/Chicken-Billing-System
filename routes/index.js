const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');
const billingController = require('../controllers/billingController');

router.get('/', homeController.index);

// Billing routes
router.get('/bill/:billNo', billingController.getBillingByBillNo);
router.get('/updateBill/:billNo', billingController.updateBillByBillNo);
router.post('/api/billing', billingController.createBilling);
router.get('/billings', billingController.getAllBillings);
router.put('/api/billing/:id', billingController.updateBilling);
router.delete('/api/billing/:id', billingController.deleteBilling);

module.exports = router;
