import 'dotenv/config';
import axios from 'axios';

// CapSolver API configuration
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Target website configuration
// Replace with your target site URL
const SITE_URL = 'https://example.com';

// IMPORTANT: Proxy is REQUIRED for Cloudflare Challenge
// Use Static or Sticky proxy only (rotating proxies not supported)
// Format: ip:port:user:pass
const PROXY = process.env.PROXY || 'ip:port:user:pass';

// User agent should match what you use in your requests
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'AntiCloudflareTask',
            websiteURL: SITE_URL,
            proxy: PROXY
            // Optional parameters:
            // userAgent: USER_AGENT,
            // html: '<!DOCTYPE html>...' // The "Just a moment..." page HTML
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

    console.log('Creating Cloudflare Challenge solving task...');
    console.log(`Site URL: ${SITE_URL}`);
    console.log(`Proxy: ${PROXY}`);

    const taskId = await createTask();
    console.log(`Task created successfully! Task ID: ${taskId}`);

    console.log('Waiting for solution...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolution received!');
    console.log(`cf_clearance: ${solution.cookies?.cf_clearance}`);
    console.log(`Token: ${solution.token}`);
    console.log(`User Agent: ${solution.userAgent}`);

    // Use these values in your requests:
    // const cookies = { cf_clearance: solution.cookies.cf_clearance };
    // const headers = { 'User-Agent': solution.userAgent };
}

main().catch(console.error);
