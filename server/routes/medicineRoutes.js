const express = require("express");
const router = express.Router();

const Medicine = require("../models/Medicine");
const authMiddleware = require("../middleware/authMiddleware");

// ADD MEDICINE
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { medicineName, dosage, date, time, notes } = req.body;

    if (!medicineName || !dosage || !date || !time) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const medicine = await Medicine.create({
      medicineName,
      dosage,
      date,
      time,
      notes,
      user: req.user.id
    });

    res.status(201).json({
      message: "Medicine added successfully",
      medicine
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL MEDICINES
router.get("/", authMiddleware, async (req, res) => {
  try {
    const medicines = await Medicine.find({
      user: req.user.id
    }).sort({ date: 1, time: 1 });

    res.status(200).json({
      count: medicines.length,
      medicines
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE MEDICINE
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.status(200).json({
      message: "Medicine updated successfully",
      medicine
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE MEDICINE
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.status(200).json({
      message: "Medicine deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// MARK MEDICINE AS TAKEN
router.patch("/:id/taken", authMiddleware, async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      { status: "Taken" },
      { new: true }
    );

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.status(200).json({
      message: "Medicine marked as Taken",
      medicine
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;