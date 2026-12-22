
import Category from "../models/category.model.js";

const getActiveCategories = async () => {
  const categories = await Category.find({ isActive: true })
    .select("name slug description image")
    .sort({ name: 1 })
    .lean();

  return categories;
};

export { getActiveCategories };
