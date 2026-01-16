# launcher.py - Put this in your main project folder
import subprocess
import time
import webbrowser
import os
import sys

def start_backend():
    """Start Flask backend"""
    backend_dir = os.path.join(os.path.dirname(__file__), "Backend")
    
    print("🚀 Starting Flask backend...")
    print(f"📁 Directory: {backend_dir}")
    
    # Start Flask
    flask_process = subprocess.Popen(
        [sys.executable, "app.py"],
        cwd=backend_dir,
        creationflags=subprocess.CREATE_NEW_CONSOLE
    )
    
    time.sleep(3)  # Give Flask time to start
    return flask_process

def start_frontend():
    """Start frontend server"""
    frontend_dir = os.path.join(os.path.dirname(__file__), "Frontend")
    
    print("🌐 Opening frontend...")
    
    # Create simple test HTML if needed
    test_html = """
    <!DOCTYPE html>
    <html>
    <head><title>Testing Connection</title></head>
    <body>
        <h1>Testing Backend Connection</h1>
        <p>Backend should be at: <a href="http://localhost:5001">http://localhost:5001</a></p>
        <p><a href="http://localhost:5001/health">Test Health Check</a></p>
        <p>If this works, your actual frontend is at: <a href="http://localhost:8000">http://localhost:8000</a></p>
    </body>
    </html>
    """
    
    test_file = os.path.join(frontend_dir, "test.html")
    with open(test_file, "w") as f:
        f.write(test_html)
    
    webbrowser.open("http://localhost:5001")
    webbrowser.open("http://localhost:8000")

def main():
    print("🔒 PDF MALWARE DETECTOR LAUNCHER")
    print("=" * 50)
    
    try:
        # Start backend
        backend = start_backend()
        
        print("\n✅ Backend started!")
        print("\n📋 Now open your frontend:")
        print("1. Open another Command Prompt")
        print("2. Run: cd \"Desktop\\Malicious PDF Detector\\Frontend\"")
        print("3. Run: python -m http.server 8000")
        print("4. Go to: http://localhost:8000")
        
        input("\nPress Enter to try opening frontend automatically...")
        start_frontend()
        
        print("\n⏳ Flask backend is running in separate window.")
        print("🛑 Press Enter here to stop everything...")
        input()
        
        backend.terminate()
        
    except Exception as e:
        print(f"❌ Error: {e}")
        input("Press Enter to exit...")

if __name__ == "__main__":
    main()