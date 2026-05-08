const MenuItem = require('../models/MenuItem');
const supabase  = require('../config/supabase');

// ─── Helper: upload image buffer to Supabase Storage ─────────────────────────
const uploadToSupabase = async (buffer, mimetype) => {
  const ext      = mimetype.split('/')[1];
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(process.env.SUPABASE_BUCKET)
    .upload(filename, buffer, { contentType: mimetype, upsert: false });

  if (uploadError) {
    console.error('Supabase upload error:', uploadError);
    const e = new Error(uploadError.message || 'Image upload failed');
    e.statusCode = 500;
    throw e;
  }

  const { data: publicData } = supabase.storage
    .from(process.env.SUPABASE_BUCKET)
    .getPublicUrl(filename);

  return {
    url:      publicData.publicUrl,
    publicId: filename,
  };
};

// ─── Helper: delete image from Supabase Storage ──────────────────────────────
const deleteFromSupabase = async (publicId) => {
  if (!publicId) return;
  await supabase.storage
    .from(process.env.SUPABASE_BUCKET)
    .remove([publicId]);
};

// GET /api/items
const getItems = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category)  filter.categoryId = req.query.category;
    if (req.query.featured)  filter.featured   = req.query.featured === 'true';
    if (req.query.available) filter.available  = req.query.available === 'true';

    const items = await MenuItem.find(filter)
      .populate('categoryId', 'name slug')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
};

// GET /api/items/:id
const getItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('categoryId', 'name slug');
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// POST /api/items
const createItem = async (req, res, next) => {
  try {
    const { name, description, price, categoryId, featured, available } = req.body;

    let image = '';
    let imagePublicId = '';

    if (req.file) {
      const result  = await uploadToSupabase(req.file.buffer, req.file.mimetype);
      image         = result.url;
      imagePublicId = result.publicId;
    }

    const item = await MenuItem.create({
      name, description, price, categoryId,
      featured:  featured  === 'true' || featured  === true,
      available: available === 'false' ? false : true,
      image,
      imagePublicId,
    });

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// PUT /api/items/:id
const updateItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    const { name, description, price, categoryId, featured, available } = req.body;

    // If a new image was uploaded, delete the old one from Cloudinary first
    if (req.file) {
      await deleteFromSupabase(item.imagePublicId);
      const result       = await uploadToSupabase(req.file.buffer, req.file.mimetype);
      item.image         = result.url;
      item.imagePublicId = result.publicId;
    }

    if (name        !== undefined) item.name        = name;
    if (description !== undefined) item.description = description;
    if (price       !== undefined) item.price       = price;
    if (categoryId  !== undefined) item.categoryId  = categoryId;
    if (featured    !== undefined) item.featured    = featured === 'true' || featured === true;
    if (available   !== undefined) item.available   = available !== 'false' && available !== false;

    await item.save();
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/items/:id/toggle
const toggleItem = async (req, res, next) => {
  try {
    const { field } = req.body; // 'featured' or 'available'

    if (!['featured', 'available'].includes(field)) {
      return res.status(400).json({ success: false, message: 'Field must be featured or available' });
    }

    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    item[field] = !item[field];
    await item.save();

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/items/:id
const deleteItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });

    // Remove image from Cloudinary
    await deleteFromSupabase(item.imagePublicId);

    await item.deleteOne();
    res.json({ success: true, message: 'Item deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getItems, getItem, createItem, updateItem, toggleItem, deleteItem };