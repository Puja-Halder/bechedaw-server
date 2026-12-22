
import mongoose from "mongoose";
import connectDatabase from "../config/database.js";
import Category from "../models/category.model.js";

const categories = [
  {
    name: "Mobile Phones",
    slug: "mobile-phones",
    description: "New and pre-owned smartphones and mobile accessories.",
  },
  {
    name: "Computers & Laptops",
    slug: "computers-laptops",
    description: "Laptops, desktop computers and computer accessories.",
  },
  {
    name: "Electronics",
    slug: "electronics",
    description: "Electronic devices, gadgets and accessories.",
  },
  {
    name: "Fashion & Clothing",
    slug: "fashion-clothing",
    description: "Clothing, shoes, bags and fashion accessories.",
  },
  {
    name: "Home & Furniture",
    slug: "home-furniture",
    description: "Home appliances, furniture and household products.",
  },
  {
    name: "Vehicles",
    slug: "vehicles",
    description: "Cars, motorcycles, bicycles and vehicle accessories.",
  },
  {
    name: "Books & Education",
    slug: "books-education",
    description: "Books, educational materials and study supplies.",
  },
  {
    name: "Sports & Fitness",
    slug: "sports-fitness",
    description: "Sports equipment, fitness products and accessories.",
  },
  {
    name: "Beauty & Personal Care",
    slug: "beauty-personal-care",
    description: "Beauty products and personal care accessories.",
  },
  {
    name: "Baby & Kids",
    slug: "baby-kids",
    description: "Baby products, children's clothing, toys and accessories.",
  },
  {
    name: "Other Products",
    slug: "other-products",
    description: "Products that do not belong to other categories.",
  },
];

const seedCategories = async (): Promise<void> => {
  try {
    await connectDatabase();

    for (const category of categories) {
      await Category.updateOne(
        { slug: category.slug },
        {
          $setOnInsert: {
            ...category,
            image: "",
            isActive: true,
          },
        },
        { upsert: true }
      );
    }

    const totalCategories = await Category.countDocuments();

    console.log("Categories seeded successfully");
    console.log(`Total categories in database: ${totalCategories}`);
  } catch (error) {
    console.error("Category seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedCategories();
