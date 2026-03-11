const express = require('express');
const router = express.Router();
const Role = require('../models/Role');
const User = require('../models/User');

// ===== ROLE CRUD OPERATIONS =====

// CREATE - POST /api/roles
router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Role name is required' });
    }

    const existingRole = await Role.findOne({ name });
    if (existingRole) {
      return res.status(400).json({ message: 'Role name already exists' });
    }

    const newRole = new Role({
      name,
      description: description || ''
    });

    const savedRole = await newRole.save();
    res.status(201).json({
      message: 'Role created successfully',
      data: savedRole
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating role', error: error.message });
  }
});

// READ ALL - GET /api/roles
router.get('/', async (req, res) => {
  try {
    const roles = await Role.find({ isDeleted: false }).sort({ createdAt: -1 });
    res.status(200).json({
      message: 'Roles retrieved successfully',
      data: roles,
      total: roles.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching roles', error: error.message });
  }
});

// READ BY ID - GET /api/roles/:id
router.get('/:id', async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);

    if (!role || role.isDeleted) {
      return res.status(404).json({ message: 'Role not found' });
    }

    res.status(200).json({
      message: 'Role retrieved successfully',
      data: role
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching role', error: error.message });
  }
});

// UPDATE - PUT /api/roles/:id
router.put('/:id', async (req, res) => {
  try {
    const { name, description } = req.body;
    const role = await Role.findById(req.params.id);

    if (!role || role.isDeleted) {
      return res.status(404).json({ message: 'Role not found' });
    }

    if (name && name !== role.name) {
      const existingRole = await Role.findOne({ name });
      if (existingRole) {
        return res.status(400).json({ message: 'Role name already exists' });
      }
      role.name = name;
    }

    if (description !== undefined) {
      role.description = description;
    }

    const updatedRole = await role.save();
    res.status(200).json({
      message: 'Role updated successfully',
      data: updatedRole
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating role', error: error.message });
  }
});

// DELETE (Soft Delete) - DELETE /api/roles/:id
router.delete('/:id', async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);

    if (!role || role.isDeleted) {
      return res.status(404).json({ message: 'Role not found' });
    }

    role.isDeleted = true;
    await role.save();

    // Also soft delete all users with this role
    await User.updateMany({ role: req.params.id }, { isDeleted: true });

    res.status(200).json({
      message: 'Role deleted successfully (soft delete)',
      data: role
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting role', error: error.message });
  }
});

// ===== SPECIAL ENDPOINT =====

// GET all users with a specific role - GET /api/roles/:id/users
router.get('/:id/users', async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);

    if (!role || role.isDeleted) {
      return res.status(404).json({ message: 'Role not found' });
    }

    const users = await User.find({
      role: req.params.id,
      isDeleted: false
    })
    .populate('role')
    .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Users for this role retrieved successfully',
      roleId: req.params.id,
      roleName: role.name,
      data: users,
      total: users.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users for role', error: error.message });
  }
});

module.exports = router;
