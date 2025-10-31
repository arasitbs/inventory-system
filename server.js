const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcrypt');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const itemsFile = path.join(__dirname, 'items.json');
const colorsFile = path.join(__dirname, 'colors.json');
const sizesFile = path.join(__dirname, 'sizes.json');
const cuttingFile = path.join(__dirname, 'cutting.json');
const finishedFile = path.join(__dirname, 'finished.json');
const usersFile = path.join(__dirname, 'users.json');

async function initializeFile(file, initialData = []) {
    try {
        await fs.access(file);
    } catch {
        await fs.writeFile(file, JSON.stringify(initialData, null, 2));
    }
}

// Initialize files with DataMaster and users pre-populated
initializeFile(itemsFile, [
    {"id": 1, "name": "Ankle"},
    {"id": 2, "name": "Capri"},
    {"id": 3, "name": "Pocket-Capri"},
    {"id": 4, "name": "Pocket-Ankle"},
    {"id": 5, "name": "IE Brief"},
    {"id": 6, "name": "3P Bio SkullCap"},
    {"id": 7, "name": "4P SUR SkullCap"},
    {"id": 8, "name": "Top Elastic Plain"},
    {"id": 9, "name": "KidsBioCapri3/4"},
    {"id": 10, "name": "T/E M-mesh"},
    {"id": 11, "name": "Eye brief"},
    {"id": 12, "name": "Cabri P1"},
    {"id": 13, "name": "Cabri P2"}
]);
initializeFile(colorsFile, [
    {"id": 1, "name": "Bio-Black"},
    {"id": 2, "name": "Bio-Navy"},
    {"id": 3, "name": "Bio-Magenta"},
    {"id": 4, "name": "Bio-Maroon"},
    {"id": 5, "name": "Bio-Stl.Gray"},
    {"id": 6, "name": "Bio-C.Brown"},
    {"id": 7, "name": "Bio-White"},
    {"id": 8, "name": "Bio-Royal blue"},
    {"id": 9, "name": "Black"},
    {"id": 10, "name": "Navy"},
    {"id": 11, "name": "peach"},
    {"id": 12, "name": "Green"},
    {"id": 13, "name": "Bio.R.Pink"},
    {"id": 14, "name": "Bio L. Grey"},
    {"id": 15, "name": "C.Brown"},
    {"id": 16, "name": "Bio Grey"},
    {"id": 17, "name": "Bio yellow"},
    {"id": 18, "name": "Bio .M.Green"},
    {"id": 19, "name": "Bio pink"},
    {"id": 20, "name": "Bio-Skin"},
    {"id": 21, "name": "Bio D. Grey"},
    {"id": 22, "name": "Bio D.Pink"}
]);
initializeFile(sizesFile, [
    {"id": 1, "name": "03 S 80CM"},
    {"id": 2, "name": "04 M 85CM"},
    {"id": 3, "name": "05 L 90CM"},
    {"id": 4, "name": "06 XL 95CM"},
    {"id": 5, "name": "07 2XL 100CM"},
    {"id": 6, "name": "08 3XL 105CM"},
    {"id": 7, "name": "09 4XL 110CM"},
    {"id": 8, "name": "10 5XL 120CM"},
    {"id": 9, "name": "11 6XL 130CM"},
    {"id": 10, "name": "12 7XL 140CM"},
    {"id": 11, "name": "13 8XL 150CM"},
    {"id": 12, "name": "14 9XL 160CM"},
    {"id": 13, "name": "15 10XL 170CM"},
    {"id": 14, "name": "01 70CM"},
    {"id": 15, "name": "02 75CM"},
    {"id": 16, "name": "16 40CM"},
    {"id": 17, "name": "17 45CM"},
    {"id": 18, "name": "18 50CM"},
    {"id": 19, "name": "19 55CM"},
    {"id": 20, "name": "20 60CM"},
    {"id": 21, "name": "21 65CM"},
    {"id": 22, "name": "22 70CM"},
    {"id": 23, "name": "23 75CM"}
]);
initializeFile(cuttingFile);
initializeFile(finishedFile);
initializeFile(usersFile, [
    {
        "id": 1,
        "username": "admin",
        "password": "$2b$10$z4s3Qz7qX3v6Z6s3Qz7qX3v6Z6s3Qz7qX3v6Z6s3Qz7qX3v6Z6s3Q" // Hashed password for "admin123"
    }
]);

// Login Endpoint
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const data = await fs.readFile(usersFile, 'utf8');
        const users = JSON.parse(data);
        const user = users.find(u => u.username === username);

        if (user && await bcrypt.compare(password, user.password)) {
            res.json({ success: true });
        } else {
            res.status(401).send('Invalid credentials');
        }
    } catch (err) {
        res.status(500).send('Error during login');
    }
});

// Generic CRUD for items, colors, sizes, cutting, finished
async function handleGet(file, res) {
    try {
        const data = await fs.readFile(file, 'utf8');
        res.json(JSON.parse(data));
    } catch (err) {
        res.status(500).send(`Error reading ${file}`);
    }
}

async function handlePost(file, req, res) {
    try {
        const newEntry = req.body;
        const data = await fs.readFile(file, 'utf8');
        let entries = JSON.parse(data);

        if (newEntry.id) {
            entries = entries.map(e => e.id === newEntry.id ? newEntry : e);
        } else {
            newEntry.id = Date.now();
            entries.push(newEntry);
        }

        await fs.writeFile(file, JSON.stringify(entries, null, 2));
        res.json(newEntry);
    } catch (err) {
        res.status(500).send(`Error saving to ${file}`);
    }
}

async function handleDelete(file, id, res) {
    try {
        const data = await fs.readFile(file, 'utf8');
        let entries = JSON.parse(data);
        entries = entries.filter(e => e.id !== id);
        await fs.writeFile(file, JSON.stringify(entries, null, 2));
        res.json({ success: true });
    } catch (err) {
        res.status(500).send(`Error deleting from ${file}`);
    }
}

// Items Endpoints
app.get('/api/items', (req, res) => handleGet(itemsFile, res));
app.post('/api/items', (req, res) => handlePost(itemsFile, req, res));
app.delete('/api/items/:id', (req, res) => handleDelete(itemsFile, parseInt(req.params.id), res));

// Colors Endpoints
app.get('/api/colors', (req, res) => handleGet(colorsFile, res));
app.post('/api/colors', (req, res) => handlePost(colorsFile, req, res));
app.delete('/api/colors/:id', (req, res) => handleDelete(colorsFile, parseInt(req.params.id), res));

// Sizes Endpoints
app.get('/api/sizes', (req, res) => handleGet(sizesFile, res));
app.post('/api/sizes', (req, res) => handlePost(sizesFile, req, res));
app.delete('/api/sizes/:id', (req, res) => handleDelete(sizesFile, parseInt(req.params.id), res));

// Cutting Endpoints
app.get('/api/cutting', (req, res) => handleGet(cuttingFile, res));
app.post('/api/cutting', (req, res) => handlePost(cuttingFile, req, res));
app.delete('/api/cutting/:id', (req, res) => handleDelete(cuttingFile, parseInt(req.params.id), res));

// Finished Endpoints
app.get('/api/finished', (req, res) => handleGet(finishedFile, res));
app.post('/api/finished', (req, res) => handlePost(finishedFile, req, res));
app.delete('/api/finished/:id', (req, res) => handleDelete(finishedFile, parseInt(req.params.id), res));

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});