const Billing = require('../models/billingModel');

// Generate next bill number in series
const generateBillNumber = async () => {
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

const parseFrontendDate = (dateString) => {
    if (!dateString) return null;

    const parts = dateString.split('/');

    if (parts.length !== 3) {
        return null;
    }

    let [day, month, year] = parts;

    day = parseInt(day);
    month = parseInt(month);
    year = parseInt(year);

    // Convert 2-digit year to 4-digit
    if (year < 100) {
        year += 2000;
    }

    const parsedDate = new Date(year, month - 1, day);

    // Validate date
    if (
        parsedDate.getDate() !== day ||
        parsedDate.getMonth() !== month - 1 ||
        parsedDate.getFullYear() !== year
    ) {
        return null;
    }

    return parsedDate;
};

exports.createBilling = async (req, res) => {
    try {
        const {
            name,
            billNo,
            billingDate,
            items,
            totalAmount,
            paidAmount,
            balanceAmount,
            grandTotal
        } = req.body;

        // Validate required fields
        if (!name || !billNo || !billingDate || !items || !totalAmount || !paidAmount || !balanceAmount || !grandTotal) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required',
            });
        }


        
        // Parse billing date
        const formattedBillingDate = parseFrontendDate(billingDate);

        if (!formattedBillingDate) {
            return res.status(400).json({
                success: false,
                message: 'Invalid billing date format',
            });
        }

        // Parse item purchase dates
        const formattedItems = (items || []).map(item => ({
            ...item,
            purchaseDate: item.purchaseDate
                ? parseFrontendDate(item.purchaseDate)
                : null,
        }));

        const newBilling = new Billing({
            billNo,
            name,
            billingDate: formattedBillingDate,
            items: formattedItems,
            totalAmount,
            paidAmount,
            balanceAmount,
            grandTotal,
        });

        const savedBilling = await newBilling.save();

        res.status(201).json({
            success: true,
            message: 'Billing created successfully',
            data: savedBilling,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating billing',
            error: error.message,
        });
    }
};

exports.getBillingByBillNo = async (req, res) => {
    try {
        const { billNo } = req.params;

        if (!billNo) {
            return res.redirect("/404");
        }

        const billing = await Billing.findOne({ billNo: Number(billNo) });

        if (!billing) {
            return res.redirect("/404");
        }

        res.render('viewBill', { billing });
    } catch (error) {
        console.log(error)
            return res.redirect("/404");
    }
};


exports.updateBillByBillNo = async (req, res) => {
    try {
        const { billNo } = req.params;

        if (!billNo) {
            return res.redirect("/404");
        }

        const billing = await Billing.findOne({ billNo: Number(billNo) });

        if (!billing) {
            return res.redirect("/404");
        }

        res.render('updateBill', { billing });
    } catch (error) {
        console.log(error)
            return res.redirect("/404");
    }
};


const parseSearchDate = (search) => {
    if (!search) return null;

    const trimmed = search.trim();

    // Match formats like:
    // 07-05-2026
    // 07/05/2026
    // 07.05.2026

    const parts = trimmed.split(/[-/.]/);

    if (parts.length !== 3) {
        return null;
    }

    let [day, month, year] = parts;

    day = parseInt(day);
    month = parseInt(month);
    year = parseInt(year);

    if (year < 100) {
        year += 2000;
    }

    // Create proper JS date
    const parsedDate = new Date(year, month - 1, day);

    // Validate date
    if (
        parsedDate.getDate() !== day ||
        parsedDate.getMonth() !== month - 1 ||
        parsedDate.getFullYear() !== year
    ) {
        return null;
    }

    return parsedDate;
};

exports.getAllBillings = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.max(10, parseInt(req.query.limit, 10) || 10);
        const search = (req.query.search || '').trim();

        const filter = {};
        if (search) {
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escapedSearch, 'i');
            const orConditions = [
                { name: { $regex: regex } },
            ];

            const numericSearch = Number(search);
            if (!Number.isNaN(numericSearch)) {
                orConditions.push({ billNo: numericSearch });
            }

            const parsedDate = parseSearchDate(search);
            if (parsedDate) {
                const startOfDay = new Date(parsedDate);
                startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(parsedDate);
                endOfDay.setHours(23, 59, 59, 999);
                orConditions.push({ billingDate: { $gte: startOfDay, $lt: endOfDay } });
            }

            filter.$or = orConditions;
        }

        const totalCount = await Billing.countDocuments(filter);
        const totalPages = Math.max(1, Math.ceil(totalCount / limit));
        const currentPage = page > totalPages ? totalPages : page;

        const billings = await Billing.find(filter)
            .sort({ billNo: 1 })
            .skip((currentPage - 1) * limit)
            .limit(limit)
            .exec();

        res.render('billings', {
            billings,
            page: currentPage,
            totalPages,
            limit,
            totalCount,
            search,
        });
    } catch (error) {
        res.render('billings', {
            billings: [],
            page: 1,
            totalPages: 1,
            limit: 10,
            totalCount: 0,
            search: req.query.search || '',
        });
    }
};

exports.updateBilling = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const updatedBilling = await Billing.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
        });

        if (!updatedBilling) {
            return res.status(404).json({
                success: false,
                message: 'Billing record not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Billing record updated successfully',
            data: updatedBilling,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating billing record',
            error: error.message,
        });
    }
};

exports.deleteBilling = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedBilling = await Billing.findByIdAndDelete(id);

        if (!deletedBilling) {
            return res.status(404).json({
                success: false,
                message: 'Billing record not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Billing record deleted successfully',
            data: deletedBilling,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting billing record',
            error: error.message,
        });
    }
};
