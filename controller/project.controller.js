const Project = require('../model/project.model');
const { cloudinary } = require('../middlewares/upload.middleware');

// Helper function to process and sanitize project input
const parseProjectBody = (body, file) => {
    const data = { ...body };

    // Handle image file from Multer Cloudinary storage
    if (file) {
        data.image = file.path; // Cloudinary secure URL
        data.cloudinaryPublicId = file.filename; // Cloudinary public ID
    }

    // Git Link & GitHub URL compatibility
    if (data.githubUrl && !data.gitLink) {
        data.gitLink = data.githubUrl;
    }

    // Live Link & Live URL compatibility
    if (data.liveUrl && !data.liveLink) {
        data.liveLink = data.liveUrl;
    }

    // Parse technologies / tags if sent as string or JSON array
    let rawTech = data.technologies || data.tags;
    if (rawTech) {
        if (typeof rawTech === 'string') {
            try {
                const parsed = JSON.parse(rawTech);
                data.technologies = Array.isArray(parsed) ? parsed : [rawTech];
            } catch {
                // Comma-separated string format e.g. "React, Node.js, MongoDB"
                data.technologies = rawTech
                    .split(',')
                    .map((item) => item.trim())
                    .filter(Boolean);
            }
        } else if (Array.isArray(rawTech)) {
            data.technologies = rawTech.map((t) => (typeof t === 'string' ? t.trim() : t));
        }
    }

    // Type casting for boolean & number fields from form-data
    if (typeof data.featured !== 'undefined') {
        data.featured = data.featured === true || data.featured === 'true';
    }

    if (typeof data.isActive !== 'undefined') {
        data.isActive = data.isActive === true || data.isActive === 'true';
    }

    if (typeof data.order !== 'undefined' && data.order !== '') {
        data.order = Number(data.order) || 0;
    }

    return data;
};

// Create a single project
exports.createProject = async (req, res) => {
    try {
        const projectData = parseProjectBody(req.body, req.file);

        const newProject = new Project(projectData);
        const savedProject = await newProject.save();

        return res.status(201).json({
            success: true,
            message: 'Project created successfully',
            data: savedProject,
        });
    } catch (error) {
        // If an image was uploaded to Cloudinary but DB save failed, cleanup uploaded image
        if (req.file && req.file.filename) {
            await cloudinary.uploader.destroy(req.file.filename).catch(() => { });
        }
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to create project',
        });
    }
};

// Bulk create projects
exports.createBulkProjects = async (req, res) => {
    try {
        const projects = req.body;
        if (!Array.isArray(projects) || projects.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of projects',
            });
        }

        const savedProjects = await Project.insertMany(projects);
        return res.status(201).json({
            success: true,
            message: 'All projects created successfully',
            count: savedProjects.length,
            data: savedProjects,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to create bulk projects',
        });
    }
};

// Get all projects (supports filters: category, featured, search, all)
exports.getAllProjects = async (req, res) => {
    try {
        const { category, featured, search, all } = req.query;
        const filter = {};

        // By default, return active projects unless all=true is provided
        if (all !== 'true') {
            filter.isActive = true;
        }

        // Filter by category
        if (category) {
            filter.category = new RegExp(category, 'i');
        }

        // Filter by featured
        if (typeof featured !== 'undefined') {
            filter.featured = featured === 'true';
        }

        // Search in title, description, or technologies
        if (search) {
            const searchRegex = new RegExp(search, 'i');
            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { shortDescription: searchRegex },
                { technologies: searchRegex },
            ];
        }

        const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: projects.length,
            data: projects,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch projects',
        });
    }
};

// Get single project by ID
exports.getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        return res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch project',
        });
    }
};

// Get single project by Slug
exports.getProjectBySlug = async (req, res) => {
    try {
        const project = await Project.findOne({ slug: req.params.slug, isActive: true });
        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        return res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch project',
        });
    }
};

// Update project by ID
exports.updateProject = async (req, res) => {
    try {
        const existingProject = await Project.findById(req.params.id);
        if (!existingProject) {
            // Cleanup newly uploaded file if project was not found
            if (req.file && req.file.filename) {
                await cloudinary.uploader.destroy(req.file.filename).catch(() => { });
            }
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        const updateData = parseProjectBody(req.body, req.file);

        // If new image was uploaded and old image was stored on Cloudinary, delete old image
        if (req.file && existingProject.cloudinaryPublicId) {
            await cloudinary.uploader.destroy(existingProject.cloudinaryPublicId).catch(() => { });
        }

        const updatedProject = await Project.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            success: true,
            message: 'Project updated successfully',
            data: updatedProject,
        });
    } catch (error) {
        if (req.file && req.file.filename) {
            await cloudinary.uploader.destroy(req.file.filename).catch(() => { });
        }
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to update project',
        });
    }
};

// Delete project by ID
exports.deleteProject = async (req, res) => {
    try {
        const deletedProject = await Project.findByIdAndDelete(req.params.id);
        if (!deletedProject) {
            return res.status(404).json({
                success: false,
                message: 'Project not found',
            });
        }

        // Delete associated image from Cloudinary if available
        if (deletedProject.cloudinaryPublicId) {
            await cloudinary.uploader.destroy(deletedProject.cloudinaryPublicId).catch(() => { });
        }

        return res.status(200).json({
            success: true,
            message: 'Project deleted successfully',
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to delete project',
        });
    }
};
