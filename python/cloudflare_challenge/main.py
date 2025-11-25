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

# Target website configuration
# Replace with your target site URL
SITE_URL = "https://example.com"

# IMPORTANT: Proxy is REQUIRED for Cloudflare Challenge
# Use Static or Sticky proxy only (rotating proxies not supported)
# Format: ip:port:user:pass
PROXY = os.getenv("PROXY", "ip:port:user:pass")

# User agent should match what you use in your requests
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36"


def create_task():
    """Create a Cloudflare Challenge solving task."""
    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "AntiCloudflareTask",
            "websiteURL": SITE_URL,
            "proxy": PROXY,
            # Optional parameters:
            # "userAgent": USER_AGENT,
            # "html": "<!DOCTYPE html>..."  # The "Just a moment..." page HTML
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
        elif status == "failed":
            raise Exception("Task failed")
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

    print("Creating Cloudflare Challenge solving task...")
    print(f"Site URL: {SITE_URL}")
    print(f"Proxy: {PROXY}")

    task_id = create_task()
    print(f"Task created successfully! Task ID: {task_id}")

    print("Waiting for solution...")
    solution = get_task_result(task_id)

    print("\nSolution received!")
    print(f"cf_clearance: {solution.get('cookies', {}).get('cf_clearance')}")
    print(f"Token: {solution.get('token')}")
    print(f"User Agent: {solution.get('userAgent')}")

    # Use these values in your requests:
    # cookies = {"cf_clearance": solution["cookies"]["cf_clearance"]}
    # headers = {"User-Agent": solution["userAgent"]}
    # response = requests.get(SITE_URL, cookies=cookies, headers=headers)


if __name__ == "__main__":
    main()
