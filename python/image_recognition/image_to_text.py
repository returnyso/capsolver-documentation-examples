import os
import base64
import requests
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# CapSolver API configuration
CAPSOLVER_API_KEY = os.getenv("CAPSOLVER_API_KEY")
CREATE_TASK_URL = "https://api.capsolver.com/createTask"


def solve_image_to_text(image_path=None, image_base64=None, module="common"):
    """
    Solve an image captcha using OCR.

    Args:
        image_path: Path to the image file
        image_base64: Base64 encoded image (alternative to image_path)
        module: Recognition module - "common" for general OCR, "number" for numeric only

    Returns:
        The recognized text
    """
    # Get base64 image
    if image_path:
        with open(image_path, "rb") as f:
            image_base64 = base64.b64encode(f.read()).decode("utf-8")

    if not image_base64:
        raise ValueError("Either image_path or image_base64 must be provided")

    payload = {
        "clientKey": CAPSOLVER_API_KEY,
        "task": {
            "type": "ImageToTextTask",
            "body": image_base64,
            "module": module
        }
    }

    # ImageToTextTask returns result directly (no polling needed)
    response = requests.post(CREATE_TASK_URL, json=payload)
    result = response.json()

    if result.get("errorId") != 0:
        raise Exception(f"Failed to solve: {result.get('errorDescription')}")

    solution = result.get("solution", {})

    # "number" module returns answers array, "common" returns text
    if module == "number":
        return solution.get("answers", [])
    return solution.get("text", "")


def main():
    if not CAPSOLVER_API_KEY:
        print("Error: CAPSOLVER_API_KEY not found in .env file")
        print("Please create a .env file with your API key:")
        print("CAPSOLVER_API_KEY=your_api_key_here")
        return

    # Example with base64 string (replace with your actual image)
    # For testing, you can use an actual captcha image
    example_base64 = "YOUR_BASE64_IMAGE_HERE"

    print("Solving image captcha...")
    print("Module: common (general OCR)")

    try:
        # Example 1: Using base64 string
        # text = solve_image_to_text(image_base64=example_base64)

        # Example 2: Using file path
        # text = solve_image_to_text(image_path="captcha.png")

        # Example 3: Using number module for numeric captchas
        # answers = solve_image_to_text(image_base64=example_base64, module="number")

        print("\nTo use this script:")
        print("1. Replace example_base64 with your actual base64 image")
        print("2. Or use image_path parameter with a file path")
        print("3. Uncomment one of the solve_image_to_text() calls above")

    except Exception as e:
        print(f"Error: {e}")


if __name__ == "__main__":
    main()
