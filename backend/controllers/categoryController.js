const Category = require('../models/Category');
const Quiz = require('../models/Quiz');
const { ApiError } = require('../middlewares/errorMiddleware');

const createCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;

    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return next(new ApiError(409, 'Category already exists'));
    }

    const category = await Category.create({ name, description, image });

    res.status(201).json({
      status: 'success',
      data: {
        category,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();

    // Map each category to include its quiz count
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const quizCount = await Quiz.countDocuments({ category: category._id, isPublished: true });
        return {
          ...category.toObject(),
          quizCount,
        };
      })
    );

    res.status(200).json({
      status: 'success',
      results: categoriesWithCount.length,
      data: {
        categories: categoriesWithCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);

    if (!category) {
      return next(new ApiError(404, 'Category not found'));
    }

    res.status(200).json({
      status: 'success',
      data: {
        category,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, image } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return next(new ApiError(404, 'Category not found'));
    }

    if (name) {
      category.name = name;
    }
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;

    await category.save();

    res.status(200).json({
      status: 'success',
      data: {
        category,
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if there are active quizzes under this category
    const quizzesCount = await Quiz.countDocuments({ category: id });
    if (quizzesCount > 0) {
      return next(
        new ApiError(400, `Cannot delete category. There are ${quizzesCount} quizzes associated with it.`)
      );
    }

    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      return next(new ApiError(404, 'Category not found'));
    }

    res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
