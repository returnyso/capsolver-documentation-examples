import 'dotenv/config';
import axios from 'axios';

// CapSolver API configuration
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Target website configuration for Geetest V3
// Replace with your target site values
const SITE_URL = 'https://example.com';
const GT = 'your_gt_value_here'; // Geetest identifier
const CHALLENGE = 'your_challenge_value_here'; // Challenge parameter

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'GeeTestTaskProxyLess',
            websiteURL: SITE_URL,
            gt: GT,
            challenge: CHALLENGE
            // Optional: API subdomain
            // geetestApiServerSubdomain: 'api.geetest.com'
        }
    };

    const response = await axios.post(CREATE_TASK_URL, payload);
    const result = response.data;

    if (result.errorId !== 0) {
        throw new Error(`Failed to create task: ${result.errorDescription}`);
    }

    return result.taskId;
}

async function getTaskResult(taskId) {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        taskId: taskId
    };

    while (true) {
        const response = await axios.post(GET_RESULT_URL, payload);
        const result = response.data;

        if (result.errorId !== 0) {
            throw new Error(`Failed to get result: ${result.errorDescription}`);
        }

        if (result.status === 'ready') {
            return result.solution;
        } else if (result.status === 'processing') {
            console.log('Task is still processing, waiting...');
            await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
            throw new Error(`Unknown status: ${result.status}`);
        }
    }
}

async function main() {
    if (!CAPSOLVER_API_KEY) {
        console.log('Error: CAPSOLVER_API_KEY not found in .env file');
        console.log('Please create a .env file with your API key:');
        console.log('CAPSOLVER_API_KEY=your_api_key_here');
        return;
    }

    console.log('Creating Geetest V3 solving task...');
    console.log(`GT: ${GT}`);
    console.log(`Challenge: ${CHALLENGE}`);

    const taskId = await createTask();
    console.log(`Task created successfully! Task ID: ${taskId}`);

    console.log('Waiting for solution...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolution received!');
    console.log(`Challenge: ${solution.challenge}`);
    console.log(`Validate: ${solution.validate}`);

    // Use these values in your target website form submission
}

main().catch(console.error);
