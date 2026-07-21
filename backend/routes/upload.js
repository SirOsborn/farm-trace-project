const express = require('express');
const router = express.Router();
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { authMiddleware } = require('./auth');

// Store in memory first to calculate the hash before writing to disk
const upload = multer({ storage: multer.memoryStorage() });

router.post('/', authMiddleware, upload.single('photo'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Calculate SHA-256 hash of the uploaded file
    const hashSum = crypto.createHash('sha256');
    hashSum.update(req.file.buffer);
    const photoHash = hashSum.digest('hex');
    
    // Save the file using its hash as the filename
    const ext = path.extname(req.file.originalname) || '.jpg';
    const filename = `${photoHash}${ext}`;
    const uploadPath = path.join(__dirname, '..', 'uploads', filename);
    
    // Only write if it doesn't already exist (deduplication!)
    if (!fs.existsSync(uploadPath)) {
      fs.writeFileSync(uploadPath, req.file.buffer);
    }

    res.json({
      success: true,
      url: `/uploads/${filename}`,
      photoHash: photoHash
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// A route to easily view a photo by its hash (used by the Trace view)
router.get('/verify/:hash', (req, res) => {
  const hash = req.params.hash;
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  
  if (!fs.existsSync(uploadsDir)) return res.status(404).send("Not found");
  
  const files = fs.readdirSync(uploadsDir);
  const matchedFile = files.find(f => f.startsWith(hash));
  
  if (matchedFile) {
    res.sendFile(path.join(uploadsDir, matchedFile));
  } else {
    res.status(404).send("Photo evidence not found on this node.");
  }
});

module.exports = router;
