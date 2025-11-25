import 'dotenv/config';
import axios from 'axios';

// CapSolver API configuration
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Target website configuration
// Replace with your actual DataDome captcha URL (must contain t=fe parameter)
const CAPTCHA_URL = 'https://geo.captcha-delivery.com/captcha/?initialCid=yourCid&t=fe&...';

// Your proxy (required for DataDome)
// Format: host:port:user:pass
const PROXY = process.env.PROXY || 'host:port:user:pass';

// User agent must match between API request and your actual browser/request
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'DatadomeSliderTask',
            captchaUrl: CAPTCHA_URL,
            proxy: PROXY,
            userAgent: USER_AGENT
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
        } else if (result.status === 'failed') {
            throw new Error('Task failed');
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

    console.log('Creating DataDome Slider solving task...');
    console.log(`Using proxy: ${PROXY}`);
    console.log(`Using user agent: ${USER_AGENT}`);

    const taskId = await createTask();
    console.log(`Task created successfully! Task ID: ${taskId}`);

    console.log('Waiting for solution (may take 1-20 seconds)...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolution received!');
    console.log(`DataDome Cookie: ${solution.cookie}`);

    // You can now use this cookie in your requests to bypass DataDome
    // Example:
    // const cookies = { datadome: solution.cookie };
    // const headers = { 'User-Agent': USER_AGENT };
}

main().catch(console.error);
