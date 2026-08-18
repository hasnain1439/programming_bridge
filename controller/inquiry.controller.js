const Inquiry = require('../model/inquiry.model');
const nodemailer = require('nodemailer');

// Email Notification Sender
const sendEmailNotification = async (inquiry) => {
    const rawUser = process.env.GMAIL_ACCOUNT || process.env.EMAIL_USER;
    const rawPass = process.env.GMAIL_PASSWORD || process.env.EMAIL_PASS;

    if (!rawUser || !rawPass) {
        console.warn('⚠️ Gmail credentials not found in environment variables. Skipping email notification.');
        return;
    }

    const user = rawUser.trim();
    const pass = rawPass.replace(/\s+/g, ''); // strip any spaces from app password

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user, pass },
        });

        const recipient = (process.env.NOTIFICATION_EMAIL || user).trim();

        // 1. Send Admin Notification Email
        const adminMailOptions = {
            from: `"Programming Bridge Inquiries" <${user}>`,
            to: recipient,
            replyTo: inquiry.email,
            subject: `🔔 New Project Inquiry: ${inquiry.name} (${inquiry.projectType})`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                    <h2 style="color: #059669; border-bottom: 2px solid #059669; padding-bottom: 8px;">New Project Inquiry Received</h2>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                        <tr>
                            <td style="padding: 8px; font-weight: bold; width: 35%;">Client Name:</td>
                            <td style="padding: 8px;">${inquiry.name}</td>
                        </tr>
                        <tr style="background-color: #f9f9f9;">
                            <td style="padding: 8px; font-weight: bold;">Email:</td>
                            <td style="padding: 8px;"><a href="mailto:${inquiry.email}" style="color: #059669;">${inquiry.email}</a></td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; font-weight: bold;">Project Type:</td>
                            <td style="padding: 8px;">${inquiry.projectType}</td>
                        </tr>
                        <tr style="background-color: #f9f9f9;">
                            <td style="padding: 8px; font-weight: bold;">Budget Range:</td>
                            <td style="padding: 8px;">${inquiry.budgetRange}</td>
                        </tr>
                        ${inquiry.phone ? `<tr><td style="padding: 8px; font-weight: bold;">Phone:</td><td style="padding: 8px;">${inquiry.phone}</td></tr>` : ''}
                        ${inquiry.company ? `<tr style="background-color: #f9f9f9;"><td style="padding: 8px; font-weight: bold;">Company:</td><td style="padding: 8px;">${inquiry.company}</td></tr>` : ''}
                    </table>
                    <div style="margin-top: 20px; padding: 15px; background-color: #f0fdf4; border-left: 4px solid #059669; border-radius: 4px;">
                        <h4 style="margin-top: 0; color: #065f46;">Project Message / Goals:</h4>
                        <p style="margin-bottom: 0; white-space: pre-wrap; color: #1f2937;">${inquiry.message}</p>
                    </div>
                    <p style="margin-top: 25px; font-size: 12px; color: #6b7280; text-align: center;">
                        Sent automatically from Programming Bridge Backend
                    </p>
                </div>
            `,
        };

        const info = await transporter.sendMail(adminMailOptions);
        console.log(`✅ Admin Inquiry Email sent successfully to ${recipient} (Message ID: ${info.messageId})`);

        // 2. Send Auto-Confirmation Email to the User who submitted the form
        if (inquiry.email) {
            const userConfirmationOptions = {
                from: `"Programming Bridge" <${user}>`,
                to: inquiry.email,
                subject: `Thank you for your inquiry, ${inquiry.name}! - Programming Bridge`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
                        <h2 style="color: #059669;">Thank you for contacting us!</h2>
                        <p>Hi <strong>${inquiry.name}</strong>,</p>
                        <p>We have received your inquiry regarding <strong>${inquiry.projectType}</strong>. Our engineering team is reviewing your project details and will get back to you shortly.</p>
                        <div style="margin: 20px 0; padding: 12px; background-color: #f3f4f6; border-radius: 6px;">
                            <p style="margin: 0; font-size: 14px; color: #4b5563;"><strong>Selected Budget:</strong> ${inquiry.budgetRange}</p>
                        </div>
                        <p>Best regards,<br/><strong>Programming Bridge Team</strong><br/><a href="https://programmingbridge.org" style="color: #059669;">www.programmingbridge.org</a></p>
                    </div>
                `,
            };
            await transporter.sendMail(userConfirmationOptions).catch(err => {
                console.warn('Auto-reply email to user failed (non-critical):', err.message);
            });
        }
    } catch (err) {
        console.error('❌ Email notification failed:', err);
    }
};


// Create a new Inquiry (Form Submission)
exports.createInquiry = async (req, res) => {
    try {
        const {
            name,
            fullName,
            email,
            projectType,
            serviceType,
            budgetRange,
            budget,
            message,
            phone,
            company,
        } = req.body;

        const newInquiry = new Inquiry({
            name: name || fullName,
            email,
            projectType: projectType || serviceType || 'Web Development',
            budgetRange: budgetRange || budget || 'Not Specified',
            message,
            phone: phone || '',
            company: company || '',
        });

        const savedInquiry = await newInquiry.save();

        // Optional email alert
        sendEmailNotification(savedInquiry).catch(() => { });

        return res.status(201).json({
            success: true,
            message: 'Inquiry submitted successfully! We will get back to you shortly.',
            data: savedInquiry,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to submit inquiry',
        });
    }
};

// Get All Inquiries (with filtering, searching, and pagination)
exports.getAllInquiries = async (req, res) => {
    try {
        const { status, projectType, isRead, search, page = 1, limit = 50 } = req.query;
        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (projectType) {
            filter.projectType = new RegExp(projectType, 'i');
        }

        if (typeof isRead !== 'undefined') {
            filter.isRead = isRead === 'true';
        }

        if (search) {
            const searchRegex = new RegExp(search, 'i');
            filter.$or = [
                { name: searchRegex },
                { email: searchRegex },
                { message: searchRegex },
                { company: searchRegex },
            ];
        }

        const skip = (Number(page) - 1) * Number(limit);
        const [inquiries, total] = await Promise.all([
            Inquiry.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            Inquiry.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: inquiries.length,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data: inquiries,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch inquiries',
        });
    }
};

// Get Single Inquiry by ID (and mark as read)
exports.getInquiryById = async (req, res) => {
    try {
        const inquiry = await Inquiry.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { returnDocument: 'after' }
        );

        if (!inquiry) {
            return res.status(404).json({
                success: false,
                message: 'Inquiry not found',
            });
        }

        return res.status(200).json({
            success: true,
            data: inquiry,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch inquiry',
        });
    }
};

// Update Inquiry Status (e.g. 'In Review', 'Contacted', 'Closed')
exports.updateInquiryStatus = async (req, res) => {
    try {
        const { status, isRead } = req.body;
        const updateFields = {};

        if (status) updateFields.status = status;
        if (typeof isRead !== 'undefined') updateFields.isRead = isRead === 'true' || isRead === true;

        const updatedInquiry = await Inquiry.findByIdAndUpdate(
            req.params.id,
            updateFields,
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedInquiry) {
            return res.status(404).json({
                success: false,
                message: 'Inquiry not found',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Inquiry status updated successfully',
            data: updatedInquiry,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to update inquiry status',
        });
    }
};

// Delete Inquiry
exports.deleteInquiry = async (req, res) => {
    try {
        const deletedInquiry = await Inquiry.findByIdAndDelete(req.params.id);
        if (!deletedInquiry) {
            return res.status(404).json({
                success: false,
                message: 'Inquiry not found',
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Inquiry deleted successfully',
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to delete inquiry',
        });
    }
};
