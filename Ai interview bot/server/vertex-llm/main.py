# main.py

import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

try:
    import vertexai
    from vertexai.language_models import ChatModel
except ImportError as e:
    print("❌ Error: Missing required packages. Please run:")
    print("pip install -r requirements.txt")
    sys.exit(1)

def main():
    try:
        # Get project ID from environment or use default
        project_id = os.getenv("GOOGLE_CLOUD_PROJECT", "your-project-id")
        
        if project_id == "your-project-id":
            print("⚠️  Warning: Using default project ID. Please set GOOGLE_CLOUD_PROJECT environment variable.")
            print("   You can also edit the project ID directly in this file.")
        
        # Initialize the Vertex AI environment
        print("🚀 Initializing Vertex AI...")
        vertexai.init(
            project=project_id,
            location="us-central1"
        )
        
        # Load model
        print("📚 Loading chat model...")
        chat_model = ChatModel.from_pretrained("chat-bison")
        
        # Create a chat session
        print("💬 Starting chat session...")
        chat = chat_model.start_chat()
        
        # Send a prompt
        print("🤖 Sending message to AI...")
        response = chat.send_message("Hello! What's a fun fact about space?")
        
        print("\n" + "="*50)
        print("🤖 AI Response:")
        print("="*50)
        print(response.text)
        print("="*50)
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        print("\n🔧 Troubleshooting tips:")
        print("1. Make sure you have a valid Google Cloud project ID")
        print("2. Ensure your service account has the necessary permissions")
        print("3. Check that the Vertex AI API is enabled in your project")
        print("4. Verify your serviceaccount.json file is in the same directory")

if __name__ == "__main__":
    main()
