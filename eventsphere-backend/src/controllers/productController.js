const mongoose = require("mongoose");
const ExhibitorProduct = require("../models/ExhibitorProduct");
const User = require("../models/User");
const sendResponse = require("../utils/sendResponse");
const { escapeRegex } = require("../utils/helpers");
const addProduct = async (req, res) => {
  try {
    const { name, description, category, type, image, price } = req.body || {};
    if (typeof name !== "string" || !name.trim() || name.trim().length > 150) return sendResponse(res, 400, "Valid product name is required");
    if (typeof category !== "string" || !category.trim()) return sendResponse(res, 400, "Category is required");
    if (!["product", "service"].includes(type)) return sendResponse(res, 400, "Type must be product or service");
    if (price !== undefined && price !== null && (!Number.isFinite(Number(price)) || Number(price) < 0)) return sendResponse(res, 400, "Price must be a valid non-negative number");
    const product = await ExhibitorProduct.create({ exhibitor: req.user._id, name: name.trim(), description: description ? String(description).trim() : "", category: category.trim(), type, image: image || "", price: price === undefined || price === null ? null : Number(price) });
    return sendResponse(res, 201, "Product added", { product });
  } catch (e) { return sendResponse(res, 500, "Unable to add product"); }
};
const { uploadToCloudinary } = require("../config/cloudinary");
const uploadProductImage = async (req, res) => {
  try {
    if (!req.file) return sendResponse(res, 400, "Product image is required");
    if (!process.env.CLOUDINARY_CLOUD_NAME) return sendResponse(res, 503, "Cloudinary is not configured");
    const product = await ExhibitorProduct.findOne({ _id: req.params.productId, exhibitor: req.user._id });
    if (!product) return sendResponse(res, 404, "Product not found");
    const result = await uploadToCloudinary(req.file.buffer, { folder: "eventsphere/products", resource_type: "image" });
    product.image = result.secure_url; await product.save();
    return sendResponse(res, 200, "Product image uploaded", { image: product.image, product });
  } catch (e) { return sendResponse(res, 500, "Unable to upload product image"); }
};
const getMyProducts = async (req, res) => {
  try { const products = await ExhibitorProduct.find({ exhibitor: req.user._id }).sort({ createdAt: -1 }); return sendResponse(res, 200, "Your products fetched", { count: products.length, products }); } catch (e) { return sendResponse(res, 500, "Unable to fetch products"); }
};
const getPublicProducts = async (req, res) => {
  try {
    const { exhibitorId } = req.params;
    const { search, category, type } = req.query;
    if (!mongoose.isValidObjectId(exhibitorId)) return sendResponse(res, 400, "Invalid exhibitor ID");
    const exhibitor = await User.findOne({ _id: exhibitorId, role: "exhibitor", isActive: true }).select("_id");
    if (!exhibitor) return sendResponse(res, 404, "Exhibitor not found");
    const query = { exhibitor: exhibitorId, isActive: true };
    if (search && typeof search === "string" && search.trim()) { const s = escapeRegex(search); query.$or = [{ name: { $regex: s, $options: "i" } }, { description: { $regex: s, $options: "i" } }, { category: { $regex: s, $options: "i" } }]; }
    if (category) query.category = { $regex: escapeRegex(category), $options: "i" };
    if (type) { if (!["product", "service"].includes(type)) return sendResponse(res, 400, "Invalid product type"); query.type = type; }
    const products = await ExhibitorProduct.find(query).sort({ createdAt: -1 });
    return sendResponse(res, 200, "Products fetched", { count: products.length, products });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch products"); }
};
const updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) return sendResponse(res, 400, "Invalid product ID");
    const allowed = ["name", "description", "category", "type", "image", "price", "isActive"];
    const updateData = {};
    for (const f of allowed) if (Object.prototype.hasOwnProperty.call(req.body || {}, f)) updateData[f] = req.body[f];
    if (Object.keys(updateData).length === 0) return sendResponse(res, 400, "No valid fields provided");
    if (updateData.name !== undefined) { if (typeof updateData.name !== "string" || !updateData.name.trim()) return sendResponse(res, 400, "Invalid name"); updateData.name = updateData.name.trim(); }
    if (updateData.category !== undefined) { if (typeof updateData.category !== "string" || !updateData.category.trim()) return sendResponse(res, 400, "Invalid category"); updateData.category = updateData.category.trim(); }
    if (updateData.type !== undefined && !["product", "service"].includes(updateData.type)) return sendResponse(res, 400, "Invalid type");
    if (updateData.price !== undefined && updateData.price !== null) { if (!Number.isFinite(Number(updateData.price)) || Number(updateData.price) < 0) return sendResponse(res, 400, "Invalid price"); updateData.price = Number(updateData.price); }
    if (updateData.isActive !== undefined && typeof updateData.isActive !== "boolean") return sendResponse(res, 400, "isActive must be boolean");
    const product = await ExhibitorProduct.findOneAndUpdate({ _id: productId, exhibitor: req.user._id }, { $set: updateData }, { new: true, runValidators: true });
    if (!product) return sendResponse(res, 404, "Product not found or you do not own it");
    return sendResponse(res, 200, "Product updated", { product });
  } catch (e) { return sendResponse(res, 500, "Product update failed"); }
};
const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) return sendResponse(res, 400, "Invalid product ID");
    const product = await ExhibitorProduct.findOneAndDelete({ _id: productId, exhibitor: req.user._id });
    if (!product) return sendResponse(res, 404, "Product not found or you do not own it");
    return sendResponse(res, 200, "Product deleted");
  } catch (e) { return sendResponse(res, 500, "Product delete failed"); }
};
module.exports = { addProduct, getMyProducts, getPublicProducts, updateProduct, deleteProduct, uploadProductImage };
