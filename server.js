const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(express.static(__dirname));

const dataFilePath = path.join(__dirname, 'data.json');

function readData() {
  if (!fs.existsSync(dataFilePath)) {
    return {
      scheduleMain: {},
      scheduleSummer: {},
      trainers: {},
      galleryMain: [],
      gallerySummer: [],
      pricing: []
    };
  }
  const raw = fs.readFileSync(dataFilePath, 'utf8');
  return JSON.parse(raw);
}

function writeData(data) {
  fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
}

app.get('/api/data', (req, res) => {
  try {
    const data = readData();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read data' });
  }
});

app.post('/api/data', (req, res) => {
  try {
    const newData = req.body;
    writeData(newData);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save data' });
  }
});

app.post('/api/upload', (req, res) => {
  try {
    const { imageBase64, folder } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'No image provided' });
    
    // Parse base64
    const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: 'Invalid base64 string' });
    }
    
    const extMatch = matches[1].match(/\/(.*?)$/);
    const ext = extMatch ? extMatch[1] : 'webp';
    const buffer = Buffer.from(matches[2], 'base64');
    
    const fileName = `upload_${Date.now()}.${ext}`;
    const targetFolder = folder === 'summer' ? 'img/summer' : 'img';
    const filePath = path.join(__dirname, targetFolder, fileName);
    
    // Ensure dir exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    
    fs.writeFileSync(filePath, buffer);
    
    res.json({ success: true, src: `./${targetFolder}/${fileName}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
