import 'dotenv/config';
import axios from 'axios';
import { readFileSync } from 'fs';

// CapSolver API configuration
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';

// Question types for ReCaptcha classification
const QUESTION_TYPES = {
    cars: '/m/0k4j',
    motorcycles: '/m/04_sv',
    taxis: '/m/0pg52',
    buses: '/m/01bjv',
    traffic_lights: '/m/015qff',
    bicycles: '/m/0199g',
    boats: '/m/019jd',
    crosswalks: '/m/014xcs',
    fire_hydrants: '/m/01pns0',
    parking_meters: '/m/015qbp',
    stairs: '/m/01lynh',
    chimneys: '/m/01jk_4',
    bridges: '/m/015kr',
    tractors: '/m/07j7r',
    palm_trees: '/m/0cdl1',
    mountains: '/m/09d_r',
    hills: '/m/0cnMx'
};

/**
 * Classify ReCaptcha v2 image challenges.
 * @param {Object} options - Options object
 * @param {string} options.imagePath - Path to the captcha image file
 * @param {string} options.imageBase64 - Base64 encoded image (alternative to imagePath)
 * @param {string} options.question - Type of object to identify (see QUESTION_TYPES)
 * @returns {Promise<Object>} Solution containing object indices or hasObject flag
 */
async function solveRecaptchaClassification({ imagePath, imageBase64, question = 'cars' }) {
    // Get base64 image
    if (imagePath) {
        const imageBuffer = readFileSync(imagePath);
        imageBase64 = imageBuffer.toString('base64');
    }

    if (!imageBase64) {
        throw new Error('Either imagePath or imageBase64 must be provided');
    }

    // Convert question name to code if needed
    const questionCode = QUESTION_TYPES[question] || question;

    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'ReCaptchaV2Classification',
            image: imageBase64,
            question: questionCode
        }
    };

    // ReCaptchaV2Classification returns result directly (no polling needed)
    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Failed to solve: ${result.errorDescription}`);
    }

    return result.solution || {};
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Error: CAPSOLVER_API_KEY not found in .env file');
        console.log('Please create a .env file with your API key:');
        console.log('CAPSOLVER_API_KEY=your_api_key_here');
        return;
    }

    console.log('ReCaptcha v2 Image Classification');
    console.log('\nAvailable question types:');
    for (const [name, code] of Object.entries(QUESTION_TYPES)) {
        console.log(`  ${name}: ${code}`);
    }

    console.log('\nExample usage:');
    console.log('  const solution = await solveRecaptchaClassification({ imagePath: "captcha.png", question: "cars" });');
    console.log('  // or');
    console.log('  const solution = await solveRecaptchaClassification({ imageBase64: "...", question: "/m/0k4j" });');

    console.log('\nResponse format:');
    console.log("  Multi-object: { type: 'multi', objects: [0, 1, 2], size: 3 }");
    console.log("  Single-object: { type: 'single', hasObject: true, size: 1 }");
}

main();

export { solveRecaptchaClassification, QUESTION_TYPES };
