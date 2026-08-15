const ServiceCard = require('../model/serviceCard.model');

// Get All Active Service Cards
exports.getAllServiceCards = async (req, res) => {
    try {
        const cards = await ServiceCard.find({ isActive: true }).sort({ order: 1 });
        return res.status(200).json({ success: true, count: cards.length, data: cards });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Create Single Service Card
exports.createServiceCard = async (req, res) => {
    try {
        const newCard = new ServiceCard(req.body);
        const savedCard = await newCard.save();
        return res.status(201).json({
            success: true,
            message: 'Service card created successfully',
            data: savedCard,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Bulk Create Service Cards
exports.createBulkServiceCards = async (req, res) => {
    try {
        const cards = req.body;
        if (!Array.isArray(cards) || cards.length === 0) {
            return res.status(400).json({ success: false, message: 'Please provide an array of service cards' });
        }
        const savedCards = await ServiceCard.insertMany(cards);
        return res.status(201).json({
            success: true,
            message: 'All service cards created successfully',
            data: savedCards,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Update Service Card
exports.updateServiceCard = async (req, res) => {
    try {
        const updatedCard = await ServiceCard.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedCard) {
            return res.status(404).json({ success: false, message: 'Service card not found' });
        }
        return res.status(200).json({
            success: true,
            message: 'Service card updated successfully',
            data: updatedCard,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// Delete Service Card
exports.deleteServiceCard = async (req, res) => {
    try {
        const deletedCard = await ServiceCard.findByIdAndDelete(req.params.id);
        if (!deletedCard) {
            return res.status(404).json({ success: false, message: 'Service card not found' });
        }
        return res.status(200).json({ success: true, message: 'Service card deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};