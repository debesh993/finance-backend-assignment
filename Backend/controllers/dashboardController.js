import Record from "../models/Record.js";

// GET DASHBOARD SUMMARY (AGGREGATION)

export const getSummary = async (req, res) => {
  try {
    const matchStage = {
      isDeleted: false,
    };

    if (req.user.role !== "admin") {
      matchStage.createdBy = req.user._id;
    }

    const year = req.query.year ? parseInt(req.query.year) : null;
    const month = req.query.month ? parseInt(req.query.month) : null;

    if (req.query.year && (isNaN(year) || year < 2000 || year > 2100)) {
      return res.status(400).json({
        success: false,
        message: "Invalid year. Please provide a valid year.",
      });
    }

    if (req.query.month && (isNaN(month) || month < 1 || month > 12)) {
      return res.status(400).json({
        success: false,
        message: "Invalid month. Month must be between 1 and 12.",
      });
    }

    if (month && !year) {
      return res.status(400).json({
        success: false,
        message: "Year is required when month is provided.",
      });
    }

    if (year && month) {
      const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
      matchStage.date = { $gte: start, $lte: end };
    } else if (year) {
      const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
      matchStage.date = { $gte: start, $lte: end };
    }

    const result = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    result.forEach((item) => {
      if (item._id === "income") totalIncome = item.total;
      if (item._id === "expense") totalExpense = item.total;
    });

    return res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
      },
    });
  } catch (error) {
    console.error("Get Summary Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// CATEGORY-WISE SUMMARY
export const getCategorySummary = async (req, res) => {
  try {
    const matchStage = {
      isDeleted: false,
    };

    if (req.user.role !== "admin") {
      matchStage.createdBy = req.user._id;
    }

    const year = req.query.year ? parseInt(req.query.year) : null;
    const month = req.query.month ? parseInt(req.query.month) : null;

    if (req.query.year && (isNaN(year) || year < 2000 || year > 2100)) {
      return res.status(400).json({
        success: false,
        message: "Invalid year. Please provide a valid year.",
      });
    }

    if (req.query.month && (isNaN(month) || month < 1 || month > 12)) {
      return res.status(400).json({
        success: false,
        message: "Invalid month. Month must be between 1 and 12.",
      });
    }

    if (month && !year) {
      return res.status(400).json({
        success: false,
        message: "Year is required when month is provided.",
      });
    }

    if (year && month) {
      const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
      matchStage.date = { $gte: start, $lte: end };
    } else if (year) {
      const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
      matchStage.date = { $gte: start, $lte: end };
    }

    const result = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: "$category",
          totalAmount: { $sum: "$amount" },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    const formatted = result.map((item) => ({
      category: item._id,
      totalAmount: item.totalAmount,
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (error) {
    console.error("Category Summary Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// GET RECENT ACTIVITY
export const getRecentActivity = async (req, res) => {
  try {
    const filter = {
      isDeleted: false,
    };

    if (req.user.role !== "admin") {
      filter.createdBy = req.user._id;
    }

    const limit = req.query.limit ? parseInt(req.query.limit) : 5;
    const skip = req.query.skip ? parseInt(req.query.skip) : 0;
    const year = req.query.year ? parseInt(req.query.year) : null;
    const month = req.query.month ? parseInt(req.query.month) : null;

    if (isNaN(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({
        success: false,
        message: "Invalid limit. Limit must be between 1 and 50.",
      });
    }

    if (isNaN(skip) || skip < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid skip. Skip must be 0 or greater.",
      });
    }

    if (req.query.year && (isNaN(year) || year < 2000 || year > 2100)) {
      return res.status(400).json({
        success: false,
        message: "Invalid year. Please provide a valid year.",
      });
    }

    if (req.query.month && (isNaN(month) || month < 1 || month > 12)) {
      return res.status(400).json({
        success: false,
        message: "Invalid month. Month must be between 1 and 12.",
      });
    }

    if (month && !year) {
      return res.status(400).json({
        success: false,
        message: "Year is required when month is provided.",
      });
    }

    if (year && month) {
      const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
      filter.date = { $gte: start, $lte: end };
    } else if (year) {
      const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
      filter.date = { $gte: start, $lte: end };
    }

    let recordsQuery = Record.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("amount type category date note createdBy createdAt updatedAt");

    if (req.user.role === "admin") {
      recordsQuery = recordsQuery.populate("createdBy", "name email");
    }

    const records = await recordsQuery;

    const formatted = records.map((item) => ({
      id: item._id,
      amount: item.amount,
      type: item.type,
      category: item.category,
      date: item.date,
      note: item.note,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      createdBy:
        req.user.role === "admin" && item.createdBy && typeof item.createdBy === "object"
          ? {
              id: item.createdBy._id,
              name: item.createdBy.name,
              email: item.createdBy.email,
            }
          : undefined,
    }));

    return res.status(200).json({
      success: true,
      count: formatted.length,
      limit,
      skip,
      data: formatted,
    });
  } catch (error) {
    console.error("Get Recent Activity Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// MONTHLY TRENDS

export const getMonthlyTrends = async (req, res) => {
  try {
    const matchStage = {
      isDeleted: false,
    };

    if (req.user.role !== "admin") {
      matchStage.createdBy = req.user._id;
    }

    const year = req.query.year ? parseInt(req.query.year) : null;
    const month = req.query.month ? parseInt(req.query.month) : null;

    if (req.query.year && (isNaN(year) || year < 2000 || year > 2100)) {
      return res.status(400).json({
        success: false,
        message: "Invalid year. Please provide a valid year.",
      });
    }

    if (req.query.month && (isNaN(month) || month < 1 || month > 12)) {
      return res.status(400).json({
        success: false,
        message: "Invalid month. Month must be between 1 and 12.",
      });
    }

    if (month && !year) {
      return res.status(400).json({
        success: false,
        message: "Year is required when month is provided.",
      });
    }

    if (year && month) {
      const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
      matchStage.date = { $gte: start, $lte: end };
    } else if (year) {
      const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
      matchStage.date = { $gte: start, $lte: end };
    }

    const result = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type",
          },
          totalAmount: { $sum: "$amount" },
        },
      },
      {
        $group: {
          _id: {
            year: "$_id.year",
            month: "$_id.month",
          },
          amounts: {
            $push: {
              type: "$_id.type",
              total: "$totalAmount",
            },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const trends = result.map((item) => {
      let income = 0;
      let expense = 0;

      item.amounts.forEach((entry) => {
        if (entry.type === "income") income = entry.total;
        if (entry.type === "expense") expense = entry.total;
      });

      return {
        year: item._id.year,
        month: item._id.month,
        income,
        expense,
        netBalance: income - expense,
      };
    });

    return res.status(200).json({
      success: true,
      count: trends.length,
      data: trends,
    });
  } catch (error) {
    console.error("Get Monthly Trends Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// WEEKLY TRENDS

export const getWeeklyTrends = async (req, res) => {
  try {
    const matchStage = {
      isDeleted: false,
    };

    if (req.user.role !== "admin") {
      matchStage.createdBy = req.user._id;
    }

    const year = req.query.year ? parseInt(req.query.year) : null;

    if (req.query.year && (isNaN(year) || year < 2000 || year > 2100)) {
      return res.status(400).json({
        success: false,
        message: "Invalid year. Please provide a valid year.",
      });
    }

    if (year) {
      const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
      const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
      matchStage.date = { $gte: start, $lte: end };
    }

    const result = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            week: { $isoWeek: "$date" },
            type: "$type",
          },
          totalAmount: { $sum: "$amount" },
        },
      },
      {
        $group: {
          _id: {
            year: "$_id.year",
            week: "$_id.week",
          },
          amounts: {
            $push: {
              type: "$_id.type",
              total: "$totalAmount",
            },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.week": 1 } },
    ]);

    const trends = result.map((item) => {
      let income = 0;
      let expense = 0;

      item.amounts.forEach((entry) => {
        if (entry.type === "income") income = entry.total;
        if (entry.type === "expense") expense = entry.total;
      });

      return {
        year: item._id.year,
        week: item._id.week,
        income,
        expense,
        netBalance: income - expense,
      };
    });

    return res.status(200).json({
      success: true,
      count: trends.length,
      data: trends,
    });
  } catch (error) {
    console.error("Get Weekly Trends Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};