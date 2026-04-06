import Record from "../models/Record.js";
import mongoose from "mongoose";
// CREATE RECORD

export const createRecord = async (req, res) => {
  try {
    let { amount, type, category, date, note } = req.body;

    // Basic validation
    if (amount === undefined || !type || !category || !date) {
      return res.status(400).json({
        success: false,
        message: "Amount, type, category and date are required",
      });
    }

    // Normalize input
    type = type.trim().toLowerCase();
    category = category.trim();

    // Amount validation
    amount = Number(amount);
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid number greater than 0",
      });
    }

    // Type validation
    const allowedTypes = ["income", "expense"];
    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be either 'income' or 'expense'",
      });
    }

    // Category validation
    if (!category || category.length < 2 || category.length > 30) {
      return res.status(400).json({
        success: false,
        message: "Category must be between 2 and 30 characters",
      });
    }

    // Date validation
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format",
      });
    }

    // Optional note validation
    if (note !== undefined) {
      note = note.trim();
      if (note.length > 200) {
        return res.status(400).json({
          success: false,
          message: "Note cannot exceed 200 characters",
        });
      }
    }

    const record = await Record.create({
      amount,
      type,
      category,
      date: parsedDate,
      note,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Record created successfully",
      data: record,
    });
  } catch (error) {
    console.error("Create Record Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL RECORDS (with filtering)
export const getRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;

    let filter = req.user.role === "admin" ? {} : { createdBy: req.user._id };

    // Exclude soft-deleted records
    filter.isDeleted = false;

    // Validate type
    if (type) {
      const allowedTypes = ["income", "expense"];
      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Type must be either 'income' or 'expense'",
        });
      }
      filter.type = type;
    }

    // Category filter
    if (category) {
      filter.category = category.trim();
    }

    let parsedStartDate;
    let parsedEndDate;

    // Date validation + filtering
    if (startDate || endDate) {
      filter.date = {};

      if (startDate) {
        parsedStartDate = new Date(startDate);
        if (isNaN(parsedStartDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid startDate format",
          });
        }
        filter.date.$gte = parsedStartDate;
      }

      if (endDate) {
        parsedEndDate = new Date(endDate);
        if (isNaN(parsedEndDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid endDate format",
          });
        }
        filter.date.$lte = parsedEndDate;
      }

      if (parsedStartDate && parsedEndDate && parsedStartDate > parsedEndDate) {
        return res.status(400).json({
          success: false,
          message: "startDate cannot be greater than endDate",
        });
      }
    }

    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    if (isNaN(pageNumber) || pageNumber < 1) {
      return res.status(400).json({
        success: false,
        message: "Page must be a number greater than or equal to 1",
      });
    }

    if (isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      return res.status(400).json({
        success: false,
        message: "Limit must be a number between 1 and 100",
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    let query = Record.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limitNumber);

    if (req.user.role === "admin") {
      query = query.populate("createdBy", "name email");
    }

    const [records, total] = await Promise.all([
      query,
      Record.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: records.length,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / limitNumber),
      data: records,
    });
  } catch (error) {
    console.error("Get Records Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};




// UPDATE RECORD
export const updateRecord = async (req, res) => {
  try {
    const { id } = req.params;
    let { amount, type, category, date, note } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record id",
      });
    }

    if (
      amount === undefined &&
      type === undefined &&
      category === undefined &&
      date === undefined &&
      note === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required to update",
      });
    }

    const record = await Record.findById(id);

    if (!record || record.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      record.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this record",
      });
    }

    const updateData = {};

    if (amount !== undefined) {
      amount = Number(amount);
      if (isNaN(amount) || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a valid number greater than 0",
        });
      }
      updateData.amount = amount;
    }

    if (type !== undefined) {
      type = type.trim().toLowerCase();
      const allowedTypes = ["income", "expense"];

      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Type must be either 'income' or 'expense'",
        });
      }
      updateData.type = type;
    }

    if (category !== undefined) {
      category = category.trim();
      if (!category || category.length < 2 || category.length > 30) {
        return res.status(400).json({
          success: false,
          message: "Category must be between 2 and 30 characters",
        });
      }
      updateData.category = category;
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date format",
        });
      }
      updateData.date = parsedDate;
    }

    if (note !== undefined) {
      note = note.trim();
      if (note.length > 200) {
        return res.status(400).json({
          success: false,
          message: "Note cannot exceed 200 characters",
        });
      }
      updateData.note = note;
    }

    const updatedRecord = await Record.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: "Record updated successfully",
      data: updatedRecord,
    });
  } catch (error) {
    console.error("Update Record Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// DELETE RECORD
export const deleteRecord = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record id",
      });
    }

    const record = await Record.findById(id);

    if (!record || record.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      record.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this record",
      });
    }

    record.isDeleted = true;
    await record.save();

    return res.status(200).json({
      success: true,
      message: "Record deleted successfully",
      data: {
        id: record._id,
        isDeleted: record.isDeleted,
      },
    });
  } catch (error) {
    console.error("Delete Record Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



export const getRecordById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record id",
      });
    }

    const record = await Record.findById(id).populate("createdBy", "name email");

    if (!record || record.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      record.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this record",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: record._id,
        amount: record.amount,
        type: record.type,
        category: record.category,
        date: record.date,
        note: record.note,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        createdBy: {
          id: record.createdBy._id,
          name: record.createdBy.name,
          email: record.createdBy.email,
        },
      },
    });
  } catch (error) {
    console.error("Get Record By Id Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};