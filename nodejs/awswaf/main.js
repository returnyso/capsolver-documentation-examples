import 'dotenv/config';
import axios from 'axios';

// CapSolver API configuration
const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY;
const CREATE_TASK_URL = 'https://api.capsolver.com/createTask';
const GET_RESULT_URL = 'https://api.capsolver.com/getTaskResult';

// Target website configuration
// Replace with your target site URL
const SITE_URL = 'https://example.com';

async function createTask() {
    const payload = {
        clientKey: CAPSOLVER_API_KEY,
        task: {
            type: 'AntiAwsWafTaskProxyLess',
            websiteURL: SITE_URL
            // Optional parameters (uncomment if needed):
            // awsKey: 'your_aws_key',
            // awsIv: 'your_aws_iv',
            // awsContext: 'your_aws_context',
            // awsChallengeJS: 'challenge_js_url'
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

    console.log('Creating AWS WAF solving task...');
    console.log(`Site URL: ${SITE_URL}`);

    const taskId = await createTask();
    console.log(`Task created successfully! Task ID: ${taskId}`);

    console.log('Waiting for solution (5-30 seconds)...');
    const solution = await getTaskResult(taskId);

    console.log('\nSolution received!');
    console.log(`Cookie: ${solution.cookie}`);

    // Use this cookie in your requests to bypass AWS WAF
    // Example:
    // const cookies = { 'aws-waf-token': solution.cookie };
}

main().catch(console.error);
