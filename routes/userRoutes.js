const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Role = require('../models/Role');
const bcrypt = require('bcryptjs');

// ===== USER CRUD OPERATIONS =====

// CREATE - POST /api/users
router.post('/', async (req, res) => {
  try {
    const { username, password, email, fullName, avatarUrl, role } = req.body;

    // Validate required fields
    if (!username || !password || !email) {
      return res.status(400).json({ message: 'Username, password, and email are required' });
    }

    // Check if username already exists
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Check if email already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Validate role exists
    if (!role) {
      return res.status(400).json({ message: 'Role is required' });
    }

    const roleExists = await Role.findOne({ _id: role, isDeleted: false });
    if (!roleExists) {
      return res.status(404).json({ message: 'Role not found' });
    }

    const newUser = new User({
      username,
      password,
      email,
      fullName: fullName || '',
      avatarUrl: avatarUrl || 'https://i.sstatic.net/l60Hf.png',
      role,
      status: false,
      loginCount: 0
    });

    const savedUser = await newUser.save();
    await savedUser.populate('role');

    res.status(201).json({
      message: 'User created successfully',
      data: savedUser
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
});

// READ ALL - GET /api/users
router.get('/', async (req, res) => {
  try {
    const users = await User.find({ isDeleted: false })
      .populate('role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Users retrieved successfully',
      data: users,
      total: users.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// READ BY ID - GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('role');

    if (!user || user.isDeleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      message: 'User retrieved successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

// UPDATE - PUT /api/users/:id
router.put('/:id', async (req, res) => {
  try {
    const { username, password, email, fullName, avatarUrl, role, loginCount } = req.body;
    const user = await User.findById(req.params.id);

    if (!user || user.isDeleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check username uniqueness
    if (username && username !== user.username) {
      const existingUsername = await User.findOne({ username });
      if (existingUsername) {
        return res.status(400).json({ message: 'Username already exists' });
      }
      user.username = username;
    }

    // Check email uniqueness
    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already exists' });
      }
      user.email = email;
    }

    // Update other fields
    if (password) user.password = password; // Will be hashed before save
    if (fullName !== undefined) user.fullName = fullName;
    if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
    if (loginCount !== undefined) user.loginCount = loginCount;

    // Validate role if provided
    if (role) {
      const roleExists = await Role.findOne({ _id: role, isDeleted: false });
      if (!roleExists) {
        return res.status(404).json({ message: 'Role not found' });
      }
      user.role = role;
    }

    const updatedUser = await user.save();
    await updatedUser.populate('role');

    res.status(200).json({
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

// DELETE (Soft Delete) - DELETE /api/users/:id
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || user.isDeleted) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isDeleted = true;
    await user.save();

    res.status(200).json({
      message: 'User deleted successfully (soft delete)',
      data: user
    });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

// ===== SPECIAL ENDPOINTS =====

// ENABLE - POST /api/users/enable
router.post('/enable', async (req, res) => {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).json({ message: 'Email and username are required' });
    }

    const user = await User.findOne({
      email,
      username,
      isDeleted: false
    }).populate('role');

    if (!user) {
      return res.status(404).json({ message: 'User with provided email and username not found' });
    }

    user.status = true;
    const updatedUser = await user.save();

    res.status(200).json({
      message: 'User enabled successfully',
      data: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: 'Error enabling user', error: error.message });
  }
});

// DISABLE - POST /api/users/disable
router.post('/disable', async (req, res) => {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).json({ message: 'Email and username are required' });
    }

    const user = await User.findOne({
      email,
      username,
      isDeleted: false
    }).populate('role');

    if (!user) {
      return res.status(404).json({ message: 'User with provided email and username not found' });
    }

    user.status = false;
    const updatedUser = await user.save();

    res.status(200).json({
      message: 'User disabled successfully',
      data: updatedUser
    });
  } catch (error) {
    res.status(500).json({ message: 'Error disabling user', error: error.message });
  }
});

module.exports = router;
