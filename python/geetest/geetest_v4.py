import os
import time
import requests
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# CapSolver API configuration
CAPSOLVER_API_KEY = os.getenv("CAPSOLVER_API_KEY")
CREATE_TASK_URL = "https://api.capsolver.com/createTask"
GET_RESULT_URL = "https://api.capsolver.com/getTaskResult"

# Target website configuration for Geetest V4
# Replace with your target site values
SITE_URL = "https://example.com"
CAPTCHA_ID = "your_captcha_id_here"  # Required for V4


def create_task():
    """Create a Geetest V4 solving task."""
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "GeeTestTaskProxyLess",
            "websiteURL": SITE_URL,
            "captchaId": CAPTCHA_ID
        }
    }

    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Failed to create task: {result.get('errorDescription')}")

    return result.get("taskId")


def get_task_result(task_id):
    """Poll for the task result until it's ready."""
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "taskId": task_id
    }

    while True:
        response = requests.post(GET_RESULT_URL, json=payload)
        result = response.json()

        if result.get("errorId") != 0:
            raise Exception(f"Failed to get result: {result.get('errorDescription')}")

        status = result.get("status")

        if status == "ready":
            return result.get("solution")
        elif status == "processing":
            print("Task is still processing, waiting...")
            time.sleep(2)
        else:
            raise Exception(f"Unknown status: {status}")


def main():
    if not CAPSOLVER_API_KEY:
        print("Error: CAPSOLVER_API_KEY not found in .env file")
        print("Please create a .env file with your API key:")
        print("CAPSOLVER_API_KEY=your_api_key_here")
        return

    print("Creating Geetest V4 solving task...")
    print(f"Captcha ID: {CAPTCHA_ID}")

    task_id = create_task()
    print(f"Task created successfully! Task ID: {task_id}")

    print("Waiting for solution...")
    solution = get_task_result(task_id)

    print("\nSolution received!")
    print(f"captcha_id: {solution.get('captcha_id')}")
    print(f"captcha_output: {solution.get('captcha_output')}")
    print(f"gen_time: {solution.get('gen_time')}")
    print(f"lot_number: {solution.get('lot_number')}")
    print(f"pass_token: {solution.get('pass_token')}")
    print(f"risk_type: {solution.get('risk_type')}")

    # Use these values in your target website form submission


if __name__ == "__main__":
    main()
