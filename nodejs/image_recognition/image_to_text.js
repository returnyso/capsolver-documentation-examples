import 'dotenv/config';
import axios from 'axios';
import { readFileSync } from 'fs';

// CapSolver API configuration
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';

/**
 * Solve an image captcha using OCR.
 * @param {Object} options - Options object
 * @param {string} options.imagePath - Path to the image file
 * @param {string} options.imageBase64 - Base64 encoded image (alternative to imagePath)
 * @param {string} options.module - Recognition module - "common" for general OCR, "number" for numeric only
 * @returns {Promise<string|string[]>} The recognized text or array of answers
 */
async function solveImageToText({ imagePath, imageBase64, module = 'common' }) {
    // Get base64 image
    if (imagePath) {
        const imageBuffer = readFileSync(imagePath);
        imageBase64 = imageBuffer.toString('base64');
    }

    if (!imageBase64) {
        throw new Error('Either imagePath or imageBase64 must be provided');
    }

    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'ImageToTextTask',
            body: imageBase64,
            module: module
        }
    };

    // ImageToTextTask returns result directly (no polling needed)
    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Failed to solve: ${result.errorDescription}`);
    }

    const solution = result.solution || {};

    // "number" module returns answers array, "common" returns text
    if (module === 'number') {
        return solution.answers || [];
    }
    return solution.text || '';
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Error: CAPSOLVER_API_KEY not found in .env file');
        console.log('Please create a .env file with your API key:');
        console.log('CAPSOLVER_API_KEY=your_api_key_here');
        return;
    }

    // Example with base64 string (replace with your actual image)
    const exampleBase64 = 'YOUR_BASE64_IMAGE_HERE';

    console.log('Solving image captcha...');
    console.log('Module: common (general OCR)');

    try {
        // Example 1: Using base64 string
        // const text = await solveImageToText({ imageBase64: exampleBase64 });

        // Example 2: Using file path
        // const text = await solveImageToText({ imagePath: 'captcha.png' });

        // Example 3: Using number module for numeric captchas
        // const answers = await solveImageToText({ imageBase64: exampleBase64, module: 'number' });

        console.log('\nTo use this script:');
        console.log('1. Replace exampleBase64 with your actual base64 image');
        console.log('2. Or use imagePath parameter with a file path');
        console.log('3. Uncomment one of the solveImageToText() calls above');

    } catch (error) {
        console.error(`Error: ${error.message}`);
    }
}

main();

export { solveImageToText };
