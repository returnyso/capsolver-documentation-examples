import 'dotenv/config';
import axios from 'axios';
import { readFileSync } from 'fs';

// CapSolver API configuration
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';

// Question types for AWS WAF classification
// Grid type questions (support up to 9 images)
const GRID_QUESTIONS = [
    'aws:grid:bed',
    'aws:grid:bag',
    'aws:grid:hat',
    'aws:grid:chair',
    'aws:grid:bucket',
    'aws:grid:curtain',
    'aws:grid:mop',
    'aws:grid:clock',
    'aws:grid:suitcase',
    'aws:grid:binocular',
    'aws:grid:cooking pot'
];

// Toy car city type (supports 1 image, marks endpoint of car path)
const TOYCARCITY_QUESTIONS = [
    'aws:toycarcity:carcity'
];

/**
 * Classify AWS WAF image challenges.
 * @param {Object} options - Options object
 * @param {string[]} options.images - List of base64 encoded images (up to 9 for grid, 1 for toycarcity)
 * @param {string} options.question - Question type (see GRID_QUESTIONS or TOYCARCITY_QUESTIONS)
 * @returns {Promise<Object>} Solution containing objects (grid) or box coordinates (toycarcity)
 */
async function solveAwsWafClassification({ images, question }) {
    if (!images || images.length === 0) {
        throw new Error('At least one image must be provided');
    }

    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'AwsWafClassification',
            images: Array.isArray(images) ? images : [images],
            question: question
        }
    };

    // AwsWafClassification returns result directly (no polling needed)
    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Failed to solve: ${result.errorDescription}`);
    }

    return result.solution || {};
}

/**
 * Helper to load multiple images as base64.
 * @param {string[]} imagePaths - Array of file paths
 * @returns {string[]} Array of base64 encoded images
 */
function loadImagesAsBase64(imagePaths) {
    return imagePaths.map(path => {
        const imageBuffer = readFileSync(path);
        return imageBuffer.toString('base64');
    });
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Error: CAPSOLVER_API_KEY not found in .env file');
        console.log('Please create a .env file with your API key:');
        console.log('CAPSOLVER_API_KEY=your_api_key_here');
        return;
    }

    console.log('AWS WAF Image Classification');

    console.log('\nGrid Questions (support up to 9 images):');
    GRID_QUESTIONS.forEach(q => console.log(`  ${q}`));

    console.log('\nToy Car City Questions (1 image):');
    TOYCARCITY_QUESTIONS.forEach(q => console.log(`  ${q}`));

    console.log('\nExample usage:');
    console.log('  // For grid challenges:');
    console.log('  const images = loadImagesAsBase64(["img1.png", "img2.png", ...]);');
    console.log('  const solution = await solveAwsWafClassification({ images, question: "aws:grid:chair" });');
    console.log('  // Returns: { objects: [0, 2, 5] }  // indices of matching images');

    console.log('\n  // For toy car city:');
    console.log('  const solution = await solveAwsWafClassification({ images: [base64Image], question: "aws:toycarcity:carcity" });');
    console.log('  // Returns: { box: [x, y] }  // endpoint coordinates');
}

main();

export { solveAwsWafClassification, loadImagesAsBase64, GRID_QUESTIONS, TOYCARCITY_QUESTIONS };
