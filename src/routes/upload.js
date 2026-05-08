const express    = require('express');
const router     = express.Router();
const supabase   = require('../config/supabase');
const upload     = require('../middleware/upload');
const { protect } = require('../middleware/auth');

// POST /api/upload/image
router.post('/image', protect, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided' });
    }

    const ext      = req.file.mimetype.split('/')[1];
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .upload(filename, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: publicData } = supabase.storage
      .from(process.env.SUPABASE_BUCKET)
      .getPublicUrl(filename);

    res.json({
      success: true,
      data: {
        url:      publicData.publicUrl,
        publicId: filename,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
