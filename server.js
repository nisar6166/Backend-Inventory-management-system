
const express = require('express');
const fs = require('fs');
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

const FILE_PATH = './products.json';

// Helper function to read data safely
const getProductsFromFile = () => {
    try {
        const data = fs.readFileSync(FILE_PATH, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        // If file doesn't exist or is empty, return an empty array
        return [];
    }
};

// Helper function to save data safely
const saveProductsToFile = (data) => {
    fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
};

// 1. GET Method - Fetch all products
app.get('/getProducts', (req, res) => {
    const products = getProductsFromFile();
    res.send(products);
});

// 2. POST Method - Add a new product
app.post('/addProduct', (req, res) => {
    const products = getProductsFromFile();
    const newProduct = req.body;
    products.push(newProduct);
    saveProductsToFile(products);
    res.status(201).send({ message: "Product added successfully", data: newProduct });
});

// 3. DELETE Method - Remove a product by ID
app.delete('/deleteProduct', (req, res) => {
    const { productId } = req.body; 
    let products = getProductsFromFile();

    // Convert to Number and filter
    const initialLength = products.length;
    products = products.filter(item => item.productId !== Number(productId));

    if (products.length === initialLength) {
        return res.status(404).send({ message: "Product not found" });
    }

    saveProductsToFile(products);
    res.send({ message: "Product deleted successfully" });
});

// 4. UPDATE Method - Update product description
app.put('/updateProduct', (req, res) => {
    const { productId, description } = req.body;
    let products = getProductsFromFile();

    const product = products.find(p => p.productId === Number(productId));
    if (product) {
        product.description = description;
        saveProductsToFile(products);
        res.send({ message: "Updated successfully", updatedProduct: product });
    } else {
        res.status(404).send({ message: "Product not found" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});